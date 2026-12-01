import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const source=readFileSync(new URL('../courses/mathematics/pre-algebra/units/unit-00/assets/refresher-engine.js',import.meta.url),'utf8');
const start=source.indexOf('function q('),end=source.indexOf('window.KhaeRefresher=');
assert.ok(start>=0&&end>start);new Function(source);
const make=new Function('round',source.slice(start,end)+'return make;')(n=>Math.round(n*1000)/1000);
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
const seen=new Set();
for(let w=1;w<=6;w++){const practice=make(w,20,0),quiz=make(w,10,40);assert.equal(practice.length,20);assert.equal(quiz.length,10);for(const q of [...practice,...quiz]){assert.ok(!seen.has(q.prompt),q.prompt);seen.add(q.prompt);assert.ok(q.explanation);assert.ok(Math.abs(q.answer-Math.round(solve(q.prompt)*1000)/1000)<1e-8,q.prompt);}}
assert.equal(seen.size,180);console.log('180 distinct preparatory questions; all answer keys verified from displayed prompts.');
