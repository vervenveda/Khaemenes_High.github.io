// Geometry has 13 official units and one distinct advisory preparation route.
const OFFICIAL=Array.from({length:13},(_,i)=>i+1);
const route=n=>`units/unit-${String(n).padStart(2,"0")}/index.html`;
export const PREPARATION_INDEX=route(0);

export function validateUnitInventory(paths,courseData,courseMap){
  const errors=[];
  const expected=new Set([PREPARATION_INDEX,...OFFICIAL.map(route)]);
  const indexes=paths.filter(p=>/^units\/unit-[^/]+\/index\.html$/i.test(p));
  const seen=new Set(indexes);
  for(const p of expected)if(!seen.has(p))errors.push("missing "+(p===PREPARATION_INDEX?"advisory readiness":"official unit")+" index: "+p);
  for(const p of seen)if(!expected.has(p))errors.push("unexpected unit index: "+p);
  if(seen.size!==indexes.length)errors.push("duplicate unit index routes");
  for(const [label,source] of [["course-data",courseData],["course-map",courseMap]]){
    const ids=Array.isArray(source?.units)?source.units.map(u=>u.number):[];
    if(ids.length!==OFFICIAL.length||!OFFICIAL.every(n=>ids.filter(id=>id===n).length===1)){
      errors.push(label+": expected exactly official units 01–13; Unit 00 is advisory only");
    }
    if(!Array.isArray(source?.units)||source.units.reduce((n,u)=>n+(Array.isArray(u.lessons)?u.lessons.length:0),0)!==90){
      errors.push(label+": expected 90 official lessons");
    }
  }
  return errors;
}
