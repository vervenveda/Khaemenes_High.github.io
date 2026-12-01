import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const source=readFileSync(new URL('../courses/mathematics/pre-algebra/units/unit-00/assets/refresher-engine.js',import.meta.url),'utf8');
new Function(source);
const start=source.indexOf('function numericResponse('),end=source.indexOf('function update()');
assert.ok(start>=0&&end>start);
const scoreSource=source.slice(start,end);

const checks=[
 ["",0,false],["   ",0,false],["\t\n",0,false],[undefined,0,false],["NaN",0,false],["Infinity",0,false],["0x0",0,false],["0b0",0,false],["0o0",0,false],["0",0,true],["-0",0,true],["+0.0",0,true],[" 0 ",0,true],["−3",-3,true],["-3",-3,true],[".5",0.5,true],["1e-3",.001,true],["1e999",0,false],["2",3,false],["2.009",2,true],["2.02",2,false],["",4,false],["1/2",.5,false]
];
function run(list,values,bucket="practice",prior=85){
 const record={practice:{attempts:[],best:prior},quiz:{attempts:[],best:prior}};
 let saves=0;const fields=new Map();
 for(let i=0;i<values.length;i++){if(values[i]!==undefined)fields.set("#p"+i,{value:values[i]});fields.set("#pf"+i,{className:"",textContent:""});}
 const evaluate=new Function("$","rec","save",scoreSource+"return score;");
 const score=evaluate(key=>fields.get(key),record,()=>saves++);
 const result=score(list,"p",bucket);
 assert.equal(saves,1);assert.equal(record[bucket].attempts.length,1);assert.equal(record[bucket].latest,result.percent);
 assert.equal(record[bucket].best,Math.max(prior,result.percent));
 assert.equal(record[bucket==="practice"?"quiz":"practice"].attempts.length,0);
 return {result,fields,record};
}
for(const bucket of ["practice","quiz"]){
 for(const [raw,answer,correct] of checks){
  const {result,fields}=run([{answer,explanation:"Review the calculation."}],[raw],bucket);
  assert.equal(result.score,correct?1:0,JSON.stringify({bucket,raw,answer}));
  assert.equal(fields.get("#pf0").className,correct?"feedback good":"feedback bad");
 }
 for(const size of [20,10]){
  const questions=Array.from({length:size},()=>({answer:0,explanation:"Zero is the result."}));
  const blank=run(questions,Array(size).fill(""),bucket,0);assert.equal(blank.result.percent,0);assert.equal(blank.record[bucket].best,0);
  const at80=run(questions,Array.from({length:size},(_,i)=>i<size*.8?"0":""),bucket,0);assert.equal(at80.result.percent,80);
  const below=run(questions,Array.from({length:size},(_,i)=>i<size*.8-1?"0":""),bucket,0);assert.ok(below.result.percent<80);
 }
}
console.log("Blank/invalid answer, genuine zero, signed numbers, tolerance, 80% boundary and prior-best preservation checks passed.");
