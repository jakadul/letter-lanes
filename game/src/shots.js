// Screenshot scenes for the bounty page, staged from real game states: ?shot=cover|strike|reveal|final|title.
// Each scene rolls scripted words through the real rules, freezes the lane at one moment, and then raises
// window.__shotReady for the capture tool.

import { makeRng, seedFromText } from './random.js';
import { rackFromWord } from './racks.js';
import { showBanner } from './banner.js';
import { setFeedback } from './word-tray.js';

const RACK_WORDS = ['lighthouse', 'snowflakes', 'chocolates', 'playground', 'basketball', 'skateboard', 'watermelon', 'sunflowers', 'dictionary', 'toothbrush', 'earthquake', 'headphones'];
const SCRIPT = [['lighthouse'], ['snow', 'flakes'], ['locates', 'oh'], ['ground', 'play'], ['basket', 'ball'], ['skateboard'], ['melon', 'water'], ['flowers', 'sun'], ['diary', 'tonic'], ['toothbrush', 'earthquake', 'phones']];
const MARGE = 2;

function setUp(match) {
  const rng = makeRng(seedFromText('letter-lanes-shots'));
  const racks = RACK_WORDS.map((word) => rackFromWord(word, rng));
  const progress = { unlocked: MARGE, beaten: new Set(['dot', 'gus']), best: 0, lastRival: MARGE };
  match.start({ seedText: 'shot', laneLabel: 'Daily lane #3', rivalIndex: MARGE, progress, racks });
}

/** Roll a word through the real rules without animation, as if you had bowled it. */
function bowlWord(match, word) {
  const result = match.you.roll(match.you.pinsFor(word), word);
  if (result.strike) match.stats.strikes++;
  if (result.spare) match.stats.spares++;
  if (word.length > match.stats.longest.length) match.stats.longest = word;
  return result;
}

function bowlFrames(match, frames) {
  for (const words of frames) {
    for (const word of words) {
      const result = bowlWord(match, word);
      if (result.frameOver) match.revealed = match.you.frameIndex + 1;
      match.you.advance(result);
    }
  }
  match.view.setPins(match.you.letters, match.you.standing);
}

// Each scene sets the game up and returns the moments (seconds) to draw the lane at, last one kept.
const SCENES = {
  cover(match) {
    bowlFrames(match, SCRIPT.slice(0, 3));
    match.selection = match.you.pinsFor('ground');
    match.refresh();
    // The cover tells one round, not a feature tour: keep the current scoreboard, lane, rules and
    // leave read; hide the rival bio and play history that compete with the action in this shot.
    match.ui.rivalCard.style.display = 'none';
    match.ui.wordLog.style.display = 'none';
    match.ui.frameCard.innerHTML = '<div class="shot-turn">FRAME 4 <span>·</span> BALL 1</div>';
    match.ui.leaveRead.style.display = 'none';
    match.view.snapAim();
    const leave = match.you.standingPins()
      .filter((pin) => !match.selection.includes(pin))
      .map((pin) => match.you.letters[pin]);
    setFeedback(match.ui.feedback, `GROUND knocks 6 \u00b7 leaves ${leave.join(' ').toUpperCase()} \u00b7 Enter to roll`, 'good');
    // The line under the lane tells the whole frame in one read: the word, the pins it drops, the leave
    // and the real word that leave spells, then the ball-2 outcome. The leave's word comes from the book,
    // so this sentence cannot drift away from the pins actually standing on screen.
    // Prefer a common word over an obscure Scrabble-only anagram: the line is read by a judge, and
    // PALY reads as a typo next to PLAY even though the book accepts both.
    const spare =
      match.dict.houseAnagramsOf(leave).find((word) => word.length > 1) ||
      match.dict.anagramsOf(leave).find((word) => word.length > 1);
    const leaveWord = spare ? ` spells ${spare.toUpperCase()}` : '';
    setFeedback(
      match.ui.feedback,
      `GROUND knocks 6 \u2192 leave ${leave.join('').toUpperCase()}${leaveWord} \u2192 ` +
        `ball 2 = ${spare ? 'SPARE' : 'SPLIT'}`,
      spare ? 'good' : 'bad',
    );
    return [1];
  },

  strike(match) {
    bowlFrames(match, SCRIPT.slice(0, 5));
    const pins = match.you.pinsFor('skateboard');
    bowlWord(match, 'skateboard');
    match.phase = 'rolling';
    match.view.rollBall(pins, 0, { strike: true });
    match.refresh();
    showBanner(match.ui.banner, 'strike', 'STRIKE!', 'SKATEBOARD TAKES ALL TEN', { hold: true });
    setFeedback(match.ui.feedback, 'SKATEBOARD: all ten pins in one word.', 'big');
    const { firstHit, hits } = match.view.roll;
    const lastHit = Math.max(...hits.map((h) => h.at));
    return [firstHit, (firstHit + lastHit) / 2, lastHit + 0.04];
  },

  reveal(match) {
    bowlFrames(match, SCRIPT.slice(0, 6));
    match.you.advance(bowlWord(match, 'melon'));
    const spare = bowlWord(match, 'water');
    match.view.setPins(match.you.letters, match.you.standing);
    setFeedback(match.ui.feedback, 'WATER picks up every pin left. Spare!', 'good');
    match.finishFrame(spare);
    return [1];
  },

  final(match) {
    bowlFrames(match, SCRIPT);
    match.revealed = 10;
    match.finishGame();
    return [1];
  },

  title(match, openTitle) {
    bowlFrames(match, SCRIPT.slice(0, 3));
    openTitle();
    return [1];
  },
};

export async function stageShot(name, match, openTitle) {
  setUp(match);
  const moments = (SCENES[name] || SCENES.cover)(match, openTitle);
  await document.fonts.ready;
  for (const t of moments) match.view.render(t);
  window.__shotReady = true;
}
