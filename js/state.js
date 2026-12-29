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
  favoriteCars: [],
  history: [],
  bugReports: [],
  savedNewsletter: false
};

export function todayIso() {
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

export const state = loadState();

export function saveState() {
  try {
    localStorage.setItem(CONFIG.storageKey, JSON.stringify(state));
  } catch {
    // Ignore storage errors
  }
}

export function updateState(patch) {
  Object.assign(state, patch);
  saveState();
  document.dispatchEvent(new CustomEvent('vp:state-change', { detail: state }));
}

export function resetProgress() {
  updateState({
    xp: 0,
    streak: 0,
    lastActiveDate: null,
    dailyQuestionDate: null,
    mistakes: [],
    checklist: [],
  favoriteCars: [],
    history: []
  });
}

export function addXp(amount) {
  const today = todayIso();
  let streak = state.streak;
  if (state.lastActiveDate !== today) {
    const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    streak = state.lastActiveDate === yesterday ? streak + 1 : 1;
  }
  updateState({ xp: state.xp + amount, streak, lastActiveDate: today });
}

export function getRank(xp = state.xp) {
  let current = CONFIG.ranks[0];
  let next = CONFIG.ranks[1] || null;
  for (let i = 0; i < CONFIG.ranks.length; i++) {
    if (xp >= CONFIG.ranks[i].minXp) {
      current = CONFIG.ranks[i];
      next = CONFIG.ranks[i + 1] || null;
    }
  }
  return { current, next };
}

export function toggleChecklistItem(id) {
  const exists = state.checklist.includes(id);
  const next = exists ? state.checklist.filter((x) => x !== id) : [...state.checklist, id];
  updateState({ checklist: next });
}

export function recordMistake(questionId) {
  if (!state.mistakes.includes(questionId)) {
    updateState({ mistakes: [...state.mistakes, questionId] });
  }
}

export function clearMistake(questionId) {
  if (state.mistakes.includes(questionId)) {
    updateState({ mistakes: state.mistakes.filter((id) => id !== questionId) });
  }
}

export function addHistoryEntry(entry) {
  const next = [entry, ...state.history].slice(0, 20);
  updateState({ history: next });
}

export function getReadinessScore() {
  if (!state.history.length) return 0;
  const recent = state.history.slice(0, 5);
  return Math.round(recent.reduce((sum, item) => sum + item.percent, 0) / recent.length);
}

export function toggleFavoriteCar(id) {
  const exists = state.favoriteCars.includes(id);
  const next = exists ? state.favoriteCars.filter((x) => x !== id) : [...state.favoriteCars, id];
  updateState({ favoriteCars: next });
}
