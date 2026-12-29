import { state, toggleFavoriteCar } from '../state.js';
import { escapeHtml, bindImageFallbacks, openModal, showToast } from '../ui.js';

let garageTab = 'cars';
let carCat = 'all';
let compareA = 'skoda-octavia';
let compareB = 'vw-golf';
let glossQuery = '';
let seasonId = 'spring';

export function renderGarage(container, data) {
  const favCount = state.favoriteCars.length;
  container.innerHTML = `
    <div class="page-hero view-enter">
      <div class="container">
        <span class="badge badge-blue">Automobilový magazín</span>
        <h1 style="margin-top:8px;font-size:clamp(1.8rem,3.5vw,2.6rem);">Garáž & Zaujímavosti</h1>
        <p class="muted" style="max-width:640px;">12 reálnych áut s porovnávačom a obľúbenými, zaujímavosti z premávky, 4 kalkulačky, slovník skratiek a sezónna údržba.</p>
      </div>
    </div>

    <div class="container view-enter">
      <div class="tabs" id="garage-tabs">
        <button class="tab-btn ${garageTab === 'cars' ? 'active' : ''}" data-gtab="cars">Reálne autá (${data.cars.length})${favCount ? ` · ♥ ${favCount}` : ''}</button>
        <button class="tab-btn ${garageTab === 'compare' ? 'active' : ''}" data-gtab="compare">Porovnávač</button>
        <button class="tab-btn ${garageTab === 'facts' ? 'active' : ''}" data-gtab="facts">Zaujímavosti (${data.facts.length})</button>
        <button class="tab-btn ${garageTab === 'calc' ? 'active' : ''}" data-gtab="calc">Kalkulačky (4)</button>
        <button class="tab-btn ${garageTab === 'glossary' ? 'active' : ''}" data-gtab="glossary">Slovník (${data.glossary.length})</button>
        <button class="tab-btn ${garageTab === 'maint' ? 'active' : ''}" data-gtab="maint">Sezónna údržba</button>
      </div>
      <div id="garage-content"></div>
    </div>
  `;

  container.querySelectorAll('#garage-tabs .tab-btn').forEach((b) => {
    b.addEventListener('click', () => {
      garageTab = b.getAttribute('data-gtab');
      renderGarage(container, data);
    });
  });

  const target = container.querySelector('#garage-content');
  if (garageTab === 'cars') renderCars(target, data.cars, container, data);
  else if (garageTab === 'compare') renderCompare(target, data.cars);
  else if (garageTab === 'facts') renderFacts(target, data.facts);
  else if (garageTab === 'glossary') renderGlossary(target, data.glossary);
  else if (garageTab === 'maint') renderMaintenance(target, data.maintenance);
  else renderCalculators(target);
}

function renderCars(el, cars, rootContainer, data) {
  const cats = [
    ['all', 'Všetky'],
    ['fav', `Obľúbené (${state.favoriteCars.length})`],
    ['prve', 'Ideálne prvé auto'],
    ['mestske', 'Mestské'],
    ['elektro', 'Elektro'],
    ['klasika', 'Štýl a komfort']
  ];
  const filtered = cars.filter((c) => {
    if (carCat === 'all') return true;
    if (carCat === 'fav') return state.favoriteCars.includes(c.id);
    return c.category === carCat;
  });

  el.innerHTML = `
    <div class="tabs" style="margin-bottom:18px;">
      ${cats.map(([k, lbl]) => `<button class="btn btn-sm ${carCat === k ? 'btn-blue' : 'btn-ghost'}" data-ccat="${k}">${lbl}</button>`).join('')}
    </div>
    ${!filtered.length ? `
      <div class="card"><p class="muted" style="margin:0;">Zatiaľ nemáš uložené žiadne obľúbené auto. Klikni na srdiečko pri ľubovoľnom modeli.</p></div>
    ` : `
      <div class="grid-3">
        ${filtered.map((car) => {
          const isFav = state.favoriteCars.includes(car.id);
          return `
            <article class="card card-hover media-card">
              <div class="media-thumb" data-fallback="${escapeHtml(car.name)}">
                <img src="${car.image}" alt="${escapeHtml(car.name)}" loading="lazy" data-fallback-img />
                <span class="badge">${escapeHtml(car.categoryLabel)}</span>
                <button type="button" class="fav-btn ${isFav ? 'active' : ''}" data-fav-id="${car.id}" aria-label="${isFav ? 'Odstrániť z obľúbených' : 'Pridať do obľúbených'}" title="Obľúbené">${isFav ? '♥' : '♡'}</button>
              </div>
              <div class="media-body">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                  <h3 style="margin:0;">${escapeHtml(car.name)}</h3>
                  <span class="badge badge-emerald">${car.beginnerScore}/10</span>
                </div>
                <span class="muted small">${escapeHtml(car.generation)}</span>
                <p class="small muted">${escapeHtml(car.summary)}</p>
                <div class="media-foot">
                  <strong class="small">${escapeHtml(car.priceRange)}</strong>
                  <div style="display:flex;gap:6px;">
                    <button type="button" class="btn btn-ghost btn-sm" data-car-compare="${car.id}" title="Porovnať">VS</button>
                    <button type="button" class="btn btn-ghost btn-sm" data-car-detail="${car.id}">Parametre</button>
                  </div>
                </div>
              </div>
            </article>
          `;
        }).join('')}
      </div>
    `}
  `;
  bindImageFallbacks(el);

  el.querySelectorAll('[data-ccat]').forEach((b) => b.addEventListener('click', () => {
    carCat = b.getAttribute('data-ccat');
    renderCars(el, cars, rootContainer, data);
  }));

  el.querySelectorAll('[data-fav-id]').forEach((b) => b.addEventListener('click', () => {
    const id = b.getAttribute('data-fav-id');
    const wasFav = state.favoriteCars.includes(id);
    toggleFavoriteCar(id);
    showToast(wasFav ? 'Odstránené z obľúbených.' : 'Pridané medzi obľúbené ♥', 'info');
    renderGarage(rootContainer, data);
  }));

  el.querySelectorAll('[data-car-compare]').forEach((b) => b.addEventListener('click', () => {
    compareA = b.getAttribute('data-car-compare');
    if (compareA === compareB) {
      const other = cars.find((c) => c.id !== compareA);
      if (other) compareB = other.id;
    }
    garageTab = 'compare';
    renderGarage(rootContainer, data);
  }));

  el.querySelectorAll('[data-car-detail]').forEach((b) => b.addEventListener('click', () => {
    const c = cars.find((x) => x.id === b.getAttribute('data-car-detail'));
    if (!c) return;
    openModal(`${c.name} (${c.generation})`, `
      <div class="media-thumb" style="border-radius:14px;height:210px;margin-bottom:14px;" data-fallback="${escapeHtml(c.name)}">
        <img src="${c.image}" alt="${escapeHtml(c.name)}" data-fallback-img />
      </div>
      <div class="spec-grid">
        <div class="spec-item"><span>Pohon</span><strong>${escapeHtml(c.fuel)}</strong></div>
        <div class="spec-item"><span>Výkon</span><strong>${escapeHtml(c.power)}</strong></div>
        <div class="spec-item"><span>Spotreba</span><strong>${escapeHtml(c.consumption)}</strong></div>
        <div class="spec-item"><span>Prevodovka</span><strong>${escapeHtml(c.transmission)}</strong></div>
        <div class="spec-item"><span>Kufor</span><strong>${escapeHtml(c.trunk)}</strong></div>
        <div class="spec-item"><span>Orientačná cena</span><strong>${escapeHtml(c.priceRange)}</strong></div>
      </div>
      <p><strong>Prečo je dobré pre začiatočníka:</strong> ${escapeHtml(c.whyBeginner)}</p>
      <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:14px;">
        ${c.assists.map((a) => `<span class="badge">${escapeHtml(a)}</span>`).join('')}
      </div>
      <div class="grid-2">
        <div class="card" style="background:var(--bg-page);">
          <strong class="small" style="color:var(--accent-emerald);">Plusy</strong>
          <ul class="small muted" style="padding-left:18px;margin:6px 0 0;">
            ${c.pros.map((p) => `<li>${escapeHtml(p)}</li>`).join('')}
          </ul>
        </div>
        <div class="card" style="background:var(--bg-page);">
          <strong class="small" style="color:var(--accent-red);">Na čo dať pozor</strong>
          <ul class="small muted" style="padding-left:18px;margin:6px 0 0;">
            ${c.cons.map((p) => `<li>${escapeHtml(p)}</li>`).join('')}
          </ul>
        </div>
      </div>
    `);
  }));
}

function renderCompare(el, cars) {
  const a = cars.find((c) => c.id === compareA) || cars[0];
  const b = cars.find((c) => c.id === compareB) || cars[1];
  const scoreWinA = a.beginnerScore > b.beginnerScore ? 'compare-win' : '';
  const scoreWinB = b.beginnerScore > a.beginnerScore ? 'compare-win' : '';
  const trunkA = parseInt(a.trunk, 10) || 0;
  const trunkB = parseInt(b.trunk, 10) || 0;
  const trunkWinA = trunkA > trunkB ? 'compare-win' : '';
  const trunkWinB = trunkB > trunkA ? 'compare-win' : '';

  el.innerHTML = `
    <div class="grid-2" style="margin-bottom:20px;">
      <div class="card">
        <label class="small muted" for="cmp-a">Prvé auto</label>
        <select class="select" id="cmp-a" style="margin-top:6px;">
          ${cars.map((c) => `<option value="${c.id}" ${c.id === a.id ? 'selected' : ''}>${escapeHtml(c.name)}</option>`).join('')}
        </select>
        <div class="media-thumb compare-thumb" data-fallback="${escapeHtml(a.name)}">
          <img src="${a.image}" alt="${escapeHtml(a.name)}" data-fallback-img />
        </div>
      </div>
      <div class="card">
        <label class="small muted" for="cmp-b">Druhé auto</label>
        <select class="select" id="cmp-b" style="margin-top:6px;">
          ${cars.map((c) => `<option value="${c.id}" ${c.id === b.id ? 'selected' : ''}>${escapeHtml(c.name)}</option>`).join('')}
        </select>
        <div class="media-thumb compare-thumb" data-fallback="${escapeHtml(b.name)}">
          <img src="${b.image}" alt="${escapeHtml(b.name)}" data-fallback-img />
        </div>
      </div>
    </div>

    <div class="card table-wrap">
      <table class="comp-table">
        <thead>
          <tr><th>Parameter</th><th>${escapeHtml(a.name)}</th><th>${escapeHtml(b.name)}</th></tr>
        </thead>
        <tbody>
          <tr><td class="muted">Skóre pre začiatočníka</td><td class="${scoreWinA}">${a.beginnerScore} / 10</td><td class="${scoreWinB}">${b.beginnerScore} / 10</td></tr>
          <tr><td class="muted">Generácia</td><td>${escapeHtml(a.generation)}</td><td>${escapeHtml(b.generation)}</td></tr>
          <tr><td class="muted">Kategória</td><td>${escapeHtml(a.categoryLabel)}</td><td>${escapeHtml(b.categoryLabel)}</td></tr>
          <tr><td class="muted">Pohon</td><td>${escapeHtml(a.fuel)}</td><td>${escapeHtml(b.fuel)}</td></tr>
          <tr><td class="muted">Výkon</td><td>${escapeHtml(a.power)}</td><td>${escapeHtml(b.power)}</td></tr>
          <tr><td class="muted">Spotreba</td><td>${escapeHtml(a.consumption)}</td><td>${escapeHtml(b.consumption)}</td></tr>
          <tr><td class="muted">Prevodovka</td><td>${escapeHtml(a.transmission)}</td><td>${escapeHtml(b.transmission)}</td></tr>
          <tr><td class="muted">Objem kufra</td><td class="${trunkWinA}">${escapeHtml(a.trunk)}</td><td class="${trunkWinB}">${escapeHtml(b.trunk)}</td></tr>
          <tr><td class="muted">Orientačná cena</td><td><strong>${escapeHtml(a.priceRange)}</strong></td><td><strong>${escapeHtml(b.priceRange)}</strong></td></tr>
          <tr><td class="muted">Asistenti</td><td class="small">${a.assists.map(escapeHtml).join(', ')}</td><td class="small">${b.assists.map(escapeHtml).join(', ')}</td></tr>
        </tbody>
      </table>
    </div>
  `;
  bindImageFallbacks(el);

  el.querySelector('#cmp-a').addEventListener('change', (e) => { compareA = e.target.value; renderCompare(el, cars); });
  el.querySelector('#cmp-b').addEventListener('change', (e) => { compareB = e.target.value; renderCompare(el, cars); });
}

function renderFacts(el, facts) {
  el.innerHTML = `
    <div class="grid-3">
      ${facts.map((f) => `
        <article class="card card-hover media-card">
          <div class="media-thumb" data-fallback="${escapeHtml(f.tag)}">
            <img src="${f.image}" alt="${escapeHtml(f.title)}" loading="lazy" data-fallback-img />
            <span class="badge badge-blue">${escapeHtml(f.tag)}</span>
          </div>
          <div class="media-body">
            <h3>${escapeHtml(f.title)}</h3>
            <p class="small muted">${escapeHtml(f.excerpt)}</p>
            <div class="media-foot">
              <span class="small muted">${escapeHtml(f.readTime)} čítania</span>
              <button type="button" class="btn btn-ghost btn-sm" data-fact-id="${f.id}">Čítať</button>
            </div>
          </div>
        </article>
      `).join('')}
    </div>
  `;
  bindImageFallbacks(el);

  el.querySelectorAll('[data-fact-id]').forEach((b) => b.addEventListener('click', () => {
    const f = facts.find((x) => x.id === b.getAttribute('data-fact-id'));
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
  }));
}

function renderCalculators(el) {
  el.innerHTML = `
    <div style="display:grid;gap:20px;">
      <div class="card">
        <span class="badge badge-emerald">Nové · Reálne výdavky</span>
        <h3 style="margin-top:8px;">Kalkulačka mesačných nákladov na prvé auto</h3>
        <p class="small muted">Koľko ťa bude stáť prevádzka auta každý mesiac (palivo, PZP, servis, pneumatiky a TK/EK)?</p>

        <div class="grid-2" style="margin-top:12px;">
          <div>
            <label class="small" style="display:flex;justify-content:space-between;">
              <span>Mesačný nájazd</span><strong id="mc-km-val">1 000 km</strong>
            </label>
            <input type="range" class="range" id="mc-km" min="200" max="4000" step="100" value="1000" />

            <label class="small" style="display:flex;justify-content:space-between;margin-top:12px;">
              <span>Priemerná spotreba</span><strong id="mc-cons-val">6,0 l / 100 km</strong>
            </label>
            <input type="range" class="range" id="mc-cons" min="3.5" max="12.0" step="0.5" value="6.0" />

            <label class="small" style="display:flex;justify-content:space-between;margin-top:12px;">
              <span>Cena paliva</span><strong id="mc-price-val">1,55 € / l</strong>
            </label>
            <input type="range" class="range" id="mc-price" min="1.20" max="2.10" step="0.05" value="1.55" />

            <label class="small" style="display:flex;justify-content:space-between;margin-top:12px;">
              <span>Ročné poistenie (PZP / Kasko)</span><strong id="mc-ins-val">260 € / rok</strong>
            </label>
            <input type="range" class="range" id="mc-ins" min="100" max="1200" step="20" value="260" />

            <label class="small" style="display:flex;justify-content:space-between;margin-top:12px;">
              <span>Ročný servis, pneu a TK/EK</span><strong id="mc-serv-val">500 € / rok</strong>
            </label>
            <input type="range" class="range" id="mc-serv" min="150" max="1500" step="50" value="500" />
          </div>

          <div style="display:flex;flex-direction:column;justify-content:center;">
            <div class="card" style="background:var(--bg-page);text-align:center;">
              <span class="small muted">Celkové mesačné náklady</span>
              <div style="font-family:var(--font-display);font-size:2.4rem;font-weight:800;color:var(--accent-emerald);" id="mc-total">156 € / mes.</div>
              <span class="small muted" id="mc-sub">≈ 1 876 € ročne · 0,16 € / km</span>
            </div>

            <div class="cost-bar">
              <div class="cost-fuel" id="mc-b-fuel" style="width:60%;"></div>
              <div class="cost-ins" id="mc-b-ins" style="width:15%;"></div>
              <div class="cost-serv" id="mc-b-serv" style="width:25%;"></div>
            </div>
            <div class="legend-row">
              <span><span class="legend-dot" style="background:var(--accent-emerald);"></span>Palivo: <strong id="mc-o-fuel">93 €</strong></span>
              <span><span class="legend-dot" style="background:var(--accent-blue);"></span>Poistenie: <strong id="mc-o-ins">22 €</strong></span>
              <span><span class="legend-dot" style="background:var(--accent-amber);"></span>Servis: <strong id="mc-o-serv">42 €</strong></span>
            </div>
            <a href="#vodic" class="btn btn-ghost btn-sm" style="margin-top:14px;align-self:flex-start;">Porovnať PZP pre mladých vodičov →</a>
          </div>
        </div>
      </div>


      <div class="card">
        <span class="badge badge-blue">Nové · Výlet & skladanie na benzín</span>
        <h3 style="margin-top:8px;">Kalkulačka ceny cesty</h3>
        <p class="small muted">Vyrátaj si náklady na výlet a koľko eur vychádza na jedného človeka v aute.</p>

        <div class="grid-2" style="margin-top:12px;">
          <div>
            <label class="small" style="display:flex;justify-content:space-between;">
              <span>Vzdialenosť (jedna cesta)</span><strong id="tc-km-val">180 km</strong>
            </label>
            <input type="range" class="range" id="tc-km" min="10" max="1500" step="10" value="180" />

            <label class="small" style="display:flex;justify-content:space-between;margin-top:12px;">
              <span>Spotreba auta</span><strong id="tc-cons-val">6,0 l / 100 km</strong>
            </label>
            <input type="range" class="range" id="tc-cons" min="3.5" max="13.0" step="0.5" value="6.0" />

            <label class="small" style="display:flex;justify-content:space-between;margin-top:12px;">
              <span>Cena paliva</span><strong id="tc-price-val">1,55 € / l</strong>
            </label>
            <input type="range" class="range" id="tc-price" min="1.20" max="2.10" step="0.05" value="1.55" />

            <label class="small" style="display:flex;justify-content:space-between;margin-top:12px;">
              <span>Počet osôb v aute (vrátane vodiča)</span><strong id="tc-ppl-val">3 osoby</strong>
            </label>
            <input type="range" class="range" id="tc-ppl" min="1" max="5" step="1" value="3" />

            <label style="display:flex;align-items:center;gap:8px;margin-top:12px;cursor:pointer;" class="small">
              <input type="checkbox" id="tc-round" checked style="width:17px;height:17px;accent-color:var(--accent-emerald);" />
              <span>Cesta tam aj späť (×2)</span>
            </label>
          </div>

          <div style="display:flex;flex-direction:column;justify-content:center;gap:12px;">
            <div class="card" style="background:var(--bg-page);text-align:center;">
              <span class="small muted">Cena na 1 osobu</span>
              <div style="font-family:var(--font-display);font-size:2.4rem;font-weight:800;color:var(--accent-blue);" id="tc-per">11,16 €</div>
              <span class="small muted" id="tc-sub">Spolu 33,48 € · 21,6 l paliva · 360 km</span>
            </div>
          </div>
        </div>
      </div>

      <div class="grid-2">
        <div class="card">
          <span class="badge badge-amber">Fyzika v praxi</span>
          <h3 style="margin-top:8px;">Kalkulačka brzdnej dráhy</h3>
          <p class="small muted">Zisti, koľko metrov prejde auto, kým úplne zastaví.</p>

          <label class="small" style="display:flex;justify-content:space-between;margin-top:14px;">
            <span>Rýchlosť</span><strong id="bc-speed-val">50 km/h</strong>
          </label>
          <input type="range" class="range" id="bc-speed" min="30" max="130" step="5" value="50" />

          <label class="small" style="display:flex;justify-content:space-between;margin-top:12px;">
            <span>Reakčný čas</span><strong id="bc-react-val">1,0 s</strong>
          </label>
          <input type="range" class="range" id="bc-react" min="0.7" max="1.8" step="0.1" value="1.0" />

          <label class="small" style="display:block;margin-top:12px;margin-bottom:6px;">Povrch vozovky</label>
          <select class="select" id="bc-surface">
            <option value="0.75">Suchý asfalt</option>
            <option value="0.45">Mokrý asfalt (dážď)</option>
            <option value="0.22">Ujazdený sneh</option>
            <option value="0.10">Poľadovica (ľad)</option>
          </select>

          <div class="brake-bar" style="margin-top:18px;">
            <div class="brake-react" id="bc-bar-react" style="width:50%;"></div>
            <div class="brake-stop" id="bc-bar-stop" style="width:50%;"></div>
          </div>
          <div class="spec-grid">
            <div class="spec-item"><span>Reakčná dráha (žltá)</span><strong id="bc-out-react">14 m</strong></div>
            <div class="spec-item"><span>Brzdná dráha (červená)</span><strong id="bc-out-stop">13 m</strong></div>
          </div>
          <div class="card" style="background:var(--bg-page);text-align:center;">
            <span class="small muted">Celková dráha zastavenia</span>
            <div style="font-family:var(--font-display);font-size:2rem;font-weight:800;color:var(--accent-emerald);" id="bc-out-total">27 m</div>
            <span class="small muted" id="bc-out-cars">≈ 6 dĺžok osobného auta</span>
          </div>
        </div>

        <div class="card">
          <span class="badge badge-blue">Rozpočet</span>
          <h3 style="margin-top:8px;">Kalkulačka ceny vodičáku (sk. B)</h3>
          <p class="small muted">Orientačný výpočet všetkých nákladov na získanie vodičského preukazu.</p>

          <label class="small" style="display:flex;justify-content:space-between;margin-top:14px;">
            <span>Cena kurzu</span><strong id="cc-course-val">850 €</strong>
          </label>
          <input type="range" class="range" id="cc-course" min="650" max="1250" step="25" value="850" />

          <label class="small" style="display:flex;justify-content:space-between;margin-top:12px;">
            <span>Lekárska prehliadka</span><strong id="cc-doc-val">35 €</strong>
          </label>
          <input type="range" class="range" id="cc-doc" min="15" max="60" step="5" value="35" />

          <label class="small" style="display:flex;justify-content:space-between;margin-top:12px;">
            <span>Kurz prvej pomoci</span><strong id="cc-aid-val">30 €</strong>
          </label>
          <input type="range" class="range" id="cc-aid" min="20" max="50" step="5" value="30" />

          <label class="small" style="display:flex;justify-content:space-between;margin-top:12px;">
            <span>Správny poplatok za skúšku (kolok)</span><strong id="cc-fee-val">50 €</strong>
          </label>
          <input type="range" class="range" id="cc-fee" min="30" max="70" step="5" value="50" />

          <label class="small" style="display:flex;justify-content:space-between;margin-top:12px;">
            <span>Extra kondičné jazdy (po 30 €)</span><strong id="cc-extra-val">0 jázd</strong>
          </label>
          <input type="range" class="range" id="cc-extra" min="0" max="10" step="1" value="0" />

          <div class="card" style="background:var(--bg-page);text-align:center;margin-top:18px;">
            <span class="small muted">Odhadovaná celková suma</span>
            <div style="font-family:var(--font-display);font-size:2rem;font-weight:800;color:var(--accent-blue);" id="cc-total">965 €</div>
            <span class="small muted">Ceny sú orientačné a líšia sa podľa mesta a regiónu.</span>
          </div>
        </div>
      </div>
    </div>
  `;

  function updateMonthly() {
    const km = Number(el.querySelector('#mc-km').value);
    const cons = Number(el.querySelector('#mc-cons').value);
    const price = Number(el.querySelector('#mc-price').value);
    const insY = Number(el.querySelector('#mc-ins').value);
    const servY = Number(el.querySelector('#mc-serv').value);

    const fuelM = (km / 100) * cons * price;
    const insM = insY / 12;
    const servM = servY / 12;
    const totalM = fuelM + insM + servM;
    const fPct = Math.round((fuelM / totalM) * 100);
    const iPct = Math.round((insM / totalM) * 100);

    el.querySelector('#mc-km-val').textContent = `${km.toLocaleString('sk-SK')} km`;
    el.querySelector('#mc-cons-val').textContent = `${cons.toFixed(1).replace('.', ',')} l / 100 km`;
    el.querySelector('#mc-price-val').textContent = `${price.toFixed(2).replace('.', ',')} € / l`;
    el.querySelector('#mc-ins-val').textContent = `${insY} € / rok`;
    el.querySelector('#mc-serv-val').textContent = `${servY} € / rok`;

    el.querySelector('#mc-total').textContent = `${Math.round(totalM)} € / mes.`;
    el.querySelector('#mc-sub').textContent = `≈ ${Math.round(totalM * 12).toLocaleString('sk-SK')} € ročne · ${(totalM / km).toFixed(2).replace('.', ',')} € / km`;
    el.querySelector('#mc-o-fuel').textContent = `${Math.round(fuelM)} €`;
    el.querySelector('#mc-o-ins').textContent = `${Math.round(insM)} €`;
    el.querySelector('#mc-o-serv').textContent = `${Math.round(servM)} €`;
    el.querySelector('#mc-b-fuel').style.width = `${fPct}%`;
    el.querySelector('#mc-b-ins').style.width = `${iPct}%`;
    el.querySelector('#mc-b-serv').style.width = `${100 - fPct - iPct}%`;
  }


  function updateTrip() {
    const oneWay = Number(el.querySelector('#tc-km').value);
    const round = el.querySelector('#tc-round').checked;
    const cons = Number(el.querySelector('#tc-cons').value);
    const price = Number(el.querySelector('#tc-price').value);
    const ppl = Number(el.querySelector('#tc-ppl').value);
    const dist = round ? oneWay * 2 : oneWay;
    const liters = (dist / 100) * cons;
    const total = liters * price;
    const per = total / ppl;

    el.querySelector('#tc-km-val').textContent = `${oneWay} km`;
    el.querySelector('#tc-cons-val').textContent = `${cons.toFixed(1).replace('.', ',')} l / 100 km`;
    el.querySelector('#tc-price-val').textContent = `${price.toFixed(2).replace('.', ',')} € / l`;
    el.querySelector('#tc-ppl-val').textContent = ppl === 1 ? '1 osoba' : ppl <= 4 ? `${ppl} osoby` : `${ppl} osôb`;
    el.querySelector('#tc-per').textContent = `${per.toFixed(2).replace('.', ',')} €`;
    el.querySelector('#tc-sub').textContent = `Spolu ${total.toFixed(2).replace('.', ',')} € · ${liters.toFixed(1).replace('.', ',')} l paliva · ${dist} km`;
  }

  function updateBrake() {
    const v = Number(el.querySelector('#bc-speed').value);
    const t = Number(el.querySelector('#bc-react').value);
    const mu = Number(el.querySelector('#bc-surface').value);
    const ms = v / 3.6;
    const reactD = ms * t;
    const stopD = (ms * ms) / (2 * mu * 9.81);
    const total = reactD + stopD;
    const rPct = Math.round((reactD / total) * 100);

    el.querySelector('#bc-speed-val').textContent = `${v} km/h`;
    el.querySelector('#bc-react-val').textContent = `${t.toFixed(1).replace('.', ',')} s`;
    el.querySelector('#bc-out-react').textContent = `${Math.round(reactD)} m`;
    el.querySelector('#bc-out-stop').textContent = `${Math.round(stopD)} m`;
    el.querySelector('#bc-out-total').textContent = `${Math.round(total)} m`;
    el.querySelector('#bc-out-cars').textContent = `≈ ${Math.max(1, Math.round(total / 4.5))} dĺžok osobného auta`;
    el.querySelector('#bc-bar-react').style.width = `${rPct}%`;
    el.querySelector('#bc-bar-stop').style.width = `${100 - rPct}%`;
  }

  function updateCost() {
    const course = Number(el.querySelector('#cc-course').value);
    const doc = Number(el.querySelector('#cc-doc').value);
    const aid = Number(el.querySelector('#cc-aid').value);
    const fee = Number(el.querySelector('#cc-fee').value);
    const extra = Number(el.querySelector('#cc-extra').value);
    const total = course + doc + aid + fee + extra * 30;

    el.querySelector('#cc-course-val').textContent = `${course} €`;
    el.querySelector('#cc-doc-val').textContent = `${doc} €`;
    el.querySelector('#cc-aid-val').textContent = `${aid} €`;
    el.querySelector('#cc-fee-val').textContent = `${fee} €`;
    el.querySelector('#cc-extra-val').textContent = `${extra} jázd`;
    el.querySelector('#cc-total').textContent = `${total} €`;
  }

  ['#mc-km', '#mc-cons', '#mc-price', '#mc-ins', '#mc-serv'].forEach((s) => el.querySelector(s).addEventListener('input', updateMonthly));
  ['#tc-km', '#tc-cons', '#tc-price', '#tc-ppl', '#tc-round'].forEach((s) => el.querySelector(s).addEventListener('input', updateTrip));
  ['#bc-speed', '#bc-react', '#bc-surface'].forEach((s) => el.querySelector(s).addEventListener('input', updateBrake));
  ['#cc-course', '#cc-doc', '#cc-aid', '#cc-fee', '#cc-extra'].forEach((s) => el.querySelector(s).addEventListener('input', updateCost));
  updateMonthly();
  updateTrip();
  updateBrake();
  updateCost();
}

function renderGlossary(el, items) {
  const q = glossQuery.trim().toLowerCase();
  const filtered = items.filter((i) =>
    !q || i.term.toLowerCase().includes(q) || i.full.toLowerCase().includes(q) || i.desc.toLowerCase().includes(q)
  );

  el.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:18px;">
      <p class="small muted" style="margin:0;">Najčastejšie skratky z inzerátov, autoškoly a palubnej dosky.</p>
      <input type="search" class="input" id="gloss-search" placeholder="Hľadať (napr. ABS, DSG, VIN)…" value="${escapeHtml(glossQuery)}" style="max-width:280px;" />
    </div>
    ${!filtered.length ? `<div class="card"><p class="muted" style="margin:0;">Nenašli sa žiadne skratky.</p></div>` : `
      <div class="grid-3">
        ${filtered.map((g) => `
          <div class="card">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:4px;">
              <h3 style="margin:0;color:var(--accent-emerald);">${escapeHtml(g.term)}</h3>
              <span class="badge">${escapeHtml(g.cat)}</span>
            </div>
            <div class="muted" style="font-size:0.78rem;margin-bottom:8px;">${escapeHtml(g.full)}</div>
            <p class="small muted" style="margin:0;">${escapeHtml(g.desc)}</p>
          </div>
        `).join('')}
      </div>
    `}
  `;

  const inp = el.querySelector('#gloss-search');
  if (inp) {
    inp.addEventListener('input', (e) => {
      glossQuery = e.target.value;
      renderGlossary(el, items);
      const next = el.querySelector('#gloss-search');
      if (next) { next.focus(); next.setSelectionRange(glossQuery.length, glossQuery.length); }
    });
  }
}

function renderMaintenance(el, seasons) {
  const cur = seasons.find((s) => s.id === seasonId) || seasons[0];
  el.innerHTML = `
    <div class="tabs" style="margin-bottom:18px;">
      ${seasons.map((s) => `
        <button class="btn btn-sm ${s.id === cur.id ? 'btn-blue' : 'btn-ghost'}" data-sid="${s.id}">${escapeHtml(s.season)} (${escapeHtml(s.months)})</button>
      `).join('')}
    </div>
    <div class="card">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:14px;">
        <div>
          <span class="badge badge-${cur.color}">${escapeHtml(cur.badge)}</span>
          <h2 style="margin-top:8px;">${escapeHtml(cur.season)} – na čo nezabudnúť</h2>
        </div>
        <span class="muted small">${escapeHtml(cur.months)}</span>
      </div>
      <div class="grid-2">
        ${cur.items.map((it, idx) => `
          <div class="card" style="background:var(--bg-page);display:flex;gap:12px;align-items:flex-start;">
            <div class="step-num-circle">${idx + 1}</div>
            <div>
              <strong>${escapeHtml(it.title)}</strong>
              <p class="small muted" style="margin:4px 0 0;">${escapeHtml(it.note)}</p>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;

  el.querySelectorAll('[data-sid]').forEach((b) => b.addEventListener('click', () => {
    seasonId = b.getAttribute('data-sid');
    renderMaintenance(el, seasons);
  }));
}
