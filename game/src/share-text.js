// The result to paste in a group chat: lane, score, rival, and the scoreboard marks, no words given away.

import { scoreGame, knownTotal } from './scoring.js';

export function shareText({ laneLabel, youFrames, rival, rivalTotal }) {
  const scored = scoreGame(youFrames);
  const total = knownTotal(scored);
  const verdict = total > rivalTotal ? 'beat' : total === rivalTotal ? 'tied' : 'lost to';
  const marks = scored.map((f) => f.marks.join('')).join(' | ');
  return `Letter Lanes · ${laneLabel}\n${total} pins, ${verdict} ${rival.name} (${rivalTotal})\n| ${marks} |`;
}
