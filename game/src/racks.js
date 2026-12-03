// Racking the pins: every rack is one ten-letter strike word with its letters scattered over the ten pins.

import { EASY, MEDIUM, HARD } from './strike-words.js';
import { RACK_TIERS, READING_ORDER } from './config.js';

const TIERS = { easy: EASY, medium: MEDIUM, hard: HARD };

/** The twelve racks of one lane: ten frames and the two bonus racks the tenth frame may need. */
export function rackLane(rng) {
  const used = new Set();
  return RACK_TIERS.map((tier) => {
    const strikeWord = rng.pick(TIERS[tier].filter((word) => !used.has(word)));
    used.add(strikeWord);
    return rackFromWord(strikeWord, rng, tier);
  });
}

/** One rack from a chosen strike word. */
export function rackFromWord(strikeWord, rng, tier = 'easy') {
  return { strikeWord, tier, letters: scatter(strikeWord, rng) };
}

/** Shuffle the letters onto the pins, retrying until the deck no longer spells four letters of the word in a row. */
function scatter(word, rng) {
  let letters = Array.from(word);
  for (let tries = 0; tries < 60; tries++) {
    letters = rng.shuffle(Array.from(word));
    if (!givesAway(letters, word)) break;
  }
  return letters;
}

function givesAway(letters, word) {
  const asRead = READING_ORDER.map((pin) => letters[pin]).join('');
  for (let i = 0; i + 4 <= word.length; i++) {
    if (asRead.includes(word.slice(i, i + 4))) return true;
  }
  return false;
}
