import { state, toggleChecklistItem, addXp } from '../state.js';
import { escapeHtml, openModal, showToast } from '../ui.js';
import { renderSignSvg, renderLightSvg, renderIntersectionSvg, renderTramSvg, renderPoliceSvg } from '../svg.js';

let activeTab = 'signs';
let signMode = 'grid'; // grid | flip | quiz
let signCat = 'all';
let signQuery = '';
let lightFilter = 'all';
let lightMode = 'grid'; // grid | quiz
let accidentTab = 'skodova';
let intIndex = 0;
let intStep = 0;
let intTestMode = false;
let intUserOrder = [];

export function renderAcademy(container, data) {
  container.innerHTML = `
    <div class="page-hero view-enter">
      <div class="container">
        <span class="badge badge-emerald">Interaktívna príprava</span>
        <h1 style="margin-top:8px;font-size:clamp(1.8rem,3.5vw,2.6rem);">Akadémia vodiča</h1>
        <p class="muted" style="max-width:640px;">Vizuálny atlas značiek, svietiaci kokpit kontroliek, animované križovatky krok za krokom, pokyny policajta aj checklist pred praktickou jazdou.</p>
      </div>
    </div>

    <div class="container view-enter">
      <div class="tabs" id="academy-tabs">
        <button class="tab-btn ${activeTab === 'signs' ? 'active' : ''}" data-tab="signs">Dopravné značky (${data.signs.length})</button>
        <button class="tab-btn ${activeTab === 'lights' ? 'active' : ''}" data-tab="lights">Kokpit / Kontrolky (${data.dashboard.length})</button>
        <button class="tab-btn ${activeTab === 'intersections' ? 'active' : ''}" data-tab="intersections">Križovatky (${data.intersections.length})</button>
        <button class="tab-btn ${activeTab === 'gestures' ? 'active' : ''}" data-tab="gestures">Policajt & električky</button>
        <button class="tab-btn ${activeTab === 'firstaid' ? 'active' : ''}" data-tab="firstaid">Prvá pomoc & nehoda</button>
        <button class="tab-btn ${activeTab === 'checklist' ? 'active' : ''}" data-tab="checklist">Checklist (${state.checklist.length}/${data.checklist.length})</button>
      </div>

      <div id="academy-content"></div>
    </div>
  `;

  container.querySelectorAll('#academy-tabs .tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeTab = btn.getAttribute('data-tab');
      renderAcademy(container, data);
    });
  });

  const target = container.querySelector('#academy-content');
  if (activeTab === 'signs') renderSigns(target, data);
  else if (activeTab === 'lights') renderLights(target, data);
  else if (activeTab === 'intersections') renderIntersections(target, data);
  else if (activeTab === 'gestures') renderGestures(target, data);
  else if (activeTab === 'firstaid') renderFirstAid(target, data.firstAid);
  else renderChecklist(target, data, container);
}

function renderSigns(el, data) {
  const cats = [
    ['all', 'Všetky'],
    ['prednost', 'Prednosť'],
    ['zakazove', 'Zákazové'],
    ['vystrazne', 'Výstražné'],
    ['prikazove', 'Príkazové'],
    ['informativne', 'Informatívne']
  ];

  const filtered = data.signs.filter((s) => {
    const okCat = signCat === 'all' || s.category === signCat;
    const q = signQuery.trim().toLowerCase();
    const okQ = !q || s.name.toLowerCase().includes(q) || s.code.toLowerCase().includes(q);
    return okCat && okQ;
  });

  el.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:16px;">
      <div class="tabs" style="margin:0;">
        <button class="tab-btn ${signMode === 'grid' ? 'active' : ''}" data-smode="grid">Atlas</button>
        <button class="tab-btn ${signMode === 'flip' ? 'active' : ''}" data-smode="flip">3D kartičky</button>
        <button class="tab-btn ${signMode === 'quiz' ? 'active' : ''}" data-smode="quiz">Rýchly kvíz</button>
      </div>
      ${signMode !== 'quiz' ? `<input type="search" class="input" id="sign-search" placeholder="Hľadať značku alebo číslo…" value="${escapeHtml(signQuery)}" style="max-width:260px;" />` : ''}
    </div>

    ${signMode !== 'quiz' ? `
      <div class="tabs" style="margin-bottom:18px;">
        ${cats.map(([k, lbl]) => `<button class="btn btn-sm ${signCat === k ? 'btn-blue' : 'btn-ghost'}" data-scat="${k}">${lbl}</button>`).join('')}
      </div>
    ` : ''}

    <div id="signs-body"></div>
  `;

  el.querySelectorAll('[data-smode]').forEach((b) => b.addEventListener('click', () => {
    signMode = b.getAttribute('data-smode');
    renderSigns(el, data);
  }));
  el.querySelectorAll('[data-scat]').forEach((b) => b.addEventListener('click', () => {
    signCat = b.getAttribute('data-scat');
    renderSigns(el, data);
  }));
  const search = el.querySelector('#sign-search');
  if (search) {
    search.addEventListener('input', (e) => {
      signQuery = e.target.value;
      renderSigns(el, data);
      const nextInput = el.querySelector('#sign-search');
      if (nextInput) { nextInput.focus(); nextInput.setSelectionRange(signQuery.length, signQuery.length); }
    });
  }

  const body = el.querySelector('#signs-body');
  if (signMode === 'quiz') {
    renderSignQuiz(body, data.signs);
    return;
  }

  if (!filtered.length) {
    body.innerHTML = `<div class="card"><p class="muted" style="margin:0;">Nenašli sa žiadne značky pre zadaný filter.</p></div>`;
    return;
  }

  if (signMode === 'flip') {
    body.innerHTML = `
      <p class="muted small">Klikni na ľubovoľnú kartičku a over si, či poznáš jej názov a význam.</p>
      <div class="grid-4 flip-grid">
        ${filtered.map((s) => `
          <div class="flip-card" tabindex="0">
            <div class="flip-inner">
              <div class="flip-face">
                <div class="sign-svg-wrap">${renderSignSvg(s.id)}</div>
                <span class="badge">${escapeHtml(s.catLabel)}</span>
                <span class="muted small">Klikni pre otočenie</span>
              </div>
              <div class="flip-face flip-back">
                <strong style="font-size:0.98rem;">${escapeHtml(s.name)}</strong>
                <p class="muted small" style="margin:0;">${escapeHtml(s.desc)}</p>
                <span class="badge badge-emerald">Číslo ${escapeHtml(s.code)}</span>
              </div>
            </div>
          </div>
        `).join('')}
      </div>
    `;
    body.querySelectorAll('.flip-card').forEach((card) => {
      card.addEventListener('click', () => card.classList.toggle('flipped'));
    });
    return;
  }

  body.innerHTML = `
    <div class="grid-4">
      ${filtered.map((s) => `
        <button type="button" class="card card-hover sign-card" data-sign-id="${s.id}">
          <div class="sign-svg-wrap">${renderSignSvg(s.id)}</div>
          <span class="badge">${escapeHtml(s.catLabel)}</span>
          <strong style="font-size:0.95rem;">${escapeHtml(s.name)}</strong>
          <span class="muted small">Č. ${escapeHtml(s.code)}</span>
        </button>
      `).join('')}
    </div>
  `;

  body.querySelectorAll('[data-sign-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const s = data.signs.find((x) => x.id === btn.getAttribute('data-sign-id'));
      if (!s) return;
      openModal(s.name, `
        <div style="display:flex;flex-direction:column;align-items:center;gap:14px;text-align:center;">
          <div style="width:120px;height:120px;">${renderSignSvg(s.id)}</div>
          <div><span class="badge">${escapeHtml(s.catLabel)}</span> <span class="badge badge-blue">Č. ${escapeHtml(s.code)}</span></div>
        </div>
        <p style="margin-top:16px;">${escapeHtml(s.desc)}</p>
        <div class="card" style="background:var(--bg-page);margin-top:12px;">
          <strong class="small" style="color:var(--accent-emerald);">Tip do praxe</strong>
          <p class="small muted" style="margin:6px 0 0;">${escapeHtml(s.tip)}</p>
        </div>
      `);
    });
  });
}

function renderSignQuiz(el, signs) {
  const correct = signs[Math.floor(Math.random() * signs.length)];
  const pool = signs.filter((s) => s.id !== correct.id).sort(() => Math.random() - 0.5).slice(0, 2);
  const options = [correct, ...pool].sort(() => Math.random() - 0.5);

  el.innerHTML = `
    <div class="card quiz-box" style="text-align:center;">
      <span class="badge badge-emerald">Kvíz na značky · +10 XP</span>
      <div style="width:128px;height:128px;margin:20px auto;">${renderSignSvg(correct.id)}</div>
      <div class="quiz-opts" style="max-width:480px;margin:0 auto;">
        ${options.map((o, i) => `
          <button type="button" class="quiz-opt" data-sq-id="${o.id}">
            <span class="quiz-opt-key">${['A', 'B', 'C'][i]}</span>
            <span>${escapeHtml(o.name)}</span>
          </button>
        `).join('')}
      </div>
      <button type="button" class="btn btn-primary hidden" id="sq-next" style="margin-top:18px;">Ďalšia značka →</button>
    </div>
  `;

  el.querySelectorAll('[data-sq-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const picked = btn.getAttribute('data-sq-id');
      el.querySelectorAll('[data-sq-id]').forEach((b) => {
        b.disabled = true;
        if (b.getAttribute('data-sq-id') === correct.id) b.classList.add('correct');
      });
      if (picked === correct.id) {
        addXp(10);
        showToast('Správne! +10 XP');
      } else {
        btn.classList.add('wrong');
        showToast(`Správne je: ${correct.name}`, 'error');
      }
      el.querySelector('#sq-next')?.classList.remove('hidden');
    });
  });

  el.querySelector('#sq-next')?.addEventListener('click', () => renderSignQuiz(el, signs));
}

function renderLights(el, data) {
  const filters = [
    ['all', 'Všetky'],
    ['red', 'Červené (kritické)'],
    ['amber', 'Oranžové (pozor)'],
    ['green', 'Zelené'],
    ['blue', 'Modré']
  ];
  const list = data.dashboard.filter((l) => lightFilter === 'all' || l.severity === lightFilter);

  el.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:16px;">
      <div class="tabs" style="margin:0;">
        <button class="tab-btn ${lightMode === 'grid' ? 'active' : ''}" data-lmode="grid">Kokpit</button>
        <button class="tab-btn ${lightMode === 'quiz' ? 'active' : ''}" data-lmode="quiz">Rýchly kvíz</button>
      </div>
    </div>

    ${lightMode === 'grid' ? `
      <div class="tabs" style="margin-bottom:16px;">
        ${filters.map(([k, lbl]) => `<button class="btn btn-sm ${lightFilter === k ? 'btn-blue' : 'btn-ghost'}" data-lf="${k}">${lbl}</button>`).join('')}
      </div>
      <div class="cockpit-panel">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;flex-wrap:wrap;gap:8px;">
          <span class="small" style="color:#94a3b8;">Digitálny prístrojový panel – klikni na ľubovoľnú kontrolku</span>
          <span class="badge" style="background:#181e2c;color:#cbd5e1;">${list.length} kontroliek</span>
        </div>
        <div class="grid-4">
          ${list.map((l) => `
            <button type="button" class="light-tile" data-light-id="${l.id}">
              <div class="light-icon light-${l.severity}">${renderLightSvg(l.id)}</div>
              <span>${escapeHtml(l.name)}</span>
            </button>
          `).join('')}
        </div>
      </div>
    ` : '<div id="light-quiz-wrap"></div>'}
  `;

  el.querySelectorAll('[data-lmode]').forEach((b) => b.addEventListener('click', () => {
    lightMode = b.getAttribute('data-lmode');
    renderLights(el, data);
  }));

  if (lightMode === 'quiz') {
    renderLightQuiz(el.querySelector('#light-quiz-wrap'), data.dashboard);
    return;
  }

  el.querySelectorAll('[data-lf]').forEach((b) => b.addEventListener('click', () => {
    lightFilter = b.getAttribute('data-lf');
    renderLights(el, data);
  }));

  el.querySelectorAll('[data-light-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const l = data.dashboard.find((x) => x.id === btn.getAttribute('data-light-id'));
      if (!l) return;
      const badgeCls = l.severity === 'red' ? 'badge-red' : l.severity === 'amber' ? 'badge-amber' : l.severity === 'green' ? 'badge-emerald' : 'badge-blue';
      openModal(l.name, `
        <div style="display:flex;align-items:center;gap:14px;margin-bottom:14px;">
          <div style="width:58px;height:58px;background:#090b10;border-radius:14px;display:flex;align-items:center;justify-content:center;" class="light-${l.severity}">
            ${renderLightSvg(l.id)}
          </div>
          <span class="badge ${badgeCls}">${escapeHtml(l.sevLabel)}</span>
        </div>
        <p><strong>Čo znamená:</strong> ${escapeHtml(l.meaning)}</p>
        <div class="card" style="background:var(--bg-page);">
          <strong class="small" style="color:var(--accent-emerald);">Čo máš urobiť</strong>
          <p class="small muted" style="margin:6px 0 0;">${escapeHtml(l.action)}</p>
        </div>
      `);
    });
  });
}

function renderLightQuiz(el, lights) {
  const correct = lights[Math.floor(Math.random() * lights.length)];
  const pool = lights.filter((l) => l.id !== correct.id).sort(() => Math.random() - 0.5).slice(0, 2);
  const options = [correct, ...pool].sort(() => Math.random() - 0.5);

  el.innerHTML = `
    <div class="cockpit-panel quiz-box" style="text-align:center;">
      <span class="badge badge-emerald" style="background:rgba(16,185,129,0.16);">Kvíz na kontrolky · +10 XP</span>
      <div class="light-icon light-${correct.severity}" style="width:96px;height:96px;margin:22px auto;">
        ${renderLightSvg(correct.id)}
      </div>
      <div class="quiz-opts" style="max-width:480px;margin:0 auto;">
        ${options.map((o, i) => `
          <button type="button" class="quiz-opt" data-lq-id="${o.id}" style="color:#f8fafc;background:#10141d;border-color:rgba(255,255,255,0.16);">
            <span class="quiz-opt-key" style="background:#181e2c;color:#e2e8f0;">${['A', 'B', 'C'][i]}</span>
            <span>${escapeHtml(o.name)}</span>
          </button>
        `).join('')}
      </div>
      <p class="small hidden" id="lq-tip" style="margin:14px auto 0;max-width:480px;color:#cbd5e1;">${escapeHtml(correct.action)}</p>
      <button type="button" class="btn btn-primary hidden" id="lq-next" style="margin-top:16px;">Ďalšia kontrolka →</button>
    </div>
  `;

  el.querySelectorAll('[data-lq-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const picked = btn.getAttribute('data-lq-id');
      el.querySelectorAll('[data-lq-id]').forEach((b) => {
        b.disabled = true;
        if (b.getAttribute('data-lq-id') === correct.id) b.classList.add('correct');
      });
      if (picked === correct.id) {
        addXp(10);
        showToast('Správne! +10 XP');
      } else {
        btn.classList.add('wrong');
        showToast(`Správne je: ${correct.name}`, 'error');
      }
      el.querySelector('#lq-tip')?.classList.remove('hidden');
      el.querySelector('#lq-next')?.classList.remove('hidden');
    });
  });

  el.querySelector('#lq-next')?.addEventListener('click', () => renderLightQuiz(el, lights));
}

function renderIntersections(el, data) {
  const scene = data.intersections[intIndex];
  const passedIds = intTestMode
    ? intUserOrder
    : scene.steps.slice(0, intStep).map((s) => s.car);

  el.innerHTML = `
    <div class="tabs" style="margin-bottom:18px;">
      ${data.intersections.map((s, i) => `
        <button class="btn btn-sm ${i === intIndex ? 'btn-blue' : 'btn-ghost'}" data-ii="${i}">${i + 1}. ${escapeHtml(s.title)}</button>
      `).join('')}
    </div>

    <div class="intersection-wrap">
      <div>
        <div class="intersection-stage" id="int-stage">
          ${renderIntersectionSvg(scene, passedIds)}
        </div>
        <p class="muted small" style="text-align:center;margin-top:8px;">
          ${intTestMode ? 'Klikaj na autá na mape v poradí, v akom majú prejsť.' : 'Žltá bodka označuje zapnutú smerovku.'}
        </p>
      </div>

      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:10px;">
          <span class="badge badge-blue">${escapeHtml(scene.difficulty)}</span>
          <button type="button" class="btn btn-sm ${intTestMode ? 'btn-primary' : 'btn-ghost'}" id="int-mode-btn">
            ${intTestMode ? 'Režim: Otestuj sa ✓' : 'Prepnúť na Otestuj sa'}
          </button>
        </div>
        <h3>${escapeHtml(scene.title)}</h3>
        <p class="muted small">${escapeHtml(scene.summary)}</p>
        <div class="card" style="background:var(--bg-page);margin-bottom:14px;">
          <strong class="small" style="color:var(--accent-emerald);">Pravidlo</strong>
          <p class="small muted" style="margin:4px 0 0;">${escapeHtml(scene.rule)}</p>
        </div>

        ${intTestMode ? `
          <p class="small"><strong>Tvoje poradie:</strong> ${intUserOrder.length ? intUserOrder.join(' → ') : 'zatiaľ žiadne'}</p>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button type="button" class="btn btn-ghost btn-sm" id="int-reset">Skúsiť znova</button>
          </div>
        ` : `
          <div>
            ${scene.steps.map((st, idx) => `
              <div class="step-item ${idx === intStep - 1 ? 'active' : ''}">${escapeHtml(st.text)}</div>
            `).join('')}
          </div>
          <div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap;">
            <button type="button" class="btn btn-ghost btn-sm" id="int-reset">Reset</button>
            <button type="button" class="btn btn-primary btn-sm" id="int-next" ${intStep >= scene.steps.length ? 'disabled' : ''}>Ďalší krok →</button>
          </div>
        `}
      </div>
    </div>
  `;

  el.querySelectorAll('[data-ii]').forEach((b) => b.addEventListener('click', () => {
    intIndex = Number(b.getAttribute('data-ii'));
    intStep = 0;
    intUserOrder = [];
    renderIntersections(el, data);
  }));

  el.querySelector('#int-mode-btn')?.addEventListener('click', () => {
    intTestMode = !intTestMode;
    intStep = 0;
    intUserOrder = [];
    renderIntersections(el, data);
  });

  el.querySelector('#int-reset')?.addEventListener('click', () => {
    intStep = 0;
    intUserOrder = [];
    renderIntersections(el, data);
  });

  el.querySelector('#int-next')?.addEventListener('click', () => {
    if (intStep < scene.steps.length) {
      intStep++;
      renderIntersections(el, data);
    }
  });

  if (intTestMode) {
    el.querySelectorAll('[data-car-id]').forEach((carEl) => {
      carEl.addEventListener('click', () => {
        const id = carEl.getAttribute('data-car-id');
        if (intUserOrder.includes(id)) return;
        const expected = scene.steps[intUserOrder.length]?.car;
        if (id === expected) {
          intUserOrder.push(id);
          if (intUserOrder.length === scene.steps.length) {
            addXp(20);
            showToast('Perfektné! Križovatka vyriešená (+20 XP).');
          }
          renderIntersections(el, data);
        } else {
          showToast(`Auto ${id} teraz nemôže ísť – skontroluj prednosť!`, 'error');
        }
      });
    });
  }
}

function renderGestures(el, data) {
  el.innerHTML = `
    <h3 style="margin-bottom:12px;">Pokyny policajta riadiaceho premávku</h3>
    <div class="grid-3" style="margin-bottom:28px;">
      ${data.gestures.police.map((p) => `
        <div class="card" style="display:flex;flex-direction:column;align-items:center;text-align:center;gap:10px;">
          ${renderPoliceSvg(p.id)}
          <span class="badge badge-${p.color}">${escapeHtml(p.badge)}</span>
          <h3 style="margin:0;">${escapeHtml(p.title)}</h3>
          <p class="small" style="margin:0;">${escapeHtml(p.desc)}</p>
          <p class="small muted" style="margin:0;">${escapeHtml(p.note)}</p>
        </div>
      `).join('')}
    </div>

    <h3 style="margin-bottom:12px;">Šošovkové návestidlá (semafory pre električky)</h3>
    <div class="grid-4">
      ${data.gestures.tram.map((t) => `
        <div class="card" style="text-align:center;display:flex;flex-direction:column;align-items:center;gap:10px;">
          ${renderTramSvg(t.lights)}
          <strong>${escapeHtml(t.title)}</strong>
          <p class="small muted" style="margin:0;">${escapeHtml(t.desc)}</p>
        </div>
      `).join('')}
    </div>
  `;
}

function renderChecklist(el, data, rootContainer) {
  const groups = [...new Set(data.checklist.map((i) => i.group))];
  const pct = Math.round((state.checklist.length / data.checklist.length) * 100);

  el.innerHTML = `
    <div class="card" style="margin-bottom:20px;">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
        <strong>Pripravenosť na praktickú jazdu</strong>
        <span class="badge badge-emerald">${state.checklist.length} / ${data.checklist.length} (${pct}%)</span>
      </div>
      <div class="progress-bar"><div class="progress-fill" style="width:${pct}%;"></div></div>
    </div>

    ${groups.map((grp) => `
      <h3 style="margin:18px 0 10px;">${escapeHtml(grp)}</h3>
      ${data.checklist.filter((i) => i.group === grp).map((item) => {
        const done = state.checklist.includes(item.id);
        return `
          <label class="check-item ${done ? 'done' : ''}">
            <input type="checkbox" data-chk-id="${item.id}" ${done ? 'checked' : ''} />
            <div>
              <strong>${escapeHtml(item.title)}</strong>
              <p class="small muted" style="margin:3px 0 0;">${escapeHtml(item.note)}</p>
            </div>
          </label>
        `;
      }).join('')}
    `).join('')}
  `;

  el.querySelectorAll('[data-chk-id]').forEach((cb) => {
    cb.addEventListener('change', () => {
      toggleChecklistItem(cb.getAttribute('data-chk-id'));
      renderAcademy(rootContainer, data);
    });
  });
}

function renderFirstAid(el, fa) {
  const active = fa.comparison[accidentTab];
  el.innerHTML = `
    <div style="display:grid;gap:28px;">
      <section>
        <h3 style="margin-bottom:12px;">Dôležité tiesňové čísla (SR)</h3>
        <div class="grid-4">
          ${fa.emergencyNumbers.map((n) => `
            <div class="card sos-card ${n.color}">
              <div class="sos-num">${escapeHtml(n.num)}</div>
              <strong class="small">${escapeHtml(n.title)}</strong>
              <p class="small muted" style="margin:0;">${escapeHtml(n.note)}</p>
            </div>
          `).join('')}
        </div>
      </section>

      <section class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:16px;">
          <div>
            <h3 style="margin:0;">Škodová udalosť vs. Dopravná nehoda</h3>
            <p class="small muted" style="margin:4px 0 0;">Kedy stačí vyplniť papier a kedy musíš povinne volať políciu?</p>
          </div>
          <div class="tabs" style="margin:0;">
            <button class="tab-btn ${accidentTab === 'skodova' ? 'active' : ''}" data-atab="skodova">Škodová udalosť</button>
            <button class="tab-btn ${accidentTab === 'nehoda' ? 'active' : ''}" data-atab="nehoda">Dopravná nehoda</button>
          </div>
        </div>

        <span class="badge badge-${active.color}">${escapeHtml(active.badge)}</span>
        <p style="margin-top:10px;">${escapeHtml(active.summary)}</p>

        <div class="grid-2">
          <div class="card" style="background:var(--bg-page);">
            <strong class="small">Kedy ide o tento prípad</strong>
            <ul class="small muted" style="padding-left:18px;margin:8px 0 0;display:grid;gap:6px;">
              ${active.conditions.map((c) => `<li>${escapeHtml(c)}</li>`).join('')}
            </ul>
          </div>
          <div class="card" style="background:var(--bg-page);">
            <strong class="small" style="color:var(--accent-emerald);">Ako postupovať</strong>
            <ol class="small muted" style="padding-left:18px;margin:8px 0 0;display:grid;gap:6px;">
              ${active.steps.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}
            </ol>
          </div>
        </div>
      </section>

      <section>
        <h3 style="margin-bottom:12px;">5 krokov pri vážnej dopravnej nehode</h3>
        <div style="display:grid;gap:10px;">
          ${fa.steps.map((s) => `
            <div class="card" style="display:flex;gap:14px;align-items:flex-start;">
              <div class="step-num-circle">${s.num}</div>
              <div>
                <strong>${escapeHtml(s.title)}</strong>
                <p class="small muted" style="margin:4px 0 0;">${escapeHtml(s.detail)}</p>
              </div>
            </div>
          `).join('')}
        </div>
      </section>
    </div>
  `;

  el.querySelectorAll('[data-atab]').forEach((b) => b.addEventListener('click', () => {
    accidentTab = b.getAttribute('data-atab');
    renderFirstAid(el, fa);
  }));
}
