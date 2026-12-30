"""Local voice production. No network calls in the render path."""

from pathlib import Path
import os, sys, re, json, hashlib, subprocess, threading, time, uuid, tempfile, shutil, urllib.request, random, math, gc
import urllib.error
import numpy as np
import soundfile as sf

APP = Path(__file__).resolve().parent
ROOT = Path(os.environ.get("SAM_HOME", APP.parent)).resolve()
ASSETS = ROOT / "app"
DATA = Path(os.environ.get("SAM_DATA", ROOT / "data")).resolve()
MODELS = Path(os.environ.get("SAM_MODELS", ROOT / "models")).resolve()
ENGINE = Path(os.environ.get("SAM_ENGINE", ROOT / "engine")).resolve()
MAN = json.loads((APP / "models.json").read_text())
RATE = 48000
for name in ("voices", "clips", "projects", "work", "exports"):
    (DATA / name).mkdir(parents=True, exist_ok=True)


def new():
    return uuid.uuid4().hex


def ident(k):
    if not isinstance(k, str) or not re.fullmatch("[a-f0-9]{32}", k):
        raise ValueError("ID tidak valid")
    return k


def audio(kind, k):
    return DATA / kind / (ident(k) + ".wav")


def write(p, o):
    tmp = p.with_suffix("." + new() + ".tmp")
    tmp.write_text(json.dumps(o, ensure_ascii=False), encoding="utf8")
    tmp.replace(p)


def read(p):
    return json.loads(p.read_text(encoding="utf8"))


def limit(v, a, b):
    return min(b, max(a, float(v)))


def status():
    result = {}
    for kind, files in MAN.items():
        ready = True
        done = 0
        for i in files:
            p = MODELS / kind / i["file"]
            if not (p.exists() and p.stat().st_size == i["size"]):
                ready = False
                p = p.with_suffix(p.suffix + ".part")
            if p.exists():
                done += p.stat().st_size
        result[kind] = dict(ready=ready, done=done, total=sum(i["size"] for i in files))
    for disabled in ("qa", "mood"):
        result[disabled]["ready"] = False
    return result


def model(kind, i=0):
    return MODELS / kind / MAN[kind][i]["file"]


class Stop(Exception):
    pass


class Job:
    def __init__(self):
        self.cancel = threading.Event()
        self.id = new()
        self.state = dict(done=False, label="Menyiapkan…", percent=0, id=self.id)

    def check(self):
        if self.cancel.is_set():
            raise Stop("Dibatalkan")

    def msg(self, label, pct):
        self.check()
        self.state.update(label=label, percent=round(pct, 2))

    def run(self, fn, *args):
        try:
            self.state.update(result=fn(self, *args), percent=100)
        except Exception as e:
            self.state.update(error=str(e) or type(e).__name__)
        finally:
            self.state.update(done=True)

    def call(self, cmd, timeout=1800):
        self.check()
        with tempfile.TemporaryFile() as out, tempfile.TemporaryFile() as err:
            p = subprocess.Popen(
                [str(a) for a in cmd],
                stdout=out,
                stderr=err,
                stdin=subprocess.DEVNULL,
                cwd=ROOT,
                creationflags=getattr(subprocess, "CREATE_NO_WINDOW", 0),
            )
            start = time.monotonic()
            try:
                while p.poll() is None:
                    if time.monotonic() - start > timeout:
                        raise ValueError(
                            "Waktu proses habis. Bagi teks menjadi kalimat yang lebih pendek."
                        )
                    self.cancel.wait(0.18)
                    self.check()
            finally:
                if p.poll() is None:
                    p.kill()
                    p.wait()
            if p.returncode:
                err.seek(0)
                detail = err.read().decode("utf8", "replace").strip()[-460:]
                raise ValueError(
                    f"Mesin {Path(cmd[0]).name} berhenti ({p.returncode}). {detail or 'Periksa RAM dan VC++ x64.'}"
                )
            out.seek(0)
            return out.read().decode("utf8", "replace")


def install(j, kind):
    if kind not in ("director", "vox"):
        raise ValueError("Unduhan dinonaktifkan sampai lisensi model diverifikasi.")
    info = status()[kind]
    done = 0
    if shutil.disk_usage(ROOT).free < info["total"] - info["done"] + 100000000:
        raise ValueError("Ruang disk tidak cukup.")
    for k, item in enumerate(MAN[kind]):
        dest = model(kind, k)
        dest.parent.mkdir(exist_ok=True, parents=True)
        tmp = dest.with_suffix(dest.suffix + ".part")
        size = item["size"]
        if dest.exists():
            dest.replace(tmp)
        for trial in range(5):
            j.check()
            n = tmp.stat().st_size if tmp.exists() else 0
            if n > size:
                tmp.unlink()
                n = 0
            if n == size:
                break
            try:
                req = urllib.request.Request(
                    item["url"],
                    headers={
                        "Range": f"bytes={n}-",
                        "User-Agent": "SAM-Voice-Studio/1.0",
                    }
                    if n
                    else {"User-Agent": "SAM-Voice-Studio/1.0"},
                )
                with urllib.request.urlopen(req, timeout=45) as resp:
                    if resp.status == 200:
                        n = 0
                    elif resp.status != 206 or not resp.headers.get(
                        "Content-Range", ""
                    ).startswith(f"bytes {n}-"):
                        raise OSError("Posisi unduhan salah")
                    with tmp.open("ab" if n else "wb") as fp:
                        while True:
                            j.check()
                            block = resp.read(512 * 1024)
                            if not block:
                                break
                            n += len(block)
                            if n > size:
                                raise ValueError(
                                    "Versi berkas berubah. Jangan gunakan berkas ini."
                                )
                            fp.write(block)
                            j.msg(
                                f"Unduh {item['file']} · {(done + n) / 1e6:.0f} / {info['total'] / 1e6:.0f} MB",
                                99 * (done + n) / info["total"],
                            )
                if n != size:
                    raise OSError("Unduhan terputus")
                break
            except (OSError, urllib.error.URLError) as e:
                if trial == 4:
                    raise ValueError(f"Unduhan tersimpan sebagian. Klik lanjutkan. {e}")
                j.cancel.wait(1 + trial)
        j.msg("Memeriksa SHA-256 · " + dest.name, 99 * (done + size) / info["total"])
        with tmp.open("rb") as f:
            sha = hashlib.file_digest(f, "sha256").hexdigest()
        if sha != item["sha"]:
            tmp.unlink()
            raise ValueError(
                "Verifikasi gagal. Berkas rusak telah dibuang, ulangi unduhan."
            )
        tmp.replace(dest)
        done += size
    return status()


def resample(x, factor):
    if factor == 1:
        return x
    return np.interp(np.arange(0, len(x), factor), np.arange(len(x)), x).astype("f")


def load(p, sr=RATE):
    x, r = sf.read(p, dtype="float32", always_2d=True)
    return resample(x.mean(1), r / sr)


def stretch(x, ratio):
    # Waveform similarity overlap-add. Preserve pitch when changing pace.
    if abs(ratio - 1) < 0.002 or len(x) < 4800:
        return x
    hop = 960
    target = int(len(x) * ratio)
    a = np.pad(x, (0, hop * 4))
    y = np.zeros(target + hop * 3, "f")
    y[: hop * 2] = a[: hop * 2]
    fade = np.linspace(0, 1, hop, dtype="f")
    for i in range(hop, target, hop):
        start = max(0, int(i / ratio) - 480)
        r = y[i : i + hop]
        search = a[start : start + hop * 2 : 4]
        scores = np.correlate(search, r[::4], "valid")
        e = np.cumsum(np.r_[0.0, search * search])
        scores /= np.sqrt(e[hop // 4 :] - e[: -hop // 4] + 1e-7)
        ix = start + 4 * int(scores.argmax())
        r[:] = r * (1 - fade) + a[ix : ix + hop] * fade
        y[i + hop : i + 2 * hop] = a[ix + hop : ix + 2 * hop]
    return y[:target]


def process(x, s):
    if len(x) < 100 or not np.isfinite(x).all() or abs(x).max() < 0.0003:
        raise ValueError("Audio kosong. Coba kalimat atau variasi lain.")
    pitch = 2 ** (limit(s.get("pitch", 0), -5, 5) / 12)
    x = stretch(resample(x, pitch), pitch / limit(s.get("speed", 1), 0.65, 1.5))
    tremor = limit(s.get("tremor", 0), 0, 100) / 100
    if tremor:
        phase = np.arange(len(x), dtype=np.float64)
        x = np.interp(
            phase + 22 * tremor * np.sin(phase * 2 * np.pi * 5.15 / RATE), phase, x
        ).astype("f")
        x *= 1 - 0.16 * tremor * (1 + np.sin(phase * 2 * np.pi * 5.15 / RATE))
    gain = 10 ** (limit(s.get("gain", 0), -12, 8) / 20)
    x = x * min(gain, 0.986 / max(0.00001, float(abs(x).max())))
    n = min(384, len(x) // 3)
    r = np.linspace(0, 1, n)
    x[:n] *= r
    x[-n:] *= r[::-1]
    return x


def metrics(x):
    peaks = [round(float(abs(a).max()), 3) for a in np.array_split(x, 200)]
    return dict(
        seconds=round(len(x) / RATE, 4),
        peaks=peaks,
        peak=round(20 * math.log10(max(0.00001, max(peaks))), 1),
        rms=round(10 * math.log10(float(np.mean(x * x)) + 1e-10), 1),
    )


def profile(x, name, consent, kind="clone"):
    if not consent:
        raise ValueError("Konfirmasi izin pemilik suara dahulu.")
    if len(x) < RATE * (5 if kind == "clone" else 0.6) or len(x) > RATE * 30:
        raise ValueError("Pilih rekaman bersih 5–30 detik.")
    if not np.isfinite(x).all() or abs(x).max() < 0.01:
        raise ValueError("Suara terlalu kecil atau kosong.")
    if np.mean(abs(x) > 0.998) > 0.01:
        raise ValueError("Rekaman pecah. Turunkan level mikrofon dan ulangi.")
    envelope = np.array(
        [np.max(abs(i)) for i in np.array_split(x, round(len(x) / 2400))]
    )
    if np.mean(envelope > 0.028 * envelope.max()) < 0.32:
        raise ValueError("Jeda terlalu panjang. Pangkas bagian hening.")
    key = new()
    p = audio("voices", key)
    sf.write(p, x * 0.91 / abs(x).max(), RATE)
    info = dict(
        id=key,
        name=str(name).strip()[:48] or "Suara baru",
        kind=kind,
        seconds=round(len(x) / RATE, 2),
        consent=True,
        created=int(time.time()),
    )
    write(p.with_suffix(".json"), info)
    return info


def exe(name):
    return ENGINE / (name + (".exe" if os.name == "nt" else ""))


def director(j, instruction, text):
    if instruction and "neutral" not in instruction:
        return instruction
    p = (
        "<|im_start|>system\nIdentify the emotion of the Indonesian dialogue. Reply with a single English word: neutral, excited, sad, happy, nervous, angry, calm, scared, surprised, curious.<|im_end|>\n<|im_start|>user\n"
        + text[:500]
        + "<|im_end|>\n<|im_start|>assistant\n"
    )
    out = j.call(
        [
            exe("llama-completion"),
            "-m",
            model("director"),
            "-p",
            p,
            "--no-display-prompt",
            "--no-conversation",
            "--temp",
            "0",
            "-t",
            "4",
            "-c",
            "1024",
            "-n",
            "6",
        ],
        150,
    )
    found = re.search(
        r"\b(neutral|excited|sad|happy|nervous|angry|calm|scared|surprised|curious)\b",
        out.lower(),
    )
    return found[1] + " tone" if found else instruction


ST = None


EN = {"en1": ("M1", "M3"), "en2": ("F3", "F1"), "en3": ("M4", "M2")}
INDOREF = {'vfahri', 'vnopal', 'angkasa', 'serena', 'alfin2', 'vmuti', 'nilasari', 'alfin1'}
MS = {"ms"+str(i) for i in range(1,10)}
MIX = {'id1': ('M1', 'M5', 0.55, 1.04), 'id2': ('F3', 'F5', 0.61, 1.08), 'id3': ('M3', 'M2', 0.65, 0.94), 'id4': ('F1', 'F4', 0.54, 0.94), 'id5': ('M2', 'M4', 0.75, 1.02), 'id6': ('F2', 'F5', 0.53, 1), 'en4': ('M5', 'M2', 0.62, 1.06), 'en5': ('F5', 'F1', 0.67, 1.02), 'en6': ('M3', 'M4', 0.57, 0.92), 'en7': ('F4', 'F2', 0.64, 0.96), 'en8': ('M2', 'M1', 0.55, 1.03), 'en9': ('F2', 'F3', 0.71, 1.04)}

def synth(j, text, style, voice, seed, tmp, lang, temp=1.0, expressive=False):
    global ST
    builtin = voice in MIX or voice in EN or re.fullmatch("[MF][1-5]", voice)
    if builtin and not expressive:
        import supertonic as st

        if ST is None:
            ST = st.load_text_to_speech(str(ROOT / "models/super/onnx"))
        styles = MIX[voice][:2] if voice in MIX else EN.get(voice, (voice,))
        speed = 1.0
        v = st.load_voice_style([str(ROOT / "models/super/voice_styles" / (name + ".json")) for name in styles])
        if voice in MIX:
            weight, speed = MIX[voice][2:]
            v = st.Style(weight*v.ttl[:1]+(1-weight)*v.ttl[1:], weight*v.dp[:1]+(1-weight)*v.dp[1:])
            lang = voice[:2]
        elif voice in EN:
            v = st.Style(.72*v.ttl[:1]+.28*v.ttl[1:], .72*v.dp[:1]+.28*v.dp[1:])
            lang = "en"
        np.random.seed(seed)
        raw, d = ST(text, lang, v, 6, speed=speed)
        return resample(raw[0], ST.sample_rate / RATE)
    if not status()["vox"]["ready"]:
        raise ValueError("Pasang VoxCPM2 di panel Mesin untuk ekspresi, desain atau kloning.")
    ST = None
    gc.collect()
    ref = None
    if voice == "faishol":
        ref = ASSETS / "faishol.wav"
        if not ref.is_file():
            raise ValueError("Referensi Faishol tidak ditemukan. Ekstrak ulang ZIP.")
    elif builtin or voice in MS or voice in INDOREF:
        ref = ASSETS / "web" / ("sample-" + voice + ".wav")
        if not ref.is_file():
            raise ValueError("Sampel bawaan tidak ditemukan. Periksa instalasi studio.")
    elif voice != "design":
        ref = audio("voices", voice)
        if not ref.exists() or not read(ref.with_suffix(".json")).get("consent"):
            raise ValueError("Profil suara tidak tersedia.")
    out = tmp / (new() + ".wav")
    prompt = (
        "(" + style.replace("(", " ").replace(")", " ") + ") " if style else ""
    ) + text
    cmd = [
        exe("llama-tts"),
        "-m",
        model("vox"),
        "-mm",
        model("vox", 1),
        "-t",
        str(min(6, max(1, (os.cpu_count() or 4) - 1))),
        "-ngl",
        "0",
        "-s",
        str(seed),
        "--temp",
        str(temp),
        "-p",
        prompt,
        "-o",
        out,
    ]
    if ref:
        cmd += ["--tts-speaker-file", ref]
    j.call(cmd)
    if not out.exists():
        raise ValueError("VoxCPM2 tidak mengembalikan audio.")
    return load(out)


def assess_mood(tmp, takes):
    import onnxruntime as ort

    opt = ort.SessionOptions()
    opt.intra_op_num_threads = 3
    ort.disable_telemetry_events()
    net = ort.InferenceSession(
        str(model("mood")), sess_options=opt, providers=["CPUExecutionProvider"]
    )
    for item in takes:
        x = load(tmp / (item["id"] + ".wav"), 16000)[:128000]
        if len(x) < 12000:
            continue
        x = (x - x.mean()) / (x.std() + 1e-6)
        scores = net.run(None, {"input_values": x[None].astype("float32")})[0].reshape(
            -1
        )
        if len(scores) == 6:
            item["mood"] = ["sedih", "marah", "jijik", "takut", "ceria", "netral"][
                int(scores.argmax())
            ]


def repeated_words(script, transcript):
    def twice(value):
        words = re.findall(r"[^\W\d_]+", value.casefold())
        return {a for a, b in zip(words, words[1:]) if a == b and len(a) > 1}
    return sorted(twice(transcript) - twice(script))


def trim_room(x):
    # Trim quiet edges conservatively, never touch internal pauses or unvoiced tails.
    if len(x) < RATE // 3:
        return x
    step = RATE // 100
    windows = x[:len(x)//step * step].reshape(-1, step)
    level = np.max(np.abs(windows), axis=1)
    activity = np.flatnonzero(level > max(0.0002, float(level.max()) * .003))
    if len(activity) < 5:
        return x
    return x[max(0, (activity[0]-5)*step):min(len(x),(activity[-1]+8)*step)]


def render(j, s):
    voice = s["voice"]
    lang = "id" if voice in INDOREF else voice[:2] if voice in MIX else "ms" if voice in MS else "en" if voice in EN else ("en" if s.get("lang") == "en" else "id")
    count = int(s.get("count", 1))
    parts = s["parts"]
    if (
        count not in (1, 3, 5)
        or len(parts) > 50
        or not any(p.get("text", "").strip() for p in parts)
    ):
        raise ValueError("Periksa naskah dan jumlah variasi.")
    expressive = bool(s.get("expressive")) or any(p.get("style") for p in parts)
    texts = " ".join(p.get("text", "") for p in parts)
    if len(texts) > 2800:
        raise ValueError("Pisahkan naskah panjang menjadi beberapa blok.")
    if (
        s.get("llm")
        and status()["director"]["ready"]
        and (expressive or not re.fullmatch("[MF][1-5]", voice))
    ):
        for p in parts:
            if p.get("text") and not p.get("manual"):
                j.msg("Menyusun arahan dengan Qwen…", 1)
                p["style"] = director(j, p.get("style", ""), p["text"])
    result = []
    with tempfile.TemporaryDirectory(dir=DATA / "work") as d:
        for i in range(count):
            xs = []
            seed = (
                int(s.get("fixedSeed", 0)) + i
                if s.get("fixedSeed")
                else random.randint(1, 2**30)
            )
            for z, p in enumerate(parts):
                j.msg(
                    f"Variasi {i + 1}/{count} · bagian {z + 1}/{len(parts)}",
                    3 + 90 * (i + z / len(parts)) / count,
                )
                if "pause" in p:
                    xs.append(np.zeros(int(limit(p["pause"], 0, 8) * RATE), "f"))
                    continue
                style = p.get("style", "")[:340]
                if voice == "design":
                    style = s.get("design", "")[:270] + (", " + style if style else "")
                x = synth(
                    j,
                    p["text"],
                    style,
                    voice,
                    seed + z,
                    Path(d),
                    lang,
                    limit(s.get("temp", 1), 0.65, 1.25),
                    expressive=expressive,
                )
                j.check()
                if z and "pause" not in parts[z-1]:
                    prev = parts[z-1].get("text", "").rstrip()
                    wait = .19 if prev.endswith(("?", "!")) else .13 if prev.endswith((".", "…")) else .025
                    xs.append(np.zeros(round(wait * RATE), "f"))
                xs.append(process(trim_room(x), s))
            x = np.concatenate(xs)
            meta = metrics(x)
            key = new()
            frames = x[: len(x) // 2400 * 2400].reshape(-1, 2400)
            if len(frames):
                levels = 10 * np.log10(np.mean(frames**2, axis=1) + 1e-10)
                speech = levels[levels > levels.max() - 35]
                if len(speech) > 3:
                    meta["dynamics"] = round(
                        float(np.percentile(speech, 90) - np.percentile(speech, 10)), 1
                    )
            meta["pace"] = round(60 * len(texts.split()) / max(0.01, meta["seconds"]))

            flags = []
            if meta.get("dynamics", 40) < 4:
                flags.append("Dinamika sempit")
            if meta["rms"] < -39:
                flags.append("Pelan")
            if meta["seconds"] > max(9, len(texts) / 4 + 3):
                flags.append("Cek pengulangan")
            if meta["seconds"] < len(texts) / 27:
                flags.append("Cek kata hilang")
            sf.write(Path(d) / (key + ".wav"), x, RATE)
            result.append(
                dict(
                    id=key,
                    seed=seed,
                    text=texts,
                    style=" · ".join(
                        dict.fromkeys(
                            p.get("style", "") for p in parts if p.get("style")
                        )
                    ),
                    flags=flags,
                    voice=voice,
                    **meta,
                )
            )
        if status()["qa"]["ready"] and s.get("quality", True):
            j.msg("Mencocokkan teks dan suara…", 94)
            ref = str(audio("voices", voice)) if len(voice) == 32 else ""
            if voice == "faishol":
                ref = str(ASSETS / "faishol.wav")
            elif voice in INDOREF or voice in MS or (expressive and (voice in MIX or voice in EN or re.fullmatch("[MF][1-5]", voice))):
                ref = str(ASSETS / "web" / ("sample-" + voice + ".wav"))
            req = Path(d) / "qa.json"
            write(
                req, dict(lang=lang, ref=ref, takes=result, models=str(MODELS / "qa"))
            )
            try:
                checks = json.loads(
                    j.call([sys.executable, APP / "quality.py", req], 350)
                )
                for a, b in zip(result, checks):
                    a.update(b)
                    repeated = repeated_words(a["text"], b.get("transcript", ""))
                    if repeated:
                        a["flags"].append("Cek kata berulang: " + ", ".join(repeated[:4]))
            except (ValueError, RuntimeError) as e:
                for a in result:
                    a["flags"].append("Analisis gagal")
                    a["reason"] = str(e)[:200]
        if status()["mood"]["ready"] and s.get("quality", True):
            j.msg("Memperkirakan ekspresi audio…", 98)
            try:
                assess_mood(Path(d), result)
            except Exception:
                for a in result:
                    a["flags"].append("Analisis ekspresi gagal")
        j.check()
        for a in result:
            (Path(d) / (a["id"] + ".wav")).replace(audio("clips", a["id"]))
    return result


def export(j, s):
    fmt = s["format"]
    items = s["items"]
    if fmt not in ("wav", "flac", "mp3") or not items:
        raise ValueError("Pilih format dan isi audio.")
    key = new()
    out = DATA / "exports" / (key + "." + fmt)
    try:
        with sf.SoundFile(
            out,
            "w",
            RATE,
            1,
            format=fmt.upper(),
            **({"compression_level": 0.15} if fmt == "mp3" else {}),
        ) as f:
            f.comment = "Audio sintetis | SAM Voice Studio"
            for i, t in enumerate(items):
                j.msg(f"Ekspor blok {i + 1}/{len(items)}", 100 * i / len(items))
                x = load(audio("clips", t["id"]))
                start = int(limit(t.get("start", 0), 0, 3600) * RATE)
                end = int(limit(t.get("end", 3600), 0, 3600) * RATE)
                if end <= start or start >= len(x):
                    raise ValueError("Potongan tidak valid.")
                x = x[start:end]
                n = min(200, len(x) // 3)
                if n:
                    x[:n] *= np.linspace(0, 1, n)
                    x[-n:] *= np.linspace(1, 0, n)
                f.write(x)
                if i < len(items) - 1:
                    f.write(np.zeros(int(limit(t.get("gap", 0), 0, 8) * RATE), "f"))
        return dict(file=out.name)
    except Exception:
        out.unlink(missing_ok=True)
        raise
