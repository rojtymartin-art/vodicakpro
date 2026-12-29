import { escapeHtml, bindImageFallbacks, openModal } from '../ui.js';

let garageTab = 'cars';
let carCat = 'all';

export function renderGarage(container, data) {
  container.innerHTML = `
    <div class="page-hero view-enter">
      <div class="container">
        <span class="badge badge-blue">Automobilový magazín</span>
        <h1 style="margin-top:8px;font-size:clamp(1.8rem,3.5vw,2.6rem);">Garáž & Zaujímavosti</h1>
        <p class="muted" style="max-width:620px;">Overené autá pre začiatočníkov, praktické zaujímavosti z premávky a užitočné kalkulačky.</p>
      </div>
    </div>

    <div class="container view-enter">
      <div class="tabs" id="garage-tabs">
        <button class="tab-btn ${garageTab === 'cars' ? 'active' : ''}" data-gtab="cars">Reálne autá (${data.cars.length})</button>
        <button class="tab-btn ${garageTab === 'facts' ? 'active' : ''}" data-gtab="facts">Zaujímavosti (${data.facts.length})</button>
        <button class="tab-btn ${garageTab === 'calc' ? 'active' : ''}" data-gtab="calc">Kalkulačky (2)</button>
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
  if (garageTab === 'cars') renderCars(target, data.cars);
  else if (garageTab === 'facts') renderFacts(target, data.facts);
  else renderCalculators(target);
}

function renderCars(el, cars) {
  const cats = [
    ['all', 'Všetky'],
    ['prve', 'Ideálne prvé auto'],
    ['mestske', 'Mestské'],
    ['elektro', 'Elektro'],
    ['klasika', 'Štýl a komfort']
  ];
  const filtered = cars.filter((c) => carCat === 'all' || c.category === carCat);

  el.innerHTML = `
    <div class="tabs" style="margin-bottom:18px;">
      ${cats.map(([k, lbl]) => `<button class="btn btn-sm ${carCat === k ? 'btn-blue' : 'btn-ghost'}" data-ccat="${k}">${lbl}</button>`).join('')}
    </div>
    <div class="grid-3">
      ${filtered.map((car) => `
        <article class="card card-hover media-card">
          <div class="media-thumb" data-fallback="${escapeHtml(car.name)}">
            <img src="${car.image}" alt="${escapeHtml(car.name)}" loading="lazy" data-fallback-img />
            <span class="badge">${escapeHtml(car.categoryLabel)}</span>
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
              <button type="button" class="btn btn-ghost btn-sm" data-car-detail="${car.id}">Parametre</button>
            </div>
          </div>
        </article>
      `).join('')}
    </div>
  `;
  bindImageFallbacks(el);

  el.querySelectorAll('[data-ccat]').forEach((b) => b.addEventListener('click', () => {
    carCat = b.getAttribute('data-ccat');
    renderCars(el, cars);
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
  `;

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

  ['#bc-speed', '#bc-react', '#bc-surface'].forEach((s) => el.querySelector(s).addEventListener('input', updateBrake));
  ['#cc-course', '#cc-doc', '#cc-aid', '#cc-fee', '#cc-extra'].forEach((s) => el.querySelector(s).addEventListener('input', updateCost));
  updateBrake();
  updateCost();
}
