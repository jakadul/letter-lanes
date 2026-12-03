// The frame card: the lane you are bowling, which frame and ball you are on, and the coach's tips left.

export function renderFrameCard(el, { laneLabel, frame, ball, tipsLeft, tipsTotal }) {
  const tips = Array.from({ length: tipsTotal }, (_, i) => `<span class="tip${i < tipsLeft ? '' : ' used'}"></span>`).join('');
  el.innerHTML = `
    <div class="fc-lane">${laneLabel}</div>
    <div class="fc-main">
      <div class="fc-frame"><span class="fc-label">FRAME</span><span class="fc-num">${frame + 1}</span><span class="fc-of">of 10</span></div>
      <div class="fc-ball"><span class="fc-label">BALL</span><span class="fc-num">${ball + 1}</span></div>
    </div>
    <div class="fc-tips">COACH TIPS ${tips}</div>`;
}
