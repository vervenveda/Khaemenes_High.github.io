"use strict";

/* =========================================================
   KHAEMENES HIGH · PRE-ALGEBRA
   SHARED LESSON ENGINE · UNIT 1
   Sacred scale: 3 · 7 · 11 · 14 · 24 · 33 · 55 · 66
   ========================================================= */

(() => {
  const lesson = window.LESSON_DATA;
  let unitMap = window.UNIT_MAP_FALLBACK;
  let vocabulary = window.VOCAB_FALLBACK;

  if (!lesson) {
    console.error("[Lesson Engine] LESSON_DATA is missing.");
    return;
  }

  const CONFIG = Object.freeze({
    themeKey: "khaemenes-theme",
    fallbackProgressKey: "khaemenes-prealgebra-unit01-progress-v1",
    masteryThreshold: 80,
    defaultPathway: "Core",
    continueKey: "khaemenes-grade09-last-open-v1"
  });

  const PROGRESS_KEY = unitMap?.unit?.progress_key || CONFIG.fallbackProgressKey;

  const DEFAULT_PROGRESS = {
    pathway: CONFIG.defaultPathway,
    completedLessons: [],
    reviewedLessons: [],
    lessonScores: {},
    reflections: {},
    lessonNotes: {},
    practiceDrafts: {},
    sectionChecks: {},
    quickChecks: {}
  };

  const validPercent=v=>typeof v==="number"&&Number.isFinite(v)&&v>=0&&v<=100;const percentOrZero=v=>validPercent(v)?v:0;
  let progress = loadJSON(PROGRESS_KEY, clone(DEFAULT_PROGRESS));
  let persistenceHealthy=true;
  window.KhaemenesPreAlgebraPersistence=Object.freeze({verified:()=>persistenceHealthy});

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

  const escapeHTML = value =>
    String(value ?? "").replace(/[&<>"']/g, char => ({
      "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
    })[char]);

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function loadJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) ?? fallback : fallback;
    } catch (error) {
      console.warn(`[Lesson Engine] Could not read ${key}.`, error);
      return fallback;
    }
  }

  function saveJSON(key, value) {
    const S=window.KhaemenesMathStorageAdapter;
    if(S?.writeJSON){const r=S.writeJSON(key,value);return r?.persisted===true&&r?.verified===true;}
    try {
      const raw=JSON.stringify(value);localStorage.setItem(key,raw);
      const ok=localStorage.getItem(key)===raw;if(!ok)throw new Error("write-verification-mismatch");
      return true;
    } catch (error) {
      console.warn(`[Lesson Engine] Could not verify save for ${key}.`, error);
      return false;
    }
  }

  function bestLessonScore(id){return Math.max(percentOrZero(progress.lessonBestScores?.[id]),percentOrZero(progress.lessonScores?.[id]));}
  function normalizeProgress() {
    if (!progress || typeof progress !== "object") progress = clone(DEFAULT_PROGRESS);
    if (!Array.isArray(progress.completedLessons)) progress.completedLessons = [];
    if (!Array.isArray(progress.reviewedLessons)) progress.reviewedLessons = [];
    if (!progress.lessonScores || typeof progress.lessonScores !== "object") progress.lessonScores = {};
    if (!progress.lessonBestScores || typeof progress.lessonBestScores !== "object") progress.lessonBestScores = {};
    if (!progress.reflections || typeof progress.reflections !== "object") progress.reflections = {};
    if (!progress.lessonNotes || typeof progress.lessonNotes !== "object") progress.lessonNotes = {};
    if (!progress.practiceDrafts || typeof progress.practiceDrafts !== "object") progress.practiceDrafts = {};
    if (!progress.sectionChecks || typeof progress.sectionChecks !== "object") progress.sectionChecks = {};
    if (!progress.quickChecks || typeof progress.quickChecks !== "object") progress.quickChecks = {};
    if (!progress.pathway) progress.pathway = CONFIG.defaultPathway;

    const reviewed = new Set(progress.reviewedLessons);
    progress.completedLessons.forEach(id => {
      if (bestLessonScore(id) < CONFIG.masteryThreshold) reviewed.add(id);
    });

    progress.completedLessons = [...new Set([...Object.keys(progress.lessonScores),...Object.keys(progress.lessonBestScores)])]
      .filter(id => bestLessonScore(id) >= CONFIG.masteryThreshold);

    progress.reviewedLessons = [...reviewed];
  }

  const writerBridge=()=>window.KhaemenesPreAlgebraWriterBridge;
  const controlled=()=>!!writerBridge()?.active(1,lesson.id);
  async function patchControlled(field,value){
    try{progress=await writerBridge().patch(1,lesson.id,field,value);normalizeProgress();persistenceHealthy=true;}
    catch(error){persistenceHealthy=false;console.warn("Controlled evidence write rejected",error);}
    return persistenceHealthy;
  }
  function saveProgress() {
    if(controlled()){persistenceHealthy=false;return false;}
    normalizeProgress();
    if(window.KhaemenesPreAlgebraLessonV2){try{const stored=JSON.parse(localStorage.getItem(PROGRESS_KEY)||"null");if(stored?.sectionChecks)progress.sectionChecks=stored.sectionChecks;if(stored?.lessonNotes&&typeof stored.lessonNotes==="object")progress.lessonNotes=stored.lessonNotes;if(stored?.quickChecks&&typeof stored.quickChecks==="object")progress.quickChecks=stored.quickChecks;}catch{}}
    persistenceHealthy=saveJSON(PROGRESS_KEY, progress);
    return persistenceHealthy;
  }

  const CHECKLIST_ITEMS = Object.freeze([
    { key:"learning-goals-warmup", label:"Learning Goals & Warm-up", mode:"manual" },
    { key:"lesson-record", label:"Your Lesson Record", mode:"reviewed" },
    { key:"reading-room", label:"Reading Room", mode:"manual" },
    { key:"number-family-explorer", label:"Number-Family Explorer", mode:"manual" },
    { key:"quick-check", label:"Quick Check", mode:"quick-check" },
    { key:"worked-examples", label:"Worked Examples", mode:"manual" },
    { key:"pathway-support", label:"Pathway Support", mode:"manual" },
    { key:"vocabulary-bridge", label:"Vocabulary Bridge", mode:"manual" },
    { key:"global-application", label:"Global Application", mode:"manual" },
    { key:"guided-notes", label:"Guided Notes", mode:"notes" },
    { key:"lesson-practice", label:"Lesson Practice", mode:"mastery" },
    { key:"reflection", label:"Reflection", mode:"reflection" }
  ]);

  function manualChecksForLesson() {
    const raw=progress.sectionChecks?.[lesson.id];
    return raw && typeof raw==="object" ? raw : {};
  }

  function quickChecksForLesson() {
    const raw=progress.quickChecks?.[lesson.id];
    return raw && typeof raw==="object" ? raw : {};
  }

  function checklistItemComplete(item) {
    if (item.mode === "reviewed") return progress.reviewedLessons.includes(lesson.id);
    if (item.mode === "notes") return Boolean((progress.lessonNotes?.[lesson.id] || "").trim());
    if (item.mode === "reflection") return Boolean((progress.reflections?.[lesson.id] || "").trim());
    if (item.mode === "mastery") return bestLessonScore(lesson.id) >= CONFIG.masteryThreshold;
    if (item.mode === "quick-check") {
      const state=quickChecksForLesson();
      const total=(lesson.quick_checks || []).length;
      return total > 0 && Array.from({length:total},(_,index)=>state[index] === true).every(Boolean);
    }
    return manualChecksForLesson()[item.key] === true;
  }

  function checklistComplete() {
    return CHECKLIST_ITEMS.every(checklistItemComplete);
  }

  // The canonical shell owns checklist presentation, even while its adapter is loading.
  const canonicalChecklistOwner=()=>document.querySelector('main[data-engine-owner="canonical"]')!==null;
  function renderCompletionChecklist() {
    if(window.KhaemenesPreAlgebraLessonV2){window.KhaemenesPreAlgebraLessonV2.renderChecklist();return;}
    if(canonicalChecklistOwner())return;
    const target=$("#lessonCompletionChecklist");
    if (!target) return;
    const manual=manualChecksForLesson();
    target.innerHTML=CHECKLIST_ITEMS.map(item=>{
      const checked=checklistItemComplete(item);
      const automatic=item.mode!=="manual";
      return `<div class="kme-completion-item${checked ? " is-complete" : ""}">
        <input type="checkbox"
          data-checklist-key="${escapeHTML(item.key)}"
          ${checked ? "checked" : ""}
          ${automatic ? "disabled aria-readonly=\"true\"" : ""}>
        <button type="button" class="kme-completion-jump" data-nav-section="${escapeHTML(item.key)}">
          <span class="kme-completion-copy">
            <span class="kme-completion-label">${escapeHTML(item.label)}</span>
            <span class="kme-completion-note">${automatic ? "Completes automatically when its activity requirement is met." : "Check when you have reviewed this section."}</span>
          </span>
        </button>
      </div>`;
    }).join("");

    const done=CHECKLIST_ITEMS.filter(checklistItemComplete).length;
    const score=Number(progress.lessonScores?.[lesson.id]);
    const mastered=bestLessonScore(lesson.id) >= CONFIG.masteryThreshold;
    const status=$("#lessonCompletionStatus");
    if(status){
      status.textContent=`${done} of ${CHECKLIST_ITEMS.length} sections complete · Practice mastery: ${Number.isFinite(score) ? score+"%" : "not scored"} · ${checklistComplete() && mastered ? "Ready to move forward." : "Complete every box and reach 80% mastery to continue."}`;
    }
  }

  function jumpToChecklistSection(key) {
    const target=document.querySelector(`[data-checklist-section="${CSS.escape(key)}"]`);
    if(!target) return;
    if(target.tagName==="DETAILS") target.open=true;
    target.scrollIntoView({behavior:"smooth",block:"start"});
    const summary=target.querySelector(":scope > summary");
    if(summary) setTimeout(()=>summary.focus({preventScroll:true}),350);
  }

  async function setManualChecklistItem(key, checked) {
    const item=CHECKLIST_ITEMS.find(entry=>entry.key===key);
    if(!item || item.mode!=="manual") return;
    if(controlled()){await patchControlled("sectionChecks",{[key]:Boolean(checked)});renderCompletionChecklist();renderNavigation();return;}
    if(!progress.sectionChecks[lesson.id] || typeof progress.sectionChecks[lesson.id]!=="object"){
      progress.sectionChecks[lesson.id]={};
    }
    progress.sectionChecks[lesson.id][key]=Boolean(checked);
    saveProgress();
    renderCompletionChecklist();
    renderNavigation();
  }

  function setTheme(theme) {
    const next = theme === "light" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem(CONFIG.themeKey, next); } catch {}
    const toggle = $("#themeToggle");
    if (toggle) toggle.setAttribute("aria-label", next === "light" ? "Switch to dark theme" : "Switch to light theme");
  }

  function initTheme() {
    let saved = null;
    try { saved = localStorage.getItem(CONFIG.themeKey); } catch {}
    const preferred = saved || (window.matchMedia?.("(prefers-color-scheme: light)").matches ? "light" : "dark");
    setTheme(preferred);
    $("#themeToggle")?.addEventListener("click", () => {
      setTheme(document.documentElement.dataset.theme === "light" ? "dark" : "light");
    });
  }

  function render() {
    normalizeProgress();
    renderObjectives();
    renderWarmup();
    renderConcepts();
    renderReadingSections();
    renderNumberSets();
    renderFactorLab();
    renderNumberInspector();
    renderGcfLcmLab();
    renderExpressionStepper();
    renderEstimationLab();
    renderQuickChecks();
    renderExamples();
    renderApplication();
    renderPathways();
    renderLanguages();
    renderVocabulary();
    renderQuestions();
    renderRecord();
    renderCompletionChecklist();
    renderNavigation();
    renderMasteryLanguage();
    renderNotes();
    updatePracticeProgress();
  }

  function renderObjectives() {
    const target = $("#objectives");
    if (!target) return;
    target.innerHTML = (lesson.objectives || []).map(item => `<li>${escapeHTML(item)}</li>`).join("");
  }

  function renderWarmup() {
    const target = $("#warmup");
    if (!target) return;
    target.innerHTML = (lesson.warmup || []).map(item => `<li>${escapeHTML(item)}</li>`).join("");
  }

  function renderConcepts() {
    const target = $("#conceptGrid");
    if (!target) return;
    target.innerHTML = (lesson.concepts || []).map(concept => `
      <article class="card concept">
        <p class="eyebrow">Concept</p>
        <h3>${escapeHTML(concept.heading)}</h3>
        <p>${escapeHTML(concept.body)}</p>
      </article>`).join("");
  }

  function renderReadingSections() {
    const target = $("#readingSections");
    if (!target) return;
    const sections = lesson.reading_sections || [];
    target.innerHTML = sections.map((section, index) => `
      <article class="reading-card lesson-reading" id="reading-${index + 1}">
        <p class="eyebrow">Reading ${index + 1}</p>
        <h3>${escapeHTML(section.heading)}</h3>
        ${(section.paragraphs || []).map(p => `<p>${escapeHTML(p)}</p>`).join("")}
        ${(section.bullets || []).length ? `<ul>${section.bullets.map(item => `<li>${escapeHTML(item)}</li>`).join("")}</ul>` : ""}
        ${section.takeaway ? `<div class="takeaway"><strong>Keep:</strong> ${escapeHTML(section.takeaway)}</div>` : ""}
      </article>`).join("");
  }

  function renderNumberSets() {
    const target = $("#setExplorer");
    if (!target) return;
    const sets = lesson.number_sets || [];
    if (!sets.length) {
      target.closest("section")?.setAttribute("hidden", "");
      return;
    }

    target.innerHTML = `
      <div class="set-tabs" role="tablist" aria-label="Number family explorer">
        ${sets.map((set, i) => `
          <button type="button" class="set-tab" data-set-index="${i}" role="tab" aria-selected="${i === 0}">
            <span class="set-symbol">${escapeHTML(set.symbol)}</span>
            <span>${escapeHTML(set.name)}</span>
          </button>`).join("")}
      </div>
      <article class="card set-panel" id="setPanel" aria-live="polite"></article>`;

    showSet(0);
  }

  function showSet(index) {
    const sets = lesson.number_sets || [];
    const set = sets[index];
    if (!set) return;
    $$(".set-tab").forEach((button, i) => button.setAttribute("aria-selected", String(i === index)));
    const panel = $("#setPanel");
    if (!panel) return;
    panel.innerHTML = `
      <p class="eyebrow">${escapeHTML(set.symbol)} · ${escapeHTML(set.name)} numbers</p>
      <h3>${escapeHTML(set.name)}</h3>
      <p>${escapeHTML(set.definition)}</p>
      <dl class="set-details">
        <div><dt>Examples</dt><dd>${escapeHTML(set.examples)}</dd></div>
        <div><dt>Relationship</dt><dd>${escapeHTML(set.contains)}</dd></div>
      </dl>`;
  }


  function factorPairsOf(value) {
    const n = Number(value);
    if (!Number.isInteger(n) || n < 1) return [];
    const pairs = [];
    for (let a = 1; a * a <= n; a += 1) {
      if (n % a === 0) pairs.push([a, n / a]);
    }
    return pairs;
  }

  function renderFactorLab() {
    const target = $("#factorLab");
    if (!target) return;
    const presets = lesson.factor_lab?.presets || [12, 18, 24, 36, 48, 60];
    target.innerHTML = `
      <article class="card factor-lab-card">
        <div class="factor-lab-controls">
          <div class="field">
            <label for="factorLabNumber">Whole number</label>
            <input id="factorLabNumber" type="number" min="1" max="144" step="1" value="${escapeHTML(presets[0])}">
          </div>
          <button class="btn primary" type="button" id="buildFactors">Build Factor Pairs</button>
        </div>
        <div class="factor-presets" aria-label="Suggested numbers">
          ${presets.map(n => `<button type="button" class="factor-preset" data-factor-value="${n}">${n}</button>`).join("")}
        </div>
        <div id="factorLabResult" class="factor-lab-result" aria-live="polite"></div>
      </article>`;
    showFactorLabValue(presets[0]);
  }

  function showFactorLabValue(value) {
    const input = $("#factorLabNumber");
    const result = $("#factorLabResult");
    if (!input || !result) return;
    const n = Math.max(1, Math.min(144, Math.trunc(Number(value) || 1)));
    input.value = n;
    const pairs = factorPairsOf(n);
    const factors = [...new Set(pairs.flat())].sort((a, b) => a - b);
    const isSquare = Number.isInteger(Math.sqrt(n));
    result.innerHTML = `
      <div class="factor-lab-summary">
        <p class="eyebrow">${n} · Number Structure</p>
        <h3>${pairs.length} factor ${pairs.length === 1 ? "pair" : "pairs"} · ${factors.length} positive factors</h3>
        <p>${isSquare ? `${n} is a perfect square, so its middle pair repeats one factor.` : `${n} is not a perfect square, so each factor has a different partner.`}</p>
      </div>
      <div class="factor-pair-grid">
        ${pairs.map(([a,b]) => `<div class="factor-pair"><strong>${a} × ${b}</strong><span>= ${n}</span></div>`).join("")}
      </div>
      <p class="factor-list"><strong>Positive factors:</strong> ${factors.join(", ")}</p>`;
  }


  function primeFactorsOf(value) {
    let n = Math.max(2, Math.trunc(Number(value) || 2));
    const factors = [];
    for (let p = 2; p * p <= n; p += 1) {
      while (n % p === 0) {
        factors.push(p);
        n /= p;
      }
    }
    if (n > 1) factors.push(n);
    return factors;
  }

  function divisibilityChecks(value) {
    const n = Math.max(1, Math.trunc(Number(value) || 1));
    const digits = String(n).split("").map(Number);
    const sum = digits.reduce((a,b) => a + b, 0);
    const last = digits[digits.length - 1];
    const last2 = Number(String(n).slice(-2));
    return [
      [2, n % 2 === 0, "last digit is even"],
      [3, sum % 3 === 0, `digit sum ${sum} ${sum % 3 === 0 ? "is" : "is not"} divisible by 3`],
      [4, last2 % 4 === 0, `last two digits (${last2}) ${last2 % 4 === 0 ? "are" : "are not"} divisible by 4`],
      [5, last === 0 || last === 5, `last digit is ${last}`],
      [6, n % 2 === 0 && sum % 3 === 0, "must be divisible by both 2 and 3"],
      [9, sum % 9 === 0, `digit sum ${sum} ${sum % 9 === 0 ? "is" : "is not"} divisible by 9`],
      [10, last === 0, `last digit is ${last}`]
    ];
  }

  function renderNumberInspector() {
    const target = $("#numberInspector");
    if (!target) return;
    const presets = lesson.number_inspector?.presets || [42, 60, 84, 97, 111, 144];
    target.innerHTML = `
      <article class="card inspector-card">
        <div class="inspector-controls">
          <div class="field">
            <label for="inspectorNumber">Whole number</label>
            <input id="inspectorNumber" type="number" min="2" max="9999" step="1" value="${presets[0]}">
          </div>
          <button class="btn primary" type="button" id="inspectNumber">Inspect Number</button>
        </div>
        <div class="inspector-presets">
          ${presets.map(n => `<button type="button" class="factor-preset" data-inspect-value="${n}">${n}</button>`).join("")}
        </div>
        <div id="inspectorResult" aria-live="polite"></div>
      </article>`;
    showNumberInspection(presets[0]);
  }

  function showNumberInspection(value) {
    const input = $("#inspectorNumber");
    const result = $("#inspectorResult");
    if (!input || !result) return;
    const n = Math.max(2, Math.min(9999, Math.trunc(Number(value) || 2)));
    input.value = n;
    const pf = primeFactorsOf(n);
    const prime = pf.length === 1 && pf[0] === n;
    const checks = divisibilityChecks(n);
    result.innerHTML = `
      <div class="inspector-summary">
        <p class="eyebrow">${n} · Number Inspector</p>
        <h3>${prime ? "Prime number" : "Composite number"}</h3>
        <p><strong>Prime factorization:</strong> ${prime ? `${n}` : pf.join(" × ")}</p>
      </div>
      <div class="divisibility-grid">
        ${checks.map(([d,yes,reason]) => `<div class="div-rule ${yes ? "passes" : ""}"><strong>÷ ${d}</strong><span>${yes ? "Yes" : "No"}</span><small>${reason}</small></div>`).join("")}
      </div>`;
  }


  function positiveFactors(value) {
    const n = Math.max(1, Math.trunc(Number(value) || 1));
    const out = [];
    for (let i = 1; i * i <= n; i += 1) {
      if (n % i === 0) {
        out.push(i);
        if (i !== n / i) out.push(n / i);
      }
    }
    return out.sort((a,b) => a-b);
  }

  function gcd(a,b) {
    a = Math.abs(Math.trunc(a)); b = Math.abs(Math.trunc(b));
    while (b) [a,b] = [b,a % b];
    return a;
  }

  function lcm(a,b) {
    if (!a || !b) return 0;
    return Math.abs(a*b) / gcd(a,b);
  }

  function renderGcfLcmLab() {
    const target = $("#gcfLcmLab");
    if (!target) return;
    const presets = lesson.gcf_lcm_lab?.presets || [[12,18],[24,36],[28,42],[8,12],[15,20],[18,30]];
    const first = presets[0];
    target.innerHTML = `
      <article class="card gcf-lcm-card">
        <div class="gcf-lcm-controls">
          <div class="field"><label for="gcfA">First whole number</label><input id="gcfA" type="number" min="1" max="999" step="1" value="${first[0]}"></div>
          <div class="field"><label for="gcfB">Second whole number</label><input id="gcfB" type="number" min="1" max="999" step="1" value="${first[1]}"></div>
          <button class="btn primary" type="button" id="compareNumbers">Compare Structure</button>
        </div>
        <div class="gcf-lcm-presets">${presets.map(pair => `<button type="button" class="factor-preset" data-gcf-a="${pair[0]}" data-gcf-b="${pair[1]}">${pair[0]} & ${pair[1]}</button>`).join("")}</div>
        <div id="gcfLcmResult" aria-live="polite"></div>
      </article>`;
    showGcfLcm(first[0], first[1]);
  }

  function showGcfLcm(aValue,bValue) {
    const aInput=$("#gcfA"), bInput=$("#gcfB"), result=$("#gcfLcmResult");
    if (!aInput || !bInput || !result) return;
    const a=Math.max(1,Math.min(999,Math.trunc(Number(aValue)||1)));
    const b=Math.max(1,Math.min(999,Math.trunc(Number(bValue)||1)));
    aInput.value=a; bInput.value=b;
    const fa=positiveFactors(a), fb=positiveFactors(b);
    const common=fa.filter(x=>fb.includes(x));
    const g=gcd(a,b), l=lcm(a,b);
    const multiplesA=Array.from({length:Math.min(12,Math.ceil(l/a)+2)},(_,i)=>a*(i+1));
    const multiplesB=Array.from({length:Math.min(12,Math.ceil(l/b)+2)},(_,i)=>b*(i+1));
    result.innerHTML=`
      <div class="gcf-lcm-summary">
        <div><span>GCF</span><strong>${g}</strong><small>greatest shared factor</small></div>
        <div><span>LCM</span><strong>${l}</strong><small>first shared positive multiple</small></div>
      </div>
      <div class="structure-grid">
        <div class="structure-box"><h3>Factors of ${a}</h3><p>${fa.join(", ")}</p></div>
        <div class="structure-box"><h3>Factors of ${b}</h3><p>${fb.join(", ")}</p></div>
        <div class="structure-box"><h3>Common factors</h3><p>${common.join(", ")}</p></div>
        <div class="structure-box"><h3>Multiple paths</h3><p><strong>${a}:</strong> ${multiplesA.join(", ")}${multiplesA.includes(l) ? "" : ", …"}<br><strong>${b}:</strong> ${multiplesB.join(", ")}${multiplesB.includes(l) ? "" : ", …"}</p></div>
      </div>`;
  }


  function renderExpressionStepper() {
    const target = $("#expressionStepper");
    if (!target) return;
    const examples = lesson.expression_stepper?.examples || [];
    target.innerHTML = `
      <article class="card expression-card">
        <div class="expression-tabs">
          ${examples.map((x,i)=>`<button type="button" class="factor-preset" data-expression-index="${i}">${escapeHTML(x.expression)}</button>`).join("")}
        </div>
        <div id="expressionResult" aria-live="polite"></div>
      </article>`;
    showExpression(0);
  }

  function showExpression(index) {
    const result = $("#expressionResult");
    const examples = lesson.expression_stepper?.examples || [];
    if (!result || !examples.length) return;
    const item = examples[Math.max(0, Math.min(examples.length-1, Number(index)||0))];
    result.innerHTML = `
      <div class="expression-hero"><span>Expression</span><strong>${escapeHTML(item.expression)}</strong><p>${escapeHTML(item.reason)}</p></div>
      <div class="step-list">
        ${item.steps.map((s,i)=>`<div class="math-step"><span>${i+1}</span><div><strong>${escapeHTML(s.work)}</strong><small>${escapeHTML(s.why)}</small></div></div>`).join("")}
      </div>
      <div class="expression-answer"><span>Final value</span><strong>${escapeHTML(item.answer)}</strong></div>`;
  }


  function renderEstimationLab() {
    const target=$("#estimationLab");
    if(!target) return;
    const examples=lesson.estimation_lab?.examples||[];
    target.innerHTML=`<article class="card estimation-card">
      <div class="estimation-tabs">${examples.map((x,i)=>`<button type="button" class="factor-preset" data-estimate-index="${i}">${escapeHTML(x.label)}</button>`).join("")}</div>
      <div id="estimationResult" aria-live="polite"></div>
    </article>`;
    showEstimate(0);
  }
  function showEstimate(index){
    const result=$("#estimationResult"), examples=lesson.estimation_lab?.examples||[];
    if(!result||!examples.length)return;
    const x=examples[Math.max(0,Math.min(examples.length-1,Number(index)||0))];
    result.innerHTML=`<div class="estimate-hero"><span>${escapeHTML(x.strategy)}</span><strong>${escapeHTML(x.expression)}</strong><p>${escapeHTML(x.purpose)}</p></div>
      <div class="estimate-flow">${x.steps.map((s,i)=>`<div class="estimate-step"><span>${i+1}</span><div><strong>${escapeHTML(s.work)}</strong><small>${escapeHTML(s.why)}</small></div></div>`).join("")}</div>
      <div class="estimate-verdict"><span>Estimate</span><strong>${escapeHTML(x.estimate)}</strong><small>${escapeHTML(x.verdict)}</small></div>`;
  }

  function renderQuickChecks() {
    const target = $("#quickCheckList");
    if (!target) return;
    const checks = lesson.quick_checks || [];
    target.innerHTML = checks.map((check, index) => `
      <article class="question quick-check" data-quick-check="${index}">
        <fieldset>
          <legend><span class="question-number">${index + 1}</span>${escapeHTML(check.prompt)}</legend>
          <div class="options">
            ${QUICK_CHECK_ORDERS[index].map(optionIndex => `
              <label class="option">
                <input type="radio" name="quick${index}" value="${optionIndex}">
                <span>${escapeHTML(check.options[optionIndex])}</span>
              </label>`).join("")}
          </div>
          <button class="btn compact quick-check-button" type="button" data-check="${index}">Check</button>
          <div class="feedback" id="quick-feedback-${index}" role="status" aria-live="polite" hidden></div>
        </fieldset>
      </article>`).join("");
  }

  async function checkQuick(index) {
    const check = lesson.quick_checks?.[index];
    const feedback = $(`#quick-feedback-${index}`);
    if (!Number.isInteger(index) || !check || !feedback) return;
    const selected = document.querySelector(`input[name="quick${index}"]:checked`);
    feedback.hidden = false;
    const valid = selected && /^\d+$/.test(selected.value) && Array.isArray(check.options) && Number(selected.value)<check.options.length;
    if (!valid) {
      feedback.className = "feedback incorrect";
      feedback.textContent = "Choose an answer first.";
      return;
    }
    const correct = Number(selected.value) === check.answer;
    if(controlled()){await patchControlled("quickChecks",{[index]:correct});feedback.className=`feedback ${correct?"correct":"incorrect"}`;feedback.textContent=`${correct?"Correct.":"Try again."} ${check.explanation||""}${persistenceHealthy?"":" Evidence could not be verified as saved."}`;renderCompletionChecklist();renderNavigation();return;}
    try {
      const raw = localStorage.getItem(PROGRESS_KEY);
      const current = raw === null ? clone(progress) : JSON.parse(raw);
      if (!current || typeof current !== "object" || Array.isArray(current)) throw Error("invalid-progress-record");
      const prior = current.quickChecks && typeof current.quickChecks === "object" && !Array.isArray(current.quickChecks) ? current.quickChecks : {};
      current.quickChecks = {...prior, [lesson.id]: {...prior[lesson.id], [index]: correct}};
      const verified = saveJSON(PROGRESS_KEY,current);
      const stored = JSON.parse(localStorage.getItem(PROGRESS_KEY)||"null");
      persistenceHealthy = verified && stored?.quickChecks?.[lesson.id]?.[index] === correct;
      if(persistenceHealthy){progress=stored;normalizeProgress();}
    } catch(error){persistenceHealthy=false;console.warn("[Lesson Engine] Quick Check evidence not verified.",error);}
    feedback.className = `feedback ${correct ? "correct" : "incorrect"}`;
    feedback.textContent = `${correct ? "Correct." : "Try again."} ${check.explanation || ""}${persistenceHealthy ? "" : " Evidence could not be verified as saved. Retry before continuing."}`;
    renderCompletionChecklist();
    renderNavigation();
  }

  function renderExamples() {
    const target = $("#exampleList");
    if (!target) return;
    target.innerHTML = (lesson.examples || []).map((example, index) => `
      <article class="card example">
        <p class="eyebrow">Worked Example ${index + 1}</p>
        <h3>${escapeHTML(example.problem)}</h3>
        <ol>${(example.steps || []).map(step => `<li>${escapeHTML(step)}</li>`).join("")}</ol>
        <p class="answer"><strong>Answer:</strong> ${escapeHTML(example.answer)}</p>
      </article>`).join("");
  }

  function renderApplication() {
    const target = $("#application");
    if (target) target.textContent = lesson.application || "";
  }

  function validPathway(name) {
    return Boolean(lesson.pathways && lesson.pathways[name]);
  }

  function currentPathway() {
    return validPathway(progress.pathway) ? progress.pathway : CONFIG.defaultPathway;
  }

  function renderPathways() {
    const pathway = currentPathway();
    progress.pathway = pathway;

    const select = $("#pathwaySelect");
    if (select && [...select.options].some(option => option.value === pathway)) select.value = pathway;

    const tabs = $("#pathwayTabs");
    if(canonicalChecklistOwner()){window.KhaemenesPreAlgebraLessonV2?.renderPathwayCards?.(pathway);return;}
    if (tabs) {
      tabs.innerHTML = Object.keys(lesson.pathways || {}).map(name => `
        <button type="button" class="pathway-tab" data-pathway="${escapeHTML(name)}" aria-pressed="${name === pathway}">
          ${escapeHTML(name)}
        </button>`).join("");
    }

    const panel = $("#pathwayPanel");
    if (panel) panel.textContent = lesson.pathways?.[pathway] || "";
  }

  async function selectPathway(pathway) {
    if (!validPathway(pathway)) return;
    if(controlled()){await patchControlled("pathway",pathway);renderPathways();return;}
    progress.pathway = pathway;
    saveProgress();
    renderPathways();
  }

  function renderLanguages() {
    const select = $("#vocabLanguage");
    if (!select || !vocabulary?.languages) return;
    const current = select.value || "es";
    select.innerHTML = Object.entries(vocabulary.languages)
      .filter(([id]) => id !== "en")
      .map(([id, label]) => `<option value="${escapeHTML(id)}">${escapeHTML(label)}</option>`)
      .join("");
    if ([...select.options].some(option => option.value === current)) select.value = current;
  }

  function renderVocabulary() {
    const select = $("#vocabLanguage");
    const body = $("#vocabBody");
    if (!select || !body || !vocabulary?.terms) return;
    const language = select.value || "es";
    const heading = $("#languageHeading");
    if (heading) heading.textContent = vocabulary.languages?.[language] || "Translation";
    const terms = (lesson.vocab_ids || []).map(id => vocabulary.terms.find(term => term.id === id)).filter(Boolean);
    body.innerHTML = terms.map(term => `
      <tr>
        <td><strong>${escapeHTML(term.en)}</strong></td>
        <td>${escapeHTML(term[language] || term.en)}</td>
        <td>${escapeHTML(term.definition)}</td>
      </tr>`).join("");
    window.KhaemenesPreAlgebraLessonV2?.syncVocabularyCards?.();
  }

  // Each lesson receives one randomized display order per page load. Radio values
  // remain ORIGINAL option indices, preserving stored drafts and scoring contracts.
  // Repeat renders do not reshuffle a question underneath a student's answer.
  function shuffledOrder(question) {
    const order=(question.options||[]).map((_,i)=>i);
    for(let i=order.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [order[i],order[j]]=[order[j],order[i]];
    }
    if(order.length>1&&order.every((value,i)=>value===i)){
      [order[0],order[1]]=[order[1],order[0]];
    }
    return order;
  }
  const QUESTION_ORDERS=(lesson.questions||[]).map(shuffledOrder);
  const QUICK_CHECK_ORDERS=(lesson.quick_checks||[]).map(shuffledOrder);

  function draftForLesson() {
    const draft = progress.practiceDrafts?.[lesson.id];
    return draft && typeof draft === "object" ? draft : {};
  }

  function renderQuestions() {
    const target = $("#questionList");
    if (!target) return;
    const draft = draftForLesson();
    target.innerHTML = (lesson.questions || []).map((question, index) => `
      <article class="question" data-question="${index}">
        <fieldset>
          <legend><span class="question-number">${index + 1}</span>${escapeHTML(question.prompt)}</legend>
          <div class="options">
            ${QUESTION_ORDERS[index].map(optionIndex => `
              <label class="option">
                <input type="radio" name="q${index}" value="${optionIndex}" ${Number(draft[index]) === optionIndex ? "checked" : ""}>
                <span>${escapeHTML(question.options[optionIndex])}</span>
              </label>`).join("")}
          </div>
          <div class="feedback" id="feedback-${index}" role="status" aria-live="polite" hidden></div>
        </fieldset>
      </article>`).join("");
  }

  function savePracticeDraft() {
    if(controlled())return; // Versioned form controller owns answers when installed.
    const draft = {};
    (lesson.questions || []).forEach((_, index) => {
      const selected = document.querySelector(`input[name="q${index}"]:checked`);
      if (selected) draft[index] = Number(selected.value);
    });
    progress.practiceDrafts[lesson.id] = draft;
    saveProgress();
    updatePracticeProgress();
  }

  function updatePracticeProgress() {
    const questions = lesson.questions || [];
    if (!questions.length) return;
    let answered = 0;
    questions.forEach((_, index) => {
      if (document.querySelector(`input[name="q${index}"]:checked`)) answered += 1;
    });
    const label = $("#practiceProgressLabel");
    const bar = $("#practiceProgressBar");
    if (label) label.textContent = `${answered} of ${questions.length} answered`;
    if (bar) {
      const percent = Math.round((answered / questions.length) * 100);
      bar.style.setProperty("--value", `${percent}%`);
      bar.setAttribute("aria-valuenow", String(percent));
    }
  }

  function scorePractice() {
    if(controlled())return; // Versioned form controller owns submission when installed.
    const questions = lesson.questions || [];
    if (!questions.length) {
      setMessage("#scoreMessage", "No practice questions are available.");
      return;
    }

    let correct = 0;
    let complete = true;

    questions.forEach((question, index) => {
      const selected = document.querySelector(`input[name="q${index}"]:checked`);
      const feedback = $(`#feedback-${index}`);
      if (!feedback) { if (!selected) complete=false; else if (Number(selected.value)===Number(question.answer)) correct++; return; }
      feedback.hidden = false;

      if (!selected) {
        complete = false;
        feedback.className = "feedback incorrect";
        feedback.textContent = "Choose an answer before scoring.";
        return;
      }

      const isCorrect = Number(selected.value) === Number(question.answer);
      if (isCorrect) correct += 1;
      feedback.className = `feedback ${isCorrect ? "correct" : "incorrect"}`;
      feedback.textContent = `${isCorrect ? "Correct." : "Review."} ${question.explanation || ""}`;
    });

    if (!complete) {
      setMessage("#scoreMessage", "Answer every question before calculating a lesson score.");
      updatePracticeProgress();
      return;
    }

    const percent = Math.round((correct / questions.length) * 100);
    progress.lessonBestScores=progress.lessonBestScores||{};
    progress.lessonBestScores[lesson.id]=Math.max(percentOrZero(progress.lessonBestScores[lesson.id]),percentOrZero(progress.lessonScores[lesson.id]),percent);
    progress.lessonScores[lesson.id] = percent;

    if (percent >= CONFIG.masteryThreshold && !progress.completedLessons.includes(lesson.id)) {
      progress.completedLessons.push(lesson.id);
    }

    saveProgress();
    renderRecord();
    renderCompletionChecklist();
    renderNavigation();

    setMessage(
      "#scoreMessage",
      `Score: ${correct}/${questions.length} (${percent}%). ` +
      (percent >= CONFIG.masteryThreshold
        ? (persistenceHealthy?"Practice mastery reached. Complete the required lesson checklist.":"Storage could not be verified; export your record before leaving.")
        : `Reach ${CONFIG.masteryThreshold}% to unlock the next lesson. Review the explanations and try again.`)
    );
  }

  function resetPractice() {
    if(controlled())return; // Versioned form controller owns reset when installed.
    $$('#questionList input[type="radio"]').forEach(input => { input.checked = false; });
    $$(".feedback", $("#questionList") || document).forEach(feedback => {
      feedback.hidden = true;
      feedback.textContent = "";
      feedback.className = "feedback";
    });
    progress.practiceDrafts[lesson.id] = {};
    saveProgress();
    updatePracticeProgress();
    setMessage("#scoreMessage", "Practice reset.");
  }

  function renderRecord() {
    const rawScore = progress.lessonScores[lesson.id];
    const score = Number(rawScore);
    const hasScore = rawScore !== undefined && rawScore !== null && Number.isFinite(score);
    const completed = progress.completedLessons.includes(lesson.id);
    const reviewed = progress.reviewedLessons.includes(lesson.id);

    const status = $("#lessonStatus");
    if (status) {
      if (hasScore) {
        status.textContent = `Latest practice score: ${score}% · ${completed ? "Lesson mastery reached" : `${CONFIG.masteryThreshold}% mastery required`}`;
      } else {
        status.textContent = reviewed
          ? `Lesson reviewed. Reach ${CONFIG.masteryThreshold}% on practice to save mastery.`
          : `Reach ${CONFIG.masteryThreshold}% on practice to save lesson mastery.`;
      }
    }

    const button = $("#markComplete");
    if (button) {
      button.textContent = reviewed ? "Remove Review Mark" : "Mark Lesson Reviewed";
      button.setAttribute("aria-pressed", String(reviewed));
    }

    const reflection = $("#reflection");
    if (reflection) reflection.value = progress.reflections[lesson.id] || "";
  }

  async function toggleReviewed() {
    const reviewed = progress.reviewedLessons.includes(lesson.id);
    if(controlled()){await patchControlled("reviewedLessons",!reviewed);renderRecord();renderCompletionChecklist();renderNavigation();return;}
    progress.reviewedLessons = reviewed
      ? progress.reviewedLessons.filter(id => id !== lesson.id)
      : [...progress.reviewedLessons, lesson.id];
    saveProgress();
    renderRecord();
    renderCompletionChecklist();
    renderNavigation();
  }

  const notesField = () => $("#guidedNotes") || $("#lessonNotes");

  function renderNotes() {
    const notes = notesField();
    if (notes) notes.value = typeof progress.lessonNotes?.[lesson.id] === "string" ? progress.lessonNotes[lesson.id] : "";
  }

  async function saveNotes() {
    const notes = notesField();
    if (!notes) return;
    if(controlled()){await patchControlled("lessonNotes",notes.value.trim());setMessage("#notesMessage",persistenceHealthy?"Guided notes saved in this browser.":"Guided notes could not be verified as saved. Copy your notes before leaving and retry.");renderCompletionChecklist();renderNavigation();return;}
    try {
      const raw = localStorage.getItem(PROGRESS_KEY);
      const current = raw === null ? clone(progress) : JSON.parse(raw);
      if (!current || typeof current !== "object" || Array.isArray(current)) throw new Error("invalid-progress-record");
      const prior = current.lessonNotes && typeof current.lessonNotes === "object" && !Array.isArray(current.lessonNotes) ? current.lessonNotes : {};
      const value = notes.value.trim();
      current.lessonNotes = {...prior, [lesson.id]: value};
      const verified = saveJSON(PROGRESS_KEY, current);
      const stored = JSON.parse(localStorage.getItem(PROGRESS_KEY) || "null");
      persistenceHealthy = verified && stored?.lessonNotes?.[lesson.id] === value;
      if (persistenceHealthy) {
        progress = stored;
        normalizeProgress();
      }
    } catch (error) {
      persistenceHealthy = false;
      console.warn("[Lesson Engine] Guided notes could not be verified.", error);
    }
    setMessage("#notesMessage", persistenceHealthy ? "Guided notes saved in this browser." : "Guided notes could not be verified as saved. Copy your notes before leaving and retry.");
    renderCompletionChecklist();
    renderNavigation();
  }

  async function saveReflection() {
    const field = $("#reflection");
    if (!field) return;
    if(controlled()){await patchControlled("reflections",field.value.trim());setMessage("#reflectionMessage",persistenceHealthy?"Reflection saved in this browser.":"Reflection could not be verified as saved.");renderCompletionChecklist();renderNavigation();return;}
    progress.reflections[lesson.id] = field.value.trim();
    saveProgress();
    setMessage("#reflectionMessage", "Reflection saved in this browser.");
    renderCompletionChecklist();
    renderNavigation();
  }

  function ensureMasteryModal() {
    if ($("#masteryModal")) return;
    const wrapper = document.createElement("div");
    wrapper.innerHTML = `
      <div class="mastery-modal" id="masteryModal" hidden>
        <div class="mastery-modal-backdrop" data-close-mastery></div>
        <section class="mastery-modal-card" role="dialog" aria-modal="true" aria-labelledby="masteryModalTitle">
          <p class="eyebrow">Mastery Gate · ${CONFIG.masteryThreshold}%</p>
          <h2 id="masteryModalTitle">This lesson is still in progress.</h2>
          <p id="masteryModalText">Complete the lesson practice at ${CONFIG.masteryThreshold}% or higher before moving ahead.</p>
          <div class="actions">
            <button class="btn primary" type="button" id="jumpToPractice">Go to Practice</button>
            <button class="btn" type="button" data-close-mastery>Stay Here</button>
          </div>
        </section>
      </div>`;
    document.body.appendChild(wrapper.firstElementChild);
  }

  function showMasteryModal(nextTitle = "the next lesson") {
    ensureMasteryModal();
    const modal = $("#masteryModal");
    const score = Number(progress.lessonScores[lesson.id]);
    const hasScore = Number.isFinite(score);
    const text = $("#masteryModalText");
    if (text) {
      const listDone=checklistComplete();
      text.textContent = hasScore
        ? `Your current practice score is ${score}%. ${listDone ? "The lesson checklist is complete." : "Complete every lesson checklist item."} Reach ${CONFIG.masteryThreshold}% or higher and complete the checklist to unlock ${nextTitle}.`
        : `Complete every lesson checklist item and reach ${CONFIG.masteryThreshold}% or higher on Lesson Practice to unlock ${nextTitle}.`;
    }
    modal.hidden = false;
    $("#jumpToPractice")?.focus();
  }

  function closeMasteryModal() {
    const modal = $("#masteryModal");
    if (modal) modal.hidden = true;
  }

  function renderNavigation() {
    if (!Array.isArray(unitMap?.lessons)) return;
    const index = unitMap.lessons.findIndex(item => item.id === lesson.id);
    const previous = unitMap.lessons[index - 1];
    const next = unitMap.lessons[index + 1];
    const previousLink = $("#previousLesson");
    const nextLink = $("#nextLesson");

    if (previousLink) {
      if (previous) {
        previousLink.href = previous.file.split("/").pop();
        previousLink.textContent = `← ${previous.title}`;
      } else {
        previousLink.href = "../";
        previousLink.textContent = "← Unit Home";
      }
    }

    if (nextLink) {
      if(window.KhaemenesPreAlgebraLessonV2){window.KhaemenesPreAlgebraLessonV2.gateNext();return;}
      if(canonicalChecklistOwner()){
        nextLink.href="#lessonCompletion";
        nextLink.dataset.locked="true";
        nextLink.setAttribute("aria-disabled","true");
        nextLink.classList.add("locked");
        nextLink.classList.remove("is-ready");
        nextLink.textContent="Next Lesson · Waiting for checklist verification";
        return;
      }
      const mastered = bestLessonScore(lesson.id) >= CONFIG.masteryThreshold;
      const checklistReady = checklistComplete();
      const readyToAdvance = mastered && checklistReady && persistenceHealthy;
      const targetHref = next ? next.file.split("/").pop() : "../practice/core.html";
      const targetTitle = next ? next.title : "Core Practice";

      nextLink.dataset.targetHref = targetHref;
      nextLink.dataset.targetTitle = targetTitle;
      nextLink.dataset.locked = String(!readyToAdvance);
      nextLink.setAttribute("aria-disabled", String(!readyToAdvance));

      if (readyToAdvance) {
        nextLink.href = targetHref;
        nextLink.textContent = `Next Lesson · ${targetTitle} →`;
        nextLink.classList.remove("locked");
        nextLink.classList.add("is-ready");
        nextLink.setAttribute("aria-label", `Next Lesson: ${targetTitle}`);
      } else {
        nextLink.href = "#lessonCompletion";
        nextLink.textContent = `Next Lesson · Locked until checklist + ${CONFIG.masteryThreshold}% mastery`;
        nextLink.classList.add("locked");
        nextLink.classList.remove("is-ready");
        nextLink.setAttribute("aria-label", `Next Lesson locked. Complete every checklist item and reach ${CONFIG.masteryThreshold}% mastery.`);
      }
    }
  }

  function recordContinueLearning() {
    saveJSON(CONFIG.continueKey, {
      course: "prealgebra",
      unit: unitMap?.unit?.id || "unit-01",
      lesson: lesson.id,
      title: lesson.title,
      url: window.location.pathname,
      at: new Date().toISOString()
    });
  }

  function renderMasteryLanguage() {
    $$("[data-mastery-threshold]").forEach(node => {
      node.textContent = `${CONFIG.masteryThreshold}%`;
    });
  }

  function downloadJSON(filename, data) {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 666);
  }

  function exportLesson() {
    downloadJSON(`unit01-${lesson.id}-record.json`, {
      schema_version: "2.1",
      exported_at: new Date().toISOString(),
      course: { id: "KH-MATH-PA", title: "Pre-Algebra" },
      unit: { id: unitMap?.unit?.id || "KH-MATH-PA-U01", title: unitMap?.unit?.title || "Unit 1" },
      lesson: { id: lesson.id, title: lesson.title },
      pathway: progress.pathway,
      mastery_threshold: CONFIG.masteryThreshold,
      score: progress.lessonScores[lesson.id] ?? null,
      completed: progress.completedLessons.includes(lesson.id),
      reviewed: progress.reviewedLessons.includes(lesson.id),
      notes: progress.lessonNotes[lesson.id] || "",
      reflection: progress.reflections[lesson.id] || ""
    });
  }

  function setMessage(selector, message) {
    const target = $(selector);
    if (target) target.textContent = message;
  }

  function bindEvents() {
    $("#pathwayTabs")?.addEventListener("click", event => {
      const button = event.target.closest("[data-pathway]");
      if (button) selectPathway(button.dataset.pathway);
    });

    $("#pathwaySelect")?.addEventListener("change", event => selectPathway(event.target.value));
    $("#vocabLanguage")?.addEventListener("change", renderVocabulary);

    $("#setExplorer")?.addEventListener("click", event => {
      const button = event.target.closest("[data-set-index]");
      if (button) showSet(Number(button.dataset.setIndex));
    });


    $("#factorLab")?.addEventListener("click", event => {
      const preset = event.target.closest("[data-factor-value]");
      if (preset) showFactorLabValue(preset.dataset.factorValue);
      if (event.target.closest("#buildFactors")) showFactorLabValue($("#factorLabNumber")?.value);
    });
    $("#factorLab")?.addEventListener("keydown", event => {
      if (event.key === "Enter" && event.target.matches("#factorLabNumber")) {
        event.preventDefault();
        showFactorLabValue(event.target.value);
      }
    });

    $("#numberInspector")?.addEventListener("click", event => {
      const preset = event.target.closest("[data-inspect-value]");
      if (preset) showNumberInspection(preset.dataset.inspectValue);
      if (event.target.closest("#inspectNumber")) showNumberInspection($("#inspectorNumber")?.value);
    });
    $("#numberInspector")?.addEventListener("keydown", event => {
      if (event.key === "Enter" && event.target.matches("#inspectorNumber")) {
        event.preventDefault();
        showNumberInspection(event.target.value);
      }
    });

    $("#gcfLcmLab")?.addEventListener("click", event => {
      const preset = event.target.closest("[data-gcf-a]");
      if (preset) showGcfLcm(preset.dataset.gcfA, preset.dataset.gcfB);
      if (event.target.closest("#compareNumbers")) showGcfLcm($("#gcfA")?.value, $("#gcfB")?.value);
    });
    $("#gcfLcmLab")?.addEventListener("keydown", event => {
      if (event.key === "Enter" && (event.target.matches("#gcfA") || event.target.matches("#gcfB"))) {
        event.preventDefault();
        showGcfLcm($("#gcfA")?.value, $("#gcfB")?.value);
      }
    });

    $("#expressionStepper")?.addEventListener("click", event => {
      const button = event.target.closest("[data-expression-index]");
      if (button) showExpression(button.dataset.expressionIndex);
    });

    $("#estimationLab")?.addEventListener("click", event => {
      const button=event.target.closest("[data-estimate-index]");
      if(button) showEstimate(button.dataset.estimateIndex);
    });

    $("#quickCheckList")?.addEventListener("click", event => {
      const button = event.target.closest("[data-check]");
      if (button) checkQuick(Number(button.dataset.check));
    });

    $("#questionList")?.addEventListener("change", savePracticeDraft);
    $("#lessonCompletionChecklist")?.addEventListener("change", event => {
      const input=event.target.closest("input[data-checklist-key]");
      if(input&&!window.KhaemenesPreAlgebraLessonV2&&!canonicalChecklistOwner()) setManualChecklistItem(input.dataset.checklistKey,input.checked);
    });
    $("#lessonCompletionChecklist")?.addEventListener("click", event => {
      const jump=event.target.closest("[data-nav-section]");
      if(jump&&!window.KhaemenesPreAlgebraLessonV2&&!canonicalChecklistOwner()) jumpToChecklistSection(jump.dataset.navSection);
    });
    $("#submitPractice")?.addEventListener("click", scorePractice);
    $("#resetPractice")?.addEventListener("click", resetPractice);
    $("#markComplete")?.addEventListener("click", toggleReviewed);
    $("#saveNotes")?.addEventListener("click", saveNotes);
    $("#saveReflection")?.addEventListener("click", saveReflection);
    $("#exportLesson")?.addEventListener("click", exportLesson);
    $("#printLesson")?.addEventListener("click", () => window.print());

    $("#nextLesson")?.addEventListener("click", event => {
      const link = event.currentTarget;
      if (link.dataset.locked !== "true") return;
      event.preventDefault();
      showMasteryModal(link.dataset.targetTitle || "the next lesson");
      $("#lessonCompletion")?.scrollIntoView({ behavior: "smooth", block: "start" });
    });

    document.addEventListener("click", event => {
      if (event.target.closest("[data-close-mastery]")) closeMasteryModal();
      if (event.target.closest("#jumpToPractice")) {
        closeMasteryModal();
        $("#practice")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });

    document.addEventListener("keydown", event => {
      if (event.key === "Escape" && !$("#masteryModal")?.hidden) closeMasteryModal();
    });
  }

  function init() {
    normalizeProgress();
    initTheme();
    ensureMasteryModal();
    bindEvents();
    render();
    recordContinueLearning();
  }

  if(controlled())window.KhaemenesPreAlgebraControlledRecord=Object.freeze({async refresh(record){progress=clone(record);normalizeProgress();persistenceHealthy=true;renderRecord();renderCompletionChecklist();renderNavigation();},failed(){persistenceHealthy=false;renderNavigation();}});
  init();
})();