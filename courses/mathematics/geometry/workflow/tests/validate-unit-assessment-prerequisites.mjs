import fs from "node:fs";
import vm from "node:vm";
import assert from "node:assert/strict";
import {fileURLToPath} from "node:url";

const engine=fs.readFileSync(fileURLToPath(new URL("../../assets/unit-assessment-engine-v3.js",import.meta.url)),"utf8");
const counts=[0,6,7,7,6,7,8,7,8,7,7,7,7,6];
const weeks=[[],[1,2],[3,4,5],[6,7,8],[9,10],[11,12,13],[14,15,16,17],[19,20,21],[22,23,24],[25,26,27],[28,29],[30,31],[32,33,34],[35,36]];
const pad=n=>String(n).padStart(2,"0");
const A="khaemenes-geometry-assessment-records-v1",L="khaemenes-geometry-lesson-progress-v1",W="khaemenes-geometry-weekly-mastery-v2";
function state(unit){
 const data={[A]:{},[L]:{},[W]:{weeks:{}}};
 for(let u=1;u<=unit;u++){
  if(u<unit)data[A]["unit-"+pad(u)]={bestScore:80,mastery:true};
  for(let l=1;l<=counts[u];l++)data[L]["u"+pad(u)+"-l"+pad(l)]={bestScore:80,mastery:true,complete:true};
  for(const w of weeks[u])data[W].weeks[w]={best:80};
 }
 if(unit>=7)data[A].midterm={mastery:true,bestOverallScore:80,attempts:[{mastery_met:true,selected_response_percent:80,overall_percent:80,constructed_response:{review_complete:true,percent:80}}]};
 return data;
}
function launch(unit,data,{rejectWrite=false,answerCount=25}={}){
 const host={innerHTML:"",querySelectorAll:()=>[]},elements=new Map();
 const node=()=>({setAttribute(){},addEventListener(){},textContent:"",value:"Fixture",style:{},append(){},after(){},remove(){}});
 const element=id=>{
  if(id==="assessmentRoot")return host;
  if(!elements.has(id))elements.set(id,node());
  return elements.get(id);
 };
 let writes=0,directives=0;
 const window={GEO_ASSESSMENT_CONFIG:{recordKey:"unit-"+pad(unit),title:"Unit "+pad(unit),count:25,units:[unit],masteryTarget:80},
  GEOMETRY_QUESTIONS:Array.from({length:25},(_,i)=>({id:"fixture-"+i,unit,prompt:"Fixture "+i,options:["A","B"],answer:0})),
  KhaemenesMathHardeningLoader:true,KhaemenesMathAssessmentDirective:{show(){directives++}}};
 const document={getElementById:element,querySelector:s=>{if(s.includes("geometry-presentation-unifier-v1.js"))return {};if(s.includes(":checked")){const n=Number(s.match(/-q(\d+)/)?.[1]);return n<answerCount?{value:"0"}:null}return null},createElement:node,createTextNode:t=>t,readyState:"complete"};
 const localStorage={getItem:k=>JSON.stringify(data[k]??null),setItem(k,v){writes++;if(!rejectWrite)data[k]=JSON.parse(v)}};
 vm.runInNewContext(engine,{window,document,localStorage,console,location:{pathname:"/units/unit-"+pad(unit)+"/assessment/mastery-check.html"}},{timeout:2000});
 assert.equal(writes,0,"launch must not rewrite historical records");
 return {host,open:host.innerHTML.includes('id="submitAssessment"'),message:host.innerHTML,submit:()=>element("submitAssessment").onclick(),writes:()=>writes,directives:()=>directives,status:()=>element("assessmentMessage").textContent};
}
let checks=0;
function check(unit,data,expected,label){const result=launch(unit,data);assert.equal(result.open,expected,label);if(!expected)assert.match(result.message,/is locked/);checks++}
for(let unit=2;unit<=13;unit++)check(unit,state(unit),true,"complete valid evidence opens Unit "+unit);
let s=state(2);delete s[L]["u01-l06"];check(2,s,false,"prior unit summary cannot bypass missing prior lesson");
s=state(2);delete s[W].weeks[2];check(2,s,false,"prior unit summary cannot bypass missing prior week");
s=state(3);delete s[A]["unit-01"];check(3,s,false,"later unit cannot bypass an earlier unit");
for(const bad of [101,-1,"",true,null,"Infinity"]){
 s=state(2);s[A]["unit-01"]={bestScore:bad,mastery:true};check(2,s,false,"invalid prior unit grade "+bad);
 s=state(2);s[L]["u02-l01"]={bestScore:bad,mastery:true};check(2,s,false,"invalid current lesson grade "+bad);
 s=state(2);s[W].weeks[3]={best:bad,attempts:[{mastery_met:true}]};check(2,s,false,"invalid current weekly grade "+bad);
}
s=state(2);s[W].weeks[3]={attempts:[{mastery_met:true,score:80}]};check(2,s,true,"valid historical weekly attempt accepted");
s=state(2);s[W].weeks[3]={attempts:{mastery_met:true}};check(2,s,false,"malformed attempt history fails closed");
s=state(7);delete s[A].midterm;check(7,s,false,"Unit 07 requires reviewed midterm");
s=state(8);delete s[A].midterm;check(8,s,false,"later units also require reviewed midterm");
s=state(7);s[A].midterm.attempts[0].constructed_response.review_complete=false;check(7,s,false,"unreviewed midterm cannot open Unit 07");
s=state(7);s[A].midterm.attempts[0].constructed_response.percent=79;check(7,s,false,"sub-threshold constructed response cannot open Unit 07");
s=state(7);s[A].midterm.attempts[0].overall_percent=101;check(7,s,false,"invalid reviewed overall percent rejected");
s=state(2);let view=launch(2,s,{answerCount:24});view.submit();assert.equal(view.writes(),0);assert.match(view.status(),/Answer every/);
s=state(2);view=launch(2,s);delete s[W].weeks[2];view.submit();assert.equal(view.writes(),0);assert.match(view.host.innerHTML,/is locked/);
s=state(2);view=launch(2,s);view.submit();assert.equal(view.writes(),1);assert.equal(s[A]["unit-02"].bestScore,100);assert.equal(view.directives(),1);view.submit();assert.equal(view.writes(),1);
s=state(2);view=launch(2,s,{rejectWrite:true});view.submit();assert.equal(view.writes(),1);assert.equal(s[A]["unit-02"],undefined);assert.equal(view.directives(),0);assert.match(view.status(),/No mastery credit/);view.submit();assert.equal(view.writes(),1);
console.log("GEOMETRY_FORMAL_PREREQUISITES=PASS ("+checks+" launch cases + 4 submission cases)");
