"""Fail on resurrection of retired opt-in chrome diagnostics or live loaders."""
import re, subprocess
from pathlib import Path
root=Path(__file__).resolve().parent.parent
paths=[p for p in subprocess.check_output(["git","ls-files","-z"],cwd=root).decode().split("\0") if p]
pattern=re.compile(r"forensic-probe[^/]*\.js|high-vnv-chrome-audit-optin\.js|high-profile-chrome-audit\.js|vnv-assessment-forensic-audit\.js|grade09-profile-opt-in-chrome-probe\.test\.mjs",re.I)
errors=[]
for p in paths:
    if pattern.search(Path(p).name): errors.append("Retired file: "+p)
    if Path(p).suffix.lower() not in {".html",".js",".mjs",".cjs",".css",".json",".yml",".yaml",".webmanifest"}: continue
    s=(root/p).read_text(encoding="utf-8")
    if pattern.search(s) or re.search(r"""(?:get|has)\(\s*["']chrome_audit["']""",s): errors.append("Retired diagnostic reference or hook: "+p)
if errors: raise SystemExit("\n".join(errors))
print("PASS: no retired opt-in probe files, source references or query hooks.")
