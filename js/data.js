const cache = {};

async function fetchJson(file) {
  if (cache[file]) return cache[file];
  const res = await fetch(`./data/${file}`, { cache: 'no-store' });
  if (!res.ok) throw new Error(`Nepodarilo sa načítať ${file}`);
  const data = await res.json();
  cache[file] = data;
  return data;
}

export async function loadAllData() {
  const [
    cars, facts, signs, dashboard, intersections, checklist,
    gestures, gear, questions, firstAid, limitsFines, glossary, maintenance
  ] = await Promise.all([
    fetchJson('cars.json'),
    fetchJson('facts.json'),
    fetchJson('signs.json'),
    fetchJson('dashboard.json'),
    fetchJson('intersections.json'),
    fetchJson('checklist.json'),
    fetchJson('gestures.json'),
    fetchJson('driver-gear.json'),
    fetchJson('questions.json'),
    fetchJson('first-aid.json'),
    fetchJson('limits-fines.json'),
    fetchJson('glossary.json'),
    fetchJson('maintenance.json')
  ]);
  return {
    cars, facts, signs, dashboard, intersections, checklist,
    gestures, gear, questions, firstAid, limitsFines, glossary, maintenance
  };
}
