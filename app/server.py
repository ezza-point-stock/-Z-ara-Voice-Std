import os, sys

os.environ["OPENBLAS_NUM_THREADS"] = "1"
if sys.version_info < (3, 11):
    raise RuntimeError("Python 3.11+")
from core import *
import secrets, webbrowser, io, mimetypes, struct, contextlib
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse

TOKEN = secrets.token_urlsafe(24)
WEB = APP / "web"
LOCK = threading.RLock()
job = None


def projects():
    return [
        read(p)
        for p in sorted(
            (DATA / "projects").glob("*.json"),
            key=lambda p: p.stat().st_mtime,
            reverse=True,
        )
    ]


def setup():
    marker = DATA / ".demo"
    if not marker.exists() and (ROOT / "demo").exists():
        if not projects():
            for p in (ROOT / "demo").glob("*.wav"):
                shutil.copyfile(p, DATA / "clips" / p.name)
            doc = read(ROOT / "demo/project.json")
            write(DATA / "projects" / (doc["id"] + ".json"), doc)
        marker.touch()


def state():
    return {
        "projects": projects(),
        "has_faishol": (ASSETS / "faishol.wav").is_file(),
        "profiles": [read(p) for p in (DATA / "voices").glob("*.json")],
        "models": status(),
        "engine": exe("llama-tts").exists(),
        "job": job.state if job and not job.state["done"] else None,
    }


def route(path, s):
    global job
    if path == "state":
        return state()
    if path == "job":
        return job.state if job else {"done": True, "error": "Proses tidak ditemukan."}
    if path == "cancel":
        if job and s["id"] == job.id:
            job.cancel.set()
        return True
    if path == "save":
        if not isinstance(s.get("lines"), list) or len(s["lines"]) > 500:
            raise ValueError("Maksimal 500 blok per proyek.")
        p = DATA / "projects" / (ident(s["id"]) + ".json")
        write(p, s)
        return True
    if path == "removeProject":
        (DATA / "projects" / (ident(s["id"]) + ".json")).unlink(missing_ok=True)
        return True
    if job and not job.state["done"]:
        raise ValueError("Ada proses yang masih berjalan.")
    if path in ("render", "install", "export"):
        job = Job()
        fn = {"render": render, "install": install, "export": export}[path]
        threading.Thread(target=job.run, args=(fn, s), daemon=True).start()
        return {"id": job.id}
    if path == "removeVoice":
        p = audio("voices", s["id"])
        p.unlink(missing_ok=True)
        p.with_suffix(".json").unlink(missing_ok=True)
        return True
    if path == "freeze":
        x = load(audio("clips", s["id"]))
        return profile(x[: RATE * 20], s["name"], s.get("consent"), "design")
    if path == "clean":
        used = {
            t["id"]
            for doc in projects()
            for line in doc["lines"]
            for t in line.get("takes", [])
        }
        files = [
            p for p in (DATA / "clips").glob("*.wav") if p.stem not in used
        ] + list((DATA / "exports").glob("*.*"))
        for p in files:
            p.unlink(missing_ok=True)
        return len(files)
    if path == "exit":
        threading.Thread(target=server.shutdown, daemon=True).start()
        return True
    raise ValueError("Perintah tidak tersedia")


class Handler(BaseHTTPRequestHandler):
    def log_message(self, *a):
        pass

    def url(self):
        if (
            self.headers.get("Host") != BASE
            or self.headers.get("Origin", ORIGIN) != ORIGIN
        ):
            return None
        path = urlparse(self.path).path
        if not path.startswith("/" + TOKEN + "/"):
            return None
        return path[len(TOKEN) + 2 :]

    def data(self, content, mime, code=200):
        self.send_response(code)
        self.send_header("Content-Type", mime)
        self.send_header("Content-Length", str(len(content)))
        self.send_header("Referrer-Policy", "no-referrer")
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header(
            "Content-Security-Policy",
            "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; media-src 'self' blob:; img-src 'self' data:; frame-ancestors 'none'; base-uri 'none'",
        )
        self.end_headers()
        self.wfile.write(content)

    def do_POST(self):
        cmd = self.url()
        if not cmd or self.headers.get("X-SAM") != "local":
            return self.send_error(403)
        try:
            n = int(self.headers.get("Content-Length", 0))
            if n < 1 or n > 16 * 1024**2:
                raise ValueError("Ukuran data tidak valid.")
            raw = self.rfile.read(n)
            with LOCK:
                if cmd == "record":
                    if len(raw) > RATE * 30 * 4 + 512:
                        raise ValueError("Durasi maksimal 30 detik.")
                    x = np.frombuffer(raw, dtype="<f4")
                    name = bytes.fromhex(self.headers.get("X-Name", "")).decode("utf8")
                    result = profile(x, name, self.headers.get("X-Consent") == "yes")
                else:
                    result = route(cmd, json.loads(raw))
            buf = json.dumps({"value": result}, allow_nan=False).encode()
        except Exception as e:
            buf = json.dumps({"error": str(e) or "Gagal memproses input."}).encode()
        self.data(buf, "application/json")

    def do_GET(self):
        url = self.url()
        if url is None:
            return self.send_error(403)
        if url == "license":
            return self.data(
                (ROOT / "models/super/LICENSE").read_bytes(),
                "text/plain; charset=utf-8",
            )
        if url == "":
            url = "index.html"
        folder = ASSETS / "web" if url.endswith((".wav", ".ttf")) else WEB
        if (
            re.fullmatch("[a-zA-Z0-9_.-]+[.](html|js|css|ttf|svg|wav)", url)
            and (folder / url).is_file()
        ):
            return self.data(
                (folder / url).read_bytes(),
                mimetypes.guess_type(url)[0]
                if not url.endswith(".js")
                else "application/javascript",
            )
        if re.fullmatch(
            r"(clips|voices)/[a-f0-9]{32}\.wav|exports/[a-f0-9]{32}\.(wav|mp3|flac)",
            url,
        ):
            p = DATA / url
            if p.exists():
                self.send_response(200)
                self.send_header(
                    "Content-Type",
                    {"mp3": "audio/mpeg", "wav": "audio/wav", "flac": "audio/flac"}[
                        p.suffix[1:]
                    ],
                )
                self.send_header("Content-Length", str(p.stat().st_size))
                self.send_header("Cache-Control", "no-store")
                self.end_headers()
                try:
                    with p.open("rb") as f:
                        shutil.copyfileobj(f, self.wfile)
                except (BrokenPipeError, ConnectionResetError):
                    pass
                return
        self.send_error(404)


if __name__ == "__main__":
    if "--check" in sys.argv:
        import onnxruntime

        print("Python, NumPy, audio, ONNX OK")
        sys.exit(0)
    if os.name == "nt":
        import msvcrt

        handle = (DATA / ".lock").open("ab")
        try:
            msvcrt.locking(handle.fileno(), msvcrt.LK_NBLCK, 1)
        except OSError:
            link = (DATA / ".url").read_text().strip()
            if re.fullmatch("http://127[.]0[.]0[.]1:[0-9]+/[a-zA-Z0-9_-]+/", link):
                webbrowser.open(link)
            sys.exit(0)
    setup()
    server = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
    BASE = "127.0.0.1:" + str(server.server_port)
    ORIGIN = "http://" + BASE
    url = ORIGIN + "/" + TOKEN + "/"
    print("SAM Voice Studio  |  " + url, flush=True)
    print("Biarkan jendela ini terbuka. Tekan Ctrl+C untuk keluar.", flush=True)
    (DATA / ".url").write_text(url)
    if "--no-browser" not in sys.argv:
        webbrowser.open(url)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        if job:
            job.cancel.set()
            time.sleep(0.5)
        server.server_close()
        (DATA / ".url").unlink(missing_ok=True)
