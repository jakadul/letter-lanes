// Boot: fit the stage, read the book, set up the lane and the panels, then open the title screen
// (or stage a screenshot scene when the address asks for one with ?shot=).

import { fitStage } from './stage-fit.js';
import { Dictionary } from './dictionary.js';
import { LaneView } from './lane-view.js';
import { AlleySound } from './alley-sound.js';
import { Match } from './match.js';
import { bindControls } from './controls.js';
import { showTitle } from './title-screen.js';
import { loadProgress } from './league-progress.js';
import { dailyNumber, laneSeed } from './daily-lane.js';
import { LEAGUE } from './league-roster.js';
import { makeRng } from './random.js';
import { stageShot } from './shots.js';

const byId = (id) => document.getElementById(id);

async function boot() {
  const stage = byId('stage');
  fitStage(stage);
  await Promise.all(['34px Bungee', '20px Righteous', '20px Nunito', '40px Pacifico'].map((font) => document.fonts.load(font)));
  await new Promise((resolve) => setTimeout(resolve, 30)); // let "Racking the pins" show while the book loads

  const shot = new URLSearchParams(location.search).get('shot');
  const dict = new Dictionary();
  const view = new LaneView(byId('lane'), shot ? makeRng(5).next : Math.random);
  const sound = new AlleySound();
  const ui = {
    scoreboard: byId('scoreboard'),
    frameCard: byId('frame-card'),
    rivalCard: byId('rival-card'),
    wordLog: byId('word-log'),
    leaveRead: byId('leave-read'),
    tray: byId('word-tray'),
    feedback: byId('feedback'),
    banner: byId('banner'),
    overlay: byId('overlay'),
  };
  const clock = () => performance.now() / 1000;
  const progress = loadProgress();
  const today = dailyNumber();
  let current = { mode: 'daily', rivalIndex: progress.unlocked };
  let onTitle = false;
  let title = null;

  const play = ({ mode, rivalIndex }) => {
    const number = mode === 'daily' ? today : 1 + Math.floor(Math.random() * 99999);
    current = { mode, rivalIndex };
    onTitle = false;
    match.start({
      seedText: laneSeed(mode, number),
      laneLabel: mode === 'daily' ? `Daily lane #${today}` : `Open bowling #${number}`,
      rivalIndex,
      progress,
    });
  };

  const openTitle = () => {
    onTitle = true;
    title = showTitle(ui.overlay, { dailyNumber: today, progress, chosen: current.rivalIndex, onStart: play });
  };

  const match = new Match({
    dict, view, ui, sound, clock,
    hooks: {
      onAgain: () => play(current),
      onNextRival: () => play({ ...current, rivalIndex: Math.min(progress.unlocked, current.rivalIndex + 1, LEAGUE.length - 1) }),
      onMenu: openTitle,
    },
  });

  byId('loading').classList.add('done');

  if (shot) {
    await stageShot(shot, match, openTitle);
    return;
  }

  // The daily lane racks behind the title, so the alley is alive from the first frame.
  play(current);
  openTitle();

  const inGame = (fn) => (...args) => {
    if (!onTitle) fn(...args);
  };
  bindControls({
    canvas: byId('lane'),
    bar: byId('controls'),
    actions: {
      wake: () => sound.wake(),
      letter: inGame((ch) => match.letter(ch)),
      enter: () => (onTitle ? title.start('daily') : match.enter()),
      undo: inGame(() => match.undo()),
      shuffle: inGame(() => match.shuffle()),
      coach: inGame(() => match.coach()),
      gutter: inGame(() => match.gutter()),
      pin: inGame((x, y) => match.pinClicked(view.pinAt(x, y))),
      mute: (button) => button?.classList.toggle('off', sound.toggle()),
    },
  });

  const frame = () => {
    view.render(clock());
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

boot();
