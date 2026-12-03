// Today's lane: the same racks for everyone on the same day, numbered from the day the alley opened.

import { DAILY_EPOCH_UTC } from './config.js';

export function dailyNumber(date = new Date()) {
  const today = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  return Math.max(1, Math.floor((today - DAILY_EPOCH_UTC) / 86400000) + 1);
}

/** The seed text a lane is racked from. */
export function laneSeed(mode, number) {
  return mode === 'daily' ? `daily-lane-${number}` : `open-${number}`;
}
