"""Read-only inventory of candidate retired files; no deletion or orphan certification."""
import json, re, subprocess
from pathlib import Path
root=Path(__file__).resolve().parent.parent
paths=subprocess.check_output(["git","ls-files","-z"],cwd=root).decode().split("\0")
paths=[p for p in paths if p]
candidates=[p for p in paths if re.search(r"/grade(?:09|10|11|12)-benchmark-v1\.css$|/index2\.html$|forensic-probe[^/]*\.js$",p,re.I)]
rows={p:{"path":p,"references":[],"identicalSibling":False} for p in candidates}
patterns={}
for p in candidates:
    name=Path(p).name
    patterns[p]=re.compile(re.escape(name),re.I)
    if name=="index2.html":
        sibling=root/Path(p).with_name("index.html")
        rows[p]["identicalSibling"]=sibling.is_file() and sibling.read_bytes()==(root/p).read_bytes()
for p in paths:
    if Path(p).suffix.lower() not in {".html",".js",".mjs",".cjs",".css",".json",".md",".yml",".yaml",".py",".txt",".xml",".webmanifest",".sh"}: continue
    try: s=(root/p).read_text(encoding="utf-8")
    except (OSError,UnicodeError) as e: raise RuntimeError(f"Unreadable tracked source {p}") from e
    for candidate,pattern in patterns.items():
        if p==candidate: continue
        for m in pattern.finditer(s):
            line=s.count("\n",0,m.start())+1
            start=s.rfind("\n",0,m.start())+1
            end=s.find("\n",m.end())
            snippet=s[start:end if end>=0 else len(s)].strip()[:350]
            rows[candidate]["references"].append({"file":p,"line":line,"excerpt":snippet})
out=root/"residual-proof";out.mkdir(exist_ok=True)
report={"scope":"Tracked source literal basename references; conservative overmatches for generic index2.html. Dynamic paths, external links, historical bookmarks and runtime consumers require separate review. Zero hits does not establish safe deletion.","trackedFiles":len(paths),"candidates":list(rows.values())}
(out/"inventory.json").write_text(json.dumps(report,indent=2)+"\n")
lines=["# Residual architecture inventory","",report["scope"],"","| Candidate | Literal hits | Identical index sibling |","|---|---:|---|"]
for p,row in rows.items(): lines.append(f"| {p} | {len(row['references'])} | {row['identicalSibling']} |")
(out/"inventory.md").write_text("\n".join(lines)+"\n")
print("\n".join(lines))
