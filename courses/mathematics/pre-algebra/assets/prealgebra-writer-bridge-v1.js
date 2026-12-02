/* Existing lesson writer bridge. Opt-in only; no automatic release.
 * A single registered port services the active learner/unit. Core and adapter
 * must use these operations instead of overwriting whole-record snapshots.
 */
(function(root){"use strict";
const fail=m=>{throw Error(m)};
let binding=null;
function install({port,transaction,unit,learner,lesson}){
 if(binding)fail("writer-bridge-already-installed");
 if(![1,2].includes(unit)||typeof learner!=="string"||!learner||typeof lesson!=="string"||!/^l0[1-8]$/.test(lesson)||(unit===1&&Number(lesson.slice(1))>6)||port?.owner?.()!==learner||port?.key!=="khaemenes-prealgebra-unit"+String(unit).padStart(2,"0")+"-progress-v1"||typeof port.patch!=="function"||typeof port.exclusive!=="function"||typeof port.read!=="function"||!["open","answer","clear","submit","fresh"].every(k=>typeof transaction?.[k]==="function"))fail("invalid-writer-binding");
 binding=Object.freeze({port,transaction,unit,learner,lesson});
 return binding;
}
function active(unit,lesson){
 return binding?.unit===Number(unit)&&binding.lesson===lesson?binding:null;
}
function requireBinding(unit,lesson){
 const b=active(unit,lesson);
 if(!b||b.port.owner()!==b.learner)fail("writer-identity-changed");
 return b;
}
async function patch(unit,lesson,field,value){
 const b=requireBinding(unit,lesson);
 const record=await b.port.patch(field,field==="pathway"?null:lesson,value);
 requireBinding(unit,lesson);
 return record;
}
async function read(unit,lesson){
 const b=requireBinding(unit,lesson);
 return b.port.exclusive(()=>{requireBinding(unit,lesson);return b.port.read()});
}
async function form(unit,lesson,action,...args){
 const b=requireBinding(unit,lesson);
 if(!["open","answer","clear","submit","fresh"].includes(action))fail("invalid-form-action");
 const result=await b.transaction[action](...args);
 requireBinding(unit,lesson);
 return result;
}
const api=Object.freeze({install,active,patch,read,form});
if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.KhaemenesPreAlgebraWriterBridge=api;
})(typeof globalThis!=="undefined"?globalThis:this);
