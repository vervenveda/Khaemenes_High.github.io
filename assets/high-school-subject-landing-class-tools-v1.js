(()=>{"use strict";
if(window.__KHAE_HIGH_SUBJECT_LANDING_TOOLS_V1__)return;
window.__KHAE_HIGH_SUBJECT_LANDING_TOOLS_V1__=true;
const ROOT="https://vervenveda.com/Khaemenes_High.github.io/";
const parts=location.pathname.split("/").filter(Boolean);
const subject=(parts[2]||"courses").toLowerCase();
const electiveCourse=(parts[3]||"").toLowerCase();
const labels={
 "mathematics":"Mathematics","language-arts":"Language Arts","science":"Science",
 "social-studies":"Social Studies","physical-education":"Physical Education","electives":"Electives","courses":"Courses",
 "art-101":"Art 101","art-201":"Art 201","career-professional-studies":"Career Studies","computing-digital-technology":"Computing","fine-arts-visual-studio":"Fine Arts","health-wellness-human-development":"Health & Wellness","music-music-theory":"Music","psychology-101":"Psychology","world-languages-linguistics":"Languages"
};
function ensureTranslatorPanel(root){
 let panel=root?.querySelector("[data-vct-translator-panel]");
 if(panel)return panel;
 panel=document.createElement("div");panel.className="vct-pop";
 panel.setAttribute("data-vct-translator-panel","");panel.hidden=true;
 panel.innerHTML='<h2>Translate</h2><p>Choose the interface language for this High School subject page.</p><div data-vnv-language-mount></div>';
 root?.querySelector("#vnvClassToolsPanel")?.append(panel);
 return panel;
}
function focusHeaderTranslator(){
 const slot=document.querySelector("#vnvHeaderAutoPopulate [data-vnv-language-slot]");
 const switcher=document.getElementById("vnv-language-switch");
 if(!slot)return false;
 if(switcher){
  if(switcher.parentElement!==slot)slot.append(switcher);
  switcher.querySelector("select")?.focus();
 }
 return true;
}
function moveTranslator(panel){
 if(document.querySelector('#vnvHeaderAutoPopulate [data-vnv-language-slot]'))return;
 if(document.body?.dataset.electiveLanding==="v1")return;
 const mount=panel?.querySelector("[data-vnv-language-mount]");
 const switcher=document.getElementById("vnv-language-switch");
 if(mount&&switcher&&switcher.parentElement!==mount)mount.append(switcher);
 document.getElementById("vnv-language-rail")?.remove();
}
function openTranslator({root}){
 root.querySelectorAll(".vct-pop").forEach(p=>p.hidden=true);
 if(focusHeaderTranslator())return;
 const panel=ensureTranslatorPanel(root);if(!panel)return;
 moveTranslator(panel);panel.hidden=false;window.VNVLanguage?.refresh?.();
}
window.KhaemenesClassToolsConfigV1=Object.freeze({
 id:"high-school-subject-landings",
 match:()=>/\/Khaemenes_High\.github\.io\/courses\/(?:index\.html)?$/i.test(location.pathname)||
   /\/Khaemenes_High\.github\.io\/courses\/(mathematics|language-arts|science|social-studies|physical-education|electives)\/(?:index\.html)?$/i.test(location.pathname)||
   /\/Khaemenes_High\.github\.io\/courses\/electives\/(art-101|art-201|career-professional-studies|computing-digital-technology|fine-arts-visual-studio|health-wellness-human-development|music-music-theory|psychology-101|world-languages-linguistics)\/(?:index\.html)?$/i.test(location.pathname),
 toggleLabel:"Tools",ariaLabel:(labels[subject]||"High School")+" tools",
 tools:(subject==="language-arts"&&parts.length<=4&&(parts.length===3||parts[3]==="index.html")?[
 {type:"link",label:"Student",sub:"Learner profile",href:ROOT+"#student-portal"},
 {type:"link",label:"Courses",sub:"Course catalog",href:ROOT+"courses/language-arts/#ela-catalog"},
 {type:"link",label:"Writing",sub:"Writing and research tools",href:ROOT+"courses/language-arts/#tools"},
 {type:"link",label:"Standards",sub:"Standards and teacher resources",href:ROOT+"courses/language-arts/#standards"},
 {type:"link",label:"Planning",sub:"Assessment and academic planning",href:ROOT+"courses/language-arts/#ela-assessments"},
 {type:"action",label:"Translate",sub:"Change language",action:"translate"}
 ]:(subject==="science"||subject==="social-studies")&&parts.length<=4&&(parts.length===3||parts[3]==="index.html")?[
 {type:"link",label:"Student",sub:"Learner profile",href:ROOT+"#student-portal"},
 {type:"link",label:"Courses",sub:"Course catalog",href:ROOT+"courses/"+subject+"/#"+(subject==="science"?"science-catalog":"social-catalog")},
 {type:"link",label:subject==="science"?"Labs":"Inquiry",sub:"Academic pathways",href:ROOT+"courses/"+subject+"/#"+(subject==="science"?"science-labs":"social-inquiry")},
 {type:"link",label:subject==="science"?"Assess":"Research",sub:"Learning resources",href:ROOT+"courses/"+subject+"/#"+(subject==="science"?"science-assessments":"social-tools")},
 {type:"link",label:"Planning",sub:"Academic planning",href:ROOT+"courses/"+subject+"/#"+(subject==="science"?"science-planning":"social-records")},
 {type:"action",label:"Translate",sub:"Change language",action:"translate"}
 ]:document.body?.dataset.electiveLanding==="v1"?[
  {type:"link",label:"Student",sub:"Learner profile",href:ROOT+"#student-portal"},
  {type:"link",label:"Courses",sub:"Course directory",href:ROOT+"courses/"},
  {type:"link",label:"Search",sub:"Search ecosystem",href:"https://vervenveda.com/PLERASearch.github.io/"},
  {type:"link",label:"Electives",sub:"Discovery Hall",href:ROOT+"courses/electives/"},
  {type:"link",label:"Parent",sub:"Family profile",href:"https://vervenveda.com/Khaemenes_Academy.github.io/family/"},
  {type:"link",label:"Enroll",sub:"Enrollment",href:"https://vervenveda.com/Khaemenes_Academy.github.io/family/enroll/"}
 ]:[
  {type:"link",label:"Student",sub:"Learner profile",href:ROOT+"#student-portal"},
  {type:"link",label:"Courses",sub:"Course directory",href:ROOT+"courses/"},
  {type:"link",label:"Search",sub:"Search ecosystem",href:"https://vervenveda.com/PLERASearch.github.io/"},
  {type:"action",label:"Translate",sub:"Change language",action:"translate"},
  {type:"link",label:"Parent",sub:"Family profile",href:"https://vervenveda.com/Khaemenes_Academy.github.io/family/"},
  {type:"link",label:"Enroll",sub:"Enrollment",href:"https://vervenveda.com/Khaemenes_Academy.github.io/family/enroll/"}
 ]),
 actions:{translate:openTranslator}
});
})();