import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const source=readFileSync(new URL('../courses/mathematics/pre-algebra/units/unit-00/assets/refresher-engine.js',import.meta.url),'utf8');
function solve(prompt){
 const n=(prompt.match(/\d+(?:\.\d+)?/g)||[]).map(Number);
 const [a,b,c,d,e]=n;
 if(/^Evaluate \d+ \+ /.test(prompt))return a+b*c;
 if(/^Evaluate −/.test(prompt))return b-a;
 if(/^Find \|/.test(prompt))return Math.abs(-a-b);
 if(/^Evaluate \d+\^/.test(prompt))return Math.pow(a,b);
 if(/^Evaluate \(/.test(prompt))return (a-b)*c;
 if(/^Write .* as a decimal/.test(prompt))return a/b;
 if(/^Find \d+% of/.test(prompt))return b*a/100;
 if(/^If .*:.* = .*:x/.test(prompt))return c*b/a;
 if(/^A \$.* discounted/.test(prompt))return a*b/100;
 if(/^Which percent/.test(prompt))return a/b*100;
 if(/^Solve \d+x \+/.test(prompt))return (c-b)/a;
 if(/^Solve \d+\(x −/.test(prompt))return c/a+b;
 if(/^Evaluate \d+x/.test(prompt))return a*c+b;
 if(/^Solve x −/.test(prompt)){const m=prompt.match(/= (−|-)?(\d+)/);return a+Number(m[2])*(m[1]?-1:1)}
 if(/^Solve x\//.test(prompt))return a*b;
 if(/^For y =/.test(prompt))return a*c+b;
 if(/move 4 units right/.test(prompt))return a+c;
 if(/move 5 units down/.test(prompt))return b-c;
 if(/^A sequence starts/.test(prompt))return a+(c-1)*b;
 if(/^Find the rate of change/.test(prompt))return (d-b)/(c-a);
 if(/^Find the area of a rectangle/.test(prompt))return a*b;
 if(/^Find the perimeter/.test(prompt))return a+a+b+b;
 if(/^Find the area of a triangle/.test(prompt))return a*b/2;
 if(/^A scale drawing/.test(prompt))return b*c/a;
 if(/^Convert /.test(prompt))return a/100;
 if(/^Find the mean/.test(prompt))return n.reduce((s,x)=>s+x,0)/n.length;
 if(/^Find the median/.test(prompt))return n.sort((x,y)=>x-y)[Math.floor(n.length/2)];
 if(/^A bag has/.test(prompt))return a/(a+b);
 if(/successes occurred/.test(prompt))return a/b;
 if(/^For data/.test(prompt)){const freq=new Map();for(const x of n)freq.set(x,(freq.get(x)||0)+1);return [...freq].sort((x,y)=>y[1]-x[1])[0][0]}
 throw Error("Unrecognized question: "+prompt)
}


function verify(q,w){
 if(q.skill<5)return solve(q.prompt);
 const p=q.prompt,n=(p.match(/-?\d+(?:\.\d+)?/g)||[]).map(Number),[a,b,c,d]=n;
 switch(w){
 case 1:switch(q.skill){
 case 5:return Array.from({length:a},(_,i)=>i+1).filter(x=>a%x===0).length;
 case 6:return a*b;
 case 7:return Array.from({length:a-2},(_,i)=>i+2).some(x=>a%x===0)?2:1;
 case 8:return -a/b;
 case 9:return b-a;
 }break;
 case 2:switch(q.skill){
 case 5:return a/b+c/d;
 case 6:return (a/b)/(c/d);
 case 7:return a*b;
 case 8:return b/a;
 case 9:return a/b;
 }break;
 case 3:switch(q.skill){
 case 5:return a+b;
 case 6:return Math.floor(b/a);
 case 7:return Math.floor(-b/a);
 case 8:return -b;
 case 9:return (c-a)/b;
 }break;
 case 4:switch(q.skill){
 case 5:return a>0?(b>0?1:4):(b>0?2:3);
 case 6:return (d-b)/(c-a);
 case 7:return b-a*eSlope(n);
 case 8:return a+b*c;
 case 9:return -a+c;
 }break;
 case 5:switch(q.skill){
 case 5:return p.includes("edging")?1:2;
 case 6:return a/100;
 case 7:return a/b;
 case 8:return c/b;
 case 9:return a*b===c?1:2;
 }break;
 case 6:switch(q.skill){
 case 5:return (a+b+c+d)/4;
 case 6:return p.includes("selected only from chess club")?2:1;
 case 7:return p.includes("all students prefer art")?2:1;
 case 8:return (b+c)/2;
 case 9:return a+b+c;
 }break;
 }
 throw Error("Unrecognized supplementary question "+p);
}
function eSlope(n){return n[4];}

new Function(source);
const api=new Function("round",source.slice(source.indexOf("function q("),source.indexOf("window.KhaeRefresher="))+"return {questionBank,currentQuestionBank,selectForm,restoreForm,chooseActiveForm,initialBank,formVersion};")(n=>Math.round(n*1000)/1000);
const match=new Function(source.slice(source.indexOf("function numericResponse("),source.indexOf("function score("))+"return {numericResponse,answerMatches};")();
const seen=new Set(),legacy=new Set();let forms=0,migrations=0;
for(let w=1;w<=6;w++)for(const bucket of ["practice","quiz"])for(const q of api.questionBank(w,bucket))legacy.add(q.prompt);
for(let w=1;w<=6;w++)for(const bucket of ["practice","quiz"]){
 const bank=api.currentQuestionBank(w,bucket),old=api.questionBank(w,bucket),size=bucket==="practice"?20:10;
 assert.equal(bank.length,size*2);
 for(const q of bank){assert.ok(!seen.has(q.prompt)&&!legacy.has(q.prompt),q.prompt);seen.add(q.prompt);assert.equal(q.answer,Math.round(verify(q,w)*1000)/1000,q.prompt);assert.ok(match.answerMatches(q.answer,q));assert.ok(!match.answerMatches(q.answer+.001,q));assert.ok(!match.answerMatches(null,q));}
 for(let i=0;i<50;i++){
 const first=api.selectForm(bank),ids=first.map(q=>q.id),second=api.selectForm(bank,ids);
 assert.equal(first.length,size);assert.equal(new Set(first.map(q=>q.skill)).size,10);
 for(let skill=0;skill<10;skill++)assert.equal(first.filter(q=>q.skill===skill).length,size/10);
 assert.ok(second.every(q=>!ids.includes(q.id)));
 assert.deepEqual(api.restoreForm(bank,ids),first);
 assert.deepEqual(api.chooseActiveForm(bank,{activeForm:{version:"pa-u00-v3",ids}}),first);
 assert.equal(api.restoreForm(bank,Array(size).fill(ids[0])),null);forms+=2;
 }
 for(const graded of [false,true]){
 const prior=api.selectForm(old),ids=prior.map(q=>q.id),state={activeForm:{version:"pa-u00-v2",ids,graded},best:85};
 const restored=api.initialBank(w,bucket,state);assert.equal(api.formVersion(restored),"pa-u00-v2");assert.deepEqual(api.chooseActiveForm(restored,state),prior);
 assert.equal(state.best,85);assert.equal(state.activeForm.graded,graded);
 assert.ok(api.selectForm(bank,ids).every(q=>!ids.includes(q.id)));migrations++;
 }
}
assert.equal(seen.size,360);
assert.ok(match.answerMatches(2.009,{id:"pa-u00-v2-w1-practice-1",answer:2}));
assert.ok(!match.answerMatches(2.009,{id:"pa-u00-v3-w1-practice-1",answer:2}));
assert.ok(match.answerMatches(.333,{id:"pa-u00-v3-w2-practice-1",answer:.333}));
assert.ok(!match.answerMatches(.334,{id:"pa-u00-v3-w2-practice-1",answer:.333}));
for(const raw of [""," ","NaN","Infinity","0x0"])assert.equal(match.numericResponse(raw),null);
console.log("360 v3 answer keys; "+forms+" balanced forms; "+migrations+" legacy restoration cases; strict numeric scoring.");
