// The title screen: the neon sign, the two ways to bowl, and the league ladder of rivals to pick from.

import { LEAGUE } from './league-roster.js';
import { rivalBadge } from './rival-card.js';

/** progress: { unlocked, beaten: Set of rival ids }. Calls onStart({ mode, rivalIndex }) when a lane is chosen. */
export function showTitle(overlay, { dailyNumber, progress, chosen, onStart }) {
  let pick = Math.min(chosen, progress.unlocked);
  const rungs = () => LEAGUE.map((rival, i) => {
    const locked = i > progress.unlocked;
    const status = progress.beaten.has(rival.id) ? 'BEATEN ✓' : locked ? 'LOCKED' : i === progress.unlocked ? 'NEXT UP' : 'OPEN';
    return `<div class="rung${i === pick ? ' chosen' : ''}${locked ? ' locked' : ''}" data-rung="${i}">
      ${rivalBadge(rival)}
      <div class="rc-name">${rival.name}</div>
      <div class="rc-nick">“${rival.nickname}” · avg ${rival.average}</div>
      <div class="status">${status}</div>
    </div>`;
  }).join('');

  const draw = () => {
    overlay.className = 'overlay open dim';
    overlay.innerHTML = `
      <div class="title">
        <div class="big-script">Letter</div>
        <div class="big-block">LANES</div>
        <div class="tagline">Word bowling: <b>spell a word with the pin letters</b> and every pin you spell falls.</div>
        <div class="modes">
          <button class="btn" data-mode="daily">Bowl today’s lane #${dailyNumber} <kbd>Enter</kbd></button>
          <button class="btn alt" data-mode="open">Open bowling</button>
        </div>
        <div class="ladder-head">THURSDAY LEAGUE · PICK YOUR RIVAL</div>
        <div class="ladder">${rungs()}</div>
        <div class="how">Strike: all ten letters in one word. Spare: the whole leave in your second word. Beat a rival to unlock the next.</div>
      </div>`;
    overlay.querySelectorAll('[data-rung]').forEach((card) => {
      card.addEventListener('click', () => {
        const i = Number(card.dataset.rung);
        if (i <= progress.unlocked) {
          pick = i;
          draw();
        }
      });
    });
    overlay.querySelectorAll('[data-mode]').forEach((button) => {
      button.addEventListener('click', () => onStart({ mode: button.dataset.mode, rivalIndex: pick }));
    });
  };
  draw();
  return { start: (mode) => onStart({ mode, rivalIndex: pick }) };
}
