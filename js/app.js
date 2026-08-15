let profile = null;
let students = {};
let currentView = "loading";
let orgSelectedSlug = null;
let expandedLevel = {};
let expandedFModule = {};
let fundReturnView = "student";
let activeMacroTab = 0;
let examTarget = null; // {kind:'sub'|'macro', globalIndex?, macroKey?, returnView}
let achReturnView = "student";

function slugify(name){
  return name.trim().toLowerCase()
    .normalize("NFD").replace(/[\u0300-\u036f]/g,"")
    .replace(/[^a-z0-9]+/g,"-").replace(/(^-|-$)/g,"");
}
function initials(name){
  const parts = name.trim().split(/\s+/);
  return ((parts[0]||"")[0]||"").toUpperCase() + ((parts[1]||"")[0]||"").toUpperCase();
}
function emptyProgress(){ return {}; }
function fundamentalsDefault(){
  return { modulesSeen:{}, quizAnswers:{}, quizSubmitted:false, checklist:{} };
}
function ensureFundamentals(s){
  if(s && !s.fundamentals) s.fundamentals = fundamentalsDefault();
  return s ? s.fundamentals : fundamentalsDefault();
}
function fundamentalsScore(f){
  let quizScore = 0;
  if(f.quizSubmitted){
    FUNDAMENTALS_QUIZ.forEach((item,qi)=>{ if(f.quizAnswers[qi]===item.c) quizScore++; });
  }
  const checkScore = Object.values(f.checklist).filter(Boolean).length;
  return { quizScore, checkScore, total: quizScore+checkScore, max: FUNDAMENTALS_MAX_SCORE };
}
function fundamentalsProgressPct(f){
  const modPct = Object.keys(f.modulesSeen).length / FUNDAMENTALS_MODULES.length * 40;
  const answered = Object.keys(f.quizAnswers).length;
  const quizPct = f.quizSubmitted ? 40 : (answered/FUNDAMENTALS_QUIZ.length*40);
  const checkPct = Object.values(f.checklist).filter(Boolean).length/FUNDAMENTALS_CHECKLIST.length*20;
  return modPct+quizPct+checkPct;
}
function fundamentalsLevel(score){
  if(score.total<=6) return {name:"Principiante auditivo", desc:"Repite los primeros módulos antes de avanzar; practica encontrar el \u201c1\u201d a diario con distintas canciones."};
  if(score.total<=12) return {name:"Oído en desarrollo", desc:"Ya reconoces varias secciones y el pulso; enfócate en traducirlo al cuerpo con más contraste."};
  return {name:"Bailador con musicalidad", desc:"Buen dominio de los fundamentos; el siguiente paso es refinar el styling y anticipar cambios cada vez más sutiles."};
}

/* ============ Exámenes de sub-nivel / macro-nivel y medallas ============ */
function examsDefault(){ return { subExams:{}, macroExams:{} }; }
function ensureExamsState(s){
  if(!s.subExams) s.subExams = {};
  if(!s.macroExams) s.macroExams = {};
  return s;
}
function getExamQuestions(target){
  return target.kind==='sub' ? generateSubLevelExam(target.globalIndex) : generateMacroExam(target.macroKey);
}
function getExamState(s, target){
  ensureExamsState(s);
  if(target.kind==='sub'){
    if(!s.subExams[target.globalIndex]) s.subExams[target.globalIndex] = {answers:{}, submitted:false, score:0, passed:false};
    return s.subExams[target.globalIndex];
  }
  if(!s.macroExams[target.macroKey]) s.macroExams[target.macroKey] = {answers:{}, submitted:false, score:0, passed:false};
  return s.macroExams[target.macroKey];
}

function subLevelStepsAllMastered(progress, globalIndex){
  const lvl = CURRICULUM[globalIndex];
  return lvl.steps.length>0 && lvl.steps.every((_,si)=>{
    const st = progress[globalIndex+"-"+si];
    return st && st.mastered;
  });
}
function subExamPassed(s, globalIndex){
  ensureExamsState(s);
  const ex = s.subExams[globalIndex];
  return !!(ex && ex.passed);
}
function subLevelCompleted(s, globalIndex){
  return subLevelStepsAllMastered(s.progress, globalIndex) && subExamPassed(s, globalIndex);
}
function macroExamPassed(s, macroKey){
  ensureExamsState(s);
  const ex = s.macroExams[macroKey];
  return !!(ex && ex.passed);
}
function hasNextMacro(macroIdx){ return macroIdx < CURRICULUM_GROUPS.length-1; }
function macroSubsCompleted(s, macroIdx){
  return SUBLEVEL_META.filter(m=>m.macroIdx===macroIdx).every(m=>subLevelCompleted(s, m.globalIndex));
}
function macroFullyCompleted(s, macroIdx){
  if(!macroSubsCompleted(s, macroIdx)) return false;
  if(!hasNextMacro(macroIdx)) return true;
  return macroExamPassed(s, CURRICULUM_GROUPS[macroIdx].key);
}
function isSubLevelUnlocked(s, globalIndex){
  const meta = SUBLEVEL_META[globalIndex];
  if(meta.subIdxInMacro>0) return subLevelCompleted(s, globalIndex-1);
  if(meta.macroIdx===0) return true;
  return macroFullyCompleted(s, meta.macroIdx-1);
}
function isMacroUnlocked(s, macroIdx){
  if(macroIdx===0) return true;
  return macroFullyCompleted(s, macroIdx-1);
}
function defaultMacroTab(s){
  for(let mi=0; mi<CURRICULUM_GROUPS.length; mi++){
    if(!macroFullyCompleted(s, mi)) return mi;
  }
  return CURRICULUM_GROUPS.length-1;
}
function badgeEarned(s, badge){
  if(badge.type==='sub') return subLevelCompleted(s, badge.globalIndex);
  const macroIdx = CURRICULUM_GROUPS.findIndex(g=>g.key===badge.macroKey);
  return macroFullyCompleted(s, macroIdx);
}
function countPendingValidations(s){
  let n=0;
  CURRICULUM.forEach((lvl,li)=>lvl.steps.forEach((_,si)=>{
    const st = s.progress[li+"-"+si];
    if(st && st.pendingValidation) n++;
  }));
  return n;
}

function levelStats(progress, levelIdx){
  const lvl = CURRICULUM[levelIdx];
  let mastered=0, practicing=0;
  lvl.steps.forEach((_,si)=>{
    const key = levelIdx+"-"+si;
    const st = progress[key];
    if(st){
      if(st.mastered) mastered++;
      else if(st.practicing) practicing++;
    }
  });
  return {total: lvl.steps.length, mastered, practicing};
}
function overallStats(progress){
  let mastered=0;
  CURRICULUM.forEach((lvl,li)=>{
    lvl.steps.forEach((_,si)=>{
      const st = progress[li+"-"+si];
      if(st && st.mastered) mastered++;
    });
  });
  return {mastered, total: TOTAL_STEPS};
}
function currentLevelIndex(progress){
  for(let li=0; li<CURRICULUM.length; li++){
    const s = levelStats(progress, li);
    if(s.mastered < s.total) return li;
  }
  return CURRICULUM.length - 1;
}

async function ensureStudent(name){
  const slug = slugify(name);
  if(!slug) return null;
  let s = await getStudent(slug);
  if(!s){
    s = {name: name.trim(), slug, createdAt: Date.now(), progress: emptyProgress(), fundamentals: fundamentalsDefault(), subExams:{}, macroExams:{}};
    await saveStudent(slug, s);
  } else {
    ensureFundamentals(s);
    ensureExamsState(s);
  }
  students[slug] = s;
  return s;
}

async function refreshAllStudents(){
  const slugs = await listStudentSlugs();
  for(const slug of slugs){
    const s = await getStudent(slug);
    if(s){ ensureFundamentals(s); ensureExamsState(s); students[slug] = s; }
  }
}

async function init(){
  render();
  profile = loadProfile();
  if(profile && profile.role === "student"){
    const s = await ensureStudent(profile.name);
    activeMacroTab = s ? defaultMacroTab(s) : 0;
    currentView = "student";
  } else if(profile && profile.role === "organizer"){
    currentView = "org-dash";
    await refreshAllStudents();
  } else {
    currentView = "landing";
  }
  render();
}

function dialSVG(pct, size, big){
  const r = size/2 - (big?10:6);
  const c = size/2;
  const circumference = 2*Math.PI*r;
  const offset = circumference * (1 - pct/100);
  const strokeW = big ? 10 : 6;
  return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}">
    <circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="var(--panel-3)" stroke-width="${strokeW}"/>
    <circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="url(#grad)" stroke-width="${strokeW}"
      stroke-linecap="round" stroke-dasharray="${circumference}" stroke-dashoffset="${offset}"
      transform="rotate(-90 ${c} ${c})"/>
    <defs>
      <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="var(--orange)"/>
        <stop offset="100%" stop-color="var(--blue)"/>
      </linearGradient>
    </defs>
    <text x="${c}" y="${c-(big?2:0)}" text-anchor="middle" class="${big?'dial-center-pct':'mini-dial-pct'}" dominant-baseline="middle">${Math.round(pct)}%</text>
    ${big?`<text x="${c}" y="${c+22}" text-anchor="middle" class="dial-center-lbl">nivel actual</text>`:''}
  </svg>`;
}

function escapeHtml(s){
  return s.replace(/[&<>"']/g, c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}

function renderMacroTabs(s, isOrgView){
  return `<div class="macro-tabs">` + CURRICULUM_GROUPS.map((g,mi)=>{
    const unlocked = isOrgView || isMacroUnlocked(s, mi);
    const done = macroFullyCompleted(s, mi);
    let cls = "macro-tab";
    if(mi===activeMacroTab) cls += " active";
    if(!unlocked) cls += " locked";
    if(done) cls += " done";
    return `<div class="${cls}" ${unlocked?`data-select-macro-tab="${mi}"`:""}>
      <span class="macro-tab-icon">${!unlocked ? "🔒" : (done?"✓":"")}</span>
      <span>${escapeHtml(g.name)}</span>
    </div>`;
  }).join("") + `</div>`;
}

function renderMacroSummaryCard(s, macroIdx, isOrgView){
  const group = CURRICULUM_GROUPS[macroIdx];
  const subs = SUBLEVEL_META.filter(m=>m.macroIdx===macroIdx);
  let masteredSteps=0, totalSteps=0;
  subs.forEach(m=>{ const st=levelStats(s.progress, m.globalIndex); masteredSteps+=st.mastered; totalSteps+=st.total; });
  const pct = totalSteps ? (masteredSteps/totalSteps*100) : 0;
  const subsCompleted = macroSubsCompleted(s, macroIdx);
  const fully = macroFullyCompleted(s, macroIdx);
  const mex = s.macroExams[group.key];

  let cta = "";
  if(!isOrgView && subsCompleted && hasNextMacro(macroIdx) && !(mex && mex.passed)){
    cta = `<button class="btn-primary" style="width:100%;margin-top:10px;" data-open-macroexam="${group.key}">Rendir examen de avance a ${escapeHtml(CURRICULUM_GROUPS[macroIdx+1].name)}</button>`;
  } else if(isOrgView && hasNextMacro(macroIdx)){
    const status = subsCompleted ? (mex && mex.passed ? `Aprobado (${mex.score} pts)` : "Sub-niveles listos — examen de avance pendiente") : "Aún completando sub-niveles";
    cta = `<p style="font-size:12px;color:var(--text-faint);margin:10px 0 0;">Examen de avance a ${escapeHtml(CURRICULUM_GROUPS[macroIdx+1].name)}: ${status}</p>`;
  }

  return `<div class="overall" style="margin-bottom:18px;">
    <div class="overall-top"><span>${escapeHtml(group.name)} — progreso de pasos</span><span>${Math.round(pct)}%</span></div>
    <div class="overall-track"><div class="overall-fill" style="width:${pct}%"></div></div>
    ${fully ? `<p style="font-size:12px;color:var(--orange);margin:10px 0 0;font-weight:700;">✓ Nivel ${escapeHtml(group.name)} completado</p>` : cta}
  </div>`;
}

function renderSubLevelsForMacro(s, macroIdx, isOrgView){
  let html = '<div class="levels">';
  SUBLEVEL_META.filter(m=>m.macroIdx===macroIdx).forEach(meta=>{
    const gi = meta.globalIndex;
    const lvl = CURRICULUM[gi];
    const unlocked = isOrgView || isSubLevelUnlocked(s, gi);

    if(!unlocked){
      html += `<div class="level locked-level">
        <div class="level-head">
          <div class="level-head-left">
            <div class="level-num">🔒</div>
            <div>
              <div class="level-name">${escapeHtml(lvl.name)}</div>
              <div class="level-sub">Bloqueado — completa el sub-nivel anterior para desbloquearlo</div>
            </div>
          </div>
        </div>
      </div>`;
      return;
    }

    const stats = levelStats(s.progress, gi);
    const pct = stats.total ? (stats.mastered/stats.total*100) : 0;
    const allStepsMastered = subLevelStepsAllMastered(s.progress, gi);
    const exam = s.subExams[gi];
    const examPassed = !!(exam && exam.passed);
    const completed = allStepsMastered && examPassed;
    const isOpen = !!expandedLevel[gi];

    let cls = "level";
    if(completed) cls += " done";
    else if(stats.mastered>0 || stats.practicing>0) cls += " current";
    if(isOpen) cls += " open";

    html += `<div class="${cls}">
      <div class="level-head" data-toggle-level="${gi}">
        <div class="level-head-left">
          <div class="level-num">${meta.subIdxInMacro+1}</div>
          <div>
            <div class="level-name">${escapeHtml(lvl.name)}</div>
            <div class="level-sub">${stats.mastered}/${stats.total} dominados${stats.practicing?` · ${stats.practicing} en práctica`:""}${examPassed?" · Examen aprobado":""}</div>
          </div>
        </div>
        <div class="level-head-right">
          <div class="level-pct">${Math.round(pct)}%</div>
          <div class="chevron">▾</div>
        </div>
      </div>
      <div class="level-track"><div class="level-track-fill" style="width:${pct}%"></div></div>
      <div class="level-body">
        <div class="step-grid">`;

    lvl.steps.forEach((step, si)=>{
      const key = gi+"-"+si;
      const st = s.progress[key] || {practicing:false, pendingValidation:false, mastered:false};
      let scls = "step";
      if(st.mastered) scls += " mastered";
      else if(st.pendingValidation) scls += " pending";
      else if(st.practicing) scls += " practicing";
      const canTogglePracticing = isOrgView || !st.mastered;
      html += `<div class="${scls}">
        <div class="step-check" ${canTogglePracticing?`data-toggle-practicing="${key}"`:""}>${st.practicing?"✓":""}</div>
        <div class="step-name">${escapeHtml(step)}</div>`;
      if(isOrgView){
        if(st.pendingValidation){
          html += `<div class="step-validate-actions">
            <span class="step-approve" data-validate-step="${key}:1" title="Validar">✓</span>
            <span class="step-reject" data-validate-step="${key}:0" title="Rechazar">✕</span>
          </div>`;
        } else {
          html += `<div class="step-star" data-toggle-mastered="${key}" title="Marcar dominado">★</div>`;
        }
      } else {
        if(st.mastered){
          html += `<div class="step-star readonly" title="Dominado">★</div>`;
        } else if(st.pendingValidation){
          html += `<div class="step-pending-badge" title="Esperando validación del profesor">⏳</div>`;
        } else if(st.practicing){
          html += `<div class="step-report-btn" data-report-step="${key}">Reportar</div>`;
        } else {
          html += `<div class="step-star readonly" style="opacity:.25;">★</div>`;
        }
      }
      html += `</div>`;
    });
    html += `</div>`;

    if(!isOrgView){
      if(allStepsMastered && !examPassed){
        html += `<div class="fexercise" style="margin:12px 16px;">
          <div class="fbox-label">¡Todos los pasos dominados!</div>
          Rinde el examen de este sub-nivel para completarlo.
          <button class="btn-primary" style="width:100%;margin-top:8px;" data-open-subexam="${gi}">Rendir examen</button>
        </div>`;
      } else if(!allStepsMastered){
        html += `<p style="font-size:12px;color:var(--text-faint);padding:0 16px 14px;">Reporta cada paso cuando lo domines para que tu profesor lo valide.</p>`;
      } else if(examPassed){
        html += `<p style="font-size:12px;color:var(--blue);padding:0 16px 14px;">✓ Examen de sub-nivel aprobado (${exam.score} pts).</p>`;
      }
    } else {
      const examStatus = exam ? (exam.submitted ? (exam.passed?`Aprobado (${exam.score} pts)`:`Reprobado (${exam.score} pts) — el alumno puede reintentar`) : "En progreso") : "Aún no rendido";
      html += `<p style="font-size:12px;color:var(--text-faint);padding:0 16px 14px;">Examen de sub-nivel: ${examStatus}</p>`;
    }

    html += `</div>`;
  });
  html += '</div>';
  return html;
}

function renderPendingReview(s){
  const pending = [];
  CURRICULUM.forEach((lvl, li)=>{
    lvl.steps.forEach((step, si)=>{
      const key = li+"-"+si;
      const st = s.progress[key];
      if(st && st.pendingValidation) pending.push({key, step, levelName: lvl.name});
    });
  });
  if(pending.length===0) return "";
  return `<div class="pending-review-card">
    <div class="pending-review-title">⏳ ${pending.length} paso(s) esperando tu validación</div>
    ${pending.map(p=>`<div class="pending-review-row">
      <div><strong>${escapeHtml(p.step)}</strong><br><span style="color:var(--text-faint);font-size:11px;">${escapeHtml(p.levelName)}</span></div>
      <div class="step-validate-actions">
        <span class="step-approve" data-validate-step="${p.key}:1" title="Validar">✓</span>
        <span class="step-reject" data-validate-step="${p.key}:0" title="Rechazar">✕</span>
      </div>
    </div>`).join("")}
  </div>`;
}

function renderAchievementsTeaser(s, context){
  const earned = BADGES.filter(b=>badgeEarned(s,b)).length;
  return `
  <div class="fund-teaser" data-open-achievements="${context}" style="margin-top:-8px;">
    <div class="fund-teaser-left">
      <div class="fund-badge" style="background:var(--blue);color:#0B2038;">Logros</div>
      <h3>🏅 Mis medallas</h3>
      <p>${earned}/${BADGES.length} obtenidas</p>
    </div>
    <div class="fund-teaser-right">
      <span class="fund-arrow">›</span>
    </div>
  </div>`;
}

function renderAchievements(s, isOrgView){
  if(!s) return `<div class="empty">Alumno no encontrado.</div>`;
  const earned = BADGES.filter(b=>badgeEarned(s,b)).length;
  const subBadges = BADGES.filter(b=>b.type==='sub');
  const macroBadges = BADGES.filter(b=>b.type==='macro');
  const renderBadge = b=>{
    const has = badgeEarned(s,b);
    return `<div class="badge-item ${has?'earned':'locked'}">
      <div class="badge-icon">${has ? b.icon : "🔒"}</div>
      <div class="badge-name">${escapeHtml(b.name)}</div>
    </div>`;
  };
  return `
  <div class="back-link" id="back-from-achievements">← Volver</div>
  <div class="fund-header">
    <h2>🏅 Logros${isOrgView?` de ${escapeHtml(s.name)}`:""}</h2>
    <p>${earned}/${BADGES.length} medallas obtenidas por completar sub-niveles y niveles del pensum.</p>
  </div>
  <div class="fsection-title">Niveles</div>
  <div class="badge-grid">${macroBadges.map(renderBadge).join("")}</div>
  <div class="fsection-title">Sub-niveles</div>
  <div class="badge-grid">${subBadges.map(renderBadge).join("")}</div>
  `;
}

function renderLevelExam(){
  const s = examTarget.returnView === "org-student" ? students[orgSelectedSlug] : students[slugify(profile.name)];
  if(!s) return `<div class="empty">Alumno no encontrado.</div>`;
  const qs = getExamQuestions(examTarget);
  const state = getExamState(s, examTarget);
  const editable = examTarget.returnView === "student";
  const title = examTarget.kind==='sub'
    ? `Examen: ${CURRICULUM[examTarget.globalIndex].name}`
    : `Examen de avance: ${CURRICULUM_GROUPS.find(g=>g.key===examTarget.macroKey).name}`;
  const subtitle = examTarget.kind==='sub'
    ? "Reconoce los pasos de este sub-nivel para completarlo."
    : "Reconoce los pasos de todo el nivel para avanzar al siguiente.";
  const answered = Object.keys(state.answers).length;
  const pct = answered/qs.length*100;

  let html = `<div class="back-link" id="back-from-exam">← Volver</div>
  <div class="fund-header"><h2>${escapeHtml(title)}</h2><p>${subtitle}</p></div>
  <div class="q-progress-track fq-progress-track"><div class="fq-progress-fill" style="width:${pct}%"></div></div>`;

  qs.forEach((item, qi)=>{
    html += `<div class="fq-card"><div class="fq-num">Pregunta ${qi+1} de ${qs.length}</div><div class="fq-text">${escapeHtml(item.q)}</div>`;
    item.opts.forEach((opt,oi)=>{
      const sel = state.answers[qi];
      let ocls = "fopt";
      if(!editable) ocls += " disabled";
      if(state.submitted){
        if(oi===item.c) ocls += " correct";
        else if(oi===sel) ocls += " incorrect";
      } else if(sel===oi){
        ocls += " selected";
      }
      html += `<div class="${ocls}" ${editable && !state.submitted ? `data-select-exam-opt="${qi}:${oi}"` : ""}>
        <div class="fletter">${String.fromCharCode(97+oi)}</div><div>${escapeHtml(opt)}</div>
      </div>`;
    });
    html += `</div>`;
  });

  if(state.submitted){
    const passed = state.passed;
    let badgeLine = "";
    if(passed){
      if(examTarget.kind==='sub'){
        const meta = SUBLEVEL_META[examTarget.globalIndex];
        badgeLine = macroSubsCompleted(s, meta.macroIdx) && !hasNextMacro(meta.macroIdx)
          ? `<p style="margin:8px 0 0;">${MACRO_BADGE_ICON[CURRICULUM_GROUPS[meta.macroIdx].key]} ¡También completaste todo el nivel ${escapeHtml(CURRICULUM_GROUPS[meta.macroIdx].name)}!</p>`
          : `<p style="margin:8px 0 0;">⭐ Medalla obtenida: ${escapeHtml(CURRICULUM[examTarget.globalIndex].name)}</p>`;
      } else {
        badgeLine = `<p style="margin:8px 0 0;">🎉 Desbloqueaste el siguiente nivel del pensum.</p>`;
      }
    }
    html += `<div class="fresult-hero" style="margin-top:16px;">
      <div class="fresult-info">
        <h3>${passed ? "¡Aprobado!" : "No alcanzaste el puntaje mínimo"}</h3>
        <p>${state.score}/${qs.length} correctas (${Math.round(state.score/qs.length*100)}%). Se necesita al menos ${Math.round(EXAM_PASS_RATIO*100)}% para aprobar.</p>
        ${badgeLine}
      </div>
    </div>`;
    if(!passed && editable){
      html += `<button class="btn-primary" id="retry-exam-btn" style="width:100%;">Reintentar examen</button>`;
    }
  } else if(editable){
    html += `<div class="fquiz-submit-bar"><button class="btn-primary" id="submit-exam-btn" style="width:100%;">Ver resultado</button></div>`;
  } else {
    html += `<p style="font-size:12px;color:var(--text-faint);">El alumno aún no ha respondido este examen.</p>`;
  }

  return html;
}

function renderLanding(){
  return `
  <div class="landing">
    <div class="wheel-deco"><img src="assets/logo.png" alt="Proyecto M"></div>
    <h1>PROYECTO <span class="m">M</span></h1>
    <p class="tag">Seguimiento de niveles y pasos — Academia de Salsa Casino, Copiapó.</p>
    <div class="role-choice">
      <div class="role-card alumno" data-pick-role="student">
        <div class="icon">A</div>
        <h3>Soy alumno</h3>
        <p>Marca los pasos que estás practicando y mira tu avance por nivel.</p>
      </div>
      <div class="role-card organizador" data-pick-role="organizer">
        <div class="icon">O</div>
        <h3>Soy organizador</h3>
        <p>Supervisa a todos los alumnos y confirma los pasos que ya dominan.</p>
      </div>
    </div>
    <div id="login-area"></div>
  </div>`;
}

function renderLoginBox(role){
  const label = role === "organizer" ? "Tu nombre (organizador)" : "Tu nombre de alumno";
  return `<div class="login-box">
    <input type="text" id="name-input" placeholder="${label}" maxlength="40">
    <button class="btn-primary" id="enter-btn">Entrar</button>
  </div>`;
}

function renderFundTeaser(s, context){
  const f = ensureFundamentals(s);
  const pct = fundamentalsProgressPct(f);
  return `
  <div class="fund-teaser" data-open-fundamentals="${context}">
    <div class="fund-teaser-left">
      <div class="fund-badge">Aprendizaje Fundamental</div>
      <h3>Musicalidad para Bailadores</h3>
      <p>6 módulos + evaluación · ${Math.round(pct)}% completado</p>
    </div>
    <div class="fund-teaser-right">
      <div class="mini-dial">${dialSVG(pct, 56, false)}</div>
      <span class="fund-arrow">›</span>
    </div>
  </div>`;
}

function renderStudentView(s){
  const stats = overallStats(s.progress);
  const overallPct = stats.total ? (stats.mastered/stats.total*100) : 0;
  const curIdx = currentLevelIndex(s.progress);
  const lvlStats = levelStats(s.progress, curIdx);
  const lvlPct = lvlStats.total ? (lvlStats.mastered/lvlStats.total*100) : 0;
  const allDone = stats.mastered === stats.total;

  return `
  <div class="profile-bar">
    <div class="who">
      <div class="avatar">${escapeHtml(initials(s.name))}</div>
      <div>
        <div class="who-name">${escapeHtml(s.name)}</div>
        <span class="badge-role stu">Alumno</span>
      </div>
    </div>
    <div class="btn-ghost" id="logout-btn">Cambiar de perfil</div>
  </div>

  ${renderFundTeaser(s, "student")}
  ${renderAchievementsTeaser(s, "student")}

  <div class="dial-wrap">
    <div class="dial">${dialSVG(lvlPct, 150, true)}</div>
    <div class="dial-info">
      <h2>${allDone ? "¡Pensum completo!" : escapeHtml(CURRICULUM[curIdx].name)}</h2>
      <p>${allDone ? "Has dominado todos los pasos del pensum. ¡Felicidades!" : `${lvlStats.mastered} de ${lvlStats.total} pasos dominados en este nivel.`}</p>
      <div class="stat-row">
        <div class="stat"><b>${stats.mastered}</b><span>pasos dominados</span></div>
        <div class="stat"><b>${curIdx+1}/${CURRICULUM.length}</b><span>nivel actual</span></div>
      </div>
    </div>
  </div>

  <div class="overall">
    <div class="overall-top"><span>Progreso total del pensum</span><span>${Math.round(overallPct)}%</span></div>
    <div class="overall-track"><div class="overall-fill" style="width:${overallPct}%"></div></div>
  </div>

  ${renderMacroTabs(s, false)}
  ${renderMacroSummaryCard(s, activeMacroTab, false)}
  ${renderSubLevelsForMacro(s, activeMacroTab, false)}
  `;
}

function renderFundModulesAccordion(f, editable){
  let html = '<div class="levels">';
  FUNDAMENTALS_MODULES.forEach((m, mi)=>{
    const seen = !!f.modulesSeen[mi];
    const isOpen = !!expandedFModule[mi];
    let cls = "level fmodule";
    if(seen) cls += " done";
    if(isOpen) cls += " open";
    html += `<div class="${cls}">
      <div class="level-head" data-toggle-fmodule="${mi}" data-fmodule-editable="${editable?1:0}">
        <div class="level-head-left">
          <div class="level-num">${mi+1}</div>
          <div>
            <div class="level-name">${escapeHtml(m.name)}</div>
            <div class="level-sub">${escapeHtml(m.sub)}</div>
          </div>
        </div>
        <div class="level-head-right">
          <span>${seen ? "Visto ✓" : "Nuevo"}</span>
          <div class="chevron">▾</div>
        </div>
      </div>
      <div class="level-body"><div style="padding:4px 16px 16px;">${m.body}</div></div>
    </div>`;
  });
  html += '</div>';
  return html;
}

function renderFundQuiz(f, editable){
  const answered = Object.keys(f.quizAnswers).length;
  const pct = answered/FUNDAMENTALS_QUIZ.length*100;
  let html = `<div class="q-progress-track fq-progress-track"><div class="fq-progress-fill" style="width:${pct}%"></div></div>`;
  FUNDAMENTALS_QUIZ.forEach((item,qi)=>{
    html += `<div class="fq-card">
      <div class="fq-num">Pregunta ${qi+1} de ${FUNDAMENTALS_QUIZ.length}</div>
      <div class="fq-text">${escapeHtml(item.q)}</div>`;
    item.opts.forEach((opt,oi)=>{
      const sel = f.quizAnswers[qi];
      let ocls = "fopt";
      if(!editable) ocls += " disabled";
      if(f.quizSubmitted){
        if(oi===item.c) ocls += " correct";
        else if(oi===sel) ocls += " incorrect";
      } else if(sel===oi){
        ocls += " selected";
      }
      html += `<div class="${ocls}" ${editable && !f.quizSubmitted ? `data-select-fopt="${qi}:${oi}"` : ""}>
        <div class="fletter">${String.fromCharCode(97+oi)}</div>
        <div>${escapeHtml(opt)}</div>
      </div>`;
    });
    html += `</div>`;
  });
  return html;
}

function renderFundChecklist(f, editable){
  return FUNDAMENTALS_CHECKLIST.map((txt,ci)=>{
    const checked = !!f.checklist[ci];
    return `<div class="fcheck-item ${checked?'checked':''} ${editable?'':'disabled'}" ${editable?`data-toggle-fcheck="${ci}"`:""}>
      <div class="fcheck-box"></div><span>${escapeHtml(txt)}</span>
    </div>`;
  }).join("");
}

function renderFundamentals(s, editable){
  if(!s) return `<div class="empty">Alumno no encontrado.</div>`;
  const f = ensureFundamentals(s);
  const score = fundamentalsScore(f);
  const pct = fundamentalsProgressPct(f);
  const level = fundamentalsLevel(score);
  const modulesSeenCount = Object.keys(f.modulesSeen).length;

  return `
  <div class="back-link" id="back-from-fundamentals">← Volver</div>

  <div class="profile-bar">
    <div class="who">
      <div class="avatar">${escapeHtml(initials(s.name))}</div>
      <div>
        <div class="who-name">${escapeHtml(s.name)}</div>
        <span class="badge-role ${editable?'stu':'org'}">${editable ? "Aprendizaje Fundamental" : "Vista de supervisión"}</span>
      </div>
    </div>
  </div>

  <div class="fund-header">
    <h2>Musicalidad para Bailadores</h2>
    <p>Curso fundamental: escucha, entiende y baila la estructura de un tema de salsa — del oído al cuerpo, paso a paso.</p>
  </div>

  <div class="fresult-hero">
    <div class="dial">${dialSVG(pct, 120, true)}</div>
    <div class="fresult-info">
      <h3>${f.quizSubmitted ? level.name : "Curso en progreso"}</h3>
      <p>${f.quizSubmitted ? level.desc : "Recorre los 6 módulos, responde el quiz y marca la rúbrica práctica para ver tu nivel."}</p>
      <div class="fresult-stats">
        <div class="stat"><b>${modulesSeenCount}/${FUNDAMENTALS_MODULES.length}</b><span>módulos vistos</span></div>
        <div class="stat"><b>${f.quizSubmitted ? score.quizScore : "—"}/${FUNDAMENTALS_QUIZ.length}</b><span>quiz</span></div>
        <div class="stat"><b>${score.total}/${score.max}</b><span>puntaje total</span></div>
      </div>
    </div>
  </div>

  <div class="fsection-title">Módulos</div>
  <p class="fsection-sub">Toca cada módulo para expandirlo y marcarlo como visto.</p>
  ${renderFundModulesAccordion(f, editable)}

  <div class="fsection-title">Evaluación de conocimientos</div>
  <p class="fsection-sub">12 preguntas · 1 punto cada una.</p>
  ${renderFundQuiz(f, editable)}
  ${editable && !f.quizSubmitted ? `
    <div class="fquiz-submit-bar">
      <button class="btn-primary" id="submit-fquiz-btn" style="width:100%;">Ver resultado</button>
    </div>` : ""}

  <div class="fsection-title">Rúbrica práctica — Reto 3</div>
  <p class="fsection-sub">Grábate bailando en solitario aplicando el mapa de la canción y marca lo que lograste.</p>
  ${renderFundChecklist(f, editable)}

  <table class="ftable" style="margin-top:14px;">
    <tr><th>Puntaje total</th><th>Nivel</th></tr>
    <tr class="${f.quizSubmitted && score.total<=6 ? 'fhit':''}"><td>0 – 6</td><td>Principiante auditivo</td></tr>
    <tr class="${f.quizSubmitted && score.total>6 && score.total<=12 ? 'fhit':''}"><td>7 – 12</td><td>Oído en desarrollo</td></tr>
    <tr class="${f.quizSubmitted && score.total>12 ? 'fhit':''}"><td>13 – 18</td><td>Bailador con musicalidad</td></tr>
  </table>
  `;
}

function renderOrgDash(){
  const list = Object.values(students).sort((a,b)=>{
    const oa = overallStats(a.progress).mastered, ob = overallStats(b.progress).mastered;
    return ob - oa;
  });
  let body;
  if(list.length === 0){
    body = `<div class="empty"><div class="big">☆</div><p>Todavía no hay alumnos registrados.<br>Agrega el primero arriba.</p></div>`;
  } else {
    body = `<div class="student-grid">` + list.map(s=>{
      const stats = overallStats(s.progress);
      const pct = stats.total ? (stats.mastered/stats.total*100) : 0;
      const curIdx = currentLevelIndex(s.progress);
      const allDone = stats.mastered === stats.total;
      const pending = countPendingValidations(s);
      return `<div class="student-card" data-open-student="${s.slug}">
        <div class="mini-dial" style="position:relative;">
          ${dialSVG(pct, 56, false)}
          ${pending>0?`<div class="pending-dot">${pending}</div>`:""}
        </div>
        <div>
          <div class="sc-name">${escapeHtml(s.name)}</div>
          <div class="sc-level">${allDone ? "Pensum completo" : escapeHtml(CURRICULUM[curIdx].name)}</div>
          <div class="sc-meta">${stats.mastered}/${stats.total} pasos dominados${pending>0?` · ${pending} por validar`:""}</div>
        </div>
      </div>`;
    }).join("") + `</div>`;
  }

  return `
  <div class="profile-bar">
    <div class="who">
      <div class="avatar">${escapeHtml(initials(profile.name || "O"))}</div>
      <div>
        <div class="who-name">${escapeHtml(profile.name || "Organizador")}</div>
        <span class="badge-role org">Organizador</span>
      </div>
    </div>
    <div class="btn-ghost" id="logout-btn">Cambiar de perfil</div>
  </div>

  <div class="org-header">
    <h2 style="font-family:var(--font-body);font-size:16px;font-weight:800;color:var(--text-dim);">Alumnos (${list.length})</h2>
    <div class="add-student">
      <input type="text" id="new-student-input" placeholder="Nombre del alumno" maxlength="40">
      <button class="btn-primary" id="add-student-btn" style="padding:10px 18px;font-size:13px;">Agregar</button>
    </div>
  </div>
  ${body}
  `;
}

function renderOrgStudentDetail(){
  const s = students[orgSelectedSlug];
  if(!s) return `<div class="empty">Alumno no encontrado.</div>`;
  const stats = overallStats(s.progress);
  const overallPct = stats.total ? (stats.mastered/stats.total*100) : 0;
  const curIdx = currentLevelIndex(s.progress);
  const lvlStats = levelStats(s.progress, curIdx);
  const lvlPct = lvlStats.total ? (lvlStats.mastered/lvlStats.total*100) : 0;
  const allDone = stats.mastered === stats.total;

  return `
  <div class="back-link" id="back-to-org">← Volver a alumnos</div>

  <div class="profile-bar">
    <div class="who">
      <div class="avatar">${escapeHtml(initials(s.name))}</div>
      <div>
        <div class="who-name">${escapeHtml(s.name)}</div>
        <span class="badge-role stu">Vista de supervisión</span>
      </div>
    </div>
  </div>

  <div class="dial-wrap">
    <div class="dial">${dialSVG(lvlPct, 150, true)}</div>
    <div class="dial-info">
      <h2>${allDone ? "¡Pensum completo!" : escapeHtml(CURRICULUM[curIdx].name)}</h2>
      <p>${allDone ? "Este alumno domina todos los pasos del pensum." : `${lvlStats.mastered} de ${lvlStats.total} pasos dominados en este nivel.`}</p>
      <div class="stat-row">
        <div class="stat"><b>${stats.mastered}</b><span>pasos dominados</span></div>
        <div class="stat"><b>${curIdx+1}/${CURRICULUM.length}</b><span>nivel actual</span></div>
      </div>
    </div>
  </div>

  <div class="overall">
    <div class="overall-top"><span>Progreso total del pensum</span><span>${Math.round(overallPct)}%</span></div>
    <div class="overall-track"><div class="overall-fill" style="width:${overallPct}%"></div></div>
  </div>

  ${renderPendingReview(s)}
  ${renderFundSummaryCard(s)}
  ${renderAchievementsSummaryCard(s)}

  <p style="font-size:12px;color:var(--text-faint);margin:-6px 0 14px;">El alumno marca el círculo al practicar y toca "Reportar" cuando cree dominarlo · tú confirmas con ✓ o ✕</p>

  ${renderMacroTabs(s, true)}
  ${renderMacroSummaryCard(s, activeMacroTab, true)}
  ${renderSubLevelsForMacro(s, activeMacroTab, true)}
  `;
}

function renderAchievementsSummaryCard(s){
  const earned = BADGES.filter(b=>badgeEarned(s,b)).length;
  return `
  <div class="fund-summary-card" data-open-achievements="org-student">
    <div style="font-size:28px;">🏅</div>
    <div class="fund-summary-text">
      <h3>Logros</h3>
      <p>${earned}/${BADGES.length} medallas obtenidas</p>
    </div>
  </div>`;
}

function renderFundSummaryCard(s){
  const f = ensureFundamentals(s);
  const score = fundamentalsScore(f);
  const pct = fundamentalsProgressPct(f);
  const statusText = f.quizSubmitted
    ? `${fundamentalsLevel(score).name} · ${score.total}/${score.max} puntos`
    : `Sin evaluación aún · ${Math.round(pct)}% del curso visto`;
  return `
  <div class="fund-summary-card" data-open-fundamentals="org-student">
    <div class="mini-dial">${dialSVG(pct, 56, false)}</div>
    <div class="fund-summary-text">
      <h3>Aprendizaje Fundamental — Musicalidad</h3>
      <p>${statusText}</p>
    </div>
  </div>`;
}

function render(){
  const app = document.getElementById("app");
  let inner = "";

  inner += `<div class="topbar"><div class="brand"><img class="brand-logo" src="assets/logo.png" alt="Proyecto M"><div class="brand-text"><h1>PROYECTO M</h1><span>Academia de Salsa Casino · Copiapó</span></div></div></div>`;

  if(currentView === "loading"){
    inner += `<div class="loading-screen">Cargando…</div>`;
  } else if(currentView === "landing"){
    inner += renderLanding();
  } else if(currentView === "student"){
    const s = students[slugify(profile.name)];
    inner += s ? renderStudentView(s) : `<div class="loading-screen">Cargando alumno…</div>`;
  } else if(currentView === "org-dash"){
    inner += renderOrgDash();
  } else if(currentView === "org-student"){
    inner += renderOrgStudentDetail();
  } else if(currentView === "learning"){
    const activeStudent = fundReturnView === "org-student" ? students[orgSelectedSlug] : students[slugify(profile.name)];
    inner += renderFundamentals(activeStudent, fundReturnView === "student");
  } else if(currentView === "achievements"){
    const activeStudent = achReturnView === "org-student" ? students[orgSelectedSlug] : students[slugify(profile.name)];
    inner += renderAchievements(activeStudent, achReturnView === "org-student");
  } else if(currentView === "level-exam"){
    inner += renderLevelExam();
  }

  app.innerHTML = inner;
  attachHandlers();
}

let pendingRole = null;

function attachHandlers(){
  const app = document.getElementById("app");

  const roleCards = app.querySelectorAll("[data-pick-role]");
  roleCards.forEach(el=>{
    el.addEventListener("click", ()=>{
      pendingRole = el.getAttribute("data-pick-role");
      const area = document.getElementById("login-area");
      area.innerHTML = renderLoginBox(pendingRole);
      document.getElementById("enter-btn").addEventListener("click", handleEnter);
      document.getElementById("name-input").addEventListener("keydown", e=>{ if(e.key==="Enter") handleEnter(); });
      document.getElementById("name-input").focus();
    });
  });

  const logoutBtn = document.getElementById("logout-btn");
  if(logoutBtn){
    logoutBtn.addEventListener("click", ()=>{
      profile = null;
      saveProfile({});
      currentView = "landing";
      render();
    });
  }

  const addBtn = document.getElementById("add-student-btn");
  if(addBtn){
    addBtn.addEventListener("click", handleAddStudent);
    document.getElementById("new-student-input").addEventListener("keydown", e=>{ if(e.key==="Enter") handleAddStudent(); });
  }

  app.querySelectorAll("[data-open-student]").forEach(el=>{
    el.addEventListener("click", ()=>{
      orgSelectedSlug = el.getAttribute("data-open-student");
      currentView = "org-student";
      expandedLevel = {};
      activeMacroTab = defaultMacroTab(students[orgSelectedSlug]);
      render();
    });
  });

  const backBtn = document.getElementById("back-to-org");
  if(backBtn){
    backBtn.addEventListener("click", async ()=>{
      currentView = "org-dash";
      await refreshAllStudents();
      render();
    });
  }

  app.querySelectorAll("[data-toggle-level]").forEach(el=>{
    el.addEventListener("click", ()=>{
      const li = el.getAttribute("data-toggle-level");
      expandedLevel[li] = !expandedLevel[li];
      render();
    });
  });

  app.querySelectorAll("[data-toggle-practicing]").forEach(el=>{
    el.addEventListener("click", (ev)=>{
      ev.stopPropagation();
      handleTogglePracticing(el.getAttribute("data-toggle-practicing"));
    });
  });
  app.querySelectorAll("[data-toggle-mastered]").forEach(el=>{
    el.addEventListener("click", (ev)=>{
      ev.stopPropagation();
      handleToggleMastered(el.getAttribute("data-toggle-mastered"));
    });
  });

  app.querySelectorAll("[data-open-fundamentals]").forEach(el=>{
    el.addEventListener("click", ()=>{
      fundReturnView = el.getAttribute("data-open-fundamentals");
      expandedFModule = {};
      currentView = "learning";
      render();
    });
  });

  const backFromFund = document.getElementById("back-from-fundamentals");
  if(backFromFund){
    backFromFund.addEventListener("click", ()=>{
      currentView = fundReturnView;
      render();
    });
  }

  app.querySelectorAll("[data-toggle-fmodule]").forEach(el=>{
    el.addEventListener("click", ()=>{
      const mi = el.getAttribute("data-toggle-fmodule");
      const editable = el.getAttribute("data-fmodule-editable") === "1";
      expandedFModule[mi] = !expandedFModule[mi];
      if(editable){
        handleMarkModuleSeen(mi);
      } else {
        render();
      }
    });
  });

  app.querySelectorAll("[data-select-fopt]").forEach(el=>{
    el.addEventListener("click", (ev)=>{
      ev.stopPropagation();
      const [qi, oi] = el.getAttribute("data-select-fopt").split(":");
      handleSelectFOpt(qi, oi);
    });
  });

  const submitFQuizBtn = document.getElementById("submit-fquiz-btn");
  if(submitFQuizBtn){
    submitFQuizBtn.addEventListener("click", handleSubmitFQuiz);
  }

  app.querySelectorAll("[data-toggle-fcheck]").forEach(el=>{
    el.addEventListener("click", ()=>{
      handleToggleFCheck(el.getAttribute("data-toggle-fcheck"));
    });
  });

  app.querySelectorAll("[data-select-macro-tab]").forEach(el=>{
    el.addEventListener("click", ()=>{
      activeMacroTab = Number(el.getAttribute("data-select-macro-tab"));
      expandedLevel = {};
      render();
    });
  });

  app.querySelectorAll("[data-report-step]").forEach(el=>{
    el.addEventListener("click", (ev)=>{
      ev.stopPropagation();
      handleReportStep(el.getAttribute("data-report-step"));
    });
  });

  app.querySelectorAll("[data-validate-step]").forEach(el=>{
    el.addEventListener("click", (ev)=>{
      ev.stopPropagation();
      const [key, approve] = el.getAttribute("data-validate-step").split(":");
      handleValidateStep(key, approve === "1");
    });
  });

  app.querySelectorAll("[data-open-subexam]").forEach(el=>{
    el.addEventListener("click", ()=>{
      examTarget = { kind:"sub", globalIndex: Number(el.getAttribute("data-open-subexam")), returnView: currentView };
      currentView = "level-exam";
      render();
    });
  });
  app.querySelectorAll("[data-open-macroexam]").forEach(el=>{
    el.addEventListener("click", ()=>{
      examTarget = { kind:"macro", macroKey: el.getAttribute("data-open-macroexam"), returnView: currentView };
      currentView = "level-exam";
      render();
    });
  });
  const backFromExam = document.getElementById("back-from-exam");
  if(backFromExam){
    backFromExam.addEventListener("click", ()=>{
      currentView = examTarget.returnView;
      render();
    });
  }
  app.querySelectorAll("[data-select-exam-opt]").forEach(el=>{
    el.addEventListener("click", (ev)=>{
      ev.stopPropagation();
      const [qi, oi] = el.getAttribute("data-select-exam-opt").split(":");
      handleSelectExamOpt(qi, oi);
    });
  });
  const submitExamBtn = document.getElementById("submit-exam-btn");
  if(submitExamBtn) submitExamBtn.addEventListener("click", handleSubmitExam);
  const retryExamBtn = document.getElementById("retry-exam-btn");
  if(retryExamBtn) retryExamBtn.addEventListener("click", handleRetryExam);

  app.querySelectorAll("[data-open-achievements]").forEach(el=>{
    el.addEventListener("click", ()=>{
      achReturnView = el.getAttribute("data-open-achievements");
      currentView = "achievements";
      render();
    });
  });
  const backFromAch = document.getElementById("back-from-achievements");
  if(backFromAch){
    backFromAch.addEventListener("click", ()=>{
      currentView = achReturnView;
      render();
    });
  }
}

async function handleEnter(){
  const input = document.getElementById("name-input");
  const name = input.value.trim();
  if(!name) return;
  const btn = document.getElementById("enter-btn");
  btn.disabled = true;
  btn.textContent = "Entrando…";

  if(pendingRole === "student"){
    await ensureStudent(name);
    profile = {role:"student", name: name};
    saveProfile(profile);
    currentView = "student";
  } else {
    profile = {role:"organizer", name: name};
    saveProfile(profile);
    currentView = "org-dash";
    await refreshAllStudents();
  }
  render();
}

async function handleAddStudent(){
  const input = document.getElementById("new-student-input");
  const name = input.value.trim();
  if(!name) return;
  const btn = document.getElementById("add-student-btn");
  btn.disabled = true;
  await ensureStudent(name);
  render();
}

function currentActiveStudent(){
  if(currentView === "student") return students[slugify(profile.name)];
  if(currentView === "org-student") return students[orgSelectedSlug];
  return null;
}

async function handleTogglePracticing(key){
  const s = currentActiveStudent();
  if(!s) return;
  const st = s.progress[key] || {practicing:false, pendingValidation:false, mastered:false};
  st.practicing = !st.practicing;
  if(!st.practicing){ st.mastered = false; st.pendingValidation = false; }
  s.progress[key] = st;
  render();
  await saveStudent(s.slug, s);
}

async function handleReportStep(key){
  const s = currentActiveStudent();
  if(!s) return;
  const st = s.progress[key] || {practicing:false, pendingValidation:false, mastered:false};
  if(!st.practicing || st.mastered) return;
  st.pendingValidation = true;
  s.progress[key] = st;
  render();
  await saveStudent(s.slug, s);
}

async function handleValidateStep(key, approve){
  const s = currentActiveStudent();
  if(!s) return;
  if(currentView !== "org-student") return;
  const st = s.progress[key] || {practicing:false, pendingValidation:false, mastered:false};
  st.pendingValidation = false;
  if(approve){ st.mastered = true; st.practicing = true; }
  s.progress[key] = st;
  render();
  await saveStudent(s.slug, s);
}

function activeFundStudent(){
  return fundReturnView === "org-student" ? students[orgSelectedSlug] : students[slugify(profile.name)];
}

async function handleMarkModuleSeen(mi){
  const s = activeFundStudent();
  if(!s) return;
  const f = ensureFundamentals(s);
  f.modulesSeen[mi] = true;
  render();
  await saveStudent(s.slug, s);
}

async function handleSelectFOpt(qi, oi){
  const s = activeFundStudent();
  if(!s) return;
  const f = ensureFundamentals(s);
  if(f.quizSubmitted) return;
  f.quizAnswers[qi] = Number(oi);
  render();
  await saveStudent(s.slug, s);
}

async function handleSubmitFQuiz(){
  const s = activeFundStudent();
  if(!s) return;
  const f = ensureFundamentals(s);
  if(Object.keys(f.quizAnswers).length < FUNDAMENTALS_QUIZ.length){
    alert("Responde todas las preguntas antes de ver el resultado. Te faltan " + (FUNDAMENTALS_QUIZ.length - Object.keys(f.quizAnswers).length) + ".");
    return;
  }
  f.quizSubmitted = true;
  render();
  await saveStudent(s.slug, s);
}

async function handleToggleFCheck(ci){
  const s = activeFundStudent();
  if(!s) return;
  const f = ensureFundamentals(s);
  f.checklist[ci] = !f.checklist[ci];
  render();
  await saveStudent(s.slug, s);
}

async function handleToggleMastered(key){
  const s = currentActiveStudent();
  if(!s) return;
  if(currentView !== "org-student") return;
  const st = s.progress[key] || {practicing:false, pendingValidation:false, mastered:false};
  st.mastered = !st.mastered;
  st.pendingValidation = false;
  if(st.mastered) st.practicing = true;
  s.progress[key] = st;
  render();
  await saveStudent(s.slug, s);
}

/* ============ Exámenes de sub-nivel / macro-nivel ============ */
function examActiveStudent(){
  return examTarget.returnView === "org-student" ? students[orgSelectedSlug] : students[slugify(profile.name)];
}

async function handleSelectExamOpt(qi, oi){
  const s = examActiveStudent();
  if(!s) return;
  const state = getExamState(s, examTarget);
  if(state.submitted) return;
  state.answers[qi] = Number(oi);
  render();
  await saveStudent(s.slug, s);
}

async function handleSubmitExam(){
  const s = examActiveStudent();
  if(!s) return;
  const qs = getExamQuestions(examTarget);
  const state = getExamState(s, examTarget);
  if(Object.keys(state.answers).length < qs.length){
    alert("Responde todas las preguntas antes de ver el resultado.");
    return;
  }
  let score = 0;
  qs.forEach((item,qi)=>{ if(state.answers[qi]===item.c) score++; });
  state.score = score;
  state.passed = (score/qs.length) >= EXAM_PASS_RATIO;
  state.submitted = true;
  render();
  await saveStudent(s.slug, s);
}

async function handleRetryExam(){
  const s = examActiveStudent();
  if(!s) return;
  const state = getExamState(s, examTarget);
  state.answers = {};
  state.submitted = false;
  state.score = 0;
  state.passed = false;
  render();
  await saveStudent(s.slug, s);
}

document.addEventListener("DOMContentLoaded", init);
