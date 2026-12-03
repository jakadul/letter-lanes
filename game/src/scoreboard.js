// The overhead scoreboard: ten frames for you and your rival, marks in the small boxes, running totals beneath.

import { FRAMES } from './config.js';
import { scoreGame, knownTotal } from './scoring.js';

function ballBox(mark) {
  const kind = mark === 'X' ? ' strike' : mark === '/' ? ' spare' : mark === '-' ? ' miss' : '';
  return `<span class="sb-ball${kind}">${mark || ''}</span>`;
}

function frameCell(scored, f, isNow) {
  const tenth = f === FRAMES - 1;
  const marks = scored ? scored.marks.slice() : [];
  if (!tenth && marks[0] === 'X') marks.unshift(''); // a strike goes in the right-hand box, as on paper
  const boxes = Array.from({ length: tenth ? 3 : 2 }, (_, i) => ballBox(marks[i])).join('');
  const total = scored && scored.total !== null ? scored.total : '';
  return `<div class="sb-frame${isNow ? ' now' : ''}"><div class="sb-balls">${boxes}</div><div class="sb-total">${total}</div></div>`;
}

/**
 * you / rival: { name, color, frames } where frames are pins per ball per frame
 * (only the rival frames already revealed). current: the frame you are bowling, or -1.
 */
export function renderScoreboard(el, { you, rival, current }) {
  const head = ['<div class="sb-head"></div>'];
  for (let f = 0; f < FRAMES; f++) head.push(`<div class="sb-head${f === current ? ' now' : ''}">${f + 1}</div>`);
  head.push('<div class="sb-head">TOTAL</div>');
  const rows = [you, rival].map((bowler, i) => {
    const scored = scoreGame(bowler.frames);
    const cls = i === 0 ? 'you' : 'rival';
    const dot = bowler.color ? `<span class="dot" style="background:${bowler.color};color:${bowler.color}"></span>` : '';
    const cells = [];
    for (let f = 0; f < FRAMES; f++) cells.push(frameCell(scored[f], f, i === 0 && f === current));
    return `<div class="sb-name ${cls}">${dot}<span>${bowler.name}</span></div>${cells.join('')}<div class="sb-sum ${cls}">${knownTotal(scored)}</div>`;
  });
  el.innerHTML = `<div class="sb-grid">${head.join('')}${rows.join('')}</div>`;
}
