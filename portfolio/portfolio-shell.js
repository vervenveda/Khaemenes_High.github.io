/* Presentation only: keep existing portfolio nodes and their event listeners. */
(()=>{"use strict";
const main=document.querySelector(".portfolio-main"),dialog=document.getElementById("portfolioFeatureDialog");
if(!main||!dialog)return;
const $=id=>document.getElementById(id);
const groups=[
 ["portfolioStart","Start with Your Work"],
 ["addEvidence","Add Learning Evidence"],
 ["savedWork","My Saved Work"],
 ["homeschoolReport","Academic Progress & Transcript Preparation"],
 ["studentRecordsConnections","Student Records · Connection & Sync Readiness"],
 ["portfolioBackup","Print, Export & Review"],
 ["portfolioPractice","Independent Practice & Creative Evidence"]
];
for(const [id,label] of groups){
 const node=$(id);if(!node||node.parentElement.matches("details"))continue;
 const wrapper=document.createElement("details");wrapper.className="portfolio-disclosure"+(id==="homeschoolReport"?" portfolio-report-disclosure":"");
 const summary=document.createElement("summary");summary.textContent=label;
 node.before(wrapper);wrapper.append(summary,node);
}
const reveal=id=>{const node=$(id);if(!node)return;for(let p=node.parentElement;p;p=p.parentElement)if(p.tagName==="DETAILS")p.open=true;node.scrollIntoView({block:"start"});};
const features={
 work:["Learning Evidence","Choose a subject, add a reflection or project reference, and save your work to the selected learner's local portfolio.",[["Choose a starting category","portfolioStart"],["Add Learning Evidence","addEvidence"],["Independent Practice","portfolioPractice"]]],
 saved:["My Saved Work","Search existing entries, review subject coverage and manage your saved collection.",[["Review Saved Work","savedWork"]]],
 report:["Academic Reports","Review published course scores and completion evidence, then print or download the existing homeschool report. Certified grades and credits require evaluator review.",[["Open Academic Report","homeschoolReport"]]],
 records:["Records & Backups","Inspect record connections, save a local backup, or use the existing parent/teacher review doorway. Account Cloud synchronization is not commissioned.",[["Check Record Connections","studentRecordsConnections"],["Print & Export","portfolioBackup"]]]
};
let trigger=null;
document.querySelectorAll("[data-portfolio-feature]").forEach(btn=>btn.addEventListener("click",()=>{
 const feature=features[btn.dataset.portfolioFeature];if(!feature)return;trigger=btn;
 $("portfolioFeatureTitle").textContent=feature[0];$("portfolioFeatureCopy").textContent=feature[1];
 const links=$("portfolioFeatureLinks");links.replaceChildren();
 for(const [label,id] of feature[2]){const a=document.createElement("a");a.href="#"+id;a.textContent=label;a.addEventListener("click",e=>{e.preventDefault();dialog.close();location.hash=id;reveal(id);});links.append(a);}
 if(!dialog.open)dialog.showModal();
}));
$("portfolioFeatureClose").addEventListener("click",()=>dialog.close());
dialog.addEventListener("close",()=>trigger?.focus({preventScroll:true}));
document.addEventListener("click",e=>{const a=e.target.closest?.('a[href^="#"]');if(a){const id=a.getAttribute("href").slice(1);if(groups.some(x=>x[0]===id))reveal(id);}if(e.target.closest?.("[data-portfolio-subject]"))reveal("addEvidence");},true);
const openHash=()=>{const id=location.hash.slice(1);if(groups.some(x=>x[0]===id))reveal(id);};
window.addEventListener("hashchange",openHash);openHash();
let printState=[];
window.addEventListener("beforeprint",()=>{printState=[...main.querySelectorAll("details.portfolio-disclosure")].map(d=>[d,d.open]);for(const [d] of printState)d.open=true;});
window.addEventListener("afterprint",()=>{for(const [d,open] of printState)d.open=open;printState=[];});
})();