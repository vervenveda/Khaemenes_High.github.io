import fs from "node:fs";
import vm from "node:vm";
import assert from "node:assert/strict";
const root=new URL("../",import.meta.url);
const entry=fs.readFileSync(new URL("../../shared/course-entry-contract.js",root),"utf8");
const activeKey="khaemenes_active_learner_v1",registryKey="khaemenes_family_registry_v1",A="Synthetic_A",B="Synthetic_B";
for(const unit of ["01","02","03","04"]){
  const file="units/unit-"+unit+"/unit"+unit+".js",source=fs.readFileSync(new URL(file,root),"utf8");
  const unitKey=id=>"kh_sci9_u"+unit+"_learner_v"+(unit==="04"?2:1)+":"+encodeURIComponent(id)+":khaemenes_science_u"+unit+"_v1";
  const rootKey=id=>"kh_sci9_learner_v1:"+id+":khaemenes_science_integrated9_v1";
  const key=unitKey(A),otherKey=unitKey(B),initial=JSON.stringify({completedPages:["day01"]});
  const memory=new Map([[activeKey,JSON.stringify(A)],[registryKey,JSON.stringify({learners:{[A]:{learnerId:A},[B]:{learnerId:B}}})],[key,initial],[otherKey,JSON.stringify({completedPages:["day09"]})],[rootKey(A),JSON.stringify({completedUnits:["u"+String(Number(unit)-1).padStart(2,"0")]})]]);
  const writes=[],alerts=[];
  const localStorage={getItem:k=>memory.get(k)??null,setItem:(k,v)=>{writes.push(k);memory.set(k,String(v))}};
  const sessionStorage={getItem:()=>null};
  function tab(){
    const events={};
    const document={documentElement:{dataset:{khaeCourseEntryMode:"identity-only"}},querySelector:s=>s.startsWith("script[")?{}:null,querySelectorAll:()=>[],addEventListener(){}};
    const window={localStorage,sessionStorage,location:new URL("https://synthetic.test/courses/science/integrated-science-9/units/unit-"+unit+"/"),addEventListener:(n,f)=>{events[n]=f},alert:m=>alerts.push(m)};
    const ctx=vm.createContext({window,document,localStorage,sessionStorage,location:window.location,URL});
    vm.runInContext(entry,ctx);vm.runInContext(source,ctx);
    const api=window["KhaemenesUnit"+unit],scope=window["KhaemenesScienceU"+unit+"Scope"];
    assert.equal(scope.key(),key,"production controller must bind exact learner");
    return {api,events};
  }
  const first=tab(),stale=tab(),staleEvent=tab(),otherBefore=memory.get(otherKey);
  assert.equal(first.api.loadState().completedPages.join(),"day01");
  first.api.saveState({completedPages:["day01","day02"]});
  const latest=memory.get(key),rootAfter=memory.get(rootKey(A)),writeCount=writes.length;
  assert.deepEqual(JSON.parse(latest).completedPages,["day01","day02"],"first tab should save");
  stale.api.saveState({completedPages:["day01","day03"]});
  assert.equal(memory.get(key),latest,"stale tab must not overwrite");
  assert.equal(memory.get(rootKey(A)),rootAfter,"stale tab cannot modify root progress");
  assert.equal(writes.length,writeCount,"stale tab must not write");
  assert.ok(alerts.length,"stale tab should notify learner");
  // Deliver the real storage event and verify that subsequent submission stays blocked.
  staleEvent.events.storage({key,newValue:latest});
  staleEvent.api.saveState({completedPages:["day01","day04"]});
  assert.equal(memory.get(key),latest,"storage-event stale tab must not overwrite");
  assert.equal(writes.length,writeCount,"storage-event stale tab must not write");
  assert.equal(memory.get(otherKey),otherBefore,"other learner must remain separate");
  console.log("PASS Unit "+unit+": two independent production controllers; first write succeeds, stale writes rejected, root and separate learner untouched");
}
