import { CONFIG } from './config.js';

export const BADGES = [
  { id: 'first-test', icon: '🎯', title: 'Prvý krok', desc: 'Dokonči svoj prvý test alebo tréning.' },
  { id: 'perfect-test', icon: '🏆', title: 'Bez chyby', desc: 'Dosiahni 100 % úspešnosť v teste.' },
  { id: 'sign-fan', icon: '🛑', title: 'Znalec značiek', desc: 'Uhádni aspoň 5 dopravných značiek v kvíze.' },
  { id: 'cockpit-fan', icon: '⚡', title: 'Technik kokpitu', desc: 'Uhádni aspoň 5 kontroliek v kvíze.' },
  { id: 'int-master', icon: '🚦', title: 'Majster križovatiek', desc: 'Vyrieš aspoň 3 križovatky v režime Otestuj sa.' },
  { id: 'ready-drive', icon: '✅', title: 'Pripravený na jazdu', desc: 'Odškrtni všetkých 12 bodov checklistu.' },
  { id: 'car-lover', icon: '🚗', title: 'Zberateľ áut', desc: 'Ulož si aspoň 3 autá medzi obľúbené.' },
  { id: 'fast-reflex', icon: '⏱️', title: 'Bleskový reflex', desc: 'Dosiahni reakčný čas pod 300 ms.' }
];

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
  categoryStats: {},
  signsQuizCorrect: 0,
  lightsQuizCorrect: 0,
  intersectionsSolved: [],
  reactionBestMs: null,
  unlockedBadges: [],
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

export function checkBadges() {
  const checks = {
    'first-test': state.history.length >= 1,
    'perfect-test': state.history.some((h) => h.percent === 100),
    'sign-fan': state.signsQuizCorrect >= 5,
    'cockpit-fan': state.lightsQuizCorrect >= 5,
    'int-master': state.intersectionsSolved.length >= 3,
    'ready-drive': state.checklist.length >= 12,
    'car-lover': state.favoriteCars.length >= 3,
    'fast-reflex': state.reactionBestMs !== null && state.reactionBestMs < 300
  };
  const newly = [];
  for (const b of BADGES) {
    if (checks[b.id] && !state.unlockedBadges.includes(b.id)) {
      state.unlockedBadges.push(b.id);
      newly.push(b);
    }
  }
  if (newly.length) {
    saveState();
    for (const b of newly) {
      document.dispatchEvent(new CustomEvent('vp:badge-unlocked', { detail: b }));
    }
  }
}

export function updateState(patch) {
  Object.assign(state, patch);
  saveState();
  checkBadges();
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
    history: [],
    categoryStats: {},
    signsQuizCorrect: 0,
    lightsQuizCorrect: 0,
    intersectionsSolved: [],
    reactionBestMs: null,
    unlockedBadges: []
  });
}

export function exportStateJson() {
  return JSON.stringify(state, null, 2);
}

export function importStateJson(rawText) {
  const parsed = JSON.parse(rawText);
  if (!parsed || typeof parsed !== 'object') throw new Error('Neplatný súbor.');
  const safe = {};
  for (const key of Object.keys(DEFAULT_STATE)) {
    if (key in parsed) safe[key] = parsed[key];
  }
  updateState(safe);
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

export function toggleFavoriteCar(id) {
  const exists = state.favoriteCars.includes(id);
  const next = exists ? state.favoriteCars.filter((x) => x !== id) : [...state.favoriteCars, id];
  updateState({ favoriteCars: next });
}

export function recordSolvedIntersection(id) {
  if (!state.intersectionsSolved.includes(id)) {
    updateState({ intersectionsSolved: [...state.intersectionsSolved, id] });
  }
}

export function recordReactionTime(ms) {
  if (state.reactionBestMs === null || ms < state.reactionBestMs) {
    updateState({ reactionBestMs: ms });
    return true;
  }
  checkBadges();
  return false;
}

export function recordCategoryAnswer(category, isRight) {
  const prev = state.categoryStats[category] || { right: 0, total: 0 };
  const nextStats = {
    ...state.categoryStats,
    [category]: { right: prev.right + (isRight ? 1 : 0), total: prev.total + 1 }
  };
  state.categoryStats = nextStats;
  saveState();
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
