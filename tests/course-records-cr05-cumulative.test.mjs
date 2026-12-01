import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Script} from 'node:vm';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const catalogue=read('courses/shared/high-school-eight-class.js');
const grades=['09','10','11','12'];
class Node {
 constructor(){this.children=[];this.style={};this.disabled=true;this.hidden=false;this.textContent=''}
 append(...ns){for(const n of ns)this.children.push(...(n.fragment?n.children:[n]))}
 replaceChildren(...ns){this.children=[];this.append(...ns)}
 setAttribute(){} addEventListener(){} querySelectorAll(){return []} click(){}
}
async function harness(g){
 const html=read('grades/grade-'+g+'/student-profile/grades/index.html');
 const code=html.match(/<script>\s*(\(\(\)=>\{\s*"use strict";[\s\S]*?)<\/script>/)[1];
 const nodes={},events={},downloads=[];let owner='A',grade=g,reads=0,fail=false;
 const navigator={onLine:true};
 const document={getElementById:id=>nodes[id]??=new Node(),createElement:()=>new Node(),createDocumentFragment:()=>Object.assign(new Node(),{fragment:true}),querySelectorAll:()=>[],addEventListener(){}};
 const raw=[{learnerId:'A',courseId:'english-'+Number(g),updatedAt:'2026-12-01T12:00:00Z',progress:{completed:3,total:10,percent:30},mastery:{best:90,threshold:80},assessments:[{id:'q',kind:'quiz',earned:8,possible:10}],evidence:{portfolioRecorded:true},privateExtra:'WITHHOLD'},{learnerId:'B',courseId:'english-'+Number(g),updatedAt:'2026-12-01T12:00:00Z',progress:{percent:99}}];
 const window={KhaemenesHighProfileGradeContext:{active:()=>({grade,learnerId:owner,nickname:'Synthetic'})},KhaemenesStudentProfileV2:{activeLearner:()=>({learnerId:owner})},KhaemenesCourseEntryContract:{readAcademyProfile:()=>({learnerId:owner})},KhaemenesHighCoursePins:{activeLearner:()=>owner,readLanguageChoices:()=>({}),readElectiveChoices:()=>({}),COURSE_META:{}},KhaemenesGrade09Courses:{mathPathway:()=>'algebra-1',getCourse:id=>({title:id,home:'https://vervenveda.com/course/'}),resolveContinueFor:async id=>{if(id==='algebra-1')throw Error('offline');return null},shouldRefreshForStorageKey:()=>false},KhaemenesLearningContinuation:{readLearner:()=>{reads++;if(fail)throw Error('read failed');return raw}},addEventListener:(n,f)=>{(events[n]??=[]).push(f)},print(){fire('beforeprint')}};
 function fire(n){for(const f of events[n]||[])f({key:'khaemenes_active_learner_v1'})}
 async function settle(){for(let i=0;i<200;i++)await Promise.resolve()}
 new Function('window','document','URL',catalogue)(window,document,URL);
 new Function('window','document','Blob','URL','setTimeout','clearTimeout','navigator',code)(window,document,class{constructor(parts){downloads.push(JSON.parse(parts[0]))}},{createObjectURL:()=>'blob:test',revokeObjectURL(){}},()=>1,()=>{},navigator);
 await settle();
 return {html,window,nodes,raw,downloads,fire,settle,navigator,reads:()=>reads,fail:v=>fail=v,grade:v=>grade=v,owner:v=>owner=v,exportControl:nodes[g==='09'?'exportGrades':'g'+g+'ExportReport'],printControl:nodes[g==='09'?'printGrades':'recordsPrint'],cards:nodes[g==='09'?'gradeReportDoors':'g'+g+'GradeCards']};
}
for(const g of grades)test('Grade '+g+' cumulative records regression',async()=>{
 const h=await harness(g),e=h.exportControl,p=h.printControl;
 assert.equal(h.cards.children.length,8);
 assert.equal(e.disabled,false);assert.equal(e.onclick(),true);
 const report=h.downloads[0],rows=report.classes||report.courses;
 assert.equal(report.reportVersion,2);assert.equal(rows.length,8);
 assert.equal(rows.find(x=>x.courseId==='english-'+Number(g)).record.assessmentAverage,80);
 assert.ok(!JSON.stringify(report).includes('WITHHOLD'));
 assert.equal(p.onclick(),true);assert.equal(h.nodes.recordsPrintReport.children.length,12);
 h.fire('afterprint');assert.equal(h.nodes.recordsPrintReport.children.length,0);
 let reads=h.reads();h.fire('focus');h.fire('online');h.fire('pageshow');await h.settle();assert.equal(h.reads()-reads,1);
 h.raw[0].progress={completed:4,total:10,percent:40};assert.equal(e.onclick(),false);await h.settle();assert.equal(e.onclick(),true);
 h.fail(true);h.fire('beforeprint');assert.equal(h.nodes.recordsPrintReport.children.length,1);assert.equal(e.onclick(),false);await h.settle();assert.equal(e.disabled,true);
 h.fail(false);h.nodes.recordsRetry.onclick();await h.settle();assert.equal(e.disabled,false);
 h.navigator.onLine=false;h.fire('offline');await h.settle();assert.equal(e.disabled,false);
 const saved=h.window.KhaemenesHighEightClass;delete h.window.KhaemenesHighEightClass;h.fire('offline');await h.settle();assert.equal(e.disabled,true);
 h.window.KhaemenesHighEightClass=saved;h.fire('online');await h.settle();assert.equal(e.disabled,false);
 h.grade('08');h.fire('focus');assert.equal(h.cards.children.length,0);assert.equal(e.disabled,true);await h.settle();h.fire('beforeprint');assert.equal(h.nodes.recordsPrintReport.children.length,1);
 const ids=[...h.html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length);
 for(const m of h.html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g))if(m[1].trim())new Script(m[1]);
});

for(const g of grades)test('Grade '+g+' single owner and A-B-A learner switch',async()=>{
 const h=await harness(g),e=h.exportControl,p=h.printControl;
 assert.doesNotMatch(h.html,/high-profile-room-boundary\.js/);
 assert.equal(h.cards.children.length,8);
 h.owner('B');h.fire('khaemenes-family-changed');
 assert.equal(h.cards.children.length,0);assert.equal(e.disabled,true);assert.equal(p.disabled,true);
 await h.settle();assert.equal(h.cards.children.length,8);assert.equal(e.disabled,false);
 assert.equal(e.onclick(),true);
 let report=h.downloads.at(-1),rows=report.classes||report.courses;
 assert.equal(report.learner.learnerId,'B');
 assert.equal(rows.find(x=>x.courseId==='english-'+Number(g)).record.assessmentAverage,null);
 assert.equal(p.onclick(),true);h.fire('afterprint');
 h.owner('A');h.fire('khaemenes-student-profile-changed');
 assert.equal(h.cards.children.length,0);assert.equal(e.disabled,true);
 await h.settle();assert.equal(h.cards.children.length,8);assert.equal(e.onclick(),true);
 report=h.downloads.at(-1);rows=report.classes||report.courses;
 assert.equal(report.learner.learnerId,'A');
 assert.equal(rows.find(x=>x.courseId==='english-'+Number(g)).record.assessmentAverage,80);
});

test('CR-05B explicit numeric provenance and valid snapshot selection',()=>{
 const window={};new Function('window',catalogue)(window);
 const f=window.KhaemenesHighEightClass.academicEvidence,slot={id:'english-10'},base={learnerId:'A',courseId:'english-10',updatedAt:new Date().toISOString(),progress:{completed:0,total:10,percent:0},mastery:{best:0,threshold:80}};
 assert.equal(f(slot,'A',[base]).percent,null);
 assert.equal(f(slot,'A',[base]).completed,null);
 assert.equal(f(slot,'A',[base]).best,null);
 const explicit={...base,numericProvenance:'explicit-finite-v1'};
 assert.equal(f(slot,'A',[explicit]).percent,0);
 assert.equal(f(slot,'A',[explicit]).best,0);
 assert.equal(f(slot,'A',[{...explicit,updatedAt:'2099-01-01'}]).freshness,'unknown');
 assert.equal(f(slot,'A',[{...explicit,updatedAt:'bad'},{...explicit,courseId:'ela10'}]).percent,0);
 assert.equal(f(slot,'A',[{...explicit,stale:true}]).percent,null);
});
