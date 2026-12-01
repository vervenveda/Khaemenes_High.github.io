(()=>{"use strict";
if(!("serviceWorker" in navigator))return;
const script=document.currentScript;
if(!script)return;
const scope=new URL("./",script.src);
const status=document.getElementById("careerOfflineStatus");
function display(message){if(status)status.textContent=message}
async function inspect(){
 const registration=await navigator.serviceWorker.getRegistration(scope.href);
 const worker=registration?.active;
 if(!worker){display("Preparing offline course. Keep this page online until ready.");return}
 const channel=new MessageChannel();
 const timeout=setTimeout(()=>{channel.port1.close();display("Offline readiness not confirmed. Reconnect or reopen the course to check again.")},5000);
 channel.port1.onmessage=event=>{
  clearTimeout(timeout);channel.port1.close();
  const result=event.data;
  display(result?.ready&&navigator.serviceWorker.controller===worker?"Offline course ready: "+result.cached+"/"+result.total+" resources cached on this device.":"Offline readiness not confirmed. Keep the course online and reopen after the update.");
 };
 worker.postMessage({type:"CAREER_OFFLINE_STATUS"},[channel.port2]);
}
async function start(){
 try{
  display("Preparing offline course. Keep this page online until ready.");
  const registration=await navigator.serviceWorker.register(new URL("service-worker.js",scope).href,{scope:scope.pathname});
  const watch=worker=>worker?.addEventListener("statechange",()=>{if(worker.state==="activated")inspect().catch(()=>display("Offline readiness not confirmed."));if(worker.state==="redundant")display("Offline update did not finish. Reconnect and reopen the course.")});
  watch(registration.installing);
  registration.addEventListener("updatefound",()=>watch(registration.installing));
  if(registration.waiting){display("Offline update prepared. Close other course tabs and reopen to activate.");return}
  await inspect();
 }catch{display("Offline setup unavailable. Reconnect and reopen the course.")}
}
navigator.serviceWorker.addEventListener("controllerchange",()=>inspect().catch(()=>display("Offline readiness not confirmed.")));
window.addEventListener("load",start,{once:true});
})();
