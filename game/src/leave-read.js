// The leave read: which pins a word would leave standing, and whether one word could still clear them.

const VERDICTS = {
  spareable: 'SPAREABLE ✓',
  split: 'SPLIT ✗',
  clear: 'STRIKE LINE ✕',
  spare: 'SPARE LINE /',
  swept: 'DECK CLEAR ✓',
  idle: 'WAITING FOR A WORD',
};

/** read: { title, sub, leave: letters, verdict: key of VERDICTS, note } */
export function renderLeaveRead(el, read) {
  const pins = read.leave.map((ch) => `<span class="lr-pin">${ch.toUpperCase()}</span>`).join('');
  el.innerHTML = `
    <h2>${read.title}</h2>
    <div class="lr-sub">${read.sub}</div>
    <div class="lr-pins${read.leave.length > 7 ? ' many' : ''}">${pins}</div>
    <div class="lr-verdict ${read.verdict === 'spare' || read.verdict === 'swept' ? 'clear' : read.verdict}">${VERDICTS[read.verdict]}</div>
    <div class="lr-note">${read.note}</div>`;
}
