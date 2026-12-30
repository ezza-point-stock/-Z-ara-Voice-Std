"""Run analysis in a different process: sherpa uses a private ONNX runtime."""

from pathlib import Path
import sys, json, re, difflib, os

if sys.platform == "win32":
    lib = os.add_dll_directory(str(Path(sys.executable).parent / "sherpa_onnx/lib"))
import sherpa_onnx as sh
import soundfile as sf
import numpy as np


def samples(p):
    a, r = sf.read(p, dtype="float32")
    if r == 48000:
        return a[: len(a) // 3 * 3].reshape(-1, 3).mean(1)
    return np.interp(np.arange(0, len(a), r / 16000), np.arange(len(a)), a).astype("f")


def words(t):
    return re.findall(r"\w+", t.casefold())


def check(req):
    job = json.loads(req.read_text(encoding="utf8"))
    m = Path(job["models"])
    asr = sh.OfflineRecognizer.from_whisper(
        encoder=str(m / "tiny-encoder.int8.onnx"),
        decoder=str(m / "tiny-decoder.int8.onnx"),
        tokens=str(m / "tiny-tokens.txt"),
        language=job["lang"],
        num_threads=3,
    )
    if job["ref"]:
        detector = sh.SpeakerEmbeddingExtractor(
            sh.SpeakerEmbeddingExtractorConfig(
                model=str(m / "speaker.onnx"), num_threads=3
            )
        )

        def embedding(a):
            stream = detector.create_stream()
            stream.accept_waveform(16000, a)
            stream.input_finished()
            v = np.asarray(detector.compute(stream))
            return v / max(np.linalg.norm(v), 0.0001)

        ref = embedding(samples(job["ref"]))
    out = []
    for t in job["takes"]:
        a = samples(req.parent / (t["id"] + ".wav"))
        trans = []
        for k in range(0, len(a), 400000):
            st = asr.create_stream()
            st.accept_waveform(16000, a[k : k + 400000])
            asr.decode_stream(st)
            trans.append(st.result.text)
        txt = " ".join(trans).strip()
        item = dict(
            transcript=txt,
            match=round(
                difflib.SequenceMatcher(
                    None, words(t["text"]), words(txt), autojunk=False
                ).ratio(),
                3,
            ),
        )
        if job["ref"] and len(a) > 16000:
            item["cosine"] = round(float(ref @ embedding(a[:400000])), 3)
        out.append(item)
    return out


if __name__ == "__main__":
    print(json.dumps(check(Path(sys.argv[1]))))
