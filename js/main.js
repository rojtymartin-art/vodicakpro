import { CONFIG } from './config.js';
import { loadAllData } from './data.js';
import { initGlobalUi, syncProVisibility, openDrawer, closeDrawer, closeModal, showToast } from './ui.js';
import { renderHome } from './modules/home.js';
import { renderAcademy, cleanupAcademy } from './modules/academy.js';
import { renderGarage } from './modules/garage.js';
import { renderQuiz, cleanupQuiz } from './modules/quiz.js';
import { renderDriver } from './modules/driver.js';
import { renderPro } from './modules/pro.js';
import { renderProfile } from './modules/profile.js';

let appData = null;

const NAV_ICONS = {
  domov: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3z"/></svg>',
  akademia: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 2.5 9 2.5 12 0v-5"/></svg>',
  garaz: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 17h14M6 17l1-6 3-4h4l3 4 1 6"/><circle cx="7.5" cy="17.5" r="1.5"/><circle cx="16.5" cy="17.5" r="1.5"/></svg>',
  testy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/></svg>',
  viac: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/></svg>'
};

function buildNav() {
  const desktop = document.getElementById('desktop-nav');
  if (desktop) {
    desktop.innerHTML = CONFIG.routes
      .filter((r) => r.id !== 'profil')
      .map((r) => `<a href="#${r.id}" class="nav-link" data-route="${r.id}">${r.label}</a>`)
      .join('');
  }

  const mobile = document.getElementById('mobile-nav');
  if (mobile) {
    const primary = CONFIG.routes.filter((r) => r.mobile);
    mobile.innerHTML = primary.map((r) => `
      <a href="#${r.id}" class="mobile-nav-item" data-route="${r.id}">
        ${NAV_ICONS[r.id] || ''}
        <span>${r.label}</span>
      </a>
    `).join('') + `
      <button type="button" class="mobile-nav-item" id="mobile-more-btn">
        ${NAV_ICONS.viac}
        <span>Viac</span>
      </button>
    `;
    document.getElementById('mobile-more-btn')?.addEventListener('click', openDrawer);
  }

  const drawerLinks = document.getElementById('drawer-links');
  if (drawerLinks) {
    drawerLinks.innerHTML = CONFIG.routes
      .filter((r) => !r.mobile)
      .map((r) => `<a href="#${r.id}" class="drawer-link" data-drawer-link>${r.label} <span>→</span></a>`)
      .join('');
    drawerLinks.querySelectorAll('[data-drawer-link]').forEach((a) => a.addEventListener('click', closeDrawer));
  }

  document.getElementById('drawer-close')?.addEventListener('click', closeDrawer);
  document.getElementById('drawer-backdrop')?.addEventListener('click', closeDrawer);
}

function getRoute() {
  const raw = location.hash.replace('#', '').trim().toLowerCase();
  const valid = CONFIG.routes.some((r) => r.id === raw);
  return valid ? raw : CONFIG.defaultRoute;
}

function renderRoute() {
  if (!appData) return;
  cleanupQuiz();
  cleanupAcademy();
  closeDrawer();
  closeModal();

  const route = getRoute();
  document.querySelectorAll('[data-route]').forEach((el) => {
    el.classList.toggle('active', el.getAttribute('data-route') === route);
  });

  const main = document.getElementById('app-main');
  if (!main) return;

  if (route === 'domov') renderHome(main, appData);
  else if (route === 'akademia') renderAcademy(main, appData);
  else if (route === 'garaz') renderGarage(main, appData);
  else if (route === 'testy') renderQuiz(main, appData);
  else if (route === 'vodic') renderDriver(main, appData);
  else if (route === 'pro') renderPro(main);
  else if (route === 'profil') renderProfile(main, appData);

  syncProVisibility();
  window.scrollTo({ top: 0, behavior: 'instant' });
}

async function init() {
  initGlobalUi();
  buildNav();

  try {
    appData = await loadAllData();
    renderRoute();
    window.addEventListener('hashchange', renderRoute);
  } catch (err) {
    const main = document.getElementById('app-main');
    if (main) {
      main.innerHTML = `
        <div class="container section">
          <div class="card">
            <h2>Nepodarilo sa načítať dáta</h2>
            <p class="muted">Ak otváraš súbor <code>index.html</code> priamo z počítača (<code>file://</code>), prehliadač blokuje načítanie JSON súborov. Otvor aplikáciu cez GitHub Pages alebo cez lokálny server (napr. Live Server vo VS Code).</p>
          </div>
        </div>
      `;
    }
    console.error(err);
  }
}

function initPwa() {
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
  let deferredPrompt = null;
  const installBtn = document.getElementById('pwa-install-btn');
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    installBtn?.classList.remove('hidden');
  });
  installBtn?.addEventListener('click', async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') showToast('VodičákPro bol pridaný na plochu!');
    deferredPrompt = null;
    installBtn.classList.add('hidden');
  });
}

initPwa();
init();
