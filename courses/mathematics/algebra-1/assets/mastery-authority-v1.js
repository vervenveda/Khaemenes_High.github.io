(()=>{
"use strict";
const authorityScript=typeof document!=="undefined"?document.currentScript:null;
function ensureResponsiveLayout(){
 if(typeof document==="undefined")return;
 if(document.querySelector('link[data-algebra1-responsive="v1"]'))return;
 const link=document.createElement("link");
 link.rel="stylesheet";
 link.href=new URL("responsive-layout-v1.css",authorityScript?.src||location.href).href;
 link.dataset.algebra1Responsive="v1";
 document.head.appendChild(link);
}
function ensureFocusedAssessment(){
 if(typeof document==="undefined"||typeof location==="undefined")return;
 const path=location.pathname.toLowerCase();
 const assessmentContext=/\/assessment\//.test(path)||document.body?.dataset?.mode==="mastery";
 if(!assessmentContext)return;
 if(window.KhaemenesAlgebra1FocusedAssessment||document.querySelector('script[data-algebra1-focused="v1"]'))return;
 const script=document.createElement("script");
 script.src=new URL("focused-assessment-v1.js",authorityScript?.src||location.href).href;
 script.async=false;
 script.dataset.algebra1Focused="v1";
 document.head.appendChild(script);
}
const previewReadOnly=typeof document!=="undefined"&&document.documentElement.dataset.mathEntrancePreview==="true";
if(typeof document!=="undefined"&&!previewReadOnly){ensureResponsiveLayout();setTimeout(ensureFocusedAssessment,0)}
const MASTERY=80;
const WEEKLY_KEY="khaemenes-algebra1-weekly-mastery-v2";
const MIDTERM_KEY="khaemenes-algebra1-midterm-result-v1";
const FINAL_KEY="khaemenes-algebra1-final-result-v1";
const safe=(key,fallback=null)=>{try{const contract=window.KhaemenesCourseEntryContract,profile=previewReadOnly?contract?.readAcademyProfile?.():null;const value=previewReadOnly?(profile?contract.readJSON(key,fallback,profile):fallback):JSON.parse(localStorage.getItem(key)||"null");return value&&typeof value==="object"?value:fallback}catch{return fallback}};
const numeric=value=>{if(value===null||value===undefined||value==="")return null;const n=Number(value);return Number.isFinite(n)&&n>=0&&n<=100?n:null};
const unitId=n=>String(Number(n)).padStart(2,"0");
const lessonId=(u,l)=>`u${unitId(u)}-l${String(Number(l)).padStart(2,"0")}`;
const dedicatedKey=n=>`khaemenes-algebra1-unit${unitId(n)}-a3-v1`;
const sharedKey=n=>`khaemenes-algebra1-unit${unitId(n)}-progress-v1`;
const WEEK_LESSONS={
 2:[[1,1],[1,2],[1,3]],3:[[1,4],[1,5],[1,6]],
 4:[[2,1],[2,2]],5:[[2,3],[2,4],[2,5]],6:[[2,6],[2,7]],
 7:[[3,1],[3,2]],8:[[3,3],[3,4],[3,5]],9:[[3,6],[3,7]],
 10:[[4,1],[4,2],[4,3]],11:[[4,4],[4,5],[4,6]],
 12:[[5,1],[5,2]],13:[[5,3],[5,4],[5,5]],14:[[5,6],[5,7]],
 15:[[6,1],[6,2]],16:[[6,3],[6,4]],17:[[6,5],[6,6]],18:[[6,7],[6,8]],
 19:[[7,1],[7,2],[7,3]],20:[[7,4],[7,5]],21:[[7,6],[7,7]],
 22:[[8,1],[8,2],[8,3]],23:[[8,4],[8,5],[8,6]],
 24:[[9,1],[9,2],[9,3]],25:[[9,4],[9,5]],26:[[9,6],[9,7]],
 27:[[10,1],[10,2]],28:[[10,3],[10,4]],29:[[10,5],[10,6]],30:[[10,7],[10,8]],
 31:[[11,1],[11,2],[11,3]],32:[[11,4],[11,5],[11,6]],
 33:[[12,1],[12,2],[12,3]],34:[[12,4],[12,5]],35:[[12,6],[12,7]],
 36:[[13,1],[13,2],[13,3],[13,4],[13,5]]
};
function unitRecords(n){return {dedicated:safe(dedicatedKey(n),null),shared:safe(sharedKey(n),null)}}
function unitEvidence(n){
 const unit=Number(n),records=unitRecords(unit),candidates=[];
 const dedicatedBest=numeric(records.dedicated?.best?.mastery);
 if(dedicatedBest!==null)candidates.push({source:"dedicated-a3",score:dedicatedBest,key:dedicatedKey(unit)});
 const sharedBest=numeric(records.shared?.scores?.mastery);
 if(sharedBest!==null)candidates.push({source:"shared-progress",score:sharedBest,key:sharedKey(unit)});
 candidates.sort((a,b)=>b.score-a.score);
 const best=candidates[0]||null;
 return {unit,threshold:MASTERY,mastery:!!best&&best.score>=MASTERY,best:best?.score??null,source:best?.source??null,key:best?.key??null,candidates};
}
function lessonEvidence(unitNumber,lessonNumber,lessonIdValue=null){
 const unit=Number(unitNumber),lesson=Number(lessonNumber),records=unitRecords(unit),candidates=[],id=lessonIdValue||lessonId(unit,lesson);
 const dedicated=numeric(records.dedicated?.best?.[`lesson-${lesson}`]);
 if(dedicated!==null)candidates.push({source:"dedicated-a3",score:dedicated,key:dedicatedKey(unit)});
 const shared=numeric(records.shared?.scores?.[id]);
 if(shared!==null)candidates.push({source:"shared-progress",score:shared,key:sharedKey(unit)});
 candidates.sort((a,b)=>b.score-a.score);
 const best=candidates[0]||null;
 return {unit,lesson,lesson_id:id,threshold:MASTERY,mastery:!!best&&best.score>=MASTERY,best:best?.score??null,source:best?.source??null,key:best?.key??null,candidates};
}
function weekLessonRefs(n){const week=Number(n);return (WEEK_LESSONS[week]||[]).map(([unit,lesson])=>({unit,lesson,lesson_id:lessonId(unit,lesson)}))}
function weekLessonEvidence(n){
 const week=Number(n),required=weekLessonRefs(week),evidence=required.map(ref=>({...ref,evidence:lessonEvidence(ref.unit,ref.lesson,ref.lesson_id)})),missing=evidence.filter(x=>!x.evidence.mastery);
 return {week,threshold:MASTERY,configured:week===1||required.length>0,mastery:week===1||(required.length>0&&missing.length===0),required,evidence,missing};
}
function weekEvidence(n){
 const week=Number(n),store=safe(WEEKLY_KEY,{weeks:{}}),record=store?.weeks?.[week]||store?.weeks?.[String(week)]||null,best=numeric(record?.best),attemptMastery=Array.isArray(record?.attempts)&&record.attempts.some(a=>{const s=numeric(a?.score??a?.percent??a?.overall_percent);return a?.mastery_met===true&&s!==null&&s>=MASTERY});
 return {week,threshold:MASTERY,mastery:(best!==null&&best>=MASTERY)||attemptMastery,best,source:WEEKLY_KEY};
}
const REVIEW_ROLES=new Set(["parent-guardian","teacher","program-evaluator","tutor-mentor"]);
function validEvaluatorReview(attempt){
 const review=attempt?.evaluator_review||{},name=String(review.reviewer_name||"").trim(),note=String(review.reviewer_note||"").trim(),id=String(review.review_id||"").trim(),role=String(review.reviewer_role||""),reviewedAt=Date.parse(String(review.reviewed_at||""));
 return attempt?.constructed_response?.review_complete===true
  &&review?.schema==="khaemenes-algebra1-evaluator-review-v1"
  &&review?.review_complete===true
  &&review?.attestation===true
  &&name.length>=2
  &&note.length>=12
  &&id.length>=8
  &&REVIEW_ROLES.has(role)
  &&Number.isFinite(reviewedAt);
}
function cumulativeEvidence(key){
 const record=safe(key,null),attempts=Array.isArray(record?.attempt_history)?record.attempt_history:[],masteryAttempts=attempts.filter(a=>a?.mastery===true&&!a?.legacy_selected_only),valid=masteryAttempts.filter(validEvaluatorReview),scores=valid.map(a=>numeric(a?.overall_percent)).filter(v=>v!==null),best=scores.length?Math.max(...scores):null;
 return {key,threshold:MASTERY,mastery:best!==null&&best>=MASTERY,best,reviewed_mastery_attempts:valid.length,rejected_unstructured_review_attempts:masteryAttempts.length-valid.length,evaluator_review_schema:"khaemenes-algebra1-evaluator-review-v1",evaluator_identity_required:true,evaluator_attestation_required:true};
}
function unitLessonRefs(unitNumber){
 const unit=Number(unitNumber),seen=new Set(),out=[];
 Object.values(WEEK_LESSONS).flat().forEach(ref=>{const [u,l]=ref||[];if(Number(u)!==unit)return;const id=lessonId(u,l);if(seen.has(id))return;seen.add(id);out.push({unit:Number(u),lesson:Number(l),lesson_id:id})});
 return out;
}
function unitWeekRefs(unitNumber){
 const unit=Number(unitNumber),out=[];
 Object.entries(WEEK_LESSONS).forEach(([week,refs])=>{if((refs||[]).some(ref=>Number(ref?.[0])===unit))out.push(Number(week))});
 return out;
}
function unitProgressionComplete(unitNumber){
 const unit=Number(unitNumber),lessons=unitLessonRefs(unit),weeks=unitWeekRefs(unit);
 return unitEvidence(unit).mastery&&lessons.length>0&&lessons.every(ref=>lessonEvidence(ref.unit,ref.lesson,ref.lesson_id).mastery)&&weeks.length>0&&weeks.every(w=>weekEvidence(w).mastery);
}
function allUnitsMastered(first=1,last=13){for(let n=Number(first);n<=Number(last);n++)if(!unitProgressionComplete(n))return false;return true}
function allWeeksMastered(first=2,last=36){for(let n=Number(first);n<=Number(last);n++)if(!weekEvidence(n).mastery)return false;return true}
function eligible(A,u,l){if(!Number.isInteger(u)||u<1||u>13||!Number.isInteger(l)||l<1)return false;const refs=A.unitLessonRefs(u);if(!refs.some(x=>x.lesson===l))return false;if(u>1&&!A.unitProgressionComplete(u-1))return false;if(u>=7&&!A.midtermMastered())return false;if(l===1)return true;if(!A.lessonMastered(u,l-1))return false;const week=n=>Object.keys(A.weekLessonMap).map(Number).find(w=>A.weekLessonMap[w].some(([x,y])=>x===u&&y===n));const prev=week(l-1),cur=week(l);return !!prev&&!!cur&&(cur===prev||cur>prev&&A.weekMastered(prev))}
window.KhaemenesAlgebra1MasteryAuthority={
 version:"1.6",
 threshold:MASTERY,
 // Browser-local progression is not a trusted official transcript or
 // authenticated evaluator decision. Additive metadata only; current gates
 // and pre-existing learner records are deliberately unchanged.
 evidenceTrust:Object.freeze({
   classification:"unverified-browser-local-learning-evidence",
   authoritative:false,
   evaluatorIdentityAuthenticated:false,
   cryptographicallyVerified:false,
   approvedForOfficialRecords:false,
   courseProgressionOnly:true
 }),
 responsive_layout:"v1",
 focused_assessment:"v1.2",
 keys:{weekly:WEEKLY_KEY,midterm:MIDTERM_KEY,final:FINAL_KEY,dedicatedUnit:dedicatedKey,sharedUnit:sharedKey},
 weekLessonMap:WEEK_LESSONS,
 unitEvidence,
 unitMastered:n=>unitEvidence(n).mastery,
 unitLessonRefs,
 unitWeekRefs,
 unitProgressionComplete,
 lessonLaunchEligible:(u,l)=>eligible(window.KhaemenesAlgebra1MasteryAuthority,u,l),
 lessonEvidence,
 lessonMastered:(u,l,id=null)=>lessonEvidence(u,l,id).mastery,
 weekLessonRefs,
 weekLessonEvidence,
 weekLessonsMastered:n=>weekLessonEvidence(n).mastery,
 weekEvidence,
 weekMastered:n=>weekEvidence(n).mastery,
 validEvaluatorReview,
 cumulativeEvidence,
 midtermEvidence:()=>cumulativeEvidence(MIDTERM_KEY),
 midtermMastered:()=>cumulativeEvidence(MIDTERM_KEY).mastery,
 finalEvidence:()=>cumulativeEvidence(FINAL_KEY),
 finalMastered:()=>cumulativeEvidence(FINAL_KEY).mastery,
 allUnitsMastered,
 allWeeksMastered
};
})();

/* Shared mathematics storage/evidence hardening for assessment surfaces. */
;(()=>{
 if(document.documentElement.dataset.mathEntrancePreview==="true"||window.KhaemenesMathHardeningLoader||document.getElementById("khaeMathHardeningAssessmentLoader"))return;
 const current=document.currentScript;
 const loader=document.createElement("script");
 loader.id="khaeMathHardeningAssessmentLoader";
 loader.src=new URL("../../assets/math-hardening-loader-v1.js",current?.src||location.href).href;
 loader.async=false;
 loader.onerror=()=>console.warn("Mathematics assessment hardening layer unavailable; assessment remains usable under existing safeguards.");
 (document.head||document.documentElement).appendChild(loader);
})();
