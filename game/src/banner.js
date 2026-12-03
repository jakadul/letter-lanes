// The big neon call over the lane after each ball: STRIKE!, SPARE!, 7 PINS, SPLIT, GUTTER, or a refused word.

export function showBanner(el, kind, text, sub = '', { hold = false } = {}) {
  el.className = 'banner';
  void el.offsetWidth; // restart the pop animation
  el.innerHTML = `${text}${sub ? `<small>${sub}</small>` : ''}`;
  el.className = `banner ${kind} ${hold ? 'hold' : 'show'}`;
}

export function clearBanner(el) {
  el.className = 'banner';
  el.innerHTML = '';
}
