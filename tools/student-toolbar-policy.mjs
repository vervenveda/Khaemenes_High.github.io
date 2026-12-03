import path from "node:path";

export const TOOLBAR_SRC="https://vervenveda.com/assets/vnv-ecosystem-toolbar.js";
export const TOOLBAR_TAG='<script src="'+TOOLBAR_SRC+'" defer data-vnv-ecosystem-toolbar="1"></script>';

export const sharedPattern=/course-entry-contract\.js|high-school-learning-context-v1\.js|high-department-landing-shell-v1\.js|career-professional-studies\/assets\/(?:career|assessment)\.js|(?:geometry|algebra-2)\/assets\/lesson-tools\.js|src=["'][^"']*\/assets\/lesson-tools\.js/i;
export const directPattern=/(?:vnv-ecosystem-toolbar|vnv-beta-link)\.js/i;

const nonStudentPath=/(^|\/)(?:teacher|teachers|teacher-resources|staff|admin|faculty|instructor|answer-keys?|answer_keys?|private|workflow|runtime-acceptance)(?:\/|$)/i;
const nonStudentFile=/(?:^|\/)(?:404|HIGH_SCHOOL_PROFILE_SNIPPET|[^/]*(?:teacher[-_ ]?guide|answer[-_ ]?key|solutions?[-_ ]?key)[^/]*)\.html$/i;

export function isStudentFacing(rel,html=""){
  const page=String(rel||"").replaceAll(path.sep,"/");
  if(!/\.html$/i.test(page))return false;
  if(/KHAEMENES_(?:WEEK|VERSION)_COMPAT_REDIRECT/.test(html))return false;
  // Explicit non-instructional boundaries: do not mount learner chrome on
  // static inspection specimens, redirect-only aliases, or offline recovery.
  if(/^courses\/mathematics\/algebra-1\/units\/unit-01\/inspection\/lesson-0[1-6]-blueprint\.html$/i.test(page)
    && /<meta\b[^>]*name=["']robots["'][^>]*content=["']noindex["']/i.test(html)
    && /<title[^>]*>[^<]*Blueprint inspection only<\/title>/i.test(html)
    && !/<script\b[^>]*\bsrc\s*=/i.test(html))return false;
  if(page==="courses/electives/fine-arts-visual-studio/index.html"
    && /<meta\b[^>]*http-equiv=["']refresh["'][^>]*content=["']0;\s*url=\.\.\/art-101\/["']/i.test(html)
    && /<link\b[^>]*rel=["']canonical["'][^>]*href=["']\.\.\/art-101\/["']/i.test(html)
    && !/<script\b/i.test(html))return false;
  if(page==="courses/electives/career-professional-studies/offline.html"
    && /<title>Career Studies · Offline<\/title>/i.test(html)
    && !/<script\b/i.test(html)
    && ["lessons/index.html","portfolio/index.html","index.html"].every(href=>html.includes('href="'+href+'"')))return false;
  if(nonStudentPath.test(page)||nonStudentFile.test(page))return false;
  if(/data-student-facing=["']false["']/i.test(html))return false;
  const title=(html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]||"").replace(/<[^>]+>/g," ").trim();
  if(/\b(?:teacher(?:'s)?|instructor|faculty|answer key|solutions key)\b/i.test(title))return false;
  return true;
}

export function toolbarStatus(html,rel=""){
  if(directPattern.test(html))return "direct";
  if(sharedPattern.test(html))return "shared";
  const page=String(rel||"").replaceAll(path.sep,"/");
  if(/^courses\/electives\/career-professional-studies\//i.test(page)&&/src=["'][^"']*assets\/(?:career|assessment)\.js/i.test(html))return "shared";
  return "uncovered";
}

export function injectToolbar(html){
  if(directPattern.test(html)||sharedPattern.test(html))return html;
  if(/<\/body>/i.test(html))return html.replace(/<\/body>/i,TOOLBAR_TAG+"\n</body>");
  if(/<\/html>/i.test(html))return html.replace(/<\/html>/i,TOOLBAR_TAG+"\n</html>");
  return html+"\n"+TOOLBAR_TAG+"\n";
}
