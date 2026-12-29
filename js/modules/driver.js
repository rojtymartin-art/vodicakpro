import { state } from '../state.js';
import { escapeHtml, bindImageFallbacks, openModal, showToast } from '../ui.js';

function renderOfferCards(items) {
  return `
    <div class="grid-3">
      ${items.map((item) => `
        <article class="card card-hover media-card">
          <div class="media-thumb" data-fallback="${escapeHtml(item.title)}">
            <img src="${item.image}" alt="${escapeHtml(item.title)}" loading="lazy" data-fallback-img />
            <span class="badge badge-blue">${escapeHtml(item.badge)}</span>
          </div>
          <div class="media-body">
            <h3>${escapeHtml(item.title)}</h3>
            <p class="small muted">${escapeHtml(item.desc)}</p>
            <div class="media-foot">
              <strong class="small">${escapeHtml(item.price)}</strong>
              <button type="button" class="btn btn-ghost btn-sm" data-offer-url="${escapeHtml(item.url)}" data-offer-title="${escapeHtml(item.title)}">${escapeHtml(item.cta)} →</button>
            </div>
          </div>
        </article>
      `).join('')}
    </div>
  `;
}

export function renderDriver(container, data) {
  const { finance, gear, guides } = data.gear;

  container.innerHTML = `
    <div class="page-hero view-enter">
      <div class="container">
        <span class="badge badge-emerald">Pre budúcich aj čerstvých vodičov</span>
        <h1 style="margin-top:8px;font-size:clamp(1.8rem,3.5vw,2.6rem);">Výbava, poistenie & príručky</h1>
        <p class="muted" style="max-width:640px;">Praktický výber vecí do prvého auta, užitočné služby a prehľadné PDF ťaháky na rýchle opakovanie.</p>
      </div>
    </div>

    <div class="container view-enter" style="display:grid;gap:34px;">
      <section>
        <div class="section-head">
          <div>
            <h2>Poistenie a overenie auta</h2>
            <p class="muted small">Partnerské služby pre bezpečnejšiu kúpu a prevádzku prvého auta.</p>
          </div>
        </div>
        ${renderOfferCards(finance)}
      </section>

      <section>
        <div class="section-head">
          <div>
            <h2>Výbava do prvého auta</h2>
            <p class="muted small">Overené doplnky, ktoré sa oplatí mať vždy v kufri alebo v kabíne.</p>
          </div>
        </div>
        ${renderOfferCards(gear)}
      </section>

      <section>
        <div class="section-head">
          <div>
            <h2>Digitálne PDF príručky</h2>
            <p class="muted small">${state.isPro ? 'S aktívnym PRO máš všetky PDF príručky zahrnuté v členstve.' : 'Všetky 3 príručky sú zadarmo súčasťou členstva VodičákPro.'}</p>
          </div>
        </div>
        <div class="grid-3">
          ${guides.map((g) => `
            <div class="card card-hover" style="display:flex;flex-direction:column;gap:10px;">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <span class="badge badge-amber">PDF · ${escapeHtml(g.pages)}</span>
                <strong style="color:var(--accent-emerald);">${state.isPro ? 'V PRO zdarma' : escapeHtml(g.price)}</strong>
              </div>
              <h3>${escapeHtml(g.title)}</h3>
              <p class="small muted">${escapeHtml(g.desc)}</p>
              <ul class="feature-list small muted">
                ${g.highlights.map((h) => `<li>${escapeHtml(h)}</li>`).join('')}
              </ul>
              <button type="button" class="btn ${state.isPro ? 'btn-primary' : 'btn-blue'} btn-sm btn-block" style="margin-top:auto;" data-guide-id="${g.id}">
                ${state.isPro ? 'Stiahnuť ukážku (PRO)' : 'Získať príručku'}
              </button>
            </div>
          `).join('')}
        </div>
      </section>
    </div>
  `;

  bindImageFallbacks(container);

  container.querySelectorAll('[data-offer-url]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const url = btn.getAttribute('data-offer-url');
      const title = btn.getAttribute('data-offer-title');
      if (url && url !== '#') {
        window.open(url, '_blank', 'noopener,noreferrer');
      } else {
        showToast(`Partnerský odkaz pre „${title}“ zatiaľ nie je pripojený.`, 'info');
      }
    });
  });

  container.querySelectorAll('[data-guide-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const g = guides.find((x) => x.id === btn.getAttribute('data-guide-id'));
      if (!g) return;
      if (state.isPro) {
        showToast(`Príručka „${g.title}“ je pripravená na stiahnutie po nahratí PDF súboru.`, 'info');
        return;
      }
      openModal(g.title, `
        <p>${escapeHtml(g.desc)}</p>
        <ul class="feature-list small muted" style="margin-bottom:16px;">
          ${g.highlights.map((h) => `<li>${escapeHtml(h)}</li>`).join('')}
        </ul>
        <div class="spec-grid">
          <div class="spec-item"><span>Formát</span><strong>PDF (${escapeHtml(g.pages)})</strong></div>
          <div class="spec-item"><span>Cena</span><strong>${escapeHtml(g.price)}</strong></div>
        </div>
        <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:16px;">
          <button type="button" class="btn btn-primary" id="buy-guide-btn">Pokračovať na platbu</button>
          <a href="#pro" class="btn btn-ghost">Získať všetky v PRO</a>
        </div>
      `);
      document.getElementById('buy-guide-btn')?.addEventListener('click', () => {
        showToast('Online platobná brána sa práve pripravuje.', 'info');
      });
    });
  });
}
