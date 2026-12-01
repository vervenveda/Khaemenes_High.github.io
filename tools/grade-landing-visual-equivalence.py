"""Reproducible before/after screenshot proof for the Grade 9–12 consolidation."""
import argparse, functools, http.server, json, threading
from pathlib import Path
from PIL import Image, ImageChops
from playwright.sync_api import sync_playwright

ap = argparse.ArgumentParser()
ap.add_argument("--before", required=True)
ap.add_argument("--after", required=True)
ap.add_argument("--out", required=True)
args = ap.parse_args()
out = Path(args.out).resolve()
out.mkdir(parents=True, exist_ok=True)
class Handler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args): pass
def serve(root):
    server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Handler, directory=str(Path(root).resolve())))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    return server
servers = [serve(args.before), serve(args.after)]
viewports = {"desktop": (1440,900), "tablet-landscape": (1024,768), "tablet-portrait": (768,1024), "mobile": (390,844)}
report = []
geometry = """() => [...document.querySelectorAll('body, .hero, .hero-inner, .hero h1, .hero-actions, .front-grid, .front-card, .course-grid, .course-card, .support-grid, .support-card, .btn, footer')].map(el=>{const r=el.getBoundingClientRect(),s=getComputedStyle(el);return {tag:el.tagName,rect:[r.x,r.y,r.width,r.height],font:s.fontFamily,size:s.fontSize,weight:s.fontWeight,color:s.color,background:s.backgroundColor,display:s.display,gap:s.gap,padding:s.padding,radius:s.borderRadius}})"""
with sync_playwright() as p:
    browser = p.chromium.launch()
    for grade in ("09","10","11","12"):
        for label,(width,height) in viewports.items():
            name = f"grade-{grade}-{label}"
            case = {"grade":grade,"viewport":label,"width":width,"height":height}
            measurements = []
            for side,server in zip(("before","after"),servers):
                # CSS-only comparison deliberately disables JS and all remote resources.
                # This isolates the modified presentation layer from live ticker/feed variability.
                ctx = browser.new_context(viewport={"width":width,"height":height},device_scale_factor=1,java_script_enabled=False,service_workers="block",color_scheme="light",reduced_motion="reduce")
                page = ctx.new_page()
                failures=[]
                page.route("**/*", lambda route: route.continue_() if route.request.url.startswith(f"http://127.0.0.1:{server.server_port}/") else route.abort())
                page.on("response",lambda response: failures.append(response.url) if response.status>=400 and response.request.resource_type in ("stylesheet","document") else None)
                response=page.goto(f"http://127.0.0.1:{server.server_port}/grades/grade-{grade}/index.html",wait_until="load")
                if response is None or not response.ok: failures.append("navigation failed")
                page.evaluate("document.fonts.ready")
                if side=="after":
                    loaded=page.evaluate("""() => [...document.styleSheets].some(s=>s.href?.endsWith('/grades/shared/high-grade-landing-benchmark-v2.css') && s.cssRules.length>0)""")
                    if not loaded: failures.append("shared stylesheet not loaded")
                measurements.append({"geometry":page.evaluate(geometry),"scroll":[page.evaluate("document.documentElement.scrollWidth"),page.evaluate("document.documentElement.scrollHeight")],"failures":failures})
                page.screenshot(path=str(out/f"{name}-{side}.png"),full_page=True,animations="disabled",caret="hide")
                ctx.close()
            a=Image.open(out/f"{name}-before.png").convert("RGB")
            b=Image.open(out/f"{name}-after.png").convert("RGB")
            same_size=a.size==b.size
            canvas=(max(a.width,b.width),max(a.height,b.height))
            aa=Image.new("RGB",canvas); aa.paste(a,(0,0))
            bb=Image.new("RGB",canvas); bb.paste(b,(0,0))
            diff=ImageChops.difference(aa,bb)
            mask=ImageChops.lighter(ImageChops.lighter(*diff.split()[:2]),diff.split()[2])
            changed=canvas[0]*canvas[1]-mask.histogram()[0]
            diff.save(out/f"{name}-difference.png")
            case.update({"beforeSize":a.size,"afterSize":b.size,"changedPixels":changed,"totalPixels":canvas[0]*canvas[1],"geometryEqual":measurements[0]["geometry"]==measurements[1]["geometry"],"scrollEqual":measurements[0]["scroll"]==measurements[1]["scroll"],"errors":[m["failures"] for m in measurements]})
            case["pass"]=same_size and changed==0 and case["geometryEqual"] and case["scrollEqual"] and not any(case["errors"])
            report.append(case)
            print(json.dumps(case),flush=True)
    browser.close()
for server in servers: server.shutdown()
summary={"scope":"CSS-only browser rendering; JavaScript, remote VNV chrome and service workers excluded; not live production certification","cases":report,"passed":sum(c["pass"] for c in report),"total":len(report)}
(out/"report.json").write_text(json.dumps(summary,indent=2)+"\n")
rows=["# Grade landing visual equivalence", "", summary["scope"], "", "| Grade | Viewport | Changed pixels | Geometry equal | Result |","|---|---|---:|---|---|"]
for c in report: rows.append(f"| {c['grade']} | {c['viewport']} | {c['changedPixels']} | {c['geometryEqual']} | {'PASS' if c['pass'] else 'FAIL'} |")
rows.append(f"\n**{summary['passed']}/{summary['total']} passed.**")
(out/"report.md").write_text("\n".join(rows)+"\n")
print("\n".join(rows))
raise SystemExit(0 if summary["passed"]==summary["total"] else 1)
