import { CONFIG } from '../config.js';
import { state, BADGES, addXp, getRank, getReadinessScore, todayIso, updateState } from '../state.js';
import { escapeHtml, bindImageFallbacks, showToast, openModal, postToEndpoint } from '../ui.js';

const DAILY_QUESTIONS = [
  {
    q: 'Kedy máš na kruhovom objazde na Slovensku zapnúť smerovku?',
    opts: ['Pri vjazde aj pri výjazde', 'Len pri výjazde (vpravo)', 'Len pri vjazde (vľavo)'],
    correct: 1,
    exp: 'Pri vjazde na kruhový objazd sa smerovka nedáva. Smerovku vpravo zapínaš vždy pri výjazde (alebo pri zmene jazdného pruhu).'
  },
  {
    q: 'Čo znamená červená kontrolka s piktogramom olejničky počas jazdy?',
    opts: ['Blíži sa výmena oleja o 1 000 km', 'Nízky tlak oleja – okamžite bezpečne zastav a vypni motor', 'Olej je ešte studený, choď pomalšie'],
    correct: 1,
    exp: 'Červená kontrolka oleja znamená nedostatočné mazanie. Pokračovanie v jazde môže motor zadrieť v priebehu desiatok sekúnd.'
  },
  {
    q: 'Kto má prednosť na neoznačenej rovnocennej križovatke?',
    opts: ['Vozidlo idúce rovno', 'Vozidlo prichádzajúce sprava', 'Väčšie a ťažšie vozidlo'],
    correct: 1,
    exp: 'Bez značiek, semaforov a pokynov policajta platí pravidlo pravej ruky – prednosť má vždy vozidlo sprava.'
  }
];

function getTodayQuestion() {
  const dayNum = Math.floor(Date.now() / 86400000);
  return DAILY_QUESTIONS[dayNum % DAILY_QUESTIONS.length];
}

export function renderHome(container, data) {
  const readiness = getReadinessScore();
  const { current: rank } = getRank();
  const daily = getTodayQuestion();
  const dailyDone = state.dailyQuestionDate === todayIso();

  const marqueeCars = [...data.cars, ...data.cars];

  container.innerHTML = `
    <section class="hero view-enter">
      <div class="hero-bg">
        <img class="hero-bg-img" src="${CONFIG.heroImage}" alt="" loading="eager" data-fallback-img />
      </div>
      <div class="container hero-grid">
        <div>
          <span class="badge badge-emerald">Slovenský formát skúšky MV SR</span>
          <h1 style="margin-top:12px;">Sprav vodičák na prvý pokus.</h1>
          <p class="hero-sub">
            Moderný trenažér s interaktívnymi križovatkami, atlasom dopravných značiek, digitálnym kokpitom, prehľadom reálnych áut a simulátorom skúšky.
          </p>
          <div class="hero-actions">
            <a href="#akademia" class="btn btn-primary">Otvoriť Akadémiu</a>
            <a href="#testy" class="btn btn-ghost">Spustiť testy</a>
            ${state.isPro ? '' : '<a href="#pro" class="btn btn-blue">Vyskúšať PRO</a>'}
          </div>
        </div>

        <div class="hud-card">
          <div class="hud-top">
            <span class="muted small">Skóre pripravenosti</span>
            <span class="badge badge-blue" id="hud-rank">${escapeHtml(rank.title)}</span>
          </div>
          <div class="hud-score">${readiness}<span>%</span></div>
          <div class="progress-bar" style="margin-top:12px;">
            <div class="progress-fill" style="width:${readiness}%;"></div>
          </div>
          <div class="hud-stats">
            <div class="hud-stat"><strong id="hud-xp">${state.xp} XP</strong><span>Skúsenosti</span></div>
            <div class="hud-stat"><strong id="hud-streak">${state.streak} dní</strong><span>Denná séria</span></div>
            <div class="hud-stat"><strong id="hud-badges">${state.unlockedBadges.length}/${BADGES.length}</strong><span>Odznaky</span></div>
          </div>
        </div>
      </div>

      <div class="marquee-wrap" aria-label="Ukážka áut z Garáže">
        <div class="marquee-track">
          ${marqueeCars.map((car) => `
            <a href="#garaz" class="marquee-card">
              <img src="${car.image}" alt="${escapeHtml(car.name)}" loading="lazy" data-fallback-img />
              <span>${escapeHtml(car.name)}</span>
            </a>
          `).join('')}
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="grid-4">
          <div class="stat-card"><strong>40 otázok</strong><span>Presný formát ostrej skúšky</span></div>
          <div class="stat-card"><strong>30 minút</strong><span>45 min v Dyslexia móde</span></div>
          <div class="stat-card"><strong>1 – 4 body</strong><span>Váhované hodnotenie MV SR</span></div>
          <div class="stat-card"><strong>90 / 100</strong><span>Minimálne skóre na úspech</span></div>
        </div>
      </div>
    </section>

    <section class="section" style="padding-top:0;">
      <div class="container">
        <div class="section-head">
          <div>
            <h2>Všetko pre vodiča na jednom mieste</h2>
            <p class="muted">Prehľad hlavných modulov, ktoré ťa pripravia na teóriu, praktickú jazdu aj prvé auto.</p>
          </div>
        </div>

        <div class="bento-grid">
          <a href="#akademia" class="card card-hover bento-card bento-accent-emerald bento-span-7">
            <div>
              <span class="badge badge-emerald">Interaktívne</span>
              <h3 style="margin-top:10px;font-size:1.35rem;">Akadémia: značky, kokpit a križovatky</h3>
              <p class="muted">24 značiek s 3D kartičkami, kokpit s kvízom, 8 animovaných križovatiek (aj kruháč, električka a chodec), reakčný čas, rýchlosti & pokuty a prvá pomoc.</p>
            </div>
            <span style="color:var(--accent-emerald);font-weight:700;">Vstúpiť do Akadémie →</span>
          </a>

          <a href="#testy" class="card card-hover bento-card bento-accent-blue bento-span-5">
            <div>
              <span class="badge badge-blue">Simulátor</span>
              <h3 style="margin-top:10px;">Testy a skúška nanečisto</h3>
              <p class="muted">Časovač, bodovanie 1–4 body, opakovanie chýb, Dyslexia mód a karta výsledku do Stories.</p>
            </div>
            <span style="color:var(--accent-blue);font-weight:700;">Otvoriť testy →</span>
          </a>

          <a href="#garaz" class="card card-hover bento-card bento-span-4">
            <div>
              <span class="badge">Magazín</span>
              <h3 style="margin-top:10px;">Garáž & kalkulačky</h3>
              <p class="muted">12 reálnych áut, porovnávač, obľúbené, 4 kalkulačky (aj cena cesty), slovník skratiek a sezónna údržba.</p>
            </div>
            <span class="muted" style="font-weight:600;">Preskúmať →</span>
          </a>

          <a href="#vodic" class="card card-hover bento-card bento-span-4">
            <div>
              <span class="badge">Výbava</span>
              <h3 style="margin-top:10px;">Pre čerstvého vodiča</h3>
              <p class="muted">Povinná výbava, autokamera, porovnanie PZP, overenie VIN a PDF príručky.</p>
            </div>
            <span class="muted" style="font-weight:600;">Zobraziť ponuku →</span>
          </a>

          <a href="#pro" class="card card-hover bento-card bento-accent-amber bento-span-4">
            <div>
              <span class="badge badge-amber">PRO</span>
              <h3 style="margin-top:10px;">VodičákPro bez obmedzení</h3>
              <p class="muted">Bez reklám, najťažšie otázky, hĺbkové štatistiky a prístup ku všetkým PDF ťahákom.</p>
            </div>
            <span style="color:var(--accent-amber);font-weight:700;">Pozrieť výhody →</span>
          </a>
        </div>
      </div>
    </section>

    <section class="section" style="padding-top:0;">
      <div class="container">
        <div class="card" id="daily-box">
          <div class="quiz-meta">
            <span class="badge badge-amber">Otázka dňa · +25 XP</span>
            <span class="muted small">${dailyDone ? 'Dnes splnené ✓' : 'Rýchla rozcvička'}</span>
          </div>
          <h3 style="font-size:1.2rem;margin-bottom:14px;">${escapeHtml(daily.q)}</h3>
          <div class="quiz-opts">
            ${daily.opts.map((opt, idx) => `
              <button type="button" class="quiz-opt ${dailyDone && idx === daily.correct ? 'correct' : ''}" data-daily-idx="${idx}" ${dailyDone ? 'disabled' : ''}>
                <span class="quiz-opt-key">${['A', 'B', 'C'][idx]}</span>
                <span>${escapeHtml(opt)}</span>
              </button>
            `).join('')}
          </div>
          <p class="muted small ${dailyDone ? '' : 'hidden'}" id="daily-exp" style="margin-top:14px;margin-bottom:0;">
            ${escapeHtml(daily.exp)}
          </p>
        </div>
      </div>
    </section>

    <section class="section" style="padding-top:0;" data-ad-slot="home-mid">
      <div class="container">
        <div class="ad-slot">
          <div>
            <div class="ad-label">Partner</div>
            <strong>Kupuješ prvé auto? Porovnaj si PZP pre mladých vodičov online.</strong>
            <div class="muted small">Prehľad ponúk poisťovní bez čakania na pobočke.</div>
          </div>
          <div style="display:flex;gap:8px;align-items:center;">
            <a href="#vodic" class="btn btn-ghost btn-sm">Pozrieť viac</a>
            <a href="#pro" class="link-btn small">Skryť s PRO</a>
          </div>
        </div>
      </div>
    </section>

    <section class="section" style="padding-top:0;">
      <div class="container">
        <div class="section-head">
          <div>
            <h2>Výber z Garáže</h2>
            <p class="muted">Overené modely, ktoré dávajú zmysel pre prvé tisíce kilometrov.</p>
          </div>
          <a href="#garaz" class="btn btn-ghost btn-sm">Všetky autá (${data.cars.length})</a>
        </div>
        <div class="grid-3">
          ${data.cars.slice(0, 3).map((car) => `
            <article class="card card-hover media-card">
              <div class="media-thumb" data-fallback="${escapeHtml(car.name)}">
                <img src="${car.image}" alt="${escapeHtml(car.name)}" loading="lazy" data-fallback-img />
                <span class="badge">${escapeHtml(car.categoryLabel)}</span>
              </div>
              <div class="media-body">
                <h3>${escapeHtml(car.name)}</h3>
                <p class="muted small">${escapeHtml(car.summary)}</p>
                <div class="media-foot">
                  <span class="small" style="font-weight:700;">${escapeHtml(car.priceRange)}</span>
                  <a href="#garaz" class="link-btn small" style="color:var(--accent-emerald);font-weight:600;">Detail →</a>
                </div>
              </div>
            </article>
          `).join('')}
        </div>
      </div>
    </section>


    <section class="section" style="padding-top:0;">
      <div class="container">
        <div class="section-head">
          <div>
            <h2>Vedel si, že…</h2>
            <p class="muted">Krátke zaujímavosti z fyziky jazdy, histórie a praxe na cestách.</p>
          </div>
          <a href="#garaz" class="btn btn-ghost btn-sm">Všetky články (${data.facts.length})</a>
        </div>
        <div class="grid-3">
          ${data.facts.slice(0, 3).map((f) => `
            <article class="card card-hover media-card">
              <div class="media-thumb" data-fallback="${escapeHtml(f.tag)}">
                <img src="${f.image}" alt="${escapeHtml(f.title)}" loading="lazy" data-fallback-img />
                <span class="badge badge-blue">${escapeHtml(f.tag)}</span>
              </div>
              <div class="media-body">
                <h3>${escapeHtml(f.title)}</h3>
                <p class="muted small">${escapeHtml(f.excerpt)}</p>
                <div class="media-foot">
                  <span class="small muted">${escapeHtml(f.readTime)}</span>
                  <button type="button" class="link-btn small" style="color:var(--accent-blue);font-weight:600;" data-home-fact="${f.id}">Čítať →</button>
                </div>
              </div>
            </article>
          `).join('')}
        </div>
      </div>
    </section>

    <section class="section" style="padding-top:0;">
      <div class="container">
        <div class="card" style="display:flex;justify-content:space-between;align-items:center;gap:20px;flex-wrap:wrap;">
          <div style="max-width:520px;">
            <h3>Chceš PDF ťahák: 15 najčastejších chytákov na križovatkách?</h3>
            <p class="muted small" style="margin:0;">Nechaj nám e-mail a dáme ti vedieť o nových PDF príručkách a aktualizáciách testov.</p>
          </div>
          <form id="newsletter-form" style="display:flex;gap:8px;flex-wrap:wrap;min-width:280px;flex:1;max-width:420px;">
            <input type="email" class="input" id="newsletter-email" placeholder="tvoj@email.sk" required style="flex:1;min-width:180px;" ${state.savedNewsletter ? 'disabled' : ''} />
            <button type="submit" class="btn btn-primary" ${state.savedNewsletter ? 'disabled' : ''}>${state.savedNewsletter ? 'Prihlásené ✓' : 'Odoslať'}</button>
          </form>
        </div>
      </div>
    </section>
  `;

  bindImageFallbacks(container);

  container.querySelectorAll('[data-daily-idx]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.getAttribute('data-daily-idx'));
      const all = container.querySelectorAll('[data-daily-idx]');
      all.forEach((b) => (b.disabled = true));
      if (idx === daily.correct) {
        btn.classList.add('correct');
        addXp(25);
        showToast('Správne! Získavaš +25 XP.');
      } else {
        btn.classList.add('wrong');
        all[daily.correct]?.classList.add('correct');
        showToast('Tesne vedľa – prečítaj si vysvetlenie nižšie.', 'error');
      }
      updateState({ dailyQuestionDate: todayIso() });
      const { current: nextRank } = getRank();
      const xpEl = container.querySelector('#hud-xp');
      const stEl = container.querySelector('#hud-streak');
      const rkEl = container.querySelector('#hud-rank');
      if (xpEl) xpEl.textContent = `${state.xp} XP`;
      if (stEl) stEl.textContent = `${state.streak} dní`;
      if (rkEl) rkEl.textContent = nextRank.title;
      const bdEl = container.querySelector('#hud-badges');
      if (bdEl) bdEl.textContent = `${state.unlockedBadges.length}/${BADGES.length}`;
      container.querySelector('#daily-exp')?.classList.remove('hidden');
    });
  });

  container.querySelectorAll('[data-home-fact]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const f = data.facts.find((x) => x.id === btn.getAttribute('data-home-fact'));
      if (!f) return;
      openModal(f.title, `
        <div class="media-thumb" style="border-radius:14px;height:200px;margin-bottom:14px;" data-fallback="${escapeHtml(f.tag)}">
          <img src="${f.image}" alt="${escapeHtml(f.title)}" data-fallback-img />
        </div>
        <span class="badge badge-blue">${escapeHtml(f.tag)} · ${escapeHtml(f.readTime)}</span>
        <p style="margin-top:12px;">${escapeHtml(f.body)}</p>
        <div class="card" style="background:var(--bg-page);">
          <strong class="small" style="color:var(--accent-emerald);">Čo si zapamätať</strong>
          <p class="small muted" style="margin:6px 0 0;">${escapeHtml(f.takeaway)}</p>
        </div>
      `);
    });
  });

  container.querySelector('#newsletter-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = container.querySelector('#newsletter-email')?.value.trim();
    if (!email) return;
    if (CONFIG.links.newsletterEndpoint) {
      await postToEndpoint(CONFIG.links.newsletterEndpoint, { email, source: 'vodicakpro' });
    }
    updateState({ savedNewsletter: true });
    showToast('Ďakujeme! Tvoj e-mail bol zaznamenaný.');
    openModal('Hotovo', `<p>Prihlásenie pre <strong>${escapeHtml(email)}</strong> sme uložili. Keď bude PDF ťahák pripravený na odoslanie, dáme ti vedieť.</p>`);
    renderHome(container, data);
  });
}
