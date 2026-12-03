// One bowler's game: which rack is up, which pins still stand, and what each ball knocked down.

import { FRAMES, PIN_COUNT } from './config.js';

export class BowlerGame {
  /** racks: the lane's twelve racks; each bowler gets their own copy of the letters to shuffle. */
  constructor(racks) {
    this.racks = racks.map((rack) => ({ ...rack, letters: rack.letters.slice() }));
    this.frames = [[]]; // pins knocked per ball, per frame
    this.words = [[]]; // the word rolled per ball ('' for a gutter ball)
    this.frameIndex = 0;
    this.rackIndex = 0;
    this.standing = new Array(PIN_COUNT).fill(true);
    this.over = false;
  }

  get rack() {
    return this.racks[this.rackIndex];
  }

  get letters() {
    return this.rack.letters;
  }

  /** Ball number within the current frame, from 0. */
  get ball() {
    return this.frames[this.frameIndex].length;
  }

  get isTenth() {
    return this.frameIndex === FRAMES - 1;
  }

  get fullRack() {
    return this.standing.every(Boolean);
  }

  standingPins() {
    return this.standing.flatMap((up, pin) => (up ? [pin] : []));
  }

  standingLetters() {
    return this.standingPins().map((pin) => this.letters[pin]);
  }

  /** The standing pins that spell the word, taking the first free pin for each letter; null if they can't. */
  pinsFor(word) {
    const free = this.standingPins();
    const pins = [];
    for (const ch of word) {
      const at = free.findIndex((pin) => this.letters[pin] === ch);
      if (at < 0) return null;
      pins.push(free.splice(at, 1)[0]);
    }
    return pins;
  }

  /** Knock down the given pins with one ball. Says what the ball was and what comes next. */
  roll(pins, word) {
    const wasFull = this.fullRack;
    for (const pin of pins) this.standing[pin] = false;
    const frame = this.frames[this.frameIndex];
    frame.push(pins.length);
    this.words[this.frameIndex].push(word);
    const cleared = !this.standing.some(Boolean);
    const result = {
      pins: pins.length,
      word,
      strike: cleared && wasFull,
      spare: cleared && !wasFull,
      frameOver: false,
      gameOver: false,
      rerack: false,
    };
    if (!this.isTenth) {
      result.frameOver = cleared || frame.length === 2;
    } else if (frame.length === 1) {
      result.rerack = cleared;
    } else if (frame.length === 2) {
      const earnedBonus = frame[0] === 10 || frame[0] + frame[1] === 10;
      result.frameOver = !earnedBonus;
      result.rerack = earnedBonus && cleared;
    } else {
      result.frameOver = true;
    }
    result.gameOver = result.frameOver && this.isTenth;
    return result;
  }

  /** Move on after a ball: a fresh rack for the next frame or a tenth-frame bonus ball. */
  advance(result) {
    if (result.gameOver) {
      this.over = true;
      return;
    }
    if (result.frameOver) {
      this.frameIndex++;
      this.frames.push([]);
      this.words.push([]);
    }
    if (result.frameOver || result.rerack) {
      this.rackIndex++;
      this.standing.fill(true);
    }
  }

  /** Swap the letters among the pins still standing (fallen pins keep theirs). */
  shuffleStanding(rng) {
    const pins = this.standingPins();
    const letters = rng.shuffle(pins.map((pin) => this.letters[pin]));
    pins.forEach((pin, i) => (this.letters[pin] = letters[i]));
  }
}
