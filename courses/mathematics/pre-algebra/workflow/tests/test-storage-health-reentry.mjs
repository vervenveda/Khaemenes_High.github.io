import assert from "node:assert/strict";import vm from "node:vm";import {readFile} from "node:fs/promises";
const code=await readFile(new URL("../../../assets/math-storage-health-v2.js",import.meta.url),"utf8");
const listeners=new Map();let reads=0,renders=0,mounted=false;
const box={style:{},setAttribute(){},append(){},set innerHTML(v){renders++}};
const document={readyState:"complete",getElementById:()=>mounted?box:null,createElement:tag=>tag==="section"?box:{style:{},addEventListener(){}},querySelector:()=>({prepend(){mounted=true}})};
const fire=()=>{for(const f of listeners.get("khaemenes-math-storage-state")||[])f()};
const window={addEventListener(n,f){const a=listeners.get(n)||[];a.push(f);listeners.set(n,a)},KhaemenesMathStorageAdapter:{status:()=>({available:true,verified:true,persisted:true})},KhaemenesMathLearnerRecord:{course:"pre-algebra",learner(){if(++reads>20)throw Error("recursive storage read");fire();return {verified:true}}}};
vm.runInNewContext(code,{window,document,navigator:{onLine:true}});fire();assert.equal(reads,2);assert.equal(renders,2);console.log("PASS storage-health synchronous reentry regression");
