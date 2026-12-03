// Keyboard, mouse and touch: letters spell, Enter rolls, Backspace undoes, Space shuffles, Tab asks the coach,
// Escape throws a gutter ball, and clicking a pin spells (or un-spells) its letter.

import { LANE_W, LANE_H } from './lane-geometry.js';

/** actions: { letter, enter, undo, shuffle, coach, gutter, pin(x, y), mute, wake } */
export function bindControls({ canvas, bar, actions }) {
  window.addEventListener('keydown', (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    actions.wake();
    const key = event.key;
    if (/^[a-zA-Z]$/.test(key)) actions.letter(key.toLowerCase());
    else if (key === 'Enter') actions.enter();
    else if (key === 'Backspace') actions.undo();
    else if (key === ' ') actions.shuffle();
    else if (key === 'Tab') actions.coach();
    else if (key === 'Escape') actions.gutter();
    else return;
    event.preventDefault();
  });

  canvas.addEventListener('pointerdown', (event) => {
    actions.wake();
    const box = canvas.getBoundingClientRect();
    actions.pin(((event.clientX - box.left) * LANE_W) / box.width, ((event.clientY - box.top) * LANE_H) / box.height);
  });

  const byButton = { roll: 'enter', undo: 'undo', shuffle: 'shuffle', coach: 'coach', gutter: 'gutter', mute: 'mute' };
  bar.querySelectorAll('[data-action]').forEach((button) => {
    button.addEventListener('click', () => {
      actions.wake();
      const name = byButton[button.dataset.action];
      if (name) actions[name](button);
      button.blur();
    });
  });
}
