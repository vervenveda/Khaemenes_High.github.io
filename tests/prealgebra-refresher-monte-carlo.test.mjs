import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const source=readFileSync(new URL('../courses/mathematics/pre-algebra/units/unit-00/assets/refresher-engine.js',import.meta.url),'utf8');
new Function(source);
const api=new Function('round',source.slice(source.indexOf('function q('),source.indexOf('window.KhaeRefresher='))+'return {questionBank,selectForm,restoreForm,chooseActiveForm};')(n=>Math.round(n*1000)/1000);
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

const seen=new Set();let forms=0;for(let w=1;w<=6;w++)for(const bucket of ['practice','quiz']){const bank=api.questionBank(w,bucket);assert.equal(bank.length,bucket==='practice'?40:20);for(const q of bank){assert.ok(!seen.has(q.prompt),q.prompt);seen.add(q.prompt);assert.ok(Math.abs(q.answer-Math.round(solve(q.prompt)*1000)/1000)<1e-8,q.prompt);}for(let k=0;k<50;k++){const first=api.selectForm(bank),ids=first.map(q=>q.id),second=api.selectForm(bank,ids);assert.ok(second.every(q=>!ids.includes(q.id)));assert.deepEqual(api.restoreForm(bank,ids),first);assert.deepEqual(api.restoreForm(bank,second.map(q=>q.id)),second);assert.deepEqual(api.chooseActiveForm(bank,{activeForm:{version:'pa-u00-v2',ids}}),first);assert.equal(api.restoreForm(bank,Array(ids.length).fill(ids[0])),null);forms+=2;}}assert.equal(seen.size,360);console.log('360 accurate, distinct questions; '+forms+' balanced forms and refresh checks passed.');
