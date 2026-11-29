import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {admission,best,validateMap,unitStates} from "../../assets/prealgebra-index2-contract.mjs";
const root=new URL("../../",import.meta.url);
const read=async p=>JSON.parse(await readFile(new URL(p,root),"utf8"));
const m=await read("course-map-v2.json"),maps=await Promise.all(m.units.map(u=>read(u.path+"unit-map.json")));
const profile={"learnerId":"synthetic"},p={"learner_id":"synthetic","course_id":"math-prealgebra","course_code":"KH-MATH-PA","assessment_id":"KH-MATH-PA-READINESS-GATEWAY","overall_percent":80,"strand_scores":{"number-foundations":80,"rational-proportional":80,"algebraic-reasoning":80},"route":"advance"};
// map parity
// no learner
// missing diagnostic
// identity mismatch
// ready threshold
// weak essential
// targeted refresh
// correction pending
// supported route
// legacy exit withheld
// missing scores not mastery
// all locked without admission
// initial lesson only
// unit gate
// below threshold stays locked
assert(validateMap(m,maps));assert.equal(admission(null,p),"learner");assert.equal(admission(profile,null),"diagnostic");assert.equal(admission(profile,{...p,learner_id:"other"}),"diagnostic");assert.equal(admission(profile,p),"ready");assert.equal(admission(profile,{...p,strand_scores:{...p.strand_scores,"number-foundations":60}}),"diagnostic");assert.equal(admission(profile,{...p,route:"advance_with_targeted_refresh"}),"ready");assert.equal(admission(profile,{...p,route:"unit_0_refresher"}),"corrections");assert.equal(admission(profile,{...p,route:"unit_0_refresher",correction_status:"complete"}),"unit0");assert.equal(admission(profile,{...p,route:"unit_0_refresher",correction_status:"complete"},{passed:true,best_percent:100}),"exit-review");assert.equal(best({percent:null}),-1);assert(unitStates(m,maps,()=>null,false).every(u=>!u.open));assert.equal(unitStates(m,maps,()=>null,true).flatMap(u=>u.lessons).filter(l=>l.accessible).length,1);assert(unitStates(m,maps,k=>k===maps[0].unit.progress_key?{lessonBestScores:Object.fromEntries(maps[0].lessons.map(l=>[l.id,80]))}:k==="khaemenes-prealgebra-u01-mastery-v1"?{best_percent:80}:null,true)[1].open);assert(!unitStates(m,maps,k=>k===maps[0].unit.progress_key?{lessonBestScores:Object.fromEntries(maps[0].lessons.map(l=>[l.id,79]))}:null,true)[1].open);console.log("15 preview contract checks passed");
