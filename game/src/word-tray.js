// The word tray under the lane: the letters spelled so far as tiles, and how many pins they would knock down.

export function renderWordTray(el, { letters, bad = false }) {
  if (!letters.length) {
    el.innerHTML = '<span class="tray-placeholder">Type a word, or click the pins</span>';
    return;
  }
  const tiles = letters.map((ch) => `<span class="tile${bad ? ' bad' : ''}">${ch.toUpperCase()}</span>`).join('');
  el.innerHTML = `${tiles}<span class="tray-count">${letters.length} PIN${letters.length === 1 ? '' : 'S'}</span>`;
}

/** The one-line commentary beneath the tray. tone: '', 'good', 'bad' or 'big'. */
export function setFeedback(el, text, tone = '') {
  el.textContent = text;
  el.className = `feedback${tone ? ' ' + tone : ''}`;
}
