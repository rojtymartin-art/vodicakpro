import { CONFIG } from '../config.js';
import { state, updateState } from '../state.js';
import { openModal, closeModal, showToast, escapeHtml } from '../ui.js';

const FAQS = [
  ['Ako funguje jednorazové PRO do skúšky?', 'Zaplatíš raz bez automatického obnovovania a máš plný prístup počas celej prípravy až po úspešnú skúšku.'],
  ['Zmiznú naozaj všetky reklamy?', 'Áno, po aktivácii PRO sa okamžite skryjú všetky reklamné bannery v celej aplikácii.'],
  ['Sú súčasťou PRO aj PDF príručky?', 'Áno, všetky 3 digitálne príručky (Križovatky bez stresu, Dopravné značky, Prvý mesiac za volantom) sú zahrnuté v cene.'],
  ['Ako aktivujem promo kód?', 'Klikni na tlačidlo Aktivovať PRO, v okne zadaj svoj kód a výhody sa okamžite zapnú.'],
  ['Kde sa ukladá môj pokrok?', 'Tvoj pokrok, XP a nastavenia sú uložené lokálne v tvojom prehliadači.']
];

export function renderPro(container) {
  container.innerHTML = `
    <div class="page-hero view-enter">
      <div class="container">
        <span class="badge badge-amber">VodičákPro členstvo</span>
        <h1 style="margin-top:8px;font-size:clamp(1.8rem,3.5vw,2.6rem);">Priprav sa rýchlejšie a bez reklám</h1>
        <p class="muted" style="max-width:620px;">Vyber si plán, ktorý ti vyhovuje – bez viazanosti.</p>
      </div>
    </div>

    <div class="container view-enter" style="display:grid;gap:34px;">
      ${state.isPro ? `
        <div class="card" style="border-color:var(--accent-emerald);background:var(--accent-emerald-soft);display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;">
          <div>
            <strong>Máš aktívne členstvo VodičákPro ✓</strong>
            <div class="small muted">Všetky reklamy sú skryté a prémiové funkcie sú odomknuté.</div>
          </div>
          <a href="#profil" class="btn btn-ghost btn-sm">Spravovať v profile</a>
        </div>
      ` : ''}

      <div class="grid-3">
        <div class="card price-card">
          <h3>Free</h3>
          <div class="price-amount">0 € <span>/ navždy</span></div>
          <p class="small muted">Ideálne na zoznámenie a základný tréning.</p>
          <ul class="feature-list">
            <li>Celá Akadémia (značky, kokpit, križovatky)</li>
            <li>Rýchly tréning a skúška nanečisto</li>
            <li>Garáž áut, zaujímavosti a kalkulačky</li>
            <li>Obsahuje nenápadné reklamné sloty</li>
          </ul>
          <a href="#testy" class="btn btn-ghost btn-block" style="margin-top:auto;">Pokračovať zadarmo</a>
        </div>

        <div class="card price-card featured">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <h3 style="margin:0;">PRO do skúšky</h3>
            <span class="badge badge-emerald">Najobľúbenejšie</span>
          </div>
          <div class="price-amount">12,90 € <span>/ jednorazovo</span></div>
          <p class="small muted">Jedna platba bez automatického predlžovania.</p>
          <ul class="feature-list">
            <li>100 % bez reklám</li>
            <li>Najťažšie a záludné otázky</li>
            <li>Všetky 3 PDF príručky v cene</li>
            <li>Prioritné nové funkcie a aktualizácie</li>
          </ul>
          <button type="button" class="btn btn-primary btn-block" style="margin-top:auto;" data-open-pro="PRO do skúšky (12,90 €)">
            ${state.isPro ? 'Aktívne ✓' : 'Aktivovať PRO'}
          </button>
        </div>

        <div class="card price-card">
          <h3>PRO mesačne</h3>
          <div class="price-amount">4,90 € <span>/ mesiac</span></div>
          <p class="small muted">Flexibilné členstvo, zrušíš kedykoľvek.</p>
          <ul class="feature-list">
            <li>100 % bez reklám</li>
            <li>Najťažšie a záludné otázky</li>
            <li>Všetky 3 PDF príručky v cene</li>
            <li>Zrušenie jedným kliknutím</li>
          </ul>
          <button type="button" class="btn btn-blue btn-block" style="margin-top:auto;" data-open-pro="PRO mesačne (4,90 € / mes.)">
            ${state.isPro ? 'Aktívne ✓' : 'Aktivovať mesačne'}
          </button>
        </div>
      </div>

      <div class="card table-wrap">
        <h3 style="margin-bottom:14px;">Porovnanie plánov</h3>
        <table class="comp-table">
          <thead>
            <tr><th>Funkcia</th><th>Free</th><th>PRO</th></tr>
          </thead>
          <tbody>
            <tr><td>Atlas značiek, kokpit a križovatky</td><td>✓</td><td>✓</td></tr>
            <tr><td>Simulátor skúšky MV SR + Dyslexia mód</td><td>✓</td><td>✓</td></tr>
            <tr><td>Prostredie bez reklám</td><td>—</td><td><strong style="color:var(--accent-emerald);">✓</strong></td></tr>
            <tr><td>Balík najťažších otázok</td><td>—</td><td><strong style="color:var(--accent-emerald);">✓</strong></td></tr>
            <tr><td>Všetky 3 PDF príručky</td><td>Samostatne</td><td><strong style="color:var(--accent-emerald);">V cene</strong></td></tr>
          </tbody>
        </table>
      </div>

      <div>
        <h2 style="margin-bottom:14px;">Časté otázky</h2>
        ${FAQS.map(([q, a]) => `
          <div class="faq-item">
            <button type="button" class="faq-q"><span>${escapeHtml(q)}</span><span>+</span></button>
            <div class="faq-a">${escapeHtml(a)}</div>
          </div>
        `).join('')}
      </div>
    </div>
  `;

  container.querySelectorAll('.faq-q').forEach((btn) => {
    btn.addEventListener('click', () => {
      btn.closest('.faq-item')?.classList.toggle('open');
    });
  });

  container.querySelectorAll('[data-open-pro]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (state.isPro) { showToast('PRO členstvo už máš aktívne.', 'info'); return; }
      const plan = btn.getAttribute('data-open-pro');
      openModal(`Aktivovať ${plan}`, `
        <p class="muted small">Online platba kartou bude prepojená cez zabezpečenú bránu Stripe / Lemon Squeezy.</p>
        <button type="button" class="btn btn-primary btn-block" id="stripe-pay-btn">Pokračovať na platbu</button>
        <hr style="border:0;border-top:1px solid var(--border-subtle);margin:18px 0;" />
        <label class="small" for="promo-input" style="display:block;margin-bottom:6px;">Máš aktivačný alebo promo kód?</label>
        <div style="display:flex;gap:8px;">
          <input type="text" class="input" id="promo-input" placeholder="Zadaj kód…" />
          <button type="button" class="btn btn-blue" id="promo-apply">Použiť</button>
        </div>
      `);

      document.getElementById('stripe-pay-btn')?.addEventListener('click', () => {
        if (CONFIG.links.stripeLifetime && CONFIG.links.stripeLifetime !== '#') {
          window.open(CONFIG.links.stripeLifetime, '_blank', 'noopener,noreferrer');
        } else {
          showToast('Platobná brána zatiaľ nie je pripojená. Ak máš kód, použi pole nižšie.', 'info');
        }
      });

      document.getElementById('promo-apply')?.addEventListener('click', () => {
        const val = document.getElementById('promo-input')?.value.trim().toUpperCase();
        if (CONFIG.demoPromoCode && val === CONFIG.demoPromoCode) {
          updateState({ isPro: true });
          closeModal();
          showToast('PRO členstvo bolo úspešne aktivované!');
          renderPro(container);
        } else {
          showToast('Neplatný aktivačný kód.', 'error');
        }
      });
    });
  });
}
