"""Retired mathematics test-page guard. Preserve active preview modules."""
import re, subprocess
from pathlib import Path
root=Path(__file__).resolve().parent.parent
paths=[p for p in subprocess.check_output(["git","ls-files","-z"],cwd=root).decode().split("\0") if p]
dirs=["algebra-1","algebra-2","geometry","geometry/diagnostic","pre-algebra/units/unit-00"]
errors=[]
for d in dirs:
    folder=root/"courses/mathematics"/d
    if (folder/"index2.html").exists(): errors.append("Retired test page returned: "+d)
    if not (folder/"index.html").is_file(): errors.append("Canonical entrance missing: "+d)
for p in paths:
    if Path(p).suffix.lower() not in {".html",".js",".mjs",".cjs",".css",".json",".webmanifest"}: continue
    if p.startswith("workflow/") or "/workflow/" in p or "/tests/" in p or p.startswith(("tests/","tools/")): continue
    s=(root/p).read_text(encoding="utf-8")
    if re.search(r"""(?:href|src)\s*=\s*["'][^"']*index2\.html(?:[?#][^"']*)?["']""",s,re.I) or re.search(r"""["'][^"'\n]*index2\.html(?:[?#][^"'\n]*)?["']""",s,re.I): errors.append("Possible live migration-page reference: "+p)
if errors: raise SystemExit("\n".join(errors))
print("PASS: five migration pages absent, five canonical entrances retained, no detected live literal links.")
