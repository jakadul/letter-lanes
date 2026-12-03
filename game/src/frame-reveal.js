// The frame reveal: once a frame is bowled, the hidden strike word, a pro's spare line, and both bowlers' frames.

const tiles = (word) => Array.from(word).map((ch) => `<span class="tile">${ch.toUpperCase()}</span>`).join('');
const rolled = (words) => words.map((w) => (w ? w.toUpperCase() : 'gutter')).join(' · ');

/**
 * frame: { number, strikeWord, proLine, you: { words, marks }, rival: { name, color, words, marks }, last }
 */
export function showFrameReveal(overlay, frame, onNext) {
  overlay.className = 'overlay open';
  const pro = frame.proLine
    ? `Pro spare line: <b>${frame.proLine.first.toUpperCase()}</b> then <b>${frame.proLine.second.toUpperCase()}</b>`
    : 'No two-word spare line on this rack: strike or bust.';
  overlay.innerHTML = `
    <div class="reveal">
      <h2>FRAME ${frame.number} IN THE BOOKS</h2>
      <div class="label">THE STRIKE WORD WAS</div>
      <div class="word-tiles">${tiles(frame.strikeWord)}</div>
      <div class="pro">${pro}</div>
      <div class="frame-vs">
        <div class="side"><div class="who" style="color:var(--yellow)">YOU</div><div class="rolled">${rolled(frame.you.words)}</div><div class="marks">${frame.you.marks.join(' ')}</div></div>
        <div class="side"><div class="who" style="color:${frame.rival.color}">${frame.rival.name}</div><div class="rolled">${rolled(frame.rival.words)}</div><div class="marks">${frame.rival.marks.join(' ')}</div></div>
      </div>
      <div class="next"><button class="btn" data-next>${frame.last ? 'Final score' : 'Next frame'} <kbd>Enter</kbd></button></div>
    </div>`;
  overlay.querySelector('[data-next]').addEventListener('click', onNext);
}

export function hideOverlay(overlay) {
  overlay.className = 'overlay';
  overlay.innerHTML = '';
}
