(()=>{
"use strict";
// Temporary isolation for frozen Unit 01 Lesson 01. Preserve core lesson and grading.
if(location.pathname.includes("/algebra-1/units/unit-01/lessons/lesson-01-"))return;
const VERSION="1.3";
const MASTERY=80;
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const text=v=>String(v??"").trim();

const FAMILIES={
 reasoning:{label:"Mathematical reasoning",steps:[
  "Name the mathematical claim before manipulating symbols.",
  "Identify the definition, property, or equality rule that authorizes the next step.",
  "Change only what the rule permits; do not replace reasoning with phrases such as ‘move it.’",
  "Check the result independently—often by substitution, reverse operations, a second representation, or a counterexample.",
  "State why the evidence supports or disproves the original claim."
 ],example:["Claim: x = 6 solves 2x + 5 = 17.","Substitute 6 into the original equation: 2(6)+5=17.","The left side becomes 17, matching the right side, so the proposed value is verified."]},
 numbers:{label:"Number structure",steps:[
  "Identify the number form exactly before converting or approximating it.",
  "Classify using definitions: integer, rational, irrational, real, interval endpoint, or other required set.",
  "Keep exact forms exact until an approximation is actually requested.",
  "When translating inequalities and intervals, decide separately whether each endpoint is included.",
  "Check whether the classification or representation still names the same values."
 ],example:["Translate −3 < x ≤ 8.","−3 is excluded, so use a parenthesis. 8 is included, so use a bracket.","Interval form: (−3, 8]."]},
 operations:{label:"Operations and algebraic structure",steps:[
  "Read grouping, powers, multiplication/division, and addition/subtraction as structure—not as a left-to-right string.",
  "Simplify only operations whose priority is established.",
  "When using a property, say what changes: order, grouping, or distribution.",
  "Keep signs attached to their terms and distribute a negative factor to every term in the group.",
  "Verify by evaluating the original and rewritten expressions at the same test value when useful."
 ],example:["Evaluate 18 ÷ 3 × 2.","Multiplication and division have equal priority, so work left to right: 18÷3=6.","Then 6×2=12."]},
 units:{label:"Units, rates, and dimensional analysis",steps:[
  "Write the quantity together with its unit; the unit is part of the mathematics.",
  "Choose a conversion ratio equal to 1 and orient it so the unwanted unit cancels.",
  "Multiply numerators and denominators without dropping units.",
  "Check dimensional consistency before trusting the number.",
  "State the result with the requested unit and reasonable precision."
 ],example:["Convert 72 km/h to m/s.","72 km/h × 1000 m/1 km × 1 h/3600 s.","Kilometers and hours cancel, leaving 20 m/s."]},
 precision:{label:"Precision and error",steps:[
  "Separate accuracy (closeness to a reference) from precision (resolution/repeatability).",
  "Identify the precision justified by the measuring tool or source data.",
  "Carry enough working digits to avoid premature rounding.",
  "For percent error, compute |measured−accepted| ÷ |accepted| × 100%.",
  "Report a result whose digits do not claim more information than the evidence supports."
 ],example:["Measured 106; accepted 100.","Absolute error = |106−100|=6.","Percent error = 6/100 ×100%=6%."]},
 equations:{label:"Solving equations",steps:[
  "Read the equation as a balance: both sides have equal value.",
  "Simplify each side when useful, including distribution and combining like terms.",
  "Use inverse operations on the entire side to isolate the variable; apply the same valid operation to both sides.",
  "Continue until the variable is isolated or the equation reduces to an identity/contradiction.",
  "Substitute the candidate into the original equation—not merely the last line—to verify it.",
  "If the equation came from a context, decide whether the verified value is meaningful in that context."
 ],example:["Solve 3x+4=19.","Subtract 4 from both sides: 3x=15. Divide both sides by 3: x=5.","Check: 3(5)+4=19, so x=5 is verified."]},
 proportions:{label:"Proportions and percent relationships",steps:[
  "Identify what each ratio compares and keep corresponding quantities in matching positions.",
  "Translate percents to decimals or fractions before calculating.",
  "For a proportion a/b=c/d, cross-products come from multiplying both sides by bd; they are not a magic shortcut.",
  "Solve the resulting equation and preserve units.",
  "Check that the scale, percent, or rate is plausible in context."
 ],example:["3 cups serve 8 people. Flour for 20 people?", "Use f/20=3/8.","8f=60, so f=7.5 cups."]},
 inequalities:{label:"Inequalities and solution sets",steps:[
  "Solve much like an equation while remembering that the result represents many possible values.",
  "Add or subtract the same quantity on both sides without changing the inequality direction.",
  "When multiplying or dividing by a negative number, reverse the inequality symbol.",
  "For compound inequalities, decide whether conditions mean intersection (‘and’) or union (‘or’).",
  "Represent the answer consistently as an inequality, interval, graph, or contextual range.",
  "Test a value inside and outside the proposed solution set."
 ],example:["Solve −2x+5>11.","Subtract 5: −2x>6. Divide by −2 and reverse the sign.","x<−3."]},
 functions:{label:"Functions and representations",steps:[
  "Identify the input, output, rule, and any contextual restrictions.",
  "To evaluate, substitute the input everywhere the variable appears and preserve grouping.",
  "Determine domain from the rule and from the real-world context; determine range from resulting outputs.",
  "Move among equation, table, graph, and verbal description without changing the relationship.",
  "Use intercepts, rate of change, extrema, or transformations to describe important features.",
  "Check that each allowed input has exactly one output."
 ],example:["For f(x)=2x−3, find f(5).","Substitute 5: f(5)=2(5)−3.","f(5)=7."]},
 linear:{label:"Linear functions and models",steps:[
  "Identify two points or a rate-and-starting-value description.",
  "Compute slope as change in output ÷ change in input: (y₂−y₁)/(x₂−x₁).",
  "Choose a useful form—slope-intercept, point-slope, or standard form—and substitute known information.",
  "Interpret slope and intercept with units and context.",
  "Use the model only over a defensible domain and compare predictions with observed values when data are involved.",
  "Check a known point in the equation."
 ],example:["Points (1,4) and (3,10).","Slope=(10−4)/(3−1)=6/2=3.","Using y=3x+b and (1,4): b=1, so y=3x+1."]},
 systems:{label:"Systems and simultaneous constraints",steps:[
  "Write each condition as an equation or inequality using the same variable meanings.",
  "Choose graphing, substitution, or elimination based on the structure you see.",
  "Solve for a common ordered pair or feasible region.",
  "Substitute the solution into every original condition; satisfying only one equation is not enough.",
  "Classify one solution, no solution, or infinitely many solutions from the relationships.",
  "Interpret the intersection or feasible region in context."
 ],example:["x+y=7 and x−y=1.","Add the equations: 2x=8, so x=4. Then y=3.","Check (4,3) in both equations."]},
 exponents:{label:"Exponents, sequences, and exponential change",steps:[
  "Decide whether the situation uses repeated addition (linear/arithmetic) or repeated multiplication (exponential/geometric).",
  "Apply exponent laws only to the operations they govern: products, quotients, and powers of powers.",
  "For exponential models, identify initial value and growth/decay factor per time interval.",
  "Keep the time unit consistent with the exponent.",
  "Compare successive differences or ratios to verify the pattern.",
  "Interpret predictions cautiously outside the observed domain."
 ],example:["A value starts at 200 and grows 5% each year.","Growth factor=1.05.","After t years: V=200(1.05)^t."]},
 polynomials:{label:"Polynomial structure and factoring",steps:[
  "Write terms clearly with signs attached and identify degree, coefficients, and like terms.",
  "For addition/subtraction, combine only matching variable powers.",
  "For multiplication, distribute every term and apply exponent laws to like bases.",
  "For factoring, first remove the greatest common factor, then look for a recognized pattern.",
  "Verify a factorization by multiplying back to the original polynomial.",
  "When factors represent an equation equal to zero, connect factors to possible zeros."
 ],example:["Factor 12x³+18x².","The GCF is 6x².","12x³+18x²=6x²(2x+3). Redistributing verifies the factorization."]},
 quadratics:{label:"Quadratic functions and equations",steps:[
  "Identify the quadratic form and what you need: graph features, zeros, vertex, or solutions.",
  "Use standard form to read a,b,c; factored form to reveal zeros; vertex form to reveal the vertex and axis.",
  "Choose a solving method that fits the structure: factoring, square roots, completing the square, or quadratic formula.",
  "If using the quadratic formula, substitute a,b,c with signs and simplify the discriminant first.",
  "Connect algebraic solutions to x-intercepts when graphically appropriate.",
  "Verify solutions in the original equation and interpret any contextual restrictions."
 ],example:["Solve x²−5x+6=0.","Factor: (x−2)(x−3)=0.","Zero-product property gives x=2 or x=3; both verify."]},
 rational:{label:"Radical and rational expressions",steps:[
  "State domain restrictions before simplifying or solving; denominators cannot be zero and even-root radicands must meet real-number conditions.",
  "Simplify factors before combining expressions, but never cancel terms across addition.",
  "When solving rational equations, clear denominators with a valid common multiple while preserving restrictions.",
  "When solving radical equations, isolate the radical before raising powers.",
  "Check every candidate in the original problem because clearing denominators or squaring can introduce invalid values.",
  "Report excluded or extraneous values explicitly."
 ],example:["Solve √(x+1)=5.","Square both sides: x+1=25, so x=24.","Check: √25=5, so x=24 is valid."]},
 statistics:{label:"Data, statistics, and evidence",steps:[
  "Identify the variables, units, population/sample, and the question the data can actually answer.",
  "Choose a representation that matches the data type and comparison you need.",
  "Calculate summary measures carefully and keep the denominator visible for percentages.",
  "For association or regression, distinguish pattern from causation and inspect residuals or outliers.",
  "Compare centers and spreads rather than relying on one dramatic value.",
  "State limitations, uncertainty, and the source of the data in the conclusion."
 ],example:["Data: 2,5,7,7,9.","Sum=30 and n=5.","Mean=30/5=6; that one number should be interpreted alongside spread and context."]},
 modelling:{label:"Mathematical modelling",steps:[
  "Frame a precise question and identify who or what could be affected by the model.",
  "Define variables, units, domain, assumptions, and data sources before calculating.",
  "Choose a representation or model whose structure matches the relationship.",
  "Calculate, then verify using another representation, a known data point, or an independent method.",
  "Test sensitivity: change an assumption or input and observe how the conclusion changes.",
  "State what the model does not capture, including uncertainty or fairness concerns.",
  "Communicate the conclusion as evidence-based reasoning, not as certainty beyond the model."
 ],example:["A taxi costs $6 plus $2.50 per mile and the budget is $31.","Model 6+2.50m=31, so 2.50m=25 and m=10.","Interpretation: 10 miles is the modelled maximum under the stated fare assumptions."]},
 general:{label:"Algebra mechanics",steps:[
  "Identify the mathematical objects, the requested result, and any units or domain restrictions.",
  "Write the governing definition, property, equation, or representation before calculating.",
  "Work one justified transformation at a time and keep signs/grouping visible.",
  "Check the result independently rather than trusting the final line alone.",
  "Interpret what the result means and state any important limitation."
 ],example:["Start with a precise representation.","Carry out one justified step at a time.","Verify and interpret the result before moving on."]}
};

function familyFor(title,concept){
 const s=(title+" "+concept).toLowerCase();
 if(/model|ethical|sensitivity|assumption|projectile|optimization|fairness/.test(s))return "modelling";
 if(/quadratic|parabola|vertex|discriminant|completing the square/.test(s))return "quadratics";
 if(/system|elimination|substitution.*system|feasible/.test(s))return "systems";
 if(/inequal|absolute value|constraint|interval.*solution/.test(s))return "inequalities";
 if(/rational expression|radical|square root|extraneous|denominator/.test(s))return "rational";
 if(/polynomial|monomial|factor|gcf|special product|zero product/.test(s))return "polynomials";
 if(/exponent|scientific notation|sequence|geometric|exponential|compound interest/.test(s))return "exponents";
 if(/regression|residual|scatter|statistics|data|distribution|box plot|mean|median|probab/.test(s))return "statistics";
 if(/linear function|slope|intercept|line|rate of change/.test(s))return "linear";
 if(/function|domain|range|piecewise|transformation|input|output/.test(s))return "functions";
 if(/proportion|percent|direct variation|unit rate|ratio/.test(s))return "proportions";
 if(/equation|inverse operation|literal|formula|solve|identity|contradiction/.test(s))return "equations";
 if(/unit|dimensional|rate.*unit|conversion/.test(s))return "units";
 if(/precision|round|significant|percent error|accuracy/.test(s))return "precision";
 if(/real number|rational|irrational|interval representation|number system/.test(s))return "numbers";
 if(/order of operations|distributive|property|like term|expression|equivalence/.test(s))return "operations";
 if(/argument|claim|counterexample|verification|reasoning|proof/.test(s))return "reasoning";
 return "general";
}

function lessonContext(){
 const page=window.PAGE_REF||null;
 if(page?.type==="lesson"&&window.ALGEBRA1_DATA){
  const lesson=window.ALGEBRA1_DATA.lessons?.find(l=>Number(l.unit)===Number(page.unit)&&Number(l.number)===Number(page.lesson));
  const unit=window.ALGEBRA1_DATA.units?.find(u=>Number(u.number)===Number(page.unit));
  const bank=window.ALGEBRA1_QUESTIONS||[];
  const questions=(lesson?.question_ids||[]).map(id=>bank.find(q=>q.id===id)).filter(Boolean);
  return lesson?{schema:"course",unit,lesson,questions}:null;
 }
 const match=location.pathname.match(/unit-(\d{2})/i),unitNo=match?Number(match[1]):null;
 const D=unitNo?window[`KHAE_UNIT${String(unitNo).padStart(2,"0")}`]:null;
 const lessonNo=Number(document.body?.dataset?.lesson||0);
 if(D&&lessonNo){
  const lesson=D.lessons?.find(l=>Number(l.number)===lessonNo);
  const questions=(D.questions||[]).filter(q=>Number(q.lesson)===lessonNo);
  return lesson?{schema:"dedicated",unit:D.unit,lesson,questions}:null;
 }
 return null;
}

function style(){
 if(document.getElementById("khaeDeepLessonStyles"))return;
 const s=document.createElement("style");s.id="khaeDeepLessonStyles";s.textContent=`
 .deep-concept-card{position:relative;transition:transform .16s ease,border-color .16s ease,box-shadow .16s ease}.deep-concept-card:hover,.deep-concept-card:focus-within{transform:translateY(-2px);border-color:var(--forest,#17392f)!important;box-shadow:0 14px 34px rgba(20,40,32,.10)!important}.deep-concept-open{margin-top:12px;min-height:38px!important;padding:7px 10px!important;border-radius:7px!important;font-size:.78rem!important}.deep-concept-note{margin:8px 0 0;color:var(--muted,#66736d);font-size:.77rem}.deep-dialog{width:min(920px,calc(100vw - 28px));max-height:min(88vh,900px);padding:0;border:1px solid rgba(20,40,32,.2);border-radius:14px;background:#fffdf8;color:#17251f;box-shadow:0 28px 80px rgba(12,28,24,.28);overflow:hidden}.deep-dialog::backdrop{background:rgba(7,18,15,.62);backdrop-filter:blur(4px)}.deep-dialog-shell{max-height:88vh;overflow:auto}.deep-dialog-head{position:sticky;top:0;z-index:2;display:flex;justify-content:space-between;gap:18px;align-items:start;padding:22px 24px;border-bottom:1px solid rgba(20,40,32,.13);background:rgba(255,253,248,.97);backdrop-filter:blur(12px);text-align:left}.deep-dialog-head h2{margin:3px 0 0;color:#17392f;font-family:Cinzel,Georgia,serif;font-size:clamp(1.55rem,3vw,2.35rem);font-weight:500;line-height:1.05}.deep-dialog-kicker{margin:0;color:#71363e;font:600 .67rem Cinzel,Georgia,serif;letter-spacing:.15em;text-transform:uppercase}.deep-close{width:40px;height:40px;flex:0 0 40px;display:grid;place-items:center;border:1px solid rgba(20,40,32,.18);border-radius:7px;background:#fff;color:#17392f;font-size:1.35rem}.deep-dialog-body{padding:24px;text-align:left}.deep-section{margin:0 0 22px;padding:20px;border:1px solid rgba(20,40,32,.12);border-radius:11px;background:#fbf8f0}.deep-section h3{margin:0 0 10px;color:#17392f;font-family:Cinzel,Georgia,serif;font-weight:500}.deep-section p:last-child,.deep-section ol:last-child,.deep-section ul:last-child{margin-bottom:0}.deep-section ol,.deep-section ul{padding-left:1.25rem}.deep-section li{margin:.42rem 0}.deep-worked{background:#f3f7f4}.deep-error{background:#fbf2ed;border-left:4px solid #8a4d42}.deep-check{background:#f5f2e9;border-left:4px solid #b48b45}.deep-example-steps{display:grid;gap:8px;margin-top:12px}.deep-example-step{padding:10px 12px;border:1px solid rgba(20,40,32,.11);border-radius:7px;background:#fff}.focused-check{margin:18px 0 14px;padding:15px;border:1px solid rgba(20,40,32,.14);border-radius:11px;background:#fffdf8}.focused-check-top{display:flex;justify-content:space-between;gap:12px;align-items:center}.focused-check-label{font:600 .72rem Cinzel,Georgia,serif;letter-spacing:.1em;text-transform:uppercase;color:#17392f}.focused-check-count{color:#66736d;font-size:.8rem}.focused-track{height:8px;margin-top:10px;overflow:hidden;border-radius:999px;background:#e7e1d5}.focused-track span{display:block;height:100%;width:0;background:linear-gradient(90deg,#6f9688,#b48b45)}.focused-dots{display:grid;grid-template-columns:repeat(10,minmax(20px,1fr));gap:5px;margin-top:11px}.focused-dot{min-height:28px;padding:0;border:1px solid rgba(20,40,32,.16)!important;border-radius:999px!important;background:#fff!important;color:#53615a!important;font-size:.7rem!important}.focused-dot.answered{color:#fff!important;background:#527866!important;border-color:#527866!important}.focused-dot.current{outline:2px solid #b48b45;outline-offset:2px}.focused-nav{display:flex;justify-content:space-between;gap:8px;margin-top:14px}.focused-nav button{min-height:40px!important;padding:7px 11px!important;border-radius:7px!important}.focused-question[hidden]{display:none!important}.focused-score-lock{opacity:.48;pointer-events:none}.focused-hint{margin:10px 0 0;color:#66736d;font-size:.82rem;text-align:center}@media(max-width:640px){.deep-dialog-body{padding:14px}.deep-dialog-head{padding:17px}.deep-section{padding:15px}.focused-dots{grid-template-columns:repeat(5,1fr)}}.lesson-visual{margin:18px 0;break-inside:avoid}.lesson-visual svg{display:block;width:100%;max-width:580px;height:auto;background:#fffdf8}.lesson-visual svg text{fill:#000;font:12px Georgia,serif}.lesson-visual figcaption{font-size:.85rem;color:#000}.lesson-line-key{display:inline-block;margin:4px 8px 4px 0}.lesson-line-key span{display:inline-block;width:18px;border-top:3px solid;margin-right:5px}.lesson-table-scroll{overflow-x:auto}.lesson-values{width:100%;border-collapse:collapse;color:#000}.lesson-values th,.lesson-values td{border:1px solid #d5c8af;padding:8px;text-align:left}.lesson-values th{background:#f1e8d4;color:#000}.lesson-values caption{text-align:left;font-weight:bold;margin-bottom:6px}.lesson-reading{grid-column:1/-1;width:100%;box-sizing:border-box;margin:24px auto;padding:24px;max-width:1100px;background:#fffdf8;color:#000;border:1px solid #d5c8af;border-radius:7px}.lesson-reading h2,.lesson-reading h3{color:#000}.lesson-reader-tools{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:0 0 14px}.lesson-reader-tools button{min-height:40px;border:1px solid #a79a7f;border-radius:7px;background:#fff;color:#162e27;padding:8px 12px;font:400 .9rem system-ui,sans-serif;cursor:pointer}.lesson-reader-tools button:focus-visible{outline:3px solid #b48b45;outline-offset:2px}.lesson-reader-tools button:disabled{opacity:.5;cursor:not-allowed}.lesson-reader-status{margin:0 0 15px;color:#2d5043;font-size:.85rem}.lesson-reading .deep-section{font-size:var(--lesson-reader-size,16px)}.lesson-reading .deep-section p,.lesson-reading .deep-section li{font-size:inherit!important;line-height:1.75!important}.lesson-reading .deep-section{border-radius:7px}.lesson-draft-status{font-size:.85rem;color:#000}.lesson-reading-link{grid-column:1/-1;display:block;margin:14px 0}.lesson-reading:focus{outline:2px solid #17392f}@media print{.lesson-reading{max-width:none;padding:0;border:0}.lesson-reading details>*{display:block!important}.lesson-reader-tools,.lesson-reader-status{display:none!important}.lesson-reading section{break-inside:avoid}.lesson-draft-status,.lesson-reading-link{display:none!important}.deep-concept-open,.deep-dialog,.focused-check,.focused-nav{display:none!important}.focused-question[hidden]{display:block!important}}
 `;document.head.appendChild(s);
}

let dialog=null,ctx=null;
function ensureDialog(){
 if(dialog)return dialog;
 dialog=document.createElement("dialog");dialog.className="deep-dialog";dialog.id="deepLessonDialog";
 dialog.innerHTML=`<div class="deep-dialog-shell"><header class="deep-dialog-head"><div><p class="deep-dialog-kicker" id="deepDialogKicker">Deep Lesson</p><h2 id="deepDialogTitle">Lesson</h2></div><button class="deep-close" type="button" aria-label="Close deep lesson">×</button></header><div class="deep-dialog-body" id="deepDialogBody"></div></div>`;
 document.body.appendChild(dialog);
 dialog.querySelector(".deep-close").addEventListener("click",()=>dialog.close());
 dialog.addEventListener("click",e=>{if(e.target===dialog)dialog.close()});
 return dialog;
}
function objectiveFor(l,i){const a=l.objectives||[];return a[i%Math.max(a.length,1)]||a[0]||"Explain and apply this idea accurately."}
function workedContent(l,fam){
 if(Array.isArray(l.examples)&&l.examples.length){return l.examples.map(e=>({problem:e.problem||"Worked example",table:e.table,plot:e.plot,number_line:e.number_line,steps:[...(Array.isArray(e.steps)&&e.steps.length?e.steps:[e.reasoning||"Work the structure carefully."]),`Result: ${e.answer??"Verify the result."}`]}));}
 if(l.mystery)return [{problem:l.mystery,steps:[l.mystery_answer||"Reason through the structure and verify the result."]}];
 return [{problem:FAMILIES[fam].example[0],steps:FAMILIES[fam].example.slice(1)}];
}
function errorContent(l){return l.wrong?{problem:l.wrong,repair:l.wrong_answer||"Find the earliest invalid step and repair it."}:{problem:l.error_analysis||"Identify the first step that changes the mathematical meaning.",repair:"Name the rule that was violated, repair that step, and then continue from the corrected work."}}
function openConcept(index){
 if(!ctx)return;const l=ctx.lesson,concept=l.concepts?.[index]||l.concepts?.[0]||"Core lesson idea",fam=familyFor(l.title,concept),F=FAMILIES[fam],work=workedContent(l,fam),err=errorContent(l),qs=(ctx.questions||[]).slice(index*2,index*2+3);const d=ensureDialog();
 d.querySelector("#deepDialogKicker").textContent=`Unit ${String(ctx.unit?.number||ctx.lesson?.unit||"").padStart(2,"0")} · ${F.label} · Concept ${index+1}`;
 d.querySelector("#deepDialogTitle").textContent=l.title;
 d.querySelector("#deepDialogBody").innerHTML=`
  ${authoredHTML(l)}
  <section class="deep-section"><h3>The idea</h3><p><strong>${esc(concept)}</strong></p><p>${esc(objectiveFor(l,index))}</p></section>
  <section class="deep-section"><h3>Mechanics · how to do the mathematics</h3><ol>${F.steps.map(x=>`<li>${esc(x)}</li>`).join("")}</ol></section>
  <section class="deep-section deep-worked"><h3>Worked example</h3>${work.map(w=>`<p><strong>${esc(w.problem)}</strong></p>${exampleVisualHTML(w)}<div class="deep-example-steps">${w.steps.map((x,j)=>`<div class="deep-example-step"><strong>${j+1}.</strong> ${esc(x)}</div>`).join("")}</div>`).join("")}</section>
  <section class="deep-section deep-error"><h3>Common error · repair the reasoning</h3><p><strong>${esc(err.problem)}</strong></p><p>${esc(err.repair)}</p></section>
  <section class="deep-section"><h3>Why this works</h3><p>The procedure is not a list of tricks. Each step preserves the mathematical relationship, definition, quantity, or model described in the lesson. If a step cannot be justified, pause there and repair it before continuing.</p><p><strong>Verification habit:</strong> use the original equation, another representation, a unit check, a boundary case, or a known data point whenever one is available.</p></section>
  ${practiceHTML(l)}
  <section class="deep-section deep-check"><h3>What the lesson check expects</h3><p>The scored check remains separate. These stems show the kinds of thinking represented in the lesson bank without revealing answer choices or answer keys.</p>${qs.length?`<ul>${qs.map(q=>`<li>${esc(q.prompt)}</li>`).join("")}</ul>`:"<p>Be ready to apply the idea, explain a step, diagnose an error, and verify a result.</p>"}<p><strong>Mastery target:</strong> ${MASTERY}% or higher before normal progression.</p></section>`;
 if(typeof d.showModal==="function")d.showModal();else d.setAttribute("open","");
}

function enhanceConcepts(){
 ctx=lessonContext();if(!ctx||!Array.isArray(ctx.lesson?.concepts)||!ctx.lesson.concepts.length)return;
 let cards=[];
 if(ctx.schema==="course")cards=[...document.querySelectorAll(".concept-grid > .card")];
 else{
  const learn=[...document.querySelectorAll("article.card.full")].find(a=>/3\s*·\s*Learn/i.test(a.querySelector(".eyebrow")?.textContent||"")||/Objectives/i.test(a.querySelector("h2")?.textContent||""));
  cards=learn?[...learn.querySelectorAll(":scope .grid > .card")]:[];
 }
 if(!cards.length)return;
 exposeReading();
 preserveDrafts();
 cards.slice(0,ctx.lesson.concepts.length).forEach((card,i)=>{
  if(card.dataset.deepEnhanced==="true")return;card.dataset.deepEnhanced="true";card.classList.add("deep-concept-card");
  const note=document.createElement("p");note.className="deep-concept-note";note.textContent="Read the lesson below or open this concept guide for a focused view.";
  const b=document.createElement("button");b.type="button";b.className="deep-concept-open";b.textContent="Open concept guide";b.addEventListener("click",e=>{e.stopPropagation();openConcept(i)});
  card.append(note,b);b.setAttribute("aria-label",`Open teaching guide for concept ${i+1}: ${ctx.lesson.concepts[i]}`);

 });
}



let visualId=0;
const formatNumber=n=>Number.isInteger(n)?String(n):String(Number(n.toFixed(2)));
function exampleVisualHTML(e){
 let html="";
 if(e.table?.headers?.length){const t=e.table;html+=`<div class="lesson-table-scroll"><table class="lesson-values"><caption>${esc(t.caption||"Worked example values")}</caption><thead><tr>${t.headers.map(h=>`<th scope="col">${esc(h)}</th>`).join("")}</tr></thead><tbody>${(t.rows||[]).map(row=>`<tr>${row.map(v=>`<td>${esc(v)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`}
 if(e.plot)html+=plotHTML(e.plot);
 if(e.number_line)html+=numberLineHTML(e.number_line);
 return html;
}
function plotHTML(p){
 const limits=[p.xMin,p.xMax,p.yMin,p.yMax];if(!limits.every(Number.isFinite)||p.xMax<=p.xMin||p.yMax<=p.yMin)return "";
 const id=`lessonPlot${++visualId}`,W=500,H=340,availableW=390,availableH=240;
 let width=availableW,height=availableH;
 if(p.equalAspect){const scale=Math.min(width/(p.xMax-p.xMin),height/(p.yMax-p.yMin));width=scale*(p.xMax-p.xMin);height=scale*(p.yMax-p.yMin)}
 const left=70+(availableW-width)/2,top=25+(availableH-height)/2;
 const X=x=>left+(x-p.xMin)/(p.xMax-p.xMin)*width,Y=y=>top+height-(y-p.yMin)/(p.yMax-p.yMin)*height;
 let grid="";
 function ticks(min,max,requested){
  const raw=(max-min)/6,power=10**Math.floor(Math.log10(raw));
  const step=Number.isFinite(requested)&&requested>0?requested:[1,2,2.5,5,10].find(v=>v*power>=raw)*power;
  const values=[];for(let i=Math.ceil(min/step-1e-9);i*step<=max+1e-9&&values.length<20;i++)values.push(Math.abs(i*step)<1e-9?0:i*step);return values;
 }
 for(const x of ticks(p.xMin,p.xMax,p.xStep))grid+=`<line x1="${X(x)}" x2="${X(x)}" y1="${top}" y2="${top+height}" stroke="#ddd2bc"/><text x="${X(x)}" y="${top+height+18}" text-anchor="middle">${esc(formatNumber(x))}</text>`;
 for(const y of ticks(p.yMin,p.yMax,p.yStep))grid+=`<line x1="${left}" x2="${left+width}" y1="${Y(y)}" y2="${Y(y)}" stroke="#ddd2bc"/><text x="${left-8}" y="${Y(y)+4}" text-anchor="end">${esc(formatNumber(y))}</text>`;

 if(p.xMin<=0&&p.xMax>=0)grid+=`<line x1="${X(0)}" x2="${X(0)}" y1="${top}" y2="${top+height}" stroke="#000"/>`;
 if(p.yMin<=0&&p.yMax>=0)grid+=`<line x1="${left}" x2="${left+width}" y1="${Y(0)}" y2="${Y(0)}" stroke="#000"/>`;
 const colors=["#17392f","#71363e","#806021"];
 let data="";
 (p.lines||[]).forEach((l,i)=>{const pts=(l.points||[]).filter(v=>v.length===2&&v.every(Number.isFinite));data+=`<polyline points="${pts.map(([x,y])=>`${X(x)},${Y(y)}`).join(" ")}" fill="none" stroke="${colors[i%colors.length]}" stroke-width="2.5" ${i%2?'stroke-dasharray="7 4"':""}/>`});
 (p.circles||[]).forEach(c=>{if([c.x,c.y,c.r].every(Number.isFinite)&&c.r>0)data+=`<ellipse cx="${X(c.x)}" cy="${Y(c.y)}" rx="${c.r*width/(p.xMax-p.xMin)}" ry="${c.r*height/(p.yMax-p.yMin)}" fill="none" stroke="#17392f" stroke-width="2.5"/>`});
 (p.points||[]).forEach(q=>{if(Number.isFinite(q.x)&&Number.isFinite(q.y))data+=`<circle cx="${X(q.x)}" cy="${Y(q.y)}" r="5" fill="${q.open?'#fffdf8':'#000'}" stroke="#000" stroke-width="2"/>`});
 const description=p.description||`Coordinate window: x from ${p.xMin} to ${p.xMax}, y from ${p.yMin} to ${p.yMax}. Points: ${(p.points||[]).map(q=>`(${formatNumber(q.x)}, ${formatNumber(q.y)})${q.open?' excluded endpoint':''}`).join('; ')}. ${(p.lines||[]).map(l=>l.label).join('; ')}.`;
 return `<figure class="lesson-visual"><svg viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="${id}Title ${id}Desc"><title id="${id}Title">${esc(p.title||"Coordinate graph")}</title><desc id="${id}Desc">${esc(description)}</desc><defs><clipPath id="${id}Clip"><rect x="${left-6}" y="${top-6}" width="${width+12}" height="${height+12}"/></clipPath></defs>${grid}<g clip-path="url(#${id}Clip)">${data}</g><text x="${left+width/2}" y="${top+height+43}" text-anchor="middle">${esc(p.xLabel||"x")}</text><text x="18" y="${top+height/2}" transform="rotate(-90 18 ${top+height/2})" text-anchor="middle">${esc(p.yLabel||"y")}</text></svg><figcaption>${esc(p.title||"Coordinate graph")}. ${(p.lines||[]).map((l,i)=>`<span class="lesson-line-key"><span style="border-color:${colors[i%colors.length]}"></span>${esc(l.label)}</span>`).join(" ")} Graphs show the displayed window; the lesson states the mathematical domain.</figcaption></figure>`;
}
function numberLineHTML(p){
 if(!Number.isFinite(p.min)||!Number.isFinite(p.max)||p.max<=p.min)return "";
 const id=`lessonNumberLine${++visualId}`,X=x=>45+(x-p.min)/(p.max-p.min)*410;
 let marks="";const step=Math.max(1,Math.ceil((p.max-p.min)/12));
 for(let v=Math.ceil(p.min);v<=p.max;v+=step)marks+=`<line x1="${X(v)}" x2="${X(v)}" y1="57" y2="67" stroke="#000"/><text x="${X(v)}" y="87" text-anchor="middle">${v}</text>`;
 let regions="";
 for(const region of p.segments||[]){
  const a=region.start??p.min,b=region.end??p.max;
  if(!Number.isFinite(a)||!Number.isFinite(b)||a>b)continue;
  regions+=`<line x1="${X(a)}" x2="${X(b)}" y1="48" y2="48" stroke="#17392f" stroke-width="5" ${region.start==null?`marker-start="url(#${id}Arrow)"`:""} ${region.end==null?`marker-end="url(#${id}Arrow)"`:""}/>`;
  for(const [v,closed] of [[region.start,region.leftClosed],[region.end,region.rightClosed]])if(v!=null)regions+=`<circle cx="${X(v)}" cy="48" r="6" stroke="#17392f" stroke-width="2" fill="${closed?'#17392f':'#fffdf8'}"/>`;
 }
 const intervals=(p.segments||[]).map(r=>`${r.start==null?'(−∞':(r.leftClosed?'[':'(')+r.start},${r.end==null?'∞)':r.end+(r.rightClosed?']':')')}`).join(' ∪ ');
 return `<figure class="lesson-visual"><svg viewBox="0 0 500 110" role="img" aria-labelledby="${id}Title ${id}Desc"><title id="${id}Title">Number-line solution set</title><desc id="${id}Desc">${esc(intervals)}. Filled circles include endpoints; open circles exclude them; arrows indicate unbounded continuation.</desc><defs><marker id="${id}Arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="3" markerHeight="3" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill="#17392f"/></marker></defs><line x1="35" x2="465" y1="62" y2="62" stroke="#000"/>${marks}${regions}</svg><figcaption>${esc(intervals)}. Filled endpoints are included; open endpoints are excluded.</figcaption></figure>`;
}

function workedHTML(l){
 const fam=familyFor(l.title,"");
 return `<section class="deep-section deep-worked"><h3>Worked examples and verification</h3>${workedContent(l,fam).map(w=>`<h4>${esc(w.problem)}</h4>${exampleVisualHTML(w)}<ol>${w.steps.map(step=>`<li>${esc(step)}</li>`).join("")}</ol>`).join("")}</section>`;
}
function authoredHTML(l){
 return (l.reading_sections||[]).map(r=>`<section class="deep-section"><h3>${esc(r.heading)}</h3><p>${esc(r.body)}</p></section>`).join("");
}
function practiceHTML(l){
 return (l.guided_practice||[]).map((p,i)=>`<section class="deep-section"><h3>Guided practice ${i+1}</h3><p>${esc(p.prompt)}</p><details><summary>Check your reasoning after you try</summary><p>${esc(p.solution)}</p></details></section>`).join("")+(l.transfer_task?`<section class="deep-section deep-check"><h3>Apply and defend</h3><p>${esc(l.transfer_task)}</p>${l.transfer_criteria?.length?`<h4>Self-check for your explanation</h4><ul>${l.transfer_criteria.map(c=>`<li>${esc(c)}</li>`).join("")}</ul>`:""}${l.transfer_solution?`<details><summary>Compare a worked response after you try</summary><p>${esc(l.transfer_solution)}</p></details>`:""}</section>`:"");
}
function exposeReading(){
 if(document.getElementById("lessonReading"))return;
 const l=ctx.lesson,main=document.getElementById("main");if(!main)return;
 const reader=document.createElement("section");reader.id="lessonReading";reader.className="lesson-reading";reader.tabIndex=-1;
 const guide=(l.concepts||[]).map((c,i)=>{const f=FAMILIES[familyFor(l.title,c)];return `<section class="deep-section"><h3>Concept ${i+1}: ${esc(f.label)}</h3><p>${esc(c)}</p><ol>${f.steps.map(x=>`<li>${esc(x)}</li>`).join("")}</ol></section>`}).join("");
 const err=errorContent(l);
 reader.innerHTML=`<h2>Lesson reading and worked steps</h2>${l.reading_sections?.length?authoredHTML(l):`<p>This shared study guide expands the stored concepts. Read each step alongside the lesson activities and examples.</p>${guide}`}${workedHTML(l)}<section class="deep-section deep-error"><h3>Misconception repair</h3><p>${esc(err.problem)}</p><p>${esc(err.repair)}</p></section>${practiceHTML(l)}`;
 const toolbar=document.createElement("div");toolbar.className="lesson-reader-tools no-print";
 toolbar.setAttribute("role","group");toolbar.setAttribute("aria-label","Lesson reading controls");
 const message=document.createElement("p");message.className="lesson-reader-status";message.setAttribute("role","status");message.setAttribute("aria-live","polite");
 message.textContent="Read at your own pace. These controls do not change mastery or saved grades.";
 let size=16,utterance=null;
 const control=(label,fn)=>{const button=document.createElement("button");button.type="button";button.textContent=label;button.addEventListener("click",fn);toolbar.appendChild(button);return button};
 const zoom=()=>{reader.style.setProperty("--lesson-reader-size",size+"px");message.textContent="Reading size: "+size+" pixels."};
 control("A− Smaller text",()=>{size=Math.max(14,size-2);zoom()});
 control("A+ Larger text",()=>{size=Math.min(28,size+2);zoom()});
 control("Reset text size",()=>{size=16;zoom()});
 const canSpeak=typeof speechSynthesis!=="undefined"&&typeof SpeechSynthesisUtterance!=="undefined";
 const readButton=control("Read aloud",()=>{
   if(!canSpeak)return;
   const passage=[...reader.querySelectorAll(".deep-section h3,.deep-section > p,.deep-section > ol > li,.deep-section > ul > li")]
     .filter(node=>!node.closest("details")).map(node=>node.textContent.trim()).filter(Boolean).join(". ");
   if(!passage){message.textContent="No lesson reading text is available.";return}
   speechSynthesis.cancel();utterance=new SpeechSynthesisUtterance(passage);utterance.lang="en-US";utterance.rate=0.92;
   utterance.onend=()=>{message.textContent="Reading finished."};utterance.onerror=()=>{message.textContent="Audio reading was interrupted. The text remains available."};
   speechSynthesis.speak(utterance);message.textContent="Reading lesson aloud. Use Stop to end playback.";
 });
 const stopButton=control("Stop audio",()=>{if(canSpeak){speechSynthesis.cancel();utterance=null;message.textContent="Audio stopped."}});
 readButton.disabled=stopButton.disabled=!canSpeak;
 if(!canSpeak)readButton.title="Speech playback is not supported in this browser.";
 control("Print lesson",()=>window.print());
 reader.prepend(message);reader.prepend(toolbar);
 window.addEventListener("pagehide",()=>{if(utterance&&canSpeak)speechSynthesis.cancel()},{once:true});
 const concepts=main.querySelector(".concept-grid");
 const learn=[...main.querySelectorAll("article.card.full")].find(a=>/3\s*·\s*Learn/i.test(a.querySelector(".eyebrow")?.textContent||"")||/Objectives/i.test(a.querySelector("h2")?.textContent||""));
 if(concepts)concepts.closest("section").after(reader);else if(learn)learn.after(reader);else return;
 const link=document.createElement("a");link.href="#lessonReading";link.className="lesson-reading-link";link.textContent="Read the lesson and worked steps";
 (concepts||learn).prepend(link);
 link.addEventListener("click",()=>{const accordion=reader.closest("details.kme-lesson-accordion");if(accordion)accordion.open=true;reader.focus()});
 let printDetails=[];
 window.addEventListener("beforeprint",()=>{printDetails=[...reader.querySelectorAll("details")].map(d=>[d,d.open]);printDetails.forEach(([d])=>d.open=true)});
 window.addEventListener("afterprint",()=>{printDetails.forEach(([d,open])=>d.open=open);printDetails=[]});
 // Preserve the original worked-example cards alongside the expanded reader.
 // Removing them hid previously available teaching content and visual examples.
}
function draftFieldKey(field,index){
 const question=field.closest(".question");
 if(question){
  const prompt=question.querySelector("legend,strong,h3")?.textContent?.replace(/^\s*\d+\.\s*/,"").trim()||field.name;
  if(field.type!=="radio"&&field.type!=="checkbox")return JSON.stringify([field.type,prompt,field.id||field.name||index]);
  const option=field.closest("label")?.textContent?.trim()||field.value;
  return JSON.stringify([field.type,prompt,option]);
 }
 return JSON.stringify([field.tagName,field.id||field.name||`writing-${index}`]);
}
function preserveDrafts(){
 const main=document.getElementById("main");if(!main||main.dataset.lessonDraftEnhanced==="true")return;
 main.dataset.lessonDraftEnhanced="true";
 const base=`khaemenes-algebra1-lesson-draft-v1:${ctx.unit?.number||ctx.lesson.unit}:${ctx.lesson.number}`;
 const identity=()=>{try{return localStorage.getItem("khaemenes_active_learner_v1")}catch{return null}};
 const ownerIdentity=identity();
 let owner=null;try{const id=JSON.parse(ownerIdentity||"null"),registry=JSON.parse(localStorage.getItem("khaemenes_family_registry_v1")||"null");if(typeof id==="string"&&registry?.learners?.[id]?.learnerId===id)owner=id}catch{}
 // Unit 01 has the learner adapter; other lesson pages need an explicit learner draft suffix.
 const key=window.KhaemenesLearnerScope?.course==="algebra-1"?base:`${base}:${owner?`learner:${encodeURIComponent(owner)}`:"guest"}`;
 const fields=[...main.querySelectorAll('textarea,input[type="radio"],input[type="checkbox"],input[type="text"],input[type="number"]')].filter(f=>!f.disabled);
 const status=document.createElement("p");status.className="lesson-draft-status";status.setAttribute("role","status");status.setAttribute("aria-live","polite");status.textContent="Draft work saves locally on this device; submit the check to record a score.";main.appendChild(status);
 let saved={};try{saved=JSON.parse(localStorage.getItem(key)||"{}");if(!saved||typeof saved!=="object")saved={}}catch{status.textContent="Local draft storage is unavailable. Keep this page open or copy your work before leaving."}
 fields.forEach((f,i)=>{
  if(f.tagName==="TEXTAREA"&&!f.getAttribute("aria-label")&&!f.labels?.length){
   const heading=f.closest("article,aside")?.querySelector("h2,h3")?.textContent||"Lesson reflection";
   f.setAttribute("aria-label",`${heading} — written response ${i+1}`);
  }
  const id=draftFieldKey(f,i);f.dataset.lessonDraftKey=id;
  if(Object.prototype.hasOwnProperty.call(saved,id)){
   if(f.type==="radio"||f.type==="checkbox")f.checked=saved[id]===true;
   else if(typeof saved[id]==="string")f.value=saved[id];
  }
 });
 function saveDraft(){
  if(identity()!==ownerIdentity){status.textContent="The active learner changed. Reload before saving more work.";return}
  const values={};fields.forEach(f=>{values[f.dataset.lessonDraftKey]=(f.type==="radio"||f.type==="checkbox")?f.checked:f.value});
  try{
   const S=window.KhaemenesMathStorageAdapter,r=S?.writeJSON?S.writeJSON(key,values):(()=>{const data=JSON.stringify(values);localStorage.setItem(key,data);if(localStorage.getItem(key)!==data)throw Error("write-verification-mismatch");return{ok:true,persisted:true}})();
   status.textContent=r?.persisted===true?"Draft saved and verified locally. This does not submit answers or change mastery.":"Draft is retained in this page only. Export or copy your work before leaving.";
  }catch{status.textContent="Draft is retained in this page only. Export or copy your work before leaving."}
 }
 main.addEventListener("input",saveDraft);main.addEventListener("change",saveDraft);
 const reset=main.querySelector("#reset,#resetButton");reset?.addEventListener("click",()=>setTimeout(saveDraft,0));
}

function focusQuestionSet(){
 const host=document.getElementById("questions")||document.querySelector("#questionHost")||null;if(!host||host.dataset.focusedEnhanced==="true")return;
 let questions=[...host.querySelectorAll(".question")].filter(q=>!q.closest(".constructed-block"));if(questions.length<2)return;
 host.dataset.focusedEnhanced="true";questions.forEach(q=>q.classList.add("focused-question"));
 let current=0;
 const panel=document.createElement("div");panel.className="focused-check";panel.innerHTML=`<div class="focused-check-top"><span class="focused-check-label">Focused problem view</span><span class="focused-check-count" aria-live="polite"></span></div><div class="focused-track" aria-hidden="true"><span></span></div><div class="focused-dots" aria-label="Question progress"></div><div class="focused-nav"><button type="button" data-prev>← Previous</button><button type="button" data-next>Next →</button></div><p class="focused-hint">One problem at a time. Draft answers save locally when storage is available; submit to record a score.</p>`;
 host.parentNode.insertBefore(panel,host);const count=panel.querySelector(".focused-check-count"),bar=panel.querySelector(".focused-track span"),dots=panel.querySelector(".focused-dots"),prev=panel.querySelector("[data-prev]"),next=panel.querySelector("[data-next]");
 let dotButtons=[];
 function buildDots(){dots.replaceChildren();questions.forEach((_,i)=>{const b=document.createElement("button");b.type="button";b.className="focused-dot";b.textContent=String(i+1);b.setAttribute("aria-label",`Go to question ${i+1}`);b.onclick=()=>show(i);dots.appendChild(b)});dotButtons=[...dots.children]}
 buildDots();
 function answered(q){return !!q.querySelector('input[type="radio"]:checked, input[type="checkbox"]:checked')||[...q.querySelectorAll('textarea,input[type="text"],input[type="number"]')].some(f=>f.value.trim()!=="")}
 function update(){const done=questions.filter(answered).length;count.textContent=`Question ${current+1} of ${questions.length} · ${done} answered`;bar.style.width=`${Math.round(done/questions.length*100)}%`;dotButtons.forEach((b,i)=>{b.classList.toggle("answered",answered(questions[i]));b.classList.toggle("current",i===current)});prev.disabled=current===0;next.disabled=current===questions.length-1;next.textContent=current===questions.length-1?"Last problem":"Next →"}
 function show(i){current=Math.max(0,Math.min(questions.length-1,i));questions.forEach((q,j)=>q.hidden=j!==current);update();questions[current].scrollIntoView({behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth",block:"center"});questions[current].querySelector("input,textarea,button")?.focus({preventScroll:true})}
 prev.onclick=()=>show(current-1);next.onclick=()=>show(current+1);host.addEventListener("change",update);host.addEventListener("input",update);
 const score=document.getElementById("score")||document.getElementById("submitButton");if(score){score.addEventListener("click",e=>{const firstMissing=questions.findIndex(q=>!answered(q));if(firstMissing>=0){e.preventDefault();e.stopImmediatePropagation();show(firstMissing);const msg=document.getElementById("scoreMsg")||document.getElementById("status")||document.getElementById("result");if(msg)msg.textContent="Complete this problem before scoring the set.";return}setTimeout(update,0)},true)}
 const reset=document.getElementById("reset")||document.getElementById("resetButton");reset?.addEventListener("click",()=>setTimeout(()=>show(0),0));show(0);
 // Retakes replace the question nodes; reconnect the focused view to the new set.
 new MutationObserver(()=>{const next=[...host.querySelectorAll(".question")].filter(q=>!q.closest(".constructed-block"));if(next.length<2||next.length===questions.length&&next.every((q,i)=>q===questions[i]))return;questions=next;questions.forEach(q=>q.classList.add("focused-question"));current=0;buildDots();show(0)}).observe(host,{childList:true,subtree:true});
}

function enhance(){if(document.body?.dataset.algebra1EntryLocked==="true"||document.body?.dataset.masteryLocked==="true")return;style();enhanceConcepts();focusQuestionSet();if(document.body?.dataset.mode==="lesson"&&[2,3,4,5,6,7,8,9].includes(Number(window.KhaemenesAlgebra1DedicatedGateConfig?.unit)))window.KhaemenesAlgebra1LessonV2?.normalize?.()}
window.KhaemenesAlgebra1LearningExperience={version:VERSION,enhance,focusQuestionSet,enhanceConcepts,draftFieldKey};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",()=>setTimeout(enhance,0),{once:true});else setTimeout(enhance,0);
})();
