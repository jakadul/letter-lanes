// Reading pins like a pro: the words a rack holds, whether a leave can be spared, and the lines that
// clear a frame in one ball or two.

import { letterCounts, letterMask, canSpell, takeOut } from './letter-bag.js';

/** House words spellable from the letters, longest first. */
export function houseWordsIn(dict, letters, minLength = 1) {
  const counts = letterCounts(letters);
  const mask = letterMask(letters);
  const { houseList, houseMasks } = dict;
  const found = [];
  for (let i = 0; i < houseList.length; i++) {
    const word = houseList[i];
    if (word.length > letters.length || word.length < minLength) continue;
    if ((houseMasks[i] & ~mask) !== 0) continue;
    if (canSpell(word, counts)) found.push(word);
  }
  return found;
}

/** What the pins left standing hold: SPAREABLE when one word uses all of them, a SPLIT when none does. */
export function readLeave(dict, leave) {
  if (leave.length === 0) return { pins: 0, verdict: 'clear', spares: [] };
  const spares = dict.anagramsOf(leave);
  return { pins: leave.length, verdict: spares.length ? 'spareable' : 'split', spares };
}

/** Every way to clear a full rack: strike words, and two-ball spare lines in house words. */
export function linesFor(dict, letters) {
  const strikes = dict.houseAnagramsOf(letters);
  const spares = [];
  for (const first of houseWordsIn(dict, letters, 2)) {
    if (first.length === letters.length) continue;
    const second = dict.houseAnagramsOf(takeOut(letters, first)).find((w) => w.length > 1);
    if (second) spares.push({ first, second });
  }
  return { strikes, spares };
}

/** The two house words a strike word splits into, read left to right (PLAY + GROUND), or null. */
export function seamOf(dict, strikeWord) {
  for (let k = 3; k <= strikeWord.length - 3; k++) {
    const first = strikeWord.slice(0, k);
    const second = strikeWord.slice(k);
    if (dict.isHouseWord(first) && dict.isHouseWord(second)) return { first, second };
  }
  return null;
}

/** The spare line a pro would show after the frame: the strike word's own seam if it has one, else the most even split. */
export function proSpareLine(lines, strikeWord, dict = null) {
  const seam = dict && strikeWord ? seamOf(dict, strikeWord) : null;
  if (seam) return seam;
  let best = null;
  let bestScore = -Infinity;
  for (const line of lines.spares) {
    const seam = strikeWord && strikeWord === line.first + line.second ? 100 : 0;
    const score = seam + Math.min(line.first.length, line.second.length) * 10 - Math.abs(line.first.length - line.second.length);
    if (score > bestScore) {
      best = line;
      bestScore = score;
    }
  }
  return best;
}
