// Tonight's opponent: who they are, their league average, and what they rolled in their latest frame.

export function rivalBadge(rival) {
  return `<div class="rc-badge" style="background:${rival.color};color:${rival.color}"><span style="color:#160b2c">${rival.initials}</span></div>`;
}

/** last: { frame, words, marks } for the rival's latest revealed frame, or null before the first. */
export function renderRivalCard(el, { rival, last }) {
  const lastLine = last
    ? `Frame ${last.frame + 1}: ${last.words.map((w) => (w ? `<span class="word">${w.toUpperCase()}</span>` : 'gutter')).join(' · ')} &nbsp;<b>${last.marks.join(' ')}</b>`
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
