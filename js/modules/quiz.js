import { CONFIG } from '../config.js';
import { state, addXp, recordMistake, clearMistake, addHistoryEntry, updateState, recordCategoryAnswer } from '../state.js';
import { escapeHtml, showToast, openModal, closeModal, postToEndpoint } from '../ui.js';
import { renderSignSvg, renderIntersectionSvg } from '../svg.js';
import { setAcademySignMode, setAcademyLightMode, setAcademyTab } from './academy.js';

let session = null;
let timerId = null;
let keyHandler = null;

export function cleanupQuiz() {
  if (timerId) { clearInterval(timerId); timerId = null; }
  if (keyHandler) { document.removeEventListener('keydown', keyHandler); keyHandler = null; }
}

function formatTime(sec) {
  const m = Math.floor(Math.max(0, sec) / 60);
  const s = Math.max(0, sec) % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function renderQuiz(container, data) {
  cleanupQuiz();
  if (session && !session.finished) {
    renderActiveQuestion(container, data);
    return;
  }
  if (session && session.finished) {
    renderResult(container, data);
    return;
  }

  const totalQ = data.questions.length;
  const mistakeCount = state.mistakes.filter((id) => data.questions.some((q) => q.id === id)).length;
  const hardCount = data.questions.filter((q) => q.hard).length;
  const examMinutes = Math.round(CONFIG.exam.timeMinutes * (state.dyslexiaMode ? CONFIG.exam.dyslexiaMultiplier : 1));

  container.innerHTML = `
    <div class="page-hero view-enter">
      <div class="container">
        <span class="badge badge-blue">Formát MV SR</span>
        <h1 style="margin-top:8px;font-size:clamp(1.8rem,3.5vw,2.6rem);">Testy a simulátor skúšky</h1>
        <p class="muted" style="max-width:640px;">Váhované bodovanie 1–4 body, hranica úspechu 90 %, časovač a okamžité vysvetlenia s paragrafom.</p>
      </div>
    </div>

    <div class="container view-enter">
      <div class="card" style="display:flex;justify-content:space-between;align-items:center;gap:14px;flex-wrap:wrap;margin-bottom:20px;">
        <div>
          <strong>Dyslexia mód (+50 % času)</strong>
          <div class="muted small">Predĺži časový limit skúšky z 30 na 45 minút.</div>
        </div>
        <button type="button" class="btn btn-sm ${state.dyslexiaMode ? 'btn-primary' : 'btn-ghost'}" id="toggle-dyslexia">
          ${state.dyslexiaMode ? 'Zapnuté (45 min) ✓' : 'Vypnuté (30 min)'}
        </button>
      </div>

      ${totalQ < CONFIG.exam.questionCount ? `
        <div class="card" style="border-color:rgba(59,130,246,0.35);background:var(--accent-blue-soft);margin-bottom:20px;">
          <strong class="small">Ukážkový rozsah (${totalQ} otázok)</strong>
          <p class="small muted" style="margin:4px 0 0;">Skúška nanečisto pobeží nad dostupnými otázkami so zachovaním váhovaného bodovania a časovača (${examMinutes} min).</p>
        </div>
      ` : ''}

      <div class="grid-2">
        <div class="card card-hover" style="display:flex;flex-direction:column;gap:10px;">
          <span class="badge badge-emerald">Tréning</span>
          <h3>Rýchly tréning</h3>
          <p class="small muted">Náhodné otázky bez stresu z časovača. Po každej odpovedi hneď vidíš vysvetlenie a paragraf.</p>
          <button type="button" class="btn btn-primary btn-block" style="margin-top:auto;" data-start-mode="training">Spustiť tréning</button>
        </div>

        <div class="card card-hover" style="display:flex;flex-direction:column;gap:10px;border-color:rgba(59,130,246,0.35);">
          <span class="badge badge-blue">Oficiálny režim · ${examMinutes} min</span>
          <h3>Skúška nanečisto</h3>
          <p class="small muted">Prepínanie medzi otázkami, označenie na neskôr, odpočítavanie času a vyhodnotenie až po odovzdaní.</p>
          <button type="button" class="btn btn-blue btn-block" style="margin-top:auto;" data-start-mode="exam">Spustiť skúšku</button>
        </div>

        <div class="card card-hover" style="display:flex;flex-direction:column;gap:10px;">
          <span class="badge badge-red">${mistakeCount} uložených</span>
          <h3>Moje chyby</h3>
          <p class="small muted">Cielené opakovanie otázok, v ktorých si predtým zaváhal. Po správnej odpovedi zmiznú zo zoznamu.</p>
          <button type="button" class="btn btn-ghost btn-block" style="margin-top:auto;" data-start-mode="mistakes" ${mistakeCount ? '' : 'disabled'}>
            ${mistakeCount ? 'Precvičiť chyby' : 'Zatiaľ žiadne chyby'}
          </button>
        </div>

        <div class="card card-hover" style="display:flex;flex-direction:column;gap:10px;">
          <span class="badge badge-amber">PRO · ${hardCount} otázok</span>
          <h3>Najťažšie otázky</h3>
          <p class="small muted">Výber záludnejších dopravných situácií a otázok, v ktorých sa najčastejšie robia chyby.</p>
          <button type="button" class="btn ${state.isPro ? 'btn-primary' : 'btn-ghost'} btn-block" style="margin-top:auto;" data-start-mode="hard">
            ${state.isPro ? 'Spustiť výber' : 'Odomknúť s PRO'}
          </button>
        </div>
      </div>


      <div class="card" style="margin-top:22px;">
        <div class="section-head" style="margin-bottom:14px;">
          <div>
            <h3 style="margin:0;">Precvičiť podľa okruhu</h3>
            <p class="small muted">Vyber si konkrétnu tému a sleduj svoju úspešnosť.</p>
          </div>
        </div>
        <div class="grid-2">
          ${[...new Set(data.questions.map((q) => q.category))].map((cat) => {
            const count = data.questions.filter((q) => q.category === cat).length;
            const st = state.categoryStats[cat];
            const pct = st && st.total ? Math.round((st.right / st.total) * 100) : null;
            return `
              <button type="button" class="card card-hover" style="text-align:left;cursor:pointer;background:var(--bg-page);display:grid;gap:8px;" data-start-cat="${escapeHtml(cat)}">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                  <strong class="small">${escapeHtml(cat)}</strong>
                  <span class="badge ${pct === null ? '' : pct >= 80 ? 'badge-emerald' : 'badge-amber'}">${pct === null ? `${count} ot.` : `${pct} % (${count} ot.)`}</span>
                </div>
                <div class="progress-bar"><div class="progress-fill" style="width:${pct ?? 0}%;"></div></div>
              </button>
            `;
          }).join('')}
        </div>
      </div>

      <div class="card" style="margin-top:18px;display:flex;justify-content:space-between;align-items:center;gap:14px;flex-wrap:wrap;">
        <div>
          <strong class="small">Interaktívne mini-kvízy z Akadémie</strong>
          <div class="small muted">Rýchly vizuálny tréning značiek, kontroliek a križovatiek.</div>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" class="btn btn-ghost btn-sm" id="q-jump-signs">Kvíz na značky</button>
          <button type="button" class="btn btn-ghost btn-sm" id="q-jump-lights">Kvíz na kontrolky</button>
          <button type="button" class="btn btn-ghost btn-sm" id="q-jump-react">Reakčný čas</button>
        </div>
      </div>

      <div class="ad-slot" data-ad-slot="quiz-bottom" style="margin-top:24px;">
        <div>
          <div class="ad-label">Partner</div>
          <strong>Trénuj úplne bez reklám a odomkni najťažšie otázky.</strong>
        </div>
        <a href="#pro" class="btn btn-ghost btn-sm">Pozrieť PRO</a>
      </div>
    </div>
  `;

  container.querySelector('#toggle-dyslexia')?.addEventListener('click', () => {
    updateState({ dyslexiaMode: !state.dyslexiaMode });
    renderQuiz(container, data);
  });

  container.querySelectorAll('[data-start-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.getAttribute('data-start-mode');
      if (mode === 'hard' && !state.isPro) {
        location.hash = '#pro';
        return;
      }
      startSession(mode, data, container);
    });
  });

  container.querySelectorAll('[data-start-cat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = btn.getAttribute('data-start-cat');
      const list = data.questions.filter((q) => q.category === cat);
      startSession('training', data, container, list);
    });
  });

  container.querySelector('#q-jump-signs')?.addEventListener('click', () => { setAcademySignMode('quiz'); location.hash = '#akademia'; });
  container.querySelector('#q-jump-lights')?.addEventListener('click', () => { setAcademyLightMode('quiz'); location.hash = '#akademia'; });
  container.querySelector('#q-jump-react')?.addEventListener('click', () => { setAcademyTab('reaction'); location.hash = '#akademia'; });
}

function startSession(mode, data, container, customList = null) {
  let pool = customList ? [...customList] : [...data.questions];
  if (!customList) {
    if (mode === 'mistakes') pool = pool.filter((q) => state.mistakes.includes(q.id));
    else if (mode === 'hard') pool = pool.filter((q) => q.hard);
    else pool = pool.sort(() => Math.random() - 0.5);

    if (mode === 'training') pool = pool.slice(0, Math.min(10, pool.length));
    if (mode === 'exam') pool = pool.slice(0, Math.min(CONFIG.exam.questionCount, pool.length));
  }

  if (!pool.length) {
    showToast('Pre tento režim zatiaľ nie sú k dispozícii žiadne otázky.', 'info');
    return;
  }

  const limitSec = mode === 'exam'
    ? Math.round(CONFIG.exam.timeMinutes * 60 * (state.dyslexiaMode ? CONFIG.exam.dyslexiaMultiplier : 1))
    : 0;

  session = {
    mode,
    questions: pool,
    index: 0,
    answers: new Array(pool.length).fill(null),
    flagged: new Set(),
    remainingSec: limitSec,
    startedAt: Date.now(),
    finished: false
  };

  renderActiveQuestion(container, data);
}

function renderActiveQuestion(container, data) {
  cleanupQuiz();
  const q = session.questions[session.index];
  const chosen = session.answers[session.index];
  const isTraining = session.mode !== 'exam';
  const showFeedback = isTraining && chosen !== null;
  const pct = Math.round(((session.index + 1) / session.questions.length) * 100);

  let visualHtml = '';
  if (q.signId) {
    visualHtml = `<div class="quiz-visual">${renderSignSvg(q.signId)}</div>`;
  } else if (q.intersectionId) {
    const scene = data.intersections.find((s) => s.id === q.intersectionId);
    if (scene) visualHtml = `<div class="quiz-visual">${renderIntersectionSvg(scene, [])}</div>`;
  } else if (q.image) {
    visualHtml = `<div class="quiz-visual"><img src="${escapeHtml(q.image)}" alt="Obrázok k otázke" style="max-height:240px;border-radius:10px;" /></div>`;
  }

  const ptsColor = q.points >= 4 ? 'badge-red' : q.points === 3 ? 'badge-amber' : q.points === 2 ? 'badge-blue' : '';

  container.innerHTML = `
    <section class="section view-enter">
      <div class="container quiz-box">
        <div class="card">
          <div class="quiz-meta">
            <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
              <span class="badge">${escapeHtml(q.category)}</span>
              <span class="badge ${ptsColor}">${q.points} ${q.points === 1 ? 'bod' : q.points >= 5 ? 'bodov' : 'body'}</span>
              <span class="muted small">Otázka ${session.index + 1} / ${session.questions.length}</span>
            </div>
            <div style="display:flex;gap:8px;align-items:center;">
              ${session.mode === 'exam' ? `<span class="badge badge-blue" id="quiz-timer">⏱ ${formatTime(session.remainingSec)}</span>` : ''}
              <button type="button" class="btn btn-ghost btn-sm" id="q-flag">${session.flagged.has(session.index) ? '★ Označená' : '☆ Na neskôr'}</button>
              <button type="button" class="btn btn-ghost btn-sm" id="q-quit">Ukončiť</button>
            </div>
          </div>

          <div class="progress-bar"><div class="progress-fill" style="width:${pct}%;"></div></div>

          <div class="quiz-q">${escapeHtml(q.question)}</div>
          ${visualHtml}

          <div class="quiz-opts">
            ${q.options.map((opt, idx) => {
              let cls = '';
              if (showFeedback) {
                if (idx === q.correct) cls = 'correct';
                else if (idx === chosen) cls = 'wrong';
              } else if (idx === chosen) {
                cls = 'selected';
              }
              return `
                <button type="button" class="quiz-opt ${cls}" data-opt-idx="${idx}" ${showFeedback ? 'disabled' : ''}>
                  <span class="quiz-opt-key">${['A', 'B', 'C'][idx]}</span>
                  <span>${escapeHtml(opt)}</span>
                </button>
              `;
            }).join('')}
          </div>

          ${showFeedback ? `
            <div class="card" style="background:var(--bg-page);margin-top:16px;border-color:${chosen === q.correct ? 'var(--accent-emerald)' : 'var(--accent-red)'};">
              <strong style="color:${chosen === q.correct ? 'var(--accent-emerald)' : 'var(--accent-red)'};">
                ${chosen === q.correct ? 'Správne!' : 'Nesprávne.'}
              </strong>
              <p class="small" style="margin:6px 0 4px;">${escapeHtml(q.explanation || '')}</p>
              ${q.law ? `<span class="muted small">${escapeHtml(q.law)}</span>` : ''}
            </div>
          ` : ''}

          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:20px;flex-wrap:wrap;">
            <div style="display:flex;gap:8px;">
              <button type="button" class="btn btn-ghost btn-sm" id="q-prev" ${session.index === 0 ? 'disabled' : ''}>← Späť</button>
              <button type="button" class="link-btn small" id="q-report" style="padding:0 8px;">Nahlásiť chybu</button>
            </div>
            ${session.index === session.questions.length - 1
              ? `<button type="button" class="btn btn-primary" id="q-finish">Vyhodnotiť test</button>`
              : `<button type="button" class="btn btn-primary" id="q-next" ${isTraining && chosen === null ? 'disabled' : ''}>Ďalšia →</button>`
            }
          </div>

          ${session.questions.length > 1 ? `
            <div class="q-grid">
              ${session.questions.map((_, i) => `
                <button type="button" class="q-dot ${i === session.index ? 'current' : ''} ${session.answers[i] !== null ? 'answered' : ''} ${session.flagged.has(i) ? 'flagged' : ''}" data-jump="${i}">${i + 1}</button>
              `).join('')}
            </div>
          ` : ''}
        </div>
        <p class="muted small" style="text-align:center;margin-top:10px;">Klávesové skratky: 1 / 2 / 3 (odpoveď), Enter alebo šípky (navigácia).</p>
      </div>
    </section>
  `;

  if (session.mode === 'exam') {
    timerId = setInterval(() => {
      session.remainingSec--;
      const tEl = container.querySelector('#quiz-timer');
      if (tEl) tEl.textContent = `⏱ ${formatTime(session.remainingSec)}`;
      if (session.remainingSec <= 0) {
        showToast('Čas vypršal – test bol automaticky odovzdaný.', 'info');
        finishSession(container, data);
      }
    }, 1000);
  }

  container.querySelectorAll('[data-opt-idx]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.getAttribute('data-opt-idx'));
      session.answers[session.index] = idx;
      if (isTraining) {
        if (idx === q.correct) clearMistake(q.id);
        else recordMistake(q.id);
      }
      renderActiveQuestion(container, data);
    });
  });

  container.querySelector('#q-prev')?.addEventListener('click', () => {
    if (session.index > 0) { session.index--; renderActiveQuestion(container, data); }
  });
  container.querySelector('#q-next')?.addEventListener('click', () => {
    if (session.index < session.questions.length - 1) { session.index++; renderActiveQuestion(container, data); }
  });
  container.querySelector('#q-finish')?.addEventListener('click', () => finishSession(container, data));
  container.querySelector('#q-quit')?.addEventListener('click', () => { session = null; renderQuiz(container, data); });
  container.querySelector('#q-flag')?.addEventListener('click', () => {
    if (session.flagged.has(session.index)) session.flagged.delete(session.index);
    else session.flagged.add(session.index);
    renderActiveQuestion(container, data);
  });
  container.querySelectorAll('[data-jump]').forEach((b) => b.addEventListener('click', () => {
    session.index = Number(b.getAttribute('data-jump'));
    renderActiveQuestion(container, data);
  }));
  container.querySelector('#q-report')?.addEventListener('click', () => {
    openModal('Nahlásiť chybu v otázke', `
      <p class="small muted">Popíš krátko, čo sa ti v otázke #${q.id} nezdá.</p>
      <input type="text" class="input" id="report-text" placeholder="Napr. preklep alebo zastarané znenie…" />
      <button type="button" class="btn btn-primary btn-block" id="report-send" style="margin-top:12px;">Odoslať hlásenie</button>
    `);
    document.getElementById('report-send')?.addEventListener('click', async () => {
      const note = document.getElementById('report-text')?.value.trim();
      if (!note) return;
      const payload = { qId: q.id, note, date: new Date().toISOString() };
      if (CONFIG.links.bugReportEndpoint) {
        await postToEndpoint(CONFIG.links.bugReportEndpoint, payload);
      }
      updateState({ bugReports: [...state.bugReports, payload] });
      closeModal();
      showToast('Ďakujeme, hlásenie bolo uložené.');
    });
  });

  keyHandler = (e) => {
    if (document.getElementById('modal-backdrop') && !document.getElementById('modal-backdrop').classList.contains('hidden')) return;
    if (['1', '2', '3'].includes(e.key)) {
      container.querySelector(`[data-opt-idx="${Number(e.key) - 1}"]`)?.click();
    } else if (e.key === 'ArrowRight' || e.key === 'Enter') {
      const next = container.querySelector('#q-next');
      if (next && !next.disabled) next.click();
    } else if (e.key === 'ArrowLeft') {
      const prev = container.querySelector('#q-prev');
      if (prev && !prev.disabled) prev.click();
    }
  };
  document.addEventListener('keydown', keyHandler);
}

function finishSession(container, data) {
  cleanupQuiz();
  let earned = 0;
  let maxPts = 0;
  const wrongQs = [];
  const catBreakdown = {};

  session.questions.forEach((q, i) => {
    maxPts += q.points;
    const isRight = session.answers[i] === q.correct;
    recordCategoryAnswer(q.category, isRight);
    if (!catBreakdown[q.category]) catBreakdown[q.category] = { earned: 0, max: 0 };
    catBreakdown[q.category].max += q.points;
    if (isRight) {
      earned += q.points;
      catBreakdown[q.category].earned += q.points;
      clearMistake(q.id);
    } else {
      wrongQs.push(q);
      recordMistake(q.id);
    }
  });

  const percent = maxPts ? Math.round((earned / maxPts) * 100) : 0;
  const passed = percent >= 90;
  const elapsedSec = Math.max(1, Math.round((Date.now() - session.startedAt) / 1000));

  session.finished = true;
  session.result = { earned, maxPts, percent, passed, wrongQs, elapsedSec, catBreakdown };

  addXp(passed ? 50 : 15);
  addHistoryEntry({
    date: new Date().toLocaleDateString('sk-SK'),
    mode: session.mode === 'exam' ? 'Skúška' : 'Tréning',
    earned,
    maxPts,
    percent,
    passed
  });

  renderResult(container, data);
}

function downloadStoriesCard(res) {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1920;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 1080, 1920);
  grad.addColorStop(0, '#090b10');
  grad.addColorStop(0.55, '#111827');
  grad.addColorStop(1, res.passed ? '#064e3b' : '#450a0a');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1080, 1920);

  ctx.fillStyle = '#10b981';
  ctx.font = 'bold 54px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('VodičákPro', 540, 260);

  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  ctx.beginPath();
  ctx.roundRect(140, 560, 800, 680, 48);
  ctx.fill();

  ctx.fillStyle = res.passed ? '#10b981' : '#ef4444';
  ctx.font = 'bold 68px sans-serif';
  ctx.fillText(res.passed ? 'PROSPEL ✓' : 'NEPROSPEL', 540, 740);

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 210px sans-serif';
  ctx.fillText(`${res.percent}%`, 540, 990);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '44px sans-serif';
  ctx.fillText(`${res.earned} / ${res.maxPts} bodov · čas ${formatTime(res.elapsedSec)}`, 540, 1120);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '38px sans-serif';
  ctx.fillText('Sprav vodičák na prvý pokus.', 540, 1620);

  const link = document.createElement('a');
  link.download = `vodicakpro-vysledok-${res.percent}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
  showToast('Karta do Stories (PNG) sa stiahla.');
}

function renderResult(container, data) {
  const r = session.result;
  container.innerHTML = `
    <section class="section view-enter">
      <div class="container quiz-box">
        <div class="card" style="text-align:center;">
          <span class="badge ${r.passed ? 'badge-emerald' : 'badge-red'}" style="font-size:0.9rem;padding:6px 14px;">
            ${r.passed ? 'PROSPEL ✓' : 'NEPROSPEL'}
          </span>
          <h1 style="margin:14px 0 4px;">${r.percent}%</h1>
          <p class="muted">${r.earned} / ${r.maxPts} bodov · Stratené body: ${r.maxPts - r.earned} · Čas: ${formatTime(r.elapsedSec)}</p>
          <p class="small" style="color:var(--accent-emerald);font-weight:600;">+${r.passed ? 50 : 15} XP pridaných do profilu</p>

          <div style="display:flex;justify-content:center;gap:10px;flex-wrap:wrap;margin-top:18px;">
            <button type="button" class="btn btn-primary" id="res-story">Stiahnuť kartu do Stories</button>
            ${r.wrongQs.length ? `<button type="button" class="btn btn-danger" id="res-retry-wrong">Precvičiť chyby (${r.wrongQs.length})</button>` : ''}
            <button type="button" class="btn btn-ghost" id="res-back">Späť na výber testov</button>
          </div>
        </div>

        ${r.passed ? `
          <div class="card" style="margin-top:18px;display:flex;justify-content:space-between;align-items:center;gap:14px;flex-wrap:wrap;border-color:rgba(16,185,129,0.35);">
            <div>
              <span class="badge badge-blue">Partner</span>
              <h3 style="margin-top:6px;">Máš natrénované? Porovnaj si PZP pre mladých vodičov.</h3>
              <p class="small muted" style="margin:0;">Pozri si tiež odporúčanú povinnú výbavu do prvého auta.</p>
            </div>
            <a href="#vodic" class="btn btn-ghost btn-sm">Otvoriť Pre vodiča →</a>
          </div>
        ` : ''}

        <div class="card" style="margin-top:18px;">
          <h3 style="margin-bottom:12px;">Rozpis bodov podľa okruhov</h3>
          ${Object.entries(r.catBreakdown || {}).map(([cat, v]) => {
            const p = v.max ? Math.round((v.earned / v.max) * 100) : 0;
            return `
              <div class="cat-bar-row">
                <div class="cat-bar-head"><span>${escapeHtml(cat)}</span><strong>${v.earned} / ${v.max} b (${p} %)</strong></div>
                <div class="progress-bar"><div class="progress-fill" style="width:${p}%;"></div></div>
              </div>
            `;
          }).join('')}
        </div>

        <h3 style="margin:26px 0 12px;">Prehľad odpovedí</h3>
        <div style="display:grid;gap:10px;">
          ${session.questions.map((q, i) => {
            const ok = session.answers[i] === q.correct;
            return `
              <div class="card" style="border-left:4px solid ${ok ? 'var(--accent-emerald)' : 'var(--accent-red)'};">
                <div style="display:flex;justify-content:space-between;gap:8px;margin-bottom:6px;">
                  <strong class="small">${i + 1}. ${escapeHtml(q.question)}</strong>
                  <span class="badge ${ok ? 'badge-emerald' : 'badge-red'}">${ok ? `+${q.points}` : '0'} b</span>
                </div>
                <p class="small muted" style="margin:0;"><strong>Správne:</strong> ${escapeHtml(q.options[q.correct])}</p>
                ${q.explanation ? `<p class="small muted" style="margin:4px 0 0;">${escapeHtml(q.explanation)}</p>` : ''}
              </div>
            `;
          }).join('')}
        </div>
      </div>
    </section>
  `;

  container.querySelector('#res-story')?.addEventListener('click', () => downloadStoriesCard(r));
  container.querySelector('#res-retry-wrong')?.addEventListener('click', () => startSession('training', data, container, r.wrongQs));
  container.querySelector('#res-back')?.addEventListener('click', () => { session = null; renderQuiz(container, data); });
}
