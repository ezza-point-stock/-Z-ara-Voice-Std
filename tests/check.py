"""Reproducible local check. All test clips are written to a temporary directory."""

import os, sys, tempfile, hashlib, json, subprocess
from pathlib import Path

root = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(root / "app"))
os.environ["OPENBLAS_NUM_THREADS"] = "1"
with tempfile.TemporaryDirectory() as directory:
    os.environ["SAM_DATA"] = directory
    from core import (
        ROOT,
        MODELS,
        MAN,
        Job,
        model,
        status,
        render,
        export,
        audio,
        exe,
        sf,
        load,
        profile,
        np,
        read,
        process,
        Stop,
    )

    print("SAM Voice Studio | Pemeriksaan lokal", flush=True)
    if (ROOT / "CHECKSUMS.json").exists():
        for file, digest in read(ROOT / "CHECKSUMS.json").items():
            with (ROOT / file).open("rb") as f:
                if hashlib.file_digest(f, "sha256").hexdigest() != digest:
                    raise ValueError("Berkas bermasalah: " + file)
        print("Integritas paket OK", flush=True)
    for name in ("llama-tts", "llama-completion"):
        subprocess.run([exe(name), "--help"], check=True, capture_output=True)
    print("llama.cpp OK", flush=True)
    for k, info in status().items():
        print(k, "tersedia" if info["ready"] else "belum diunduh", flush=True)
        if info["ready"]:
            for i, item in enumerate(MAN[k]):
                with model(k, i).open("rb") as f:
                    assert hashlib.file_digest(f, "sha256").hexdigest() == item["sha"]
    j = Job()
    j.cancel.set()
    try:
        j.check()
    except Stop:
        pass
    else:
        raise AssertionError("Pembatalan gagal")
    takes = render(
        Job(),
        {
            "voice": "M1",
            "speed": 1.1,
            "pitch": -1,
            "tremor": 3,
            "parts": [
                {"text": "Selamat datang di studio suara."},
                {"pause": 0.45},
                {"text": "Sekarang kita bisa merekam cerita baru."},
            ],
        },
    )
    ref = load(audio("clips", takes[0]["id"]))
    assert np.max(np.abs(ref)) > 0.005 and len(ref) > 48000
    try:
        profile(ref, "invalid", False)
    except ValueError:
        pass
    else:
        raise AssertionError("Sampel tanpa izin diterima")
    print("Narasi OK", takes[0]["seconds"], "detik", flush=True)
    for k in ("mood", "transcript", "match", "flags", "reason"):
        if k in takes[0]:
            print(k, takes[0][k])
    for fmt in ("wav", "mp3", "flac"):
        result = export(Job(), dict(format=fmt, items=takes))
        file = Path(directory) / "exports" / result["file"]
        assert sf.info(file).duration > 1 and sf.info(file).samplerate == 48000
        print("Ekspor", fmt, "OK", flush=True)
    if status()["vox"]["ready"] and "--vox" in sys.argv:
        x = profile(np.tile(ref, 2)[: 48000 * 15], "Uji", True)
        a = render(
            Job(),
            dict(
                voice=x["id"],
                parts=[
                    dict(text="Jangan buka pintu itu.", style="speaking in a whisper")
                ],
            ),
        )[0]
        assert a["seconds"] > 0.2
        print("Kloning OK", a["seconds"], "detik", a.get("cosine", ""), flush=True)
    print("SELESAI. Hasil ini memeriksa fungsi, bukan kualitas akting.")
