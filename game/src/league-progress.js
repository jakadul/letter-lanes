// What you have won, kept in this browser: how far up the league ladder you are and your best nights.

import { LEAGUE } from './league-roster.js';

const KEY = 'letter-lanes-progress-v1';

export function loadProgress() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || '{}');
    return {
      unlocked: Math.min(LEAGUE.length - 1, Math.max(0, saved.unlocked | 0)),
      beaten: new Set(saved.beaten || []),
      best: saved.best || 0,
      lastRival: saved.lastRival | 0,
    };
  } catch {
    return { unlocked: 0, beaten: new Set(), best: 0, lastRival: 0 };
  }
}

export function saveProgress(progress) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...progress, beaten: [...progress.beaten] }));
  } catch {
    // Private windows may refuse storage; the game still plays.
  }
}

/** Record a finished game. Returns the rival it unlocked, if any. */
export function recordGame(progress, rivalIndex, youTotal, rivalTotal) {
  progress.best = Math.max(progress.best, youTotal);
  progress.lastRival = rivalIndex;
  let unlocked = null;
  if (youTotal > rivalTotal) {
    progress.beaten.add(LEAGUE[rivalIndex].id);
    if (rivalIndex === progress.unlocked && rivalIndex + 1 < LEAGUE.length) {
      progress.unlocked = rivalIndex + 1;
      unlocked = LEAGUE[rivalIndex + 1];
    }
  }
  saveProgress(progress);
  return unlocked;
}
