// Fit the fixed 1280x800 stage into any window, centred, keeping its shape.

import { STAGE_WIDTH, STAGE_HEIGHT } from './config.js';

export function fitStage(stage) {
  const fit = () => {
    const scale = Math.min(window.innerWidth / STAGE_WIDTH, window.innerHeight / STAGE_HEIGHT);
    const x = (window.innerWidth - STAGE_WIDTH * scale) / 2;
    const y = (window.innerHeight - STAGE_HEIGHT * scale) / 2;
    stage.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
  };
  window.addEventListener('resize', fit);
  fit();
}
