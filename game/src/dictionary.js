// The book: every word a bowler may roll, and the plainer house list the rivals and the coach keep to.

import { WORDS } from '../vendor/wordlist.min.js';
import { COMMON } from '../vendor/common-words.min.js';
import { anagramKey, letterMask } from './letter-bag.js';

// The accept list starts at three letters; these short words keep small leaves playable.
const PLAYER_SHORT_WORDS = ('a i o aa ab ad ae ag ah ai al am an ar as at aw ax ay ba be bi bo by de do ed ef eh el em ' +
  'en er es et ex fa fe go ha he hi hm ho id if in is it jo ka ki la li lo ma me mi mm mo mu my na ne no nu od oe of oh ' +
  'oi om on op or os ow ox oy pa pe pi qi re sh si so ta ti to uh um un up us ut we wo xi xu ya ye yo za').split(' ');
const HOUSE_SHORT_WORDS = 'a i am an as at be by do go he hi if in is it me my no of oh on or ox so to up us we'.split(' ');

export class Dictionary {
  constructor() {
    const accepted = WORDS.split(' ').concat(PLAYER_SHORT_WORDS);
    this.accepted = new Set(accepted);

    // House words longest first, with a letter mask each, so the solver can skip most words in one test.
    this.houseList = COMMON.split(' ').concat(HOUSE_SHORT_WORDS)
      .sort((a, b) => b.length - a.length || (a < b ? -1 : 1));
    this.house = new Set(this.houseList);
    this.houseMasks = Int32Array.from(this.houseList, letterMask);

    this.anagrams = new Map();
    for (const word of accepted) {
      const key = anagramKey(word);
      const list = this.anagrams.get(key);
      if (list) list.push(word);
      else this.anagrams.set(key, [word]);
    }
  }

  /** May a player roll this word? */
  accepts(word) {
    return this.accepted.has(word);
  }

  isHouseWord(word) {
    return this.house.has(word);
  }

  /** Every accepted word that uses exactly these letters. */
  anagramsOf(letters) {
    return this.anagrams.get(anagramKey(letters)) || [];
  }

  /** The house words that use exactly these letters. */
  houseAnagramsOf(letters) {
    return this.anagramsOf(letters).filter((word) => this.house.has(word));
  }
}
