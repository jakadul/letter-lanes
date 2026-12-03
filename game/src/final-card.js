// The final card: who won the night, both scorecards, your stats, what you unlocked, and a result to share.

import { renderScoreboard } from './scoreboard.js';

/**
 * result: { youTotal, rivalTotal, rival, youFrames, rivalFrames, stats: { strikes, spares, longest }, unlocked, shareText }
 * actions: { onAgain, onNext, onMenu, onCopy }
 */
export function showFinalCard(overlay, result, actions) {
  const won = result.youTotal > result.rivalTotal;
  const tied = result.youTotal === result.rivalTotal;
  const headline = won ? 'YOU WIN THE NIGHT!' : tied ? 'DEAD EVEN!' : `${result.rival.short} TAKES IT`;
  const unlock = result.unlocked ? `New rival unlocked: ${result.unlocked.name}, “${result.unlocked.nickname}”` : won ? 'Top of the league. The machine bows.' : 'Bowl it again: same racks, new words.';
  overlay.className = 'overlay open dim';
  overlay.innerHTML = `
    <div class="final">
      <h1 class="${won ? '' : 'lost'}">${headline}</h1>
      <div class="versus">
        <div><div class="who">YOU</div><div class="score you">${result.youTotal}</div></div>
        <div class="dash">vs</div>
        <div><div class="who">${result.rival.name.toUpperCase()}</div><div class="score">${result.rivalTotal}</div></div>
      </div>
      <div class="mini-board"><div class="scoreboard" data-board></div></div>
      <div class="stats">
        <div class="stat"><div class="n">${result.stats.strikes}</div><div class="k">STRIKES</div></div>
        <div class="stat"><div class="n">${result.stats.spares}</div><div class="k">SPARES</div></div>
        <div class="stat best"><div class="n">${(result.stats.longest || '—').toUpperCase()}</div><div class="k">LONGEST WORD</div></div>
      </div>
      <div class="unlock">${unlock}</div>
      <div class="share">${result.shareText}</div>
      <div class="actions">
        <button class="btn" data-act="again">Bowl again <kbd>Enter</kbd></button>
        ${result.unlocked ? '<button class="btn alt" data-act="next">Face the next rival</button>' : ''}
        <button class="btn quiet" data-act="copy">Copy result</button>
        <button class="btn quiet" data-act="menu">League menu</button>
      </div>
    </div>`;
  renderScoreboard(overlay.querySelector('[data-board]'), {
    you: { name: 'YOU', frames: result.youFrames },
    rival: { name: result.rival.short, color: result.rival.color, frames: result.rivalFrames },
    current: -1,
  });
  const wire = { again: actions.onAgain, next: actions.onNext, copy: actions.onCopy, menu: actions.onMenu };
  overlay.querySelectorAll('[data-act]').forEach((button) => button.addEventListener('click', () => wire[button.dataset.act]()));
}
