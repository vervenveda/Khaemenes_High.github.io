"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const root=path.resolve(__dirname,".."),base="courses/science/integrated-science-9/units/unit-03/";
const html=fs.readFileSync(path.join(root,base,"index.html"),"utf8"),css=fs.readFileSync(path.join(root,base,"unit03-vnv-ka-blueprint-v1.css"),"utf8"),js=fs.readFileSync(path.join(root,base,"unit03.js"),"utf8");
const count=text=>html.split(text).length-1;
assert.equal(count('href="unit03-vnv-ka-blueprint-v1.css"'),1);
assert.match(html,/<body[^>]*class="[^"]*\bka-science9-u03\b[^"]*"/,"Unit 03 blueprint class retained");
assert.equal(count('class="ka-unit-section-links"'),1,"Canonical unit quick-link navigation retained");
assert.equal(count('class="academy-eyebrow">Khaemenes Academy'),1);
assert.equal(count('class="requirement" data-requirement='),23,"All 23 mastery requirements are required");
assert.equal((html.match(/href="lessons\/day-\d\d\.html"/g)||[]).length,16,"Fifteen daily lesson links and one launch are expected");
for(const x of ["homeostasis-simulator.html","circulation-pathway.html","exercise-response-lab.html","feedback-laboratory.html","systems-case-study.html","mastery-quiz.html","unit-assessment.html","student-record.html"])assert.ok(html.includes('href="'+x+'"'),x+" must be retained");
for(const id of ["unitCompletionStatus","unitProgressFill","unitProgressCount","unitProgressPercent","exportUnitRecord"])assert.equal(count('id="'+id+'"'),1,id+" remains unique");
// The canonical shell has no required local toggle. Preserve the theme layer,
 // saved preference/system fallback and optional control without adding legacy chrome.
assert.ok(count('id="themeToggle"')<=1,"No duplicate local theme controls");
assert.ok(js.includes("science-theme-loader.js")&&js.includes("data-science-theme-loader"),"Shared Science 9 theme loader retained");
assert.ok(js.includes('document.documentElement.dataset.theme=v')&&js.includes('localStorage.getItem(THEME)')&&js.includes('prefers-color-scheme: light'),"Saved and system theme preference retained");
const themeLoader=fs.readFileSync(path.join(root,"courses/science/integrated-science-9/science-theme-loader.js"),"utf8");
assert.ok(themeLoader.includes("science-theme.css")&&themeLoader.includes("data-science-theme-layer"),"Canonical shared theme stylesheet mounted");
assert.ok(js.includes("science9-academy-shell-v1.js"),"Canonical Academy shell retained");
assert.ok(css.includes("background:#243038!important"),"Charcoal hero");
assert.ok(css.includes("background:#fffdf8!important"),"Parchment cards");
assert.ok(css.includes("max-width:1120px!important"),"Centered layout");
assert.ok(css.includes("font-size:16px!important"),"Readable controls");
assert.ok(css.includes("@media(max-width:560px)"),"Mobile style");
assert.doesNotThrow(()=>new vm.Script(js,{filename:"unit03.js"}),"Unit 03 student record and learning script parses");
assert.ok(html.includes('src="unit03.js"'),"Unit 03 engine still loads");
console.log("PASS Science 9 Unit 03: VNV/KA layout, all fifteen lessons, four biology labs, case study, 23 mastery requirements and protected records.");