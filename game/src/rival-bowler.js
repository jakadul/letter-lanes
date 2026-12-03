// How a house bowler plays a lane: the same racks as you, their skill deciding which words they find.

import { BowlerGame } from './bowler-game.js';
import { houseWordsIn, linesFor } from './solver.js';

/** Bowl a rival's whole game up front; the match reveals it one frame at a time. */
export function bowlRivalGame(rival, racks, dict, rng) {
  const game = new BowlerGame(racks);
  const linesByRack = new Map();
  let plannedSpare = null;
  while (!game.over) {
    const choice = chooseWord(rival, game, dict, rng, linesByRack, plannedSpare);
    plannedSpare = choice.next || null;
    const pins = game.pinsFor(choice.word) || [];
    const result = game.roll(pins, choice.word);
    if (result.frameOver || result.rerack) plannedSpare = null;
    game.advance(result);
  }
  return game;
}

function chooseWord(rival, game, dict, rng, linesByRack, plannedSpare) {
  const letters = game.standingLetters();
  if (game.fullRack) {
    if (!linesByRack.has(game.rackIndex)) linesByRack.set(game.rackIndex, linesFor(dict, letters));
    const lines = linesByRack.get(game.rackIndex);
    if (lines.strikes.length && rng.chance(rival.strike)) return { word: rng.pick(lines.strikes) };
    if (lines.spares.length && rng.chance(rival.spare)) {
      const line = rng.pick(lines.spares);
      return { word: line.first, next: line.second };
    }
    return { word: reachFor(rival, houseWordsIn(dict, letters, 2).filter((w) => w.length < letters.length), rng) };
  }
  if (plannedSpare) return { word: plannedSpare };
  const spares = dict.houseAnagramsOf(letters);
  if (spares.length && rng.chance(rival.spare)) return { word: spares[0] };
  return { word: reachFor(rival, houseWordsIn(dict, letters, 1).filter((w) => w.length < letters.length), rng) };
}

/** A word about as long as the rival's reach, from a list sorted longest first ('' is a gutter ball). */
function reachFor(rival, words, rng) {
  if (!words.length) return '';
  const longest = words[0].length;
  const target = Math.max(1, Math.min(longest, Math.round(longest * rival.reach + (rng.next() - 0.5) * 2)));
  let pool = words.filter((w) => w.length === target);
  if (!pool.length) pool = words.filter((w) => w.length < target).slice(0, 40);
  if (!pool.length) pool = words.slice(-40);
  return rng.pick(pool);
}
