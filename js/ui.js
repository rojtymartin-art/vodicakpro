import { state, updateState } from './state.js';

export function escapeHtml(str = '') {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function bindImageFallbacks(root = document) {
  root.querySelectorAll('img[data-fallback-img]').forEach((img) => {
    if (img.dataset.bound) return;
    img.dataset.bound = '1';
    img.addEventListener('error', () => {
      img.style.display = 'none';
      const parent = img.closest('.media-thumb');
      if (parent) parent.classList.add('img-failed');
    });
  });
}

export function showToast(message, type = 'success') {
  const stack = document.getElementById('toast-stack');
  if (!stack) return;
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.textContent = message;
  stack.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(-6px)';
    el.style.transition = 'opacity 180ms ease, transform 180ms ease';
    setTimeout(() => el.remove(), 200);
  }, 3200);
}

export function openModal(title, html) {
  const backdrop = document.getElementById('modal-backdrop');
  const titleEl = document.getElementById('modal-title');
  const bodyEl = document.getElementById('modal-body');
  if (!backdrop || !titleEl || !bodyEl) return;
  titleEl.textContent = title;
  bodyEl.innerHTML = html;
  backdrop.classList.remove('hidden');
  document.body.style.overflow = 'hidden';
  bindImageFallbacks(bodyEl);
}

export function closeModal() {
  const backdrop = document.getElementById('modal-backdrop');
  if (!backdrop) return;
  backdrop.classList.add('hidden');
  document.body.style.overflow = '';
}

export function applyTheme() {
  document.documentElement.setAttribute('data-theme', state.theme);
  const btn = document.getElementById('theme-toggle');
  if (btn) {
    btn.innerHTML = state.theme === 'dark'
      ? '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>'
      : '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
  }
}

export function syncProVisibility() {
  const badge = document.getElementById('header-pro-badge');
  if (badge) badge.classList.toggle('hidden', !state.isPro);
  document.querySelectorAll('[data-ad-slot]').forEach((el) => {
    el.classList.toggle('hidden', state.isPro);
  });
}

export function initGlobalUi() {
  applyTheme();
  syncProVisibility();

  const yearEl = document.getElementById('footer-year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  document.getElementById('theme-toggle')?.addEventListener('click', () => {
    const next = state.theme === 'dark' ? 'light' : 'dark';
    updateState({ theme: next });
    applyTheme();
    showToast(next === 'dark' ? 'Prepnuté na tmavý režim.' : 'Prepnuté na svetlý režim.', 'info');
  });

  document.getElementById('modal-close')?.addEventListener('click', closeModal);
  document.getElementById('modal-backdrop')?.addEventListener('click', (e) => {
    if (e.target.id === 'modal-backdrop') closeModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeModal();
      closeDrawer();
    }
  });

  // Cookie bar
  const cookieBar = document.getElementById('cookie-bar');
  if (cookieBar && !state.cookiesAccepted) {
    cookieBar.classList.remove('hidden');
  }
  document.getElementById('cookie-accept')?.addEventListener('click', () => {
    updateState({ cookiesAccepted: true });
    cookieBar?.classList.add('hidden');
  });

  // Legal modals
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-legal]');
    if (!btn) return;
    const key = btn.getAttribute('data-legal');
    if (key === 'gdpr') {
      openModal('Ochrana súkromia (GDPR)', `
        <p><strong>VodičákPro</strong> rešpektuje tvoje súkromie. Všetok tvoj pokrok (výsledky testov, XP, séria, odškrtnutý checklist a zvolený režim) sa ukladá výhradne lokálne v tvojom prehliadači (<code>localStorage</code>).</p>
        <p>Svoj uložený pokrok môžeš kedykoľvek vymazať v sekcii <strong>Profil → Vymazať pokrok</strong> alebo v nastaveniach prehliadača.</p>
        <p class="muted small">Pri aktivácii platených služieb alebo odoslaní e-mailu cez externého poskytovateľa platia zásady daného poskytovateľa.</p>
      `);
    } else if (key === 'vop') {
      openModal('Obchodné podmienky', `
        <p>VodičákPro je nezávislá vzdelávacia platforma určená na prípravu na vodičský preukaz a orientáciu v cestnej premávke. Nie je oficiálnou aplikáciou Ministerstva vnútra SR.</p>
        <p>Obsah (značky, kontrolky, kalkulačky, články a príručky) má vzdelávací a orientačný charakter. V reálnej premávke sa vždy riaď aktuálne platnými právnymi predpismi a dopravným značením.</p>
        <p class="muted small">Pred spustením ostrých online platieb doplní prevádzkovateľ kompletné identifikačné údaje (IČO, sídlo a reklamačný poriadok).</p>
      `);
    } else if (key === 'contact') {
      openModal('Kontakt', `
        <p>Máš nápad na vylepšenie, našiel si chybu alebo chceš nadviazať spoluprácu?</p>
        <div class="spec-grid">
          <div class="spec-item"><span>Projekt</span><strong>VodičákPro</strong></div>
          <div class="spec-item"><span>GitHub</span><strong>rojtymartin-art/vodicakpro</strong></div>
        </div>
        <p class="muted small">Odpovedáme priebežne v pracovných dňoch.</p>
      `);
    }
  });

  document.addEventListener('vp:state-change', () => {
    syncProVisibility();
  });

  document.addEventListener('vp:badge-unlocked', (e) => {
    const b = e.detail;
    if (b) showToast(`${b.icon} Nový odznak: ${b.title}!`, 'success');
  });

  window.addEventListener('offline', () => {
    showToast('Si offline – aplikácia beží z uloženej pamäte.', 'info');
  });
  window.addEventListener('online', () => {
    showToast('Pripojenie na internet bolo obnovené.', 'success');
  });

  const backBtn = document.getElementById('back-to-top');
  if (backBtn) {
    window.addEventListener('scroll', () => {
      backBtn.classList.toggle('hidden', window.scrollY < 420);
    }, { passive: true });
    backBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
}

export async function postToEndpoint(url, payload) {
  if (!url) return false;
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(payload)
    });
    return res.ok;
  } catch {
    return false;
  }
}

export function openDrawer() {
  document.getElementById('drawer-backdrop')?.classList.remove('hidden');
  document.getElementById('mobile-drawer')?.classList.remove('hidden');
  document.body.style.overflow = 'hidden';
}

export function closeDrawer() {
  document.getElementById('drawer-backdrop')?.classList.add('hidden');
  document.getElementById('mobile-drawer')?.classList.add('hidden');
  document.body.style.overflow = '';
}
