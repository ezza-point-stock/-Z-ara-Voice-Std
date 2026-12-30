"""Fetch the pinned Supertonic model only after explicit local acceptance."""
import argparse
import hashlib
import json
from pathlib import Path
import shutil
import urllib.request

ROOT = Path(__file__).resolve().parent
REV = "3cadd1ee6394adea1bd021217a0e650ede09a323"
BASE = f"https://huggingface.co/Supertone/supertonic-3/resolve/{REV}/"


def digest(path):
    with path.open("rb") as stream:
        return hashlib.file_digest(stream, "sha256").hexdigest()


def prepare(folder, verify_only):
    for name, expected in json.loads((ROOT / "super.json").read_text()).items():
        dst = folder / name
        if dst.exists():
            if digest(dst) != expected:
                raise ValueError(f"Hash berbeda, file dipertahankan: {dst}")
            continue
        if verify_only:
            raise FileNotFoundError(dst)
        dst.parent.mkdir(exist_ok=True, parents=True)
        tmp = dst.with_suffix(dst.suffix + ".part")
        print("Mengunduh", name, flush=True)
        with urllib.request.urlopen(BASE + name, timeout=120) as src, tmp.open("wb") as out:
            shutil.copyfileobj(src, out)
        if digest(tmp) != expected:
            raise ValueError(f"Unduhan tidak cocok: {name}")
        tmp.replace(dst)
    print("Supertonic 3 terverifikasi.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    group = parser.add_mutually_exclusive_group(required=True)
    group.add_argument("--accept-openrail", action="store_true", help="Setuju dengan licenses/Supertonic-OpenRAIL-M.txt")
    group.add_argument("--verify", action="store_true", help="Periksa berkas lokal tanpa mengunduh")
    opts = parser.parse_args()
    prepare(ROOT / "models/super", opts.verify)
