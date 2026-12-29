import { CONFIG } from './config.js';

const DEFAULT_STATE = {
  theme: 'dark',
  isPro: false,
  dyslexiaMode: false,
  cookiesAccepted: false,
  xp: 0,
  streak: 0,
  lastActiveDate: null,
  dailyQuestionDate: null,
  mistakes: [],
  checklist: [],
  history: [],
  savedNewsletter: false
};

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

export function loadState() {
  try {
    const raw = localStorage.getItem(CONFIG.storageKey);
    if (!raw) return { ...DEFAULT_STATE };
    return { ...DEFAULT_STATE, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT_STATE };
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(CONFIG.storageKey, JSON.stringify(state));
  } catch {
    // Ignorovať pri plnom alebo blokovanom úložisku
  }
}

export const state = loadState();

export function updateState(patch) {
  Object.assign(state, patch);
  saveState(state);
  document.dispatchEvent(new CustomEvent('vp:state-change', { detail: state }));
}

export function addXp(amount) {
  const today = todayIso();
  let streak = state.streak;

  if (state.lastActiveDate !== today) {
    const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    streak = state.lastActiveDate === yesterday ? streak + 1 : 1;
  }

  updateState({
    xp: state.xp + amount,
    streak,
    lastActiveDate: today
  });
}

export function getRank(xp = state.xp) {
  let current = CONFIG.ranks[0];
  for (const rank of CONFIG.ranks) {
    if (xp >= rank.minXp) current = rank;
  }
  return current.title;
}

export function toggleChecklistItem(id) {
  const exists = state.checklist.includes(id);
  const next = exists
    ? state.checklist.filter((item) => item !== id)
    : [...state.checklist, id];
  updateState({ checklist: next });
}

export function getReadinessScore() {
  if (!state.history.length) return 0;
  const recent = state.history.slice(0, 5);
  const avg = recent.reduce((sum, item) => sum + item.percent, 0) / recent.length;
  return Math.round(avg);
}
