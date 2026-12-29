export function renderSignSvg(id) {
  const red = '#dc2626';
  const blue = '#1d4ed8';
  const yellow = '#facc15';
  const dark = '#0f172a';
  const white = '#ffffff';

  const map = {
    'stop': `
      <polygon points="30,6 70,6 94,30 94,70 70,94 30,94 6,70 6,30" fill="${red}" stroke="${white}" stroke-width="4"/>
      <text x="50" y="59" text-anchor="middle" fill="${white}" font-size="26" font-weight="800" font-family="Inter,sans-serif">STOP</text>`,
    'yield': `
      <polygon points="10,14 90,14 50,88" fill="${white}" stroke="${red}" stroke-width="10" stroke-linejoin="round"/>`,
    'main-road': `
      <polygon points="50,6 94,50 50,94 6,50" fill="${white}" stroke="${dark}" stroke-width="2.5"/>
      <polygon points="50,18 82,50 50,82 18,50" fill="${yellow}" stroke="${dark}" stroke-width="2"/>`,
    'main-end': `
      <polygon points="50,6 94,50 50,94 6,50" fill="${white}" stroke="${dark}" stroke-width="2.5"/>
      <polygon points="50,18 82,50 50,82 18,50" fill="${yellow}" stroke="${dark}" stroke-width="2"/>
      <line x1="20" y1="68" x2="68" y2="20" stroke="${dark}" stroke-width="4.5"/>
      <line x1="27" y1="75" x2="75" y2="27" stroke="${dark}" stroke-width="4.5"/>
      <line x1="34" y1="82" x2="82" y2="34" stroke="${dark}" stroke-width="4.5"/>`,
    'no-entry': `
      <circle cx="50" cy="50" r="43" fill="${red}" stroke="${white}" stroke-width="2.5"/>
      <rect x="20" y="42" width="60" height="16" rx="2" fill="${white}"/>`,
    'no-all': `
      <circle cx="50" cy="50" r="40" fill="${white}" stroke="${red}" stroke-width="11"/>`,
    'speed-50': `
      <circle cx="50" cy="50" r="40" fill="${white}" stroke="${red}" stroke-width="10"/>
      <text x="50" y="62" text-anchor="middle" fill="${dark}" font-size="36" font-weight="800" font-family="Inter,sans-serif">50</text>`,
    'no-overtake': `
      <circle cx="50" cy="50" r="40" fill="${white}" stroke="${red}" stroke-width="10"/>
      <rect x="26" y="44" width="20" height="14" rx="4" fill="${red}"/>
      <rect x="29" y="38" width="14" height="8" rx="2" fill="${red}"/>
      <circle cx="30" cy="60" r="3.5" fill="${red}"/><circle cx="42" cy="60" r="3.5" fill="${red}"/>
      <rect x="54" y="44" width="20" height="14" rx="4" fill="${dark}"/>
      <rect x="57" y="38" width="14" height="8" rx="2" fill="${dark}"/>
      <circle cx="58" cy="60" r="3.5" fill="${dark}"/><circle cx="70" cy="60" r="3.5" fill="${dark}"/>`,
    'no-stop': `
      <circle cx="50" cy="50" r="40" fill="${blue}" stroke="${red}" stroke-width="10"/>
      <line x1="24" y1="24" x2="76" y2="76" stroke="${red}" stroke-width="9"/>
      <line x1="76" y1="24" x2="24" y2="76" stroke="${red}" stroke-width="9"/>`,
    'no-park': `
      <circle cx="50" cy="50" r="40" fill="${blue}" stroke="${red}" stroke-width="10"/>
      <line x1="24" y1="24" x2="76" y2="76" stroke="${red}" stroke-width="9"/>`,
    'warn-crosswalk': `
      <polygon points="50,10 92,86 8,86" fill="${white}" stroke="${red}" stroke-width="9" stroke-linejoin="round"/>
      <rect x="28" y="72" width="10" height="5" fill="${dark}"/>
      <rect x="45" y="72" width="10" height="5" fill="${dark}"/>
      <rect x="62" y="72" width="10" height="5" fill="${dark}"/>
      <circle cx="51" cy="40" r="5" fill="${dark}"/>
      <path d="M51 46 L46 58 L41 68 M51 46 L55 58 L60 68 M45 50 L57 52" stroke="${dark}" stroke-width="4" stroke-linecap="round" fill="none"/>`,
    'warn-children': `
      <polygon points="50,10 92,86 8,86" fill="${white}" stroke="${red}" stroke-width="9" stroke-linejoin="round"/>
      <circle cx="43" cy="46" r="4.5" fill="${dark}"/>
      <path d="M43 51 L41 63 L36 74 M43 51 L46 63 L49 74 M36 55 L50 56" stroke="${dark}" stroke-width="3.5" stroke-linecap="round" fill="none"/>
      <circle cx="59" cy="52" r="4" fill="${dark}"/>
      <path d="M59 56 L58 65 L54 74 M59 56 L61 65 L65 74 M52 59 L64 60" stroke="${dark}" stroke-width="3.2" stroke-linecap="round" fill="none"/>`,
    'warn-slippery': `
      <polygon points="50,10 92,86 8,86" fill="${white}" stroke="${red}" stroke-width="9" stroke-linejoin="round"/>
      <rect x="38" y="42" width="24" height="12" rx="3" fill="${dark}"/>
      <rect x="42" y="36" width="16" height="8" rx="2" fill="${dark}"/>
      <path d="M38 58 Q30 66 42 76" stroke="${dark}" stroke-width="3.5" fill="none" stroke-linecap="round"/>
      <path d="M62 58 Q54 66 66 76" stroke="${dark}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`,
    'warn-equal': `
      <polygon points="50,10 92,86 8,86" fill="${white}" stroke="${red}" stroke-width="9" stroke-linejoin="round"/>
      <path d="M50 38 L50 74 M32 56 L68 56" stroke="${dark}" stroke-width="9" stroke-linecap="round"/>`,
    'mand-roundabout': `
      <circle cx="50" cy="50" r="43" fill="${blue}" stroke="${white}" stroke-width="2.5"/>
      <path d="M50 24 A26 26 0 0 1 73 38" fill="none" stroke="${white}" stroke-width="6" stroke-linecap="round"/>
      <polygon points="75,44 77,31 65,36" fill="${white}"/>
      <path d="M72 64 A26 26 0 0 1 40 74" fill="none" stroke="${white}" stroke-width="6" stroke-linecap="round"/>
      <polygon points="34,72 45,80 44,67" fill="${white}"/>
      <path d="M27 56 A26 26 0 0 1 38 28" fill="none" stroke="${white}" stroke-width="6" stroke-linecap="round"/>
      <polygon points="44,24 31,24 37,35" fill="${white}"/>`,
    'info-oneway': `
      <rect x="10" y="10" width="80" height="80" rx="8" fill="${blue}" stroke="${white}" stroke-width="2.5"/>
      <path d="M50 74 L50 30 M32 46 L50 26 L68 46" fill="none" stroke="${white}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`,
    'mand-straight': `
      <circle cx="50" cy="50" r="43" fill="${blue}" stroke="${white}" stroke-width="2.5"/>
      <path d="M50 76 V28 M34 44 L50 26 L66 44" fill="none" stroke="${white}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`,
    'mand-right': `
      <circle cx="50" cy="50" r="43" fill="${blue}" stroke="${white}" stroke-width="2.5"/>
      <path d="M26 50 H72 M56 34 L74 50 L56 66" fill="none" stroke="${white}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`,
    'no-left': `
      <circle cx="50" cy="50" r="40" fill="${white}" stroke="${red}" stroke-width="10"/>
      <path d="M60 72 V50 Q60 40 48 40 H32 M42 30 L30 40 L42 50" fill="none" stroke="${dark}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
      <line x1="23" y1="23" x2="77" y2="77" stroke="${red}" stroke-width="8"/>`,
    'no-trucks': `
      <circle cx="50" cy="50" r="40" fill="${white}" stroke="${red}" stroke-width="10"/>
      <rect x="24" y="37" width="32" height="22" rx="2" fill="${dark}"/>
      <path d="M56 44 H69 L75 51 V59 H56 Z" fill="${dark}"/>
      <rect x="60" y="47" width="8" height="5" fill="${white}"/>
      <circle cx="33" cy="61" r="5" fill="${dark}"/><circle cx="65" cy="61" r="5" fill="${dark}"/>`,
    'info-highway': `
      <rect x="10" y="10" width="80" height="80" rx="8" fill="${red}" stroke="${white}" stroke-width="2.5"/>
      <path d="M22 80 L40 24 H46 L36 80 Z M78 80 L60 24 H54 L64 80 Z" fill="${white}"/>
      <rect x="18" y="42" width="64" height="8" rx="1" fill="${white}"/>
      <rect x="46" y="42" width="8" height="16" fill="${white}"/>`,
    'info-parking': `
      <rect x="10" y="10" width="80" height="80" rx="8" fill="${blue}" stroke="${white}" stroke-width="2.5"/>
      <text x="50" y="70" text-anchor="middle" fill="${white}" font-size="60" font-weight="800" font-family="Inter,sans-serif">P</text>`,
    'info-living': `
      <rect x="8" y="18" width="84" height="64" rx="7" fill="${blue}" stroke="${white}" stroke-width="2.5"/>
      <polygon points="18,46 31,32 44,46" fill="${white}"/>
      <rect x="22" y="46" width="18" height="16" fill="${white}"/>
      <rect x="60" y="50" width="22" height="10" rx="3" fill="${white}"/>
      <rect x="64" y="44" width="14" height="7" rx="2" fill="${white}"/>
      <circle cx="50" cy="40" r="3.8" fill="${white}"/>
      <path d="M50 45 L47 58 M50 45 L53 58 M45 49 L55 49" stroke="${white}" stroke-width="3" stroke-linecap="round"/>`,
    'warn-deer': `
      <polygon points="50,10 92,86 8,86" fill="${white}" stroke="${red}" stroke-width="9" stroke-linejoin="round"/>
      <path d="M32 68 L44 58 L58 55 L64 46 L70 46 L67 51 L63 59 L68 72 M56 60 L58 74 M44 62 L38 74 M63 45 L60 37 M65 44 L69 38" stroke="${dark}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`
  };
  return `<svg viewBox="0 0 100 100" aria-hidden="true">${map[id] || map['stop']}</svg>`;
}

export function renderLightSvg(id) {
  const icons = {
    'oil': `<path d="M5 14h10l3-4 2 1-3 5H8l-3-2zM20 13c1 1.5 1 3 0 4s-1 1-1 0 0-2.5 1-4zM3 12l2 2M9 11h4M11 9v2"/>`,
    'temp': `<path d="M12 4v10a2.5 2.5 0 1 0 0 0zM12 7h3M12 10h3M6 19c1.5-1 3-1 4.5 0s3 1 4.5 0 3-1 4 0"/>`,
    'brake': `<circle cx="12" cy="12" r="6"/><path d="M12 9v3M12 15h.01M4.5 7.5a9 9 0 0 0 0 9M19.5 7.5a9 9 0 0 1 0 9"/>`,
    'battery': `<rect x="3" y="7" width="18" height="12" rx="2"/><path d="M7 7V5M17 7V5M7 13h4M15 13h2M16 12v2"/>`,
    'airbag': `<circle cx="15" cy="7" r="2"/><path d="M15 10l-3 5h5l1 4M11 10l3 2"/><circle cx="7.5" cy="11.5" r="3"/>`,
    'seatbelt': `<circle cx="12" cy="6" r="2"/><path d="M9 10h6l1 9H8l1-9zM8 10l8 8"/>`,
    'check-engine': `<path d="M5 10h3l1.5-2h5L16 10h2v2h2v4h-2v2h-8l-2-2H5v-6zM9 6h6M3 11v4"/>`,
    'abs': `<circle cx="12" cy="12" r="6.5"/><text x="12" y="14.2" text-anchor="middle" font-size="5.5" font-weight="800" fill="currentColor" stroke="none">ABS</text><path d="M4 7.5a9.5 9.5 0 0 0 0 9M20 7.5a9.5 9.5 0 0 1 0 9"/>`,
    'esp': `<rect x="7" y="6" width="10" height="5" rx="1.5"/><path d="M8 13c-1.5 2 1.5 4 0 6M16 13c-1.5 2 1.5 4 0 6"/>`,
    'tpms': `<path d="M7 6c-2 2-2 8 0 11h10c2-3 2-9 0-11M12 9v4M12 15h.01M8 19v-2M12 19v-2M16 19v-2"/>`,
    'fuel': `<rect x="5" y="4" width="9" height="16" rx="1.5"/><path d="M7 8h5M14 10h2a2 2 0 0 1 2 2v5a1.5 1.5 0 0 0 1.5 1.5"/>`,
    'fog-rear': `<path d="M12 7a5 5 0 0 0 0 10V7z"/><path d="M15 8h5M15 12h5M15 16h5M17.5 6c-1 2 1 4 0 6s1 4 0 6"/>`,
    'low-beam': `<path d="M12 7a5 5 0 0 1 0 10V7z"/><path d="M9 8l-5 2M9 12l-5 2M9 16l-5 2"/>`,
    'high-beam': `<path d="M12 7a5 5 0 0 1 0 10V7z"/><path d="M9 8H4M9 12H4M9 16H4"/>`
  };
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[id] || icons['check-engine']}</svg>`;
}

const START_POS = {
  north: { x: 162, y: 66, rot: 180 },
  south: { x: 238, y: 334, rot: 0 },
  east: { x: 334, y: 162, rot: 270 },
  west: { x: 66, y: 238, rot: 90 },
  'south-tram': { x: 200, y: 334, rot: 0 },
  'rb-inner': { x: 200, y: 274, rot: 90 },
  'rb-south': { x: 232, y: 362, rot: 0 },
  'rb-west': { x: 38, y: 232, rot: 90 },
  'ped-east-top': { x: 288, y: 146, rot: 180 }
};
const EXIT_POS = {
  north: { x: 238, y: -45 },
  south: { x: 162, y: 445 },
  east: { x: 445, y: 238 },
  west: { x: -45, y: 162 },
  'north-tram': { x: 200, y: -55 },
  'rb-east-in': { x: 274, y: 200 },
  'rb-south-in': { x: 200, y: 274 },
  'ped-east-bot': { x: 288, y: 256 }
};

function renderMiniTrafficLight(color, x, y) {
  const red = color === 'red' ? '#ef4444' : '#291518';
  const amber = color === 'amber' ? '#f59e0b' : '#292112';
  const green = color === 'green' ? '#10b981' : '#10261e';
  const glowR = color === 'red' ? 'filter:drop-shadow(0 0 5px #ef4444);' : '';
  const glowG = color === 'green' ? 'filter:drop-shadow(0 0 5px #10b981);' : '';
  return `<g transform="translate(${x},${y})">
    <rect x="-8" y="-20" width="16" height="40" rx="5" fill="#090b10" stroke="#64748b" stroke-width="1.5"/>
    <circle cx="0" cy="-11" r="4.2" fill="${red}" style="${glowR}"/>
    <circle cx="0" cy="0" r="4.2" fill="${amber}"/>
    <circle cx="0" cy="11" r="4.2" fill="${green}" style="${glowG}"/>
  </g>`;
}

function renderMiniSign(type, x, y) {
  if (type === 'main') {
    return `<g transform="translate(${x},${y})"><polygon points="0,-13 13,0 0,13 -13,0" fill="#fff" stroke="#0f172a" stroke-width="1.5"/><polygon points="0,-8 8,0 0,8 -8,0" fill="#facc15"/></g>`;
  }
  if (type === 'yield') {
    return `<g transform="translate(${x},${y})"><polygon points="-12,-10 12,-10 0,12" fill="#fff" stroke="#dc2626" stroke-width="3.5" stroke-linejoin="round"/></g>`;
  }
  return `<g transform="translate(${x},${y})"><polygon points="-6,-12 6,-12 12,-6 12,6 6,12 -6,12 -12,6 -12,-6" fill="#dc2626" stroke="#fff" stroke-width="1.5"/></g>`;
}

function renderRoundaboutBg() {
  return `
    <rect width="400" height="400" fill="#13251f"/>
    <rect x="148" y="0" width="104" height="400" fill="#27303f"/>
    <rect x="0" y="148" width="400" height="104" fill="#27303f"/>
    <circle cx="200" cy="200" r="112" fill="#27303f" stroke="#475569" stroke-width="2"/>
    <circle cx="200" cy="200" r="52" fill="#13251f" stroke="#cbd5e1" stroke-width="4"/>
    <circle cx="200" cy="200" r="40" fill="#1a332a"/>
    <circle cx="200" cy="200" r="82" fill="none" stroke="#94a3b8" stroke-width="2" stroke-dasharray="10 10" opacity="0.6"/>
    <!-- Yield signs -->
    ${renderMiniSign('yield', 268, 326)}
    ${renderMiniSign('yield', 74, 268)}
    <!-- Yield dashed lines -->
    <line x1="200" y1="312" x2="252" y2="312" stroke="#fff" stroke-width="4" stroke-dasharray="7 5"/>
    <line x1="88" y1="200" x2="88" y2="252" stroke="#fff" stroke-width="4" stroke-dasharray="7 5"/>
    <!-- Direction arrow inside island -->
    <path d="M186 196 A15 15 0 1 0 208 186" fill="none" stroke="#3b82f6" stroke-width="3.5" stroke-linecap="round"/>
    <polygon points="212,189 202,182 204,194" fill="#3b82f6"/>
  `;
}

export function renderIntersectionSvg(scene, passedIds = []) {
  const signCoords = {
    south: [282, 286],
    north: [118, 114],
    east: [286, 118],
    west: [114, 282]
  };
  const signsMarkup = (scene.signs || [])
    .map((s) => renderMiniSign(s.type, signCoords[s.pos][0], signCoords[s.pos][1]))
    .join('');

  const bendMarkup = scene.bendMain === 'south-east'
    ? `<path d="M235 395 L235 235 L395 235" fill="none" stroke="rgba(250,204,21,0.22)" stroke-width="56" stroke-linecap="round"/>`
    : '';

  const tramMarkup = scene.tramTrack === 'vertical'
    ? `<rect x="186" y="0" width="28" height="400" fill="#1f2735"/>
       <line x1="193" y1="0" x2="193" y2="400" stroke="#94a3b8" stroke-width="2.5"/>
       <line x1="207" y1="0" x2="207" y2="400" stroke="#94a3b8" stroke-width="2.5"/>`
    : '';

  const tlCoords = {
    south: [306, 294],
    north: [94, 106],
    east: [294, 94],
    west: [106, 306]
  };
  const lightsMarkup = scene.trafficLights
    ? Object.entries(scene.trafficLights).map(([pos, col]) => renderMiniTrafficLight(col, tlCoords[pos][0], tlCoords[pos][1])).join('')
    : '';

  const carsMarkup = scene.cars.map((car) => {
    const start = START_POS[car.from];
    const exit = EXIT_POS[car.to];
    const passed = passedIds.includes(car.id);
    const tx = passed ? exit.x : start.x;
    const ty = passed ? exit.y : start.y;
    const blinker = car.turn === 'left'
      ? `<circle cx="-13" cy="-21" r="4" fill="#fbbf24"/>`
      : car.turn === 'right'
        ? `<circle cx="13" cy="-21" r="4" fill="#fbbf24"/>`
        : '';
    return `
      <g class="int-car ${passed ? 'passed' : ''}" data-car-id="${car.id}" style="transform: translate(${tx}px, ${ty}px);">
        <g transform="rotate(${start.rot})">
          ${car.type === 'pedestrian'
            ? `<circle cx="0" cy="0" r="14" fill="${car.color}" stroke="#0f172a" stroke-width="2.5"/>
               <circle cx="0" cy="-3" r="4" fill="#0f172a"/>
               <path d="M-5 6 Q0 2 5 6" stroke="#0f172a" stroke-width="2.5" fill="none" stroke-linecap="round"/>`
            : car.type === 'tram'
            ? `<rect x="-12" y="-36" width="24" height="72" rx="5" fill="${car.color}" stroke="#0f172a" stroke-width="2"/>
               <rect x="-8" y="-30" width="16" height="9" rx="2" fill="#0f172a"/>
               <rect x="-8" y="21" width="16" height="9" rx="2" fill="#0f172a"/>
               <line x1="-10" y1="0" x2="10" y2="0" stroke="#0f172a" stroke-width="2"/>
               <circle cx="0" cy="-14" r="3" fill="#0f172a"/>`
            : `<rect x="-17" y="-26" width="34" height="52" rx="9" fill="${car.color}" stroke="#ffffff" stroke-width="2"/>
               <rect x="-12" y="-13" width="24" height="12" rx="3" fill="rgba(15,23,42,0.72)"/>
               <rect x="-11" y="7" width="22" height="9" rx="2" fill="rgba(15,23,42,0.5)"/>
               <rect x="-13" y="-25" width="7" height="3" rx="1" fill="#fef08a"/>
               <rect x="6" y="-25" width="7" height="3" rx="1" fill="#fef08a"/>
               ${blinker}`
          }
        </g>
        <circle cx="0" cy="0" r="11" fill="#090b10" fill-opacity="0.9"/>
        <text x="0" y="4.5" text-anchor="middle" fill="#fff" font-size="13" font-weight="800" font-family="Inter,sans-serif">${car.id}</text>
      </g>`;
  }).join('');

  const crosswalkMarkup = scene.crosswalk === 'east'
    ? [138, 158, 178, 198, 218, 238, 256].map((y) => `<rect x="276" y="${y}" width="24" height="10" rx="2" fill="#f8fafc" opacity="0.9"/>`).join('')
    : '';

  if (scene.layout === 'roundabout') {
    return `<svg viewBox="0 0 400 400" aria-label="${scene.title}">${renderRoundaboutBg()}${carsMarkup}</svg>`;
  }

  return `
    <svg viewBox="0 0 400 400" aria-label="${scene.title}">
      <rect width="400" height="400" fill="#18202c"/>
      <!-- Zelené plochy -->
      <rect x="0" y="0" width="130" height="130" rx="12" fill="#13251f"/>
      <rect x="270" y="0" width="130" height="130" rx="12" fill="#13251f"/>
      <rect x="0" y="270" width="130" height="130" rx="12" fill="#13251f"/>
      <rect x="270" y="270" width="130" height="130" rx="12" fill="#13251f"/>
      <!-- Asfalt -->
      <rect x="130" y="0" width="140" height="400" fill="#27303f"/>
      <rect x="0" y="130" width="400" height="140" fill="#27303f"/>
      ${bendMarkup}
      ${tramMarkup}
      <!-- Čiary -->
      ${scene.tramTrack === 'vertical' ? '' : '<line x1="200" y1="0" x2="200" y2="122" stroke="#cbd5e1" stroke-width="2.5" stroke-dasharray="10 10"/><line x1="200" y1="278" x2="200" y2="400" stroke="#cbd5e1" stroke-width="2.5" stroke-dasharray="10 10"/>'}
      <line x1="0" y1="200" x2="122" y2="200" stroke="#cbd5e1" stroke-width="2.5" stroke-dasharray="10 10"/>
      <line x1="278" y1="200" x2="400" y2="200" stroke="#cbd5e1" stroke-width="2.5" stroke-dasharray="10 10"/>
      <!-- Stop čiary -->
      <line x1="204" y1="274" x2="266" y2="274" stroke="#ffffff" stroke-width="4"/>
      <line x1="134" y1="126" x2="196" y2="126" stroke="#ffffff" stroke-width="4"/>
      <line x1="274" y1="134" x2="274" y2="196" stroke="#ffffff" stroke-width="4"/>
      <line x1="126" y1="204" x2="126" y2="266" stroke="#ffffff" stroke-width="4"/>
      ${crosswalkMarkup}
      ${signsMarkup}
      ${lightsMarkup}
      ${carsMarkup}
    </svg>`;
}

export function renderTramSvg(lights = []) {
  const on = (k) => lights.includes(k) ? '#ffffff' : '#1e293b';
  const glow = (k) => lights.includes(k) ? 'filter:drop-shadow(0 0 6px #fff);' : '';
  return `
    <svg viewBox="0 0 100 84" width="84" height="70" aria-hidden="true">
      <rect x="6" y="6" width="88" height="72" rx="14" fill="#090b10" stroke="#334155" stroke-width="3"/>
      <circle cx="26" cy="28" r="10" fill="${on('tl')}" style="${glow('tl')}"/>
      <circle cx="50" cy="28" r="10" fill="${on('tm')}" style="${glow('tm')}"/>
      <circle cx="74" cy="28" r="10" fill="${on('tr')}" style="${glow('tr')}"/>
      <circle cx="50" cy="58" r="10" fill="${on('bm')}" style="${glow('bm')}"/>
    </svg>`;
}

export function renderPoliceSvg(id) {
  const cap = '#1e3a8a';
  const vest = '#a3e635';
  const uniform = '#1e293b';
  const skin = '#fed7aa';

  if (id === 'pol-side') {
    return `
      <svg viewBox="0 0 120 110" width="112" height="102" aria-hidden="true">
        <rect width="120" height="110" rx="14" fill="#0f172a"/>
        <!-- Zelená šípka voľno -->
        <path d="M14 55 H36 M29 48 L36 55 L29 62" stroke="#10b981" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
        <path d="M84 55 H106 M99 48 L106 55 L99 62" stroke="#10b981" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
        <!-- Policajt bokom -->
        <circle cx="60" cy="28" r="9" fill="${skin}"/>
        <path d="M51 24 Q60 14 70 23 L66 26 L51 26 Z" fill="${cap}"/>
        <rect x="64" y="23" width="8" height="2.8" rx="1" fill="#0f172a"/>
        <rect x="52" y="38" width="16" height="30" rx="5" fill="${vest}"/>
        <rect x="52" y="50" width="16" height="3.5" fill="#e2e8f0"/>
        <rect x="52" y="58" width="16" height="3.5" fill="#e2e8f0"/>
        <!-- Upažená ruka v smere pohľadu / pozdĺž tela -->
        <rect x="56" y="40" width="8" height="22" rx="4" fill="${uniform}" stroke="#94a3b8" stroke-width="1"/>
        <rect x="54" y="68" width="12" height="26" rx="4" fill="${uniform}"/>
      </svg>`;
  }
  if (id === 'pol-stop') {
    return `
      <svg viewBox="0 0 120 110" width="112" height="102" aria-hidden="true">
        <rect width="120" height="110" rx="14" fill="#0f172a"/>
        <!-- Červený kruh / stop -->
        <circle cx="60" cy="55" r="44" fill="none" stroke="rgba(239,68,68,0.28)" stroke-width="3"/>
        <!-- Policajt čelom s upaženými rukami -->
        <circle cx="60" cy="28" r="9" fill="${skin}"/>
        <path d="M49 23 Q60 14 71 23 L69 26 L51 26 Z" fill="${cap}"/>
        <rect x="46" y="38" width="28" height="30" rx="6" fill="${vest}"/>
        <rect x="46" y="50" width="28" height="3.5" fill="#e2e8f0"/>
        <rect x="46" y="58" width="28" height="3.5" fill="#e2e8f0"/>
        <!-- Upažené ruky -->
        <rect x="18" y="40" width="28" height="9" rx="4.5" fill="${uniform}"/>
        <rect x="74" y="40" width="28" height="9" rx="4.5" fill="${uniform}"/>
        <circle cx="17" cy="44.5" r="4" fill="${skin}"/>
        <circle cx="103" cy="44.5" r="4" fill="${skin}"/>
        <!-- Nohy -->
        <rect x="49" y="68" width="9" height="26" rx="3.5" fill="${uniform}"/>
        <rect x="62" y="68" width="9" height="26" rx="3.5" fill="${uniform}"/>
      </svg>`;
  }
  return `
    <svg viewBox="0 0 120 110" width="112" height="102" aria-hidden="true">
      <rect width="120" height="110" rx="14" fill="#0f172a"/>
      <circle cx="60" cy="55" r="44" fill="none" stroke="rgba(245,158,11,0.28)" stroke-width="3"/>
      <!-- Policajt so zdvihnutou pravou rukou + smerovka -->
      <circle cx="60" cy="34" r="9" fill="${skin}"/>
      <path d="M49 29 Q60 20 71 29 L69 32 L51 32 Z" fill="${cap}"/>
      <rect x="46" y="44" width="28" height="28" rx="6" fill="${vest}"/>
      <rect x="46" y="55" width="28" height="3.5" fill="#e2e8f0"/>
      <rect x="46" y="62" width="28" height="3.5" fill="#e2e8f0"/>
      <!-- Ľavá ruka dole -->
      <rect x="74" y="46" width="9" height="24" rx="4.5" fill="${uniform}"/>
      <!-- Pravá ruka hore -->
      <rect x="37" y="18" width="9" height="28" rx="4.5" fill="${uniform}"/>
      <circle cx="41.5" cy="16" r="4" fill="${skin}"/>
      <!-- Smerovka / terčík -->
      <rect x="39.5" y="4" width="4" height="12" rx="2" fill="#ef4444" stroke="#ffffff" stroke-width="1"/>
      <rect x="49" y="72" width="9" height="24" rx="3.5" fill="${uniform}"/>
      <rect x="62" y="72" width="9" height="24" rx="3.5" fill="${uniform}"/>
    </svg>`;
}
