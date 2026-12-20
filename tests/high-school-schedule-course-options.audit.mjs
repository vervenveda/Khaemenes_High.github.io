import assert from "node:assert/strict";
import fs from "node:fs";

const shared=fs.readFileSync("grades/shared/high-school-schedule-page.js","utf8");
for(const grade of ["09","10","11","12"]){
  const html=fs.readFileSync(`grades/grade-${grade}/student-profile/schedule/index.html`,"utf8");
  assert.equal((html.match(/class="schedule-feature"/g)||[]).length,6,`Grade ${grade} must expose six dashboard features`);
  assert.equal((html.match(/data-schedule-dialog="options"/g)||[]).length,1,`Grade ${grade} Course Options feature missing`);
  assert.equal((html.match(/data-schedule-dialog="pins"/g)||[]).length,1,`Grade ${grade} My Class Pins feature missing`);
  assert.equal((html.match(/high-school-schedule-page\.js/g)||[]).length,1,`Grade ${grade} shared schedule authority missing`);
  assert.ok(shared.includes(`health-wellness/grade-${grade}/`),`Grade ${grade} Health & Wellness option missing`);
}
for(const marker of [
  '"09":["pre-algebra","algebra-1"]',
  '"10":["algebra-1","geometry"]',
  '"11":["geometry","algebra-2"]',
  '"12":["algebra-2"]'
]) assert.ok(shared.includes(marker),"math option mapping missing: "+marker);

assert.ok(shared.includes("World Language Pathways"),"language options missing");
assert.ok(shared.includes("Elective Directory"),"elective options missing");
assert.ok(shared.includes("Course Options"),"card-level course options missing");
assert.ok(shared.includes("does not by itself change placement, enrollment, mastery, grades, or credit"),"academic authority boundary missing");
assert.equal([...shared.matchAll(/(?:localStorage|sessionStorage)\.(?:setItem|removeItem|clear)\b/g)].length,0,"schedule options layer must remain read-only");

console.log("HIGH_SCHOOL_SCHEDULE_COURSE_OPTIONS=PASS");
