/* Shared Mathematics rubric inventory v1. Diagnostic only, no learner storage or progression writes. */
(()=>{"use strict";if(window.KhaemenesMathRubric)return;
const CONTRACT={
  "pre-algebra": [
    [
      "learning-goals-warmup",
      "Learning Goals & Warm-up",
      "manual"
    ],
    [
      "lesson-record",
      "Your Lesson Record",
      "reviewed"
    ],
    [
      "reading-room",
      "Reading Room",
      "manual"
    ],
    [
      "interactive-lab",
      "Interactive Lab",
      "manual"
    ],
    [
      "quick-check",
      "Quick Check",
      "quick"
    ],
    [
      "worked-examples",
      "Worked Examples",
      "manual"
    ],
    [
      "pathway-support",
      "Pathway Support",
      "manual"
    ],
    [
      "vocabulary-bridge",
      "Vocabulary Bridge",
      "manual"
    ],
    [
      "global-application",
      "Global Application",
      "manual"
    ],
    [
      "guided-notes",
      "Guided Notes",
      "notes"
    ],
    [
      "lesson-practice",
      "Lesson Practice",
      "mastery"
    ],
    [
      "reflection",
      "Reflection",
      "reflection"
    ]
  ],
  "algebra-1": [
    [
      "learning-goals-warmup",
      "Learning Goals & Warm-up",
      "manual"
    ],
    [
      "lesson-record",
      "Your Lesson Record",
      "reviewed"
    ],
    [
      "mystery",
      "Mystery",
      "manual"
    ],
    [
      "discover",
      "Discover",
      "evidence"
    ],
    [
      "learn",
      "Learn",
      "manual"
    ],
    [
      "interactive-lab",
      "Experiment",
      "evidence"
    ],
    [
      "challenge",
      "Challenge",
      "manual"
    ],
    [
      "defend",
      "Defend",
      "evidence"
    ],
    [
      "reading-room",
      "Reading Room",
      "manual"
    ],
    [
      "quick-check",
      "Quick Check",
      "quick"
    ],
    [
      "worked-examples",
      "Worked Examples",
      "manual"
    ],
    [
      "pathway-support",
      "Pathway Support",
      "manual"
    ],
    [
      "vocabulary-bridge",
      "Vocabulary Bridge",
      "manual"
    ],
    [
      "global-application",
      "Global Application",
      "manual"
    ],
    [
      "guided-notes",
      "Guided Notes",
      "notes"
    ],
    [
      "lesson-practice",
      "Lesson Practice",
      "mastery"
    ],
    [
      "reflection",
      "Reflection",
      "reflection"
    ]
  ],
  "geometry": [
    [
      "learning-intention",
      "Learning Intention",
      "manual"
    ],
    [
      "visual-model",
      "Visual Model",
      "manual"
    ],
    [
      "worked-reasoning",
      "Worked Reasoning",
      "manual"
    ],
    [
      "geometry-practice",
      "Geometry Practice",
      "manual"
    ],
    [
      "vocabulary",
      "Vocabulary",
      "manual"
    ],
    [
      "learning-pathways",
      "Learning Pathways",
      "manual"
    ],
    [
      "connected-studio",
      "Connected Studio",
      "manual"
    ],
    [
      "reflection",
      "Reflection & Local Evidence",
      "reflection"
    ],
    [
      "lesson-mastery",
      "Lesson Mastery",
      "mastery"
    ]
  ],
  "algebra-2": [
    [
      "worked",
      "Worked Example",
      "manual"
    ],
    [
      "guided",
      "Guided Practice",
      "manual"
    ],
    [
      "independent",
      "Lesson Practice",
      "manual"
    ],
    [
      "error",
      "Error Analysis",
      "manual"
    ],
    [
      "transfer",
      "Global Application",
      "manual"
    ],
    [
      "feedback",
      "Feedback & Revision",
      "manual"
    ],
    [
      "reflect",
      "Reflection",
      "reflection"
    ],
    [
      "lesson-record",
      "Your Lesson Record",
      "reflection"
    ],
    [
      "lesson-mastery",
      "Lesson Mastery",
      "mastery"
    ]
  ]
};
function inspect(course,keys, family){const definitions=CONTRACT[course];if(!definitions)return {status:"unknown-course"};const counts=new Map();for(const k of keys)counts.set(k,(counts.get(k)||0)+1);const sections=definitions.map(([id,label,mode])=>({id,label,mode,present:counts.has(id),count:counts.get(id)||0,requirement:course==="algebra-1"?"family-review":"baseline-candidate"}));return {course,family:family||"unclassified",status:"diagnostic-only",expected:sections.length,present:sections.filter(x=>x.present).length,missing:sections.filter(x=>!x.present).map(x=>x.id),duplicates:sections.filter(x=>x.count>1).map(x=>x.id),unknown:[...counts.keys()].filter(k=>!definitions.some(d=>d[0]===k)),sections,completion:"not-evaluated",mastery:"not-evaluated"}}
let provider=null,owner=null;
function register(course,adapter,read){if(!CONTRACT[course]||typeof read!=="function")return false;if(owner&&(owner.course!==course||owner.adapter!==adapter))return false;owner=Object.freeze({course,adapter});provider=read;return true}
function audit(){if(!provider)return {status:"adapter-not-registered"};try{const result=provider();return {...inspect(owner.course,result.keys,result.family),owner,lessonId:result.lessonId,scope:"rendered-markers-only"} }catch{return {status:"inspection-unavailable",owner}}}
window.KhaemenesMathRubric=Object.freeze({version:"1.0.0",inspect,register,audit});})();
