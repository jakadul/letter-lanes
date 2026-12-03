// Tonight's opponent: who they are, their league average, and what they rolled in their latest frame.

export function rivalBadge(rival) {
  return `<div class="rc-badge" style="background:${rival.color};color:${rival.color}"><span style="color:#160b2c">${rival.initials}</span></div>`;
}

/** last: { frame, words, marks } for the rival's latest revealed frame, or null before the first. */
export function renderRivalCard(el, { rival, last }) {
  const markBox = (m) => `<span class="rc-mark${m === 'X' ? ' strike' : m === '/' ? ' spare' : ''}">${m}</span>`;
  const lastLine = last
    ? `<span class="rc-label">FRAME ${last.frame + 1}</span> ${last.words.map((w) => (w ? `<span class="word">${w.toUpperCase()}</span>` : 'gutter')).join(' · ')} ${last.marks.map(markBox).join('')}`
    : `“${rival.quote}”`;
  el.innerHTML = `
    <div class="rc-top">
      ${rivalBadge(rival)}
      <div>
        <div class="rc-name">${rival.name}</div>
        <div class="rc-nick">“${rival.nickname}”</div>
        <div class="rc-avg">League average ${rival.average}</div>
      </div>
    </div>
    <div class="rc-last">${lastLine}</div>`;
}
