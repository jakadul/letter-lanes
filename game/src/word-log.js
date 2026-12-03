// Your lines so far: the words you rolled in each frame and the marks they earned.

/** rows: [{ frame, words, marks }], oldest first. */
export function renderWordLog(el, rows) {
  const body = rows.length
    ? rows.slice(-8).map((row) => {
        const kind = row.marks.includes('X') ? ' strike' : row.marks.includes('/') ? ' spare' : '';
        const words = row.words.map((w) => w || 'gutter').join(' · ');
        const tight = row.words.length > 1 ? ' tight' : '';
        return `<div class="wl-row"><span class="wl-frame">${row.frame + 1}</span><span class="wl-words${tight}">${words}</span><span class="wl-mark${kind}">${row.marks.join(' ')}</span></div>`;
      }).join('')
    : '<div class="wl-empty">Your words land here, frame by frame.</div>';
  el.innerHTML = `<h3>YOUR LINES</h3>${body}`;
}
