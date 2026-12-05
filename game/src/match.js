// One night at the lanes: you against a league rival on the same twelve racks. Spelling, rolling, the coach,
// the frame reveals and the final card all run through here; the panels only draw what it tells them.

import { COACH_TIPS, FRAMES } from './config.js';
import { makeRng, seedFromText } from './random.js';
import { rackLane } from './racks.js';
import { BowlerGame } from './bowler-game.js';
import { bowlRivalGame } from './rival-bowler.js';
import { LEAGUE } from './league-roster.js';
import { readLeave, linesFor, proSpareLine, houseWordsIn } from './solver.js';
import { scoreGame, knownTotal, frameMarks } from './scoring.js';
import { takeOut } from './letter-bag.js';
import { renderScoreboard } from './scoreboard.js';
import { renderFrameCard } from './frame-card.js';
import { renderRivalCard } from './rival-card.js';
import { renderWordLog } from './word-log.js';
import { renderLeaveRead } from './leave-read.js';
import { renderWordTray, setFeedback } from './word-tray.js';
import { showBanner, clearBanner } from './banner.js';
import { showFrameReveal, hideOverlay } from './frame-reveal.js';
import { showFinalCard } from './final-card.js';
import { recordGame } from './league-progress.js';
import { shareText } from './share-text.js';

const TIPS = [
  'Every rack hides one ten-letter strike word.',
  'Find a word whose leftovers spell a word too: that is a spare line.',
  'The leave read turns green when one word can clear what you would leave.',
  'Space shuffles the pins when the letters look stuck.',
  'A strike counts your next two balls on top of its ten.',
];

const upper = (letters) => letters.map((ch) => ch.toUpperCase()).join(' ');

export class Match {
  /** ui: the panel elements. hooks: { onAgain, onNextRival, onMenu } for the final card. */
  constructor({ dict, view, ui, sound, clock, hooks }) {
    Object.assign(this, { dict, view, ui, sound, clock, hooks });
    this.phase = 'idle';
  }

  /** Rack a lane and bowl it against a rival. racks may be given (screenshots script their own). */
  start({ seedText, laneLabel, rivalIndex, progress, racks = null }) {
    this.rivalIndex = rivalIndex;
    this.rival = LEAGUE[rivalIndex];
    this.progress = progress;
    this.laneLabel = laneLabel;
    this.racks = racks || rackLane(makeRng(seedFromText(seedText)));
    this.you = new BowlerGame(this.racks);
    this.them = bowlRivalGame(this.rival, this.racks, this.dict, makeRng(seedFromText(`${seedText}:${this.rival.id}`)));
    this.shuffleRng = makeRng(seedFromText(`${seedText}:shuffle`));
    this.revealed = 0;
    this.selection = [];
    this.tipsLeft = COACH_TIPS;
    this.stats = { strikes: 0, spares: 0, longest: '' };
    this.pending = null;
    hideOverlay(this.ui.overlay);
    clearBanner(this.ui.banner);
    this.view.rerackPins(this.you.letters, this.clock());
    this.phase = 'aim';
    this.refresh();
    setFeedback(this.ui.feedback, `Frame 1 vs ${this.rival.name}. Ten pins, ten letters: spell a word.`);
  }

  get spelled() {
    return this.selection.map((pin) => this.you.letters[pin]);
  }

  // ----- input -----

  letter(ch) {
    if (this.phase !== 'aim') return;
    const pin = this.you.standingPins().find((p) => this.you.letters[p] === ch && !this.selection.includes(p));
    if (pin === undefined) {
      setFeedback(this.ui.feedback, `No standing pin shows ${ch.toUpperCase()}.`, 'bad');
      return;
    }
    this.selection.push(pin);
    this.sound.tick();
    this.refresh();
  }

  pinClicked(pin) {
    if (this.phase !== 'aim' || pin < 0) return;
    const at = this.selection.indexOf(pin);
    if (at >= 0) this.selection.splice(at, 1);
    else this.selection.push(pin);
    this.sound.tick();
    this.refresh();
  }

  undo() {
    if (this.phase !== 'aim') return;
    this.selection.pop();
    this.refresh();
  }

  shuffle() {
    if (this.phase !== 'aim') return;
    this.you.shuffleStanding(this.shuffleRng);
    this.selection = [];
    this.view.shuffleTo(this.you.letters, this.clock());
    this.refresh();
  }

  coach() {
    if (this.phase !== 'aim') return;
    if (this.tipsLeft <= 0) {
      setFeedback(this.ui.feedback, 'The coach is out of tips tonight. You are on your own.', 'bad');
      return;
    }
    const standing = this.you.standingLetters();
    let word = null;
    let say = '';
    if (this.you.fullRack) {
      const line = proSpareLine(linesFor(this.dict, standing), this.you.rack.strikeWord, this.dict);
      if (line) {
        word = line.first;
        say = `Coach: “Roll ${line.first.toUpperCase()}. What it leaves can be spared.”`;
      } else {
        word = this.you.rack.strikeWord.slice(0, 3);
        say = `Coach: “The strike word starts ${word.toUpperCase()}…”`;
      }
    } else {
      const spares = this.dict.houseAnagramsOf(standing);
      const best = houseWordsIn(this.dict, standing, 1)[0];
      if (spares.length) {
        word = spares[0].slice(0, Math.ceil(spares[0].length / 2));
        say = `Coach: “The spare starts ${word.toUpperCase()}…”`;
      } else if (best) {
        word = best;
        say = `Coach: “That’s a split. ${best.toUpperCase()} takes the most pins.”`;
      }
    }
    if (!word) {
      setFeedback(this.ui.feedback, 'Coach shrugs: nothing to save. Throw a gutter ball with Esc.', 'bad');
      return;
    }
    this.tipsLeft--;
    this.selection = this.you.pinsFor(word) || [];
    this.refresh();
    setFeedback(this.ui.feedback, say, 'big');
  }

  async roll() {
    if (this.phase !== 'aim') return;
    const word = this.spelled.join('');
    if (!word) {
      setFeedback(this.ui.feedback, 'Spell a word first: type letters or click the pins.', 'bad');
      return;
    }
    if (!this.dict.accepts(word)) {
      this.view.refuse(this.clock());
      this.sound.refuse();
      showBanner(this.ui.banner, 'refuse', `${word.toUpperCase()}?`, 'NOT IN THE BOOK');
      renderWordTray(this.ui.tray, { letters: this.spelled, bad: true });
      setFeedback(this.ui.feedback, `${word.toUpperCase()} isn't in the word book. Undo and try another. It costs no ball or points.`, 'bad');
      return;
    }
    await this.throwBall(this.selection.slice(), word);
  }

  async gutter() {
    if (this.phase !== 'aim') return;
    await this.throwBall([], '');
  }

  /** Enter: roll while aiming, move on from a frame reveal, bowl again from the final card. */
  enter() {
    if (this.phase === 'aim') this.roll();
    else if (this.phase === 'reveal') this.next();
    else if (this.phase === 'over') this.hooks.onAgain();
  }

  // ----- a ball, a frame, a game -----

  async throwBall(pins, word) {
    this.phase = 'rolling';
    const result = this.you.roll(pins, word);
    this.selection = [];
    if (word.length > this.stats.longest.length) this.stats.longest = word;
    if (result.strike) this.stats.strikes++;
    if (result.spare) this.stats.spares++;
    this.sound.roll();
    this.sound.crash(pins.length);
    const landed = this.view.rollBall(pins, this.clock(), { strike: result.strike });
    this.refresh();
    setTimeout(() => this.callBall(result), 640);
    await landed;
    this.afterBall(result);
  }

  callBall(result) {
    const word = result.word.toUpperCase();
    const leave = this.you.standingLetters();
    if (result.strike) {
      this.sound.strike();
      showBanner(this.ui.banner, 'strike', 'STRIKE!', `${word} TAKES ALL TEN`);
      setFeedback(this.ui.feedback, `${word}: all ten pins in one word.`, 'big');
    } else if (result.spare) {
      this.sound.spare();
      showBanner(this.ui.banner, 'spare', 'SPARE!', `${word} CLEARS THE LEAVE`);
      setFeedback(this.ui.feedback, `${word} picks up every pin left. Spare!`, 'good');
    } else if (result.pins === 0) {
      showBanner(this.ui.banner, 'gutter', 'GUTTER', 'NO PINS');
      setFeedback(this.ui.feedback, 'Gutter ball. Nothing down.', 'bad');
    } else if (!result.frameOver && !result.rerack && readLeave(this.dict, leave).verdict === 'split') {
      showBanner(this.ui.banner, 'split', 'SPLIT!', `${result.pins} PINS · NO WORD CLEARS ${upper(leave)}`);
      setFeedback(this.ui.feedback, `${word} drops ${result.pins}, but no word uses all of ${upper(leave)}. Take what you can.`, 'bad');
    } else {
      showBanner(this.ui.banner, 'pins', `${result.pins} PIN${result.pins === 1 ? '' : 'S'}`, word);
      setFeedback(this.ui.feedback, result.frameOver
        ? `${word} takes ${result.pins}. ${leave.length} left standing.`
        : `${word} drops ${result.pins}. The leave ${upper(leave)} can be spared: find the word!`, result.frameOver ? '' : 'good');
    }
  }

  afterBall(result) {
    if (result.frameOver) {
      this.finishFrame(result);
      return;
    }
    this.you.advance(result);
    if (result.rerack) this.view.rerackPins(this.you.letters, this.clock());
    else this.view.returnBall();
    this.phase = 'aim';
    this.refresh();
  }

  finishFrame(result) {
    const f = this.you.frameIndex;
    const tenth = f === FRAMES - 1;
    const strikeWord = this.racks[f].strikeWord;
    this.pending = result;
    this.revealed = f + 1;
    this.phase = 'reveal';
    this.refresh();
    showFrameReveal(this.ui.overlay, {
      number: f + 1,
      strikeWord,
      proLine: proSpareLine(linesFor(this.dict, Array.from(strikeWord)), strikeWord, this.dict),
      you: { words: this.you.words[f], marks: frameMarks(this.you.frames[f], tenth) },
      rival: { name: this.rival.short, color: this.rival.color, words: this.them.words[f], marks: frameMarks(this.them.frames[f], tenth) },
      last: tenth,
    }, () => this.next());
  }

  next() {
    if (this.phase !== 'reveal') return;
    hideOverlay(this.ui.overlay);
    clearBanner(this.ui.banner);
    this.you.advance(this.pending);
    if (this.you.over) {
      this.finishGame();
      return;
    }
    this.view.rerackPins(this.you.letters, this.clock());
    this.phase = 'aim';
    this.refresh();
    setFeedback(this.ui.feedback, `Frame ${this.you.frameIndex + 1}: fresh rack. ${TIPS[this.you.frameIndex % TIPS.length]}`);
  }

  finishGame() {
    this.phase = 'over';
    const youTotal = knownTotal(scoreGame(this.you.frames));
    const rivalTotal = knownTotal(scoreGame(this.them.frames));
    const unlocked = this.progress ? recordGame(this.progress, this.rivalIndex, youTotal, rivalTotal) : null;
    const text = shareText({ laneLabel: this.laneLabel, youFrames: this.you.frames, rival: this.rival, rivalTotal });
    if (youTotal > rivalTotal) this.sound.strike();
    this.refresh();
    showFinalCard(this.ui.overlay, {
      youTotal, rivalTotal, rival: this.rival, unlocked, shareText: text,
      youFrames: this.you.frames, rivalFrames: this.them.frames, stats: this.stats,
    }, {
      onAgain: () => this.hooks.onAgain(),
      onNext: () => this.hooks.onNextRival(),
      onMenu: () => this.hooks.onMenu(),
      onCopy: () => navigator.clipboard?.writeText(text).catch(() => {}),
    });
  }

  // ----- drawing the panels -----

  leaveReport() {
    const standing = this.you.standingLetters();
    const spelled = this.spelled;
    if (!standing.length) {
      return { title: 'THE LEAVE', sub: 'Every pin is down', leave: [], verdict: 'swept', note: 'Nothing left standing. The sweep brings a fresh rack.' };
    }
    if (this.you.fullRack) {
      if (!spelled.length) {
        return { title: 'LEAVE READ', sub: `Ball ${this.you.ball + 1} · a full rack of ten`, leave: standing, verdict: 'idle', note: 'Spell a word and I will read the pins it leaves: can one word still clear them?' };
      }
      const leave = takeOut(standing, spelled.join(''));
      const read = readLeave(this.dict, leave);
      if (read.verdict === 'clear') {
        return { title: 'LEAVE READ', sub: 'All ten pins spelled', leave: [], verdict: 'clear', note: 'Every pin in one word. If it is a word, that is a STRIKE.' };
      }
      return {
        title: 'LEAVE READ',
        sub: `Your ${spelled.length} would leave ${leave.length} standing`,
        leave,
        verdict: read.verdict,
        note: read.verdict === 'spareable' ? `One word uses all ${leave.length}. Find it on ball 2 for a SPARE.` : `No word uses all ${leave.length}. Try another first ball.`,
      };
    }
    const read = readLeave(this.dict, standing);
    const left = standing.length - spelled.length;
    let note;
    if (!spelled.length) note = read.verdict === 'spareable' ? `A word uses all ${standing.length}. Spell it for a SPARE.` : `No word uses all ${standing.length}. Take what you can.`;
    else if (left === 0) note = 'Every pin spelled. If it is a word, that is a SPARE.';
    else note = `Your word drops ${spelled.length}; ${left} would stay up.`;
    return { title: 'THE LEAVE', sub: `Ball ${this.you.ball + 1} · ${standing.length} pins standing`, leave: standing, verdict: spelled.length && left === 0 ? 'spare' : read.verdict, note };
  }

  refresh() {
    const you = this.you;
    this.view.setSelection(this.phase === 'aim' ? this.selection : []);
    renderScoreboard(this.ui.scoreboard, {
      you: { name: 'YOU', frames: you.frames },
      rival: { name: this.rival.short, color: this.rival.color, frames: this.them.frames.slice(0, this.revealed) },
      current: this.phase === 'over' ? -1 : you.frameIndex,
    });
    renderFrameCard(this.ui.frameCard, {
      laneLabel: this.laneLabel,
      frame: you.frameIndex,
      ball: Math.min(this.phase === 'aim' ? you.ball : Math.max(0, you.ball - 1), you.isTenth ? 2 : 1),
      tipsLeft: this.tipsLeft,
      tipsTotal: COACH_TIPS,
    });
    const r = this.revealed - 1;
    renderRivalCard(this.ui.rivalCard, {
      rival: this.rival,
      last: r >= 0 ? { frame: r, words: this.them.words[r], marks: frameMarks(this.them.frames[r], r === FRAMES - 1) } : null,
    });
    const rows = [];
    you.words.forEach((words, f) => {
      if (words.length) rows.push({ frame: f, words: words.map((w) => w.toUpperCase()), marks: frameMarks(you.frames[f], f === FRAMES - 1) });
    });
    renderWordLog(this.ui.wordLog, rows);
    renderWordTray(this.ui.tray, { letters: this.spelled });
    renderLeaveRead(this.ui.leaveRead, this.leaveReport());
  }
}
