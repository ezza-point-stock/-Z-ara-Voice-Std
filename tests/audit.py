"""Static checks for the source repository. Run from a working Git checkout."""
from pathlib import Path
import json
import hashlib
import subprocess
import ast
import re
root = Path(__file__).resolve().parents[1]
files = subprocess.check_output(["git","ls-files","-z"],cwd=root).decode().strip("\0").split("\0")
# Referensi WAV kelompok EL tidak disimpan di repositori.
el_wav = {"app/faishol.wav","app/web/sample-faishol.wav","app/web/sample-serena.wav",
          "app/web/sample-nilasari.wav","app/web/sample-angkasa.wav",
          "app/web/sample-alfin1.wav","app/web/sample-alfin2.wav"}
for name in files:
    p = root/name
    assert name.split("/")[0] not in {"data","runtime","engine","models","demo","tools"}, name
    assert name not in el_wav, name
    assert not p.is_symlink(), name
    if name.endswith(".wav"):
        # Hanya referensi suara bawaan non-EL di app/web yang boleh tersimpan.
        assert name.startswith("app/web/") and p.stat().st_size < 2000000, name
        continue
    assert p.stat().st_size < 500000, name
    assert p.suffix in {".txt",".py",".md",".css",".js",".html",".bat",".svg",".json"} or name in {".gitignore",".gitattributes","LICENSE"}, name
    text = p.read_text(encoding="utf-8-sig")
    if name.endswith(".py"):
        ast.parse(text)
    if name.endswith(".json"):
        json.loads(text)
for name in ["README.md","LICENSE","licenses/Supertone-MIT.txt","licenses/apache-2.0.txt","licenses/Supertonic-OpenRAIL-M.txt"]:
    assert name in files, name
for link in re.findall(r"\]\(([^)]+)\)",(root/"README.md").read_text()):
    if not link.startswith(("https://","#")):
        assert (root/link).exists(),link
assert hashlib.sha256((root/"licenses/Supertonic-OpenRAIL-M.txt").read_bytes()).hexdigest()==json.loads((root/"super.json").read_text())["LICENSE"]
print("OK",len(files),"files")
