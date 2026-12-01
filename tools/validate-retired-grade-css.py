"""Prevent resurrection or source references to retired grade benchmark CSS."""
import re, subprocess
from pathlib import Path
root=Path(__file__).resolve().parent.parent
names=["grade"+g+"-benchmark-v1.css" for g in ("09","10","11","12")]
paths=subprocess.check_output(["git","ls-files","-z"],cwd=root).decode().split("\0")
errors=[]
for name in names:
    if any(Path(p).name==name for p in paths if p): errors.append("Retired file present: "+name)
for p in paths:
    if not p or Path(p).suffix.lower() not in {".html",".js",".mjs",".cjs",".css",".json",".yml",".yaml",".py",".xml",".webmanifest",".sh",".txt"}: continue
    s=(root/p).read_text(encoding="utf-8")
    if any(n.lower() in s.lower() for n in names): errors.append("Retired stylesheet reference: "+p)
    # Also detect the former constructed path pattern.
    if re.search(r"""["']-benchmark-v1\.css["']""",s) and p!="tools/validate-retired-grade-css.py": errors.append("Constructed legacy stylesheet suffix: "+p)
if errors: raise SystemExit("\n".join(errors))
print("PASS: four retired grade stylesheets absent; no literal or known constructed runtime references.")
