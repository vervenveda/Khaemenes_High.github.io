"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const root=path.resolve(__dirname,".."),base="courses/science/integrated-science-9/units/unit-04/";
const html=fs.readFileSync(path.join(root,base,"index.html"),"utf8"),css=fs.readFileSync(path.join(root,base,"unit04-vnv-ka-blueprint-v1.css"),"utf8"),js=fs.readFileSync(path.join(root,base,"unit04.js"),"utf8");
const count=text=>html.split(text).length-1;
assert.equal(count('href="unit04-vnv-ka-blueprint-v1.css"'),1);
assert.match(html,/<body[^>]*class="[^"]*\bka-science9-u04\b[^"]*"/,"Unit 04 blueprint class retained");
assert.equal(count('class="ka-unit-section-links"'),1,"Canonical unit quick-link navigation retained");
assert.equal(count('class="academy-eyebrow">Khaemenes Academy'),1);
assert.equal(count('class="requirement" data-requirement='),23,"All 23 mastery requirements preserved");
assert.equal((html.match(/href="lessons\/day-\d\d\.html"/g)||[]).length,16,"Fifteen lessons and Day 1 launch preserved");
for(const x of ["cell-cycle-laboratory.html","meiosis-laboratory.html","inheritance-probability-lab.html","variation-data-lab.html","genetics-case-study.html","mastery-quiz.html","unit-assessment.html","student-record.html"])assert.ok(html.includes('href="'+x+'"'),x+" route preserved");
for(const id of ["unitCompletionStatus","unitProgressFill","unitProgressCount","unitProgressPercent","exportUnitRecord"])assert.equal(count('id="'+id+'"'),1,id+" unique");
// LP04A retired the local header (including its legacy theme switch). The
// canonical shell now owns chrome; the approved Unit 04 palette is scoped.
assert.equal(count('data-canonical-header-owner="true"'),1,"One canonical chrome owner");
assert.equal(count('id="themeToggle"'),0,"Retired local theme control must not reappear");
assert.equal(count('vnv-header-autopopulate.js'),1,"Exactly one official header loader");
assert.equal(count('VNV_HEADER?.mount('),1,"Exactly one page-owned header mount");
assert.ok(js.includes("data-science9-academy-shell"),"Shared Academy shell fallback retained");
assert.ok(css.includes("background:#243038!important"),"Charcoal hero");
assert.ok(css.includes("background:#fffdf8!important"),"Parchment cards");
assert.ok(css.includes("max-width:1120px!important"),"Centered page");
assert.ok(css.includes("font-size:16px!important"),"Readable controls");
assert.ok(css.includes("@media(max-width:560px)"),"Responsive styles");
assert.doesNotThrow(()=>new vm.Script(js,{filename:"unit04.js"}),"Learner record engine parses");
assert.ok(html.includes('src="unit04.js"'),"Original Unit 04 engine remains loaded");
console.log("PASS Science 9 Unit 04: approved Academy design, all fifteen lessons, four genetics labs, case study, twenty-three mastery requirements and record links.");