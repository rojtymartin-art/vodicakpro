import {
  state, BADGES, getRank, getReadinessScore, updateState,
  resetProgress, exportStateJson, importStateJson
} from '../state.js';
import { escapeHtml, showToast, applyTheme } from '../ui.js';

export function renderProfile(container, data) {
  const readiness = getReadinessScore();
  const { current, next } = getRank();
  const rankPct = next
    ? Math.min(100, Math.round(((state.xp - current.minXp) / (next.minXp - current.minXp)) * 100))
    : 100;
  const catEntries = Object.entries(state.categoryStats || {});

  container.innerHTML = `
    <div class="page-hero view-enter">
      <div class="container">
        <span class="badge badge-blue">Môj pokrok</span>
        <h1 style="margin-top:8px;font-size:clamp(1.8rem,3.5vw,2.6rem);">Profil & Štatistiky</h1>
      </div>
    </div>

    <div class="container view-enter" style="display:grid;gap:24px;">
      <div class="grid-4">
        <div class="stat-card"><strong>${readiness}%</strong><span>Skóre pripravenosti</span></div>
        <div class="stat-card"><strong>${state.xp} XP</strong><span>${escapeHtml(current.title)}</span></div>
        <div class="stat-card"><strong>${state.streak} dní</strong><span>Denná séria</span></div>
        <div class="stat-card"><strong>${state.unlockedBadges.length}/${BADGES.length}</strong><span>Odomknuté odznaky</span></div>
      </div>

      <div class="grid-4">
        <div class="stat-card"><strong>${state.checklist.length}/${data.checklist.length}</strong><span>Checklist pred jazdou</span></div>
        <div class="stat-card"><strong>${state.intersectionsSolved.length}/${data.intersections.length}</strong><span>Vyriešené križovatky</span></div>
        <div class="stat-card"><strong>${state.reactionBestMs !== null ? `${state.reactionBestMs} ms` : '—'}</strong><span>Rekord reakčného času</span></div>
        <div class="stat-card"><strong>${state.favoriteCars.length}</strong><span>Obľúbené autá</span></div>
      </div>

      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <strong>Hodnosť: ${escapeHtml(current.title)}</strong>
          <span class="muted small">${next ? `Do „${escapeHtml(next.title)}“ chýba ${next.minXp - state.xp} XP` : 'Najvyššia hodnosť!'}</span>
        </div>
        <div class="progress-bar"><div class="progress-fill" style="width:${rankPct}%;"></div></div>
      </div>

      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;flex-wrap:wrap;gap:8px;">
          <h3 style="margin:0;">Odznaky (Achievements)</h3>
          <span class="badge badge-emerald">${state.unlockedBadges.length} / ${BADGES.length}</span>
        </div>
        <div class="grid-4">
          ${BADGES.map((b) => {
            const ok = state.unlockedBadges.includes(b.id);
            return `
              <div class="badge-tile ${ok ? 'unlocked' : 'locked'}">
                <div class="badge-emoji">${b.icon}</div>
                <strong class="small">${escapeHtml(b.title)}</strong>
                <span class="muted" style="font-size:0.76rem;">${escapeHtml(b.desc)}</span>
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <div class="card">
        <h3 style="margin-bottom:14px;">Úspešnosť podľa okruhov</h3>
        ${catEntries.length ? catEntries.map(([cat, v]) => {
          const pct = v.total ? Math.round((v.right / v.total) * 100) : 0;
          return `
            <div class="cat-bar-row">
              <div class="cat-bar-head">
                <span>${escapeHtml(cat)}</span>
                <strong>${pct} % (${v.right}/${v.total})</strong>
              </div>
              <div class="progress-bar"><div class="progress-fill" style="width:${pct}%;"></div></div>
            </div>
          `;
        }).join('') : `<p class="muted small" style="margin:0;">Po prvom teste sa tu zobrazí graf tvojej úspešnosti v jednotlivých témach.</p>`}
      </div>

      <div class="card">
        <h3 style="margin-bottom:12px;">História posledných testov</h3>
        ${state.history.length ? `
          <div class="table-wrap">
            <table class="comp-table">
              <thead><tr><th>Dátum</th><th>Režim</th><th>Body</th><th>Úspešnosť</th><th>Výsledok</th></tr></thead>
              <tbody>
                ${state.history.map((h) => `
                  <tr>
                    <td>${escapeHtml(h.date)}</td>
                    <td>${escapeHtml(h.mode)}</td>
                    <td>${h.earned} / ${h.maxPts}</td>
                    <td>${h.percent}%</td>
                    <td><span class="badge ${h.passed ? 'badge-emerald' : 'badge-red'}">${h.passed ? 'PROSPEL' : 'NEPROSPEL'}</span></td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        ` : `<p class="muted small" style="margin:0;">Zatiaľ si nedokončil žiadny test. <a href="#testy" style="color:var(--accent-emerald);font-weight:600;">Spusti prvý test →</a></p>`}
      </div>

      <div class="card" style="display:grid;gap:14px;">
        <h3 style="margin:0;">Nastavenia & Záloha pokroku</h3>
        <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;">
          <div><strong>Vzhľad aplikácie</strong><div class="muted small">Aktuálne: ${state.theme === 'dark' ? 'Tmavý režim' : 'Svetlý režim'}</div></div>
          <button type="button" class="btn btn-ghost btn-sm" id="prof-theme">Prepnúť režim</button>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;">
          <div><strong>Dyslexia mód (+50 % času)</strong><div class="muted small">45 minút namiesto 30 minút v skúške</div></div>
          <button type="button" class="btn btn-sm ${state.dyslexiaMode ? 'btn-primary' : 'btn-ghost'}" id="prof-dyslexia">${state.dyslexiaMode ? 'Zapnuté ✓' : 'Vypnuté'}</button>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;">
          <div><strong>Záloha pokroku (JSON)</strong><div class="muted small">Prenes si svoje XP, odznaky a históriu do iného zariadenia.</div></div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button type="button" class="btn btn-ghost btn-sm" id="prof-export">Exportovať</button>
            <label class="btn btn-ghost btn-sm" style="cursor:pointer;">
              Importovať
              <input type="file" id="prof-import" accept="application/json" class="hidden" />
            </label>
          </div>
        </div>
        ${state.isPro ? `
          <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;">
            <div><strong>PRO režim</strong><div class="muted small">Aktívne v tomto prehliadači</div></div>
            <button type="button" class="btn btn-ghost btn-sm" id="prof-pro-off">Vypnúť PRO (test)</button>
          </div>
        ` : ''}
        <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;padding-top:12px;border-top:1px solid var(--border-subtle);">
          <div><strong>Vymazať uložený pokrok</strong><div class="muted small">Vynuluje XP, sériu, odznaky, chyby, checklist a históriu.</div></div>
          <button type="button" class="btn btn-danger btn-sm" id="prof-reset">Vymazať pokrok</button>
        </div>
      </div>
    </div>
  `;

  container.querySelector('#prof-theme')?.addEventListener('click', () => {
    updateState({ theme: state.theme === 'dark' ? 'light' : 'dark' });
    applyTheme();
    renderProfile(container, data);
  });
  container.querySelector('#prof-dyslexia')?.addEventListener('click', () => {
    updateState({ dyslexiaMode: !state.dyslexiaMode });
    renderProfile(container, data);
  });
  container.querySelector('#prof-export')?.addEventListener('click', () => {
    const blob = new Blob([exportStateJson()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `vodicakpro-zaloha-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Záloha pokroku bola stiahnutá.');
  });
  container.querySelector('#prof-import')?.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      importStateJson(text);
      applyTheme();
      showToast('Pokrok bol úspešne obnovený!');
      renderProfile(container, data);
    } catch {
      showToast('Súbor sa nepodarilo načítať – over, či ide o platnú zálohu.', 'error');
    }
  });
  container.querySelector('#prof-pro-off')?.addEventListener('click', () => {
    updateState({ isPro: false });
    showToast('PRO režim bol vypnutý.', 'info');
    renderProfile(container, data);
  });
  container.querySelector('#prof-reset')?.addEventListener('click', () => {
    resetProgress();
    showToast('Pokrok bol vymazaný.', 'info');
    renderProfile(container, data);
  });
}
