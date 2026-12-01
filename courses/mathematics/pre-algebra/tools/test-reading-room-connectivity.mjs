import fs from "node:fs";
const source=fs.readFileSync("courses/mathematics/pre-algebra/assets/prealgebra-lesson-engine-core-v2.js","utf8");
function check(source,lesson,hostMode){
 const nodes=new Map(),store=new Map();let checks=0;
 const eq=(a,b,m)=>{if(a!==b)throw Error(m+": "+a+" vs "+b);checks++};
 const node=(id,html="")=>{const n={innerHTML:html,textContent:html,childElementCount:html?1:0,value:"",dataset:{},setAttribute(){},removeAttribute(){},addEventListener(){}};nodes.set("#"+id,n);return n};
 for(const id of ["objectives","warmup","conceptGrid","exampleList","application","questionList","lessonStatus","submitPractice","reflection"])node(id);
 if(hostMode==="empty")node("readingSections");
 if(hostMode==="static")node("readingSections","<article>Preserve authored reading</article>");
 if(hostMode==="separate")node("reading","<article>Existing static reading</article>");
 const document={querySelector:k=>nodes.get(k)||null,querySelectorAll:()=>[],documentElement:{dataset:{}}};
 const window={LESSON_DATA:lesson,UNIT_MAP_FALLBACK:{unit:{number:2,progress_key:"fixture"},lessons:[{id:lesson.id,file:"lessons/example.html"}]}};
 const storage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)};
 new Function("window","document","localStorage","matchMedia","queueMicrotask",source)(window,document,storage,()=>({matches:false}),fn=>fn());
 const q=nodes.get("#questionList").innerHTML;eq((q.match(/<fieldset>/g)||[]).length,lesson.questions.length,"practice rendered");eq(nodes.get("#conceptGrid").innerHTML.includes(lesson.concepts[0].heading||lesson.concepts[0].title),true,"concept title");
 const warm=nodes.get("#warmup").innerHTML;
 if(Array.isArray(lesson.warmup)){eq((warm.match(/<li>/g)||[]).length,lesson.warmup.length,"array warmup")}
 else{eq(warm.includes("<details>"),true,"warmup answer disclosure");eq(warm.includes(lesson.warmup.prompt),true,"warmup prompt")}
 const host=nodes.get("#readingSections");
 if(hostMode==="static")eq(host.innerHTML,"<article>Preserve authored reading</article>","static host intact");
 if(hostMode==="separate")eq(nodes.get("#reading").innerHTML,"<article>Existing static reading</article>","static room intact");
 if(hostMode==="empty"){eq((host.innerHTML.match(/<article /g)||[]).length,lesson.reading_sections?.length||0,"reading cards");for(const item of lesson.reading_sections||[]){if(item.check)eq(host.innerHTML.includes(item.check),true,"checkpoint retained");if(item.takeaway)eq(host.innerHTML.includes(item.takeaway),true,"takeaway retained");if(item.body)eq(host.innerHTML.includes(item.body),true,"body retained")}}
 return checks;
}
const base={id:"l06",objectives:["Goal"],warmup:{prompt:"Warm prompt",answer:"Warm answer",explanation:"Warm reasoning"},concepts:[{title:"Signed change",body:"Concept"}],examples:[{problem:"Example",steps:["Step"],answer:"Answer"}],application:{title:"Application",body:"Apply"},pathways:{Core:"Study"},questions:Array.from({length:20},(_,i)=>({prompt:"Question "+i,options:["a","b","c","d"],answer:0,explanation:"Reason"})),reading_sections:[{heading:"Signed reading",body:"Body text",check:"Verify the sign"}]};
const later={...base,id:"l01",warmup:["First","Second"],concepts:[{heading:"Rational concept",body:"Concept"}],reading_sections:[{heading:"Reading",paragraphs:["Paragraph"],bullets:["Bullet"],takeaway:"Remember"}]};
let assertions=0,scenarios=0;
for(const lesson of [base,later,{...base,reading_sections:[]}])for(const mode of ["empty","static","separate","absent"]){assertions+=check(source,lesson,mode);scenarios++}


// Re-run the renderer against each actual Unit 02 lesson payload, not just fixtures.
const courseRoot="courses/mathematics/pre-algebra/";
const courseMap=JSON.parse(fs.readFileSync(courseRoot+"course-map-v2.json","utf8"));
function extractLesson(html){
 const marker=/window\.LESSON_DATA\s*=\s*/.exec(html);
 if(!marker)throw Error("missing lesson data");
 const start=marker.index+marker[0].length;
 let depth=0,quoted=false,escaped=false;
 for(let i=start;i<html.length;i++){
  const c=html[i];
  if(quoted){if(escaped)escaped=false;else if(c==="\\")escaped=true;else if(c==='"')quoted=false;continue;}
  if(c==='"')quoted=true;
  else if(c==="{")depth++;
  else if(c==="}"&&--depth===0)return JSON.parse(html.slice(start,i+1));
 }
 throw Error("malformed lesson data");
}
const unit=courseMap.units.find(x=>x.number===2);
if(!unit||unit.lessons.length!==8)throw Error("Unit 02 inventory mismatch");
for(const item of unit.lessons){
 const html=fs.readFileSync(courseRoot+item.source_path,"utf8"),lesson=extractLesson(html);
 if(lesson.questions.length!==20||lesson.mastery_threshold!==80)throw Error("Unexpected assessment contract: "+item.id);
 assertions+=check(source,lesson,"separate");scenarios++;
}

console.log("PREALGEBRA_READING_ROOM="+assertions+" assertions / "+scenarios+" scenarios PASS");
