(() => {
  "use strict";

  const contract = window.KhaemenesCourseEntryContract;
  const previewReadOnly = document.documentElement.dataset.mathEntrancePreview === "true";
  const html = document.documentElement;
  const courseId = html.dataset.mathCourseId || "";
  const readinessKey = html.dataset.mathReadinessKey || "";
  const entryMode = html.dataset.mathEntry || "course";
  const evidenceKey = html.dataset.mathEvidenceKey || "";
  const evidencePath = html.dataset.mathEvidencePath || "";
  const prefixes = (html.dataset.mathStoragePrefixes || "").split(",").map(x => x.trim()).filter(Boolean);
  const academyHref = "https://vervenveda.com/Khaemenes_Academy.github.io/";

  const raw = {
    get: Storage.prototype.getItem,
    set: Storage.prototype.setItem,
    remove: Storage.prototype.removeItem
  };
  const claimPrefix = `__khaemenes_legacy_claim_v1:${encodeURIComponent(courseId)}:`;
  const parseLegacy = value => {
    try { return JSON.parse(value || "null"); } catch { return null; }
  };
  const claimKey = base => `${claimPrefix}${encodeURIComponent(base)}`;
  const learnerTarget = (base, profile) => contract.scopedKey(base, profile);

  function readScopedTarget(base, profile) {
    const target = learnerTarget(base, profile);
    if (raw.get.call(localStorage, target) !== null) return target;
    const claim = parseLegacy(raw.get.call(localStorage, claimKey(base)));
    const legacyOwner = claim?.legacyLearnerId || claim?.learnerId || null;
    if (legacyOwner && legacyOwner !== profile.learnerId) return null;
    if (!claim) {
      const legacy = raw.get.call(localStorage, base);
      if (legacy !== null) {
        raw.set.call(
          localStorage,
          claimKey(base),
          JSON.stringify({
            version: 1,
            legacyLearnerId: profile.learnerId,
            learners: [profile.learnerId],
            claimed_at: new Date().toISOString()
          })
        );
        raw.set.call(localStorage, target, legacy);
      }
    }
    return target;
  }

  function writeScopedTarget(base, profile) {
    const target = learnerTarget(base, profile);
    const key = claimKey(base);
    const claim = parseLegacy(raw.get.call(localStorage, key)) || {
      version: 1,
      legacyLearnerId: null,
      learners: []
    };
    claim.learners = Array.isArray(claim.learners) ? claim.learners : [];
    if (!claim.learners.includes(profile.learnerId)) claim.learners.push(profile.learnerId);
    raw.set.call(localStorage, key, JSON.stringify(claim));
    return target;
  }

  const scoped = (key, mode = "read") => {
    if (!key || key.includes(":learner:")) return key;
    const learnerScoped = key === "khaemenes-high-pinned-courses-v2" ||
      prefixes.some(prefix => key === prefix || key.startsWith(prefix));
    if (!learnerScoped) return key;
    const profile = contract?.readAcademyProfile?.();
    if (!profile) return null;
    return mode === "write"
      ? writeScopedTarget(key, profile)
      : readScopedTarget(key, profile);
  };
  if (!previewReadOnly && !window.KhaemenesLearnerScope) {
  Storage.prototype.getItem = function(key) {
    const target = scoped(String(key), "read");
    return target === null ? null : raw.get.call(this, target);
  };
  Storage.prototype.setItem = function(key, value) {
    const target = scoped(String(key), "write");
    if (target !== null) raw.set.call(this, target, value);
  };
  Storage.prototype.removeItem = function(key) {
    const target = scoped(String(key), "write");
    if (target !== null) raw.remove.call(this, target);
  };
  }
  function parse(value) { try { return JSON.parse(value || "null"); } catch { return null; } }
  function readScoped(base, profile) {
    if (!profile || !base) return null;
    if (previewReadOnly) return contract.readJSON(base, null, profile);
    try {
      const target = readScopedTarget(base, profile);
      return target === null ? null : parseLegacy(raw.get.call(localStorage, target));
    } catch { return null; }
  }
  function number(value) {
    const n = Number(value);
    return Number.isFinite(n) && n >= 0 && n <= 100 ? n : null;
  }
  function extractScore(value) {
    if (!value || typeof value !== "object") return null;
    const preferred = ["overall_percent", "overallPercent", "percent", "percentage", "score", "bestScore", "best_score"];
    for (const key of preferred) {
      const n = number(value[key]);
      if (n !== null) return n;
    }
    if (Array.isArray(value.attempts)) {
      for (const attempt of [...value.attempts].reverse()) {
        const n = extractScore(attempt);
        if (n !== null) return n;
      }
    }
    for (const child of Object.values(value)) {
      const n = extractScore(child);
      if (n !== null) return n;
    }
    return null;
  }
  function publishReadiness() {
    if (entryMode !== "diagnostic" || !readinessKey || !evidenceKey || !contract) return;
    const profile = contract.readAcademyProfile?.();
    const evidence = readScoped(evidenceKey, profile);
    const score = extractScore(evidencePath ? evidence?.[evidencePath] : evidence);
    if (!profile || score === null) return;
    const signature = `${profile.learnerId}:${evidence?.[evidencePath]?.attempts?.length || evidence?.attempts?.length || "one"}:${score}`;
    if (publishReadiness.last === signature) return;
    publishReadiness.last = signature;
    try {
      contract.writeJSON(readinessKey, {
        schema: "khaemenes-course-readiness-v1",
        version: 1,
        course_id: courseId,
        source: "math-diagnostic",
        submitted_at: new Date().toISOString(),
        overall_percent: score,
        strand_scores: { overall: { percent: score, source: "diagnostic" } },
        route: contract.routeFor(score, { overall: score }, ["overall"]),
        trust: { classification: "browser-local-self-scored", authoritative: false, editable_storage: true }
      }, profile);
      window.dispatchEvent(new CustomEvent("khaemenes:math-readiness-saved", { detail: { courseId, score } }));
    } catch {}
  }


  // In Algebra I the Week 1 diagnostic chooses instructional support, not a grade lock.
  function passingReadiness(result){return [...(Array.isArray(result?.attempt_history)?result.attempt_history:[]),result?.lastResult].filter(Boolean).some(a=>a.id==="KH-MATH-A1-DIAGNOSTIC"&&a.total===36&&typeof a.score==="number"&&Number.isInteger(a.score)&&a.score>=0&&a.score<=36&&typeof a.percent==="number"&&Number.isFinite(a.percent)&&a.percent>=80&&a.percent<=100&&Math.abs(a.score/36*100-a.percent)<0.2)}
  function algebraHasPriorWork(profile) {
    const keys = [];
    for (let n = 1; n <= 13; n++) {
      const u = String(n).padStart(2, "0");
      keys.push(`khaemenes-algebra1-unit${u}-a3-v1`, `khaemenes-algebra1-unit${u}-progress-v1`);
    }
    keys.push("khaemenes-algebra1-course-v1","khaemenes-algebra1-weekly-mastery-v2",
      "khaemenes-algebra1-midterm-result-v1", "khaemenes-algebra1-final-result-v1");
    const evidence = v => !!v && typeof v === "object" && (
      (Array.isArray(v.attempts) && v.attempts.length > 0) ||
      (Array.isArray(v.attempt_history) && v.attempt_history.length > 0) ||
      (Array.isArray(v.completed) && v.completed.length > 0) ||
      (v.best && Object.keys(v.best).length > 0) ||
      (v.scores && Object.keys(v.scores).length > 0) ||
      (v.weeks && Object.values(v.weeks).some(w => !!w &&
        (Number.isFinite(w.best) || (Array.isArray(w.attempts) && w.attempts.length > 0)))) ||
      (!!v.lastResult && typeof v.lastResult === "object")
    );
    return keys.some(key => evidence(readScoped(key, profile)));
  }

  function decision() {
    const profile = contract?.readAcademyProfile?.();
    if (!profile) return { allow: false, title: "Choose your learner", message: "Select your learner in the Academy Family Portal before opening this mathematics course. Course records stay separated by Academy learner.", href: academyHref, label: "Return to Academy sign-in" };
    if (entryMode === "diagnostic") return { allow: true, profile };
    if (courseId === "math-algebra1") {
      if (passingReadiness(readScoped(evidenceKey, profile)))
        return { allow: true, profile, pathway: "diagnostic_passed" };
      if (algebraHasPriorWork(profile))
        return { allow: true, profile, pathway: "returning_learner" };
      return { allow: false, title: "Algebra I placement assessment required",
        message: "Complete the 36-question Week 1 diagnostic at 80% or higher before beginning Unit 01, or use existing returning-learner evidence.",
        href: html.dataset.mathDiagnosticHref || "diagnostic/", label: "Open Algebra I Placement Assessment" };
    }
    const readiness = contract.readJSON(readinessKey, null, profile);
    const latest = contract.latest(readiness);
    if (contract.readinessIsValid(latest, courseId) && latest.route === "advance") return { allow: true, profile, pathway: "core" };
    if (contract.readinessIsValid(latest, courseId) && latest.route === "advance_with_targeted_refresh") return { allow: true, profile, pathway: "supported" };
    const evidence = readScoped(evidenceKey, profile);
    if (!contract.readinessIsValid(latest, courseId) && evidence && extractScore(evidencePath ? evidence?.[evidencePath] : evidence) !== null) return { allow: true, profile, pathway: "returning_learner" };
    if (latest?.route === "unit_0_refresher") return { allow: false, title: "Continue your mathematics readiness", message: "This result recommends a targeted prerequisite refresh before the official course sequence. Work at your own pace; there is no deadline.", href: html.dataset.mathDiagnosticHref || "diagnostic/", label: "Open readiness diagnostic" };
    return { allow: false, title: "Begin with mathematics readiness", message: "Complete the low-stakes readiness check first. It keeps the course path and saved work tied to the selected Academy learner.", href: html.dataset.mathDiagnosticHref || "diagnostic/", label: "Open readiness diagnostic" };
  }

  function mount(result) {
    if (result.allow) { html.dataset.mathEntryOpen = "true"; return; }
    if (document.getElementById("khaemenesMathEntryGate")) return;
    html.dataset.mathEntryBlocked = "true";
    const gate = document.createElement("section");
    gate.id = "khaemenesMathEntryGate";
    gate.setAttribute("role", "dialog");
    gate.setAttribute("aria-modal", "true");
    gate.setAttribute("aria-labelledby", "mathEntryTitle");
    gate.style.cssText = "position:fixed;inset:0;z-index:99999;overflow:auto;display:flex;align-items:center;justify-content:center;padding:clamp(20px,5vw,64px);background:#f4f0e7;color:#15251f";
    const card = document.createElement("article");
    card.style.cssText = "width:min(720px,100%);padding:clamp(22px,4vw,44px);border:1px solid #c9c2b2;border-radius:7px;background:#fffefa;box-shadow:0 14px 40px rgba(27,34,29,.12);font:400 18px/1.65 system-ui,sans-serif";
    const kicker = document.createElement("p");
    kicker.textContent = "Khaemenes Academy · Algebra I";
    kicker.style.cssText = "margin:0 0 16px;color:#526459;font:500 14px/1.5 system-ui,sans-serif;letter-spacing:.04em";
    const title = document.createElement("h1");
    title.id = "mathEntryTitle";
    title.textContent = result.title;
    title.style.cssText = "margin:0 0 16px;font:400 clamp(28px,4vw,36px)/1.25 Georgia,serif";
    title.style.setProperty("color","#15251f","important");
    const explanation = document.createElement("p");
    explanation.textContent = result.message;
    explanation.style.cssText = "margin:0 0 22px;font:400 18px/1.65 system-ui,sans-serif";
    explanation.style.setProperty("color","#30413d","important");
    const detail = document.createElement("p");
    detail.textContent = "Your lessons and scores remain attached to the learner you select. After choosing a learner, return to this tab and refresh to continue.";
    detail.style.cssText = "margin:0 0 24px;padding:15px 18px;border-left:3px solid #b48b45;background:#f6f1e7;border-radius:7px;font:400 16px/1.6 system-ui,sans-serif";
    detail.style.setProperty("color","#243d33","important");
    const actions = document.createElement("div");
    actions.style.cssText = "display:flex;flex-wrap:wrap;gap:12px";
    const open = document.createElement("a");
    open.href = result.href;
    open.textContent = result.href === academyHref ? "Open Academy Family Portal" : result.label;
    open.style.cssText = "display:inline-flex;align-items:center;justify-content:center;min-height:48px;padding:12px 20px;border:1px solid #243d33;border-radius:7px;background:#243d33;color:#fffefa!important;text-decoration:none;font:500 16px/1.4 system-ui,sans-serif";
    open.style.setProperty("color","#fffefa","important");
    actions.append(open);
    if(result.href !== academyHref){
      const home = document.createElement("a");
      home.href = academyHref;
      home.textContent = "Choose a different learner";
      home.style.cssText = "display:inline-flex;align-items:center;justify-content:center;min-height:48px;padding:12px 18px;border:1px solid #aab2a7;border-radius:7px;background:#fff;color:#15251f!important;text-decoration:none;font:500 16px/1.4 system-ui,sans-serif";
      home.style.setProperty("color","#15251f","important");
      actions.append(home);
    }
    const back = document.createElement("p");
    back.textContent = "Already selected a learner? Return here and refresh the page.";
    back.style.cssText = "margin:20px 0 0;font:400 15px/1.5 system-ui,sans-serif";
    back.style.setProperty("color","#526459","important");
    card.append(kicker,title,explanation,detail,actions,back);
    gate.append(card);
    document.querySelectorAll("body > :not(script)").forEach(node => { node.inert = true; });
    if (courseId === "math-algebra1" && entryMode === "course") {
      // Match the approved Pre-Algebra blocked entrance: do not paint the course behind the gate.
      const isolation = document.createElement("style");
      isolation.textContent = 'html[data-math-entry-blocked="true"] body > :not(#khaemenesMathEntryGate):not(script):not(style){display:none!important} #khaemenesMathEntryGate{box-sizing:border-box;background:#f4f0e7!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important} #khaemenesMathEntryGate a{box-sizing:border-box}';
      document.head.append(isolation);
    }
    document.body.append(gate);
    open.focus();
  }

  window.KhaemenesMathEntry = Object.freeze({ decision, publishReadiness, scopedKey: scoped });
  if (previewReadOnly) return;
  if (entryMode === "diagnostic") {
    publishReadiness();
    window.addEventListener("storage", publishReadiness);
    window.setInterval(publishReadiness, 500);
  }
  const run = () => mount(decision());
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run, { once: true }); else run();
})();
