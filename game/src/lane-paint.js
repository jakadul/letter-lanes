// The lane itself, painted once onto an offscreen canvas: maple boards in perspective, gutters, the pin
// deck and its spots, the target arrows, and the pit under a row of marquee bulbs.

import { LANE_W, LANE_H, CENTER_X, LANE_TOP_Y, DECK_END_Y, HALF_FAR, HALF_NEAR, PIN_SPOTS, halfWidthAt } from './lane-geometry.js';
import { makeRng } from './random.js';

const BOARDS = 39;

function laneX(u, y) {
  const half = halfWidthAt(y);
  return CENTER_X - half + u * 2 * half;
}

function laneShape(ctx, fromY = LANE_TOP_Y, toY = LANE_H) {
  ctx.beginPath();
  ctx.moveTo(laneX(0, fromY), fromY);
  ctx.lineTo(laneX(1, fromY), fromY);
  ctx.lineTo(laneX(1, toY), toY);
  ctx.lineTo(laneX(0, toY), toY);
  ctx.closePath();
}

export function paintLane(ratio) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(LANE_W * ratio);
  canvas.height = Math.round(LANE_H * ratio);
  const ctx = canvas.getContext('2d');
  ctx.scale(ratio, ratio);
  const rng = makeRng(7);

  const room = ctx.createLinearGradient(0, 0, 0, LANE_H);
  room.addColorStop(0, '#0a0617');
  room.addColorStop(1, '#1b1036');
  ctx.fillStyle = room;
  ctx.fillRect(0, 0, LANE_W, LANE_H);

  // Gutters, then a neon strip along the capping beyond them.
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(CENTER_X + side * HALF_FAR, LANE_TOP_Y);
    ctx.lineTo(CENTER_X + side * (HALF_FAR + 20), LANE_TOP_Y);
    ctx.lineTo(CENTER_X + side * (HALF_NEAR + 28), LANE_H);
    ctx.lineTo(CENTER_X + side * HALF_NEAR, LANE_H);
    ctx.closePath();
    const gutter = ctx.createLinearGradient(CENTER_X + side * HALF_NEAR, 0, CENTER_X + side * (HALF_NEAR + 28), 0);
    gutter.addColorStop(0, '#0d0720');
    gutter.addColorStop(0.55, '#3a2b66');
    gutter.addColorStop(1, '#120a26');
    ctx.fillStyle = gutter;
    ctx.fill();
    ctx.strokeStyle = side < 0 ? 'rgba(255, 62, 165, 0.85)' : 'rgba(41, 231, 255, 0.85)';
    ctx.shadowColor = ctx.strokeStyle;
    ctx.shadowBlur = 12;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(CENTER_X + side * (HALF_FAR + 26), LANE_TOP_Y);
    ctx.lineTo(CENTER_X + side * (HALF_NEAR + 36), LANE_H);
    ctx.stroke();
    ctx.shadowBlur = 0;
  }

  // Maple boards with a little grain each.
  for (let b = 0; b < BOARDS; b++) {
    const u0 = b / BOARDS;
    const u1 = (b + 1) / BOARDS;
    ctx.beginPath();
    ctx.moveTo(laneX(u0, LANE_TOP_Y), LANE_TOP_Y);
    ctx.lineTo(laneX(u1, LANE_TOP_Y), LANE_TOP_Y);
    ctx.lineTo(laneX(u1, LANE_H), LANE_H);
    ctx.lineTo(laneX(u0, LANE_H), LANE_H);
    ctx.closePath();
    ctx.fillStyle = `hsl(${29 + 7 * rng.next()}, ${60 + 12 * rng.next()}%, ${55 + 9 * rng.next()}%)`;
    ctx.fill();
    ctx.strokeStyle = 'rgba(96, 52, 18, 0.28)';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(laneX(u0, LANE_TOP_Y), LANE_TOP_Y);
    ctx.lineTo(laneX(u0, LANE_H), LANE_H);
    ctx.stroke();
    for (let k = 0; k < 4; k++) {
      const u = u0 + (u1 - u0) * (0.2 + 0.6 * rng.next());
      const y0 = LANE_TOP_Y + (LANE_H - LANE_TOP_Y) * rng.next();
      const y1 = Math.min(LANE_H, y0 + 30 + 120 * rng.next());
      ctx.strokeStyle = `rgba(110, 58, 20, ${0.1 + 0.12 * rng.next()})`;
      ctx.beginPath();
      ctx.moveTo(laneX(u, y0), y0);
      ctx.lineTo(laneX(u, y1), y1);
      ctx.stroke();
    }
  }

  // The pin deck is a lighter, harder maple; a seam marks where the boards begin.
  laneShape(ctx, LANE_TOP_Y, DECK_END_Y);
  ctx.fillStyle = 'rgba(255, 240, 210, 0.12)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(96, 52, 18, 0.45)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(laneX(0, DECK_END_Y), DECK_END_Y);
  ctx.lineTo(laneX(1, DECK_END_Y), DECK_END_Y);
  ctx.stroke();

  // Oil sheen and the neon of the pit reflected down the lane.
  laneShape(ctx);
  const sheen = ctx.createLinearGradient(CENTER_X - HALF_NEAR, 0, CENTER_X + HALF_NEAR, 0);
  sheen.addColorStop(0, 'rgba(255, 255, 255, 0)');
  sheen.addColorStop(0.3, 'rgba(255, 255, 255, 0.17)');
  sheen.addColorStop(0.42, 'rgba(255, 255, 255, 0.03)');
  sheen.addColorStop(0.64, 'rgba(255, 255, 255, 0.12)');
  sheen.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = sheen;
  ctx.fill();
  const glow = ctx.createLinearGradient(0, LANE_TOP_Y, 0, LANE_TOP_Y + 150);
  glow.addColorStop(0, 'rgba(255, 62, 165, 0.42)');
  glow.addColorStop(1, 'rgba(255, 62, 165, 0)');
  ctx.fillStyle = glow;
  ctx.fill();

  for (const spot of PIN_SPOTS) {
    ctx.fillStyle = 'rgba(92, 44, 16, 0.4)';
    ctx.beginPath();
    ctx.ellipse(spot.x, spot.y, 11 * spot.scale, 4.5 * spot.scale, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Seven target arrows, as on a real lane.
  for (let k = -3; k <= 3; k++) {
    const y = 414;
    const x = CENTER_X + k * halfWidthAt(y) * 0.27;
    ctx.fillStyle = 'rgba(84, 30, 24, 0.6)';
    ctx.beginPath();
    ctx.moveTo(x, y - 14);
    ctx.lineTo(x + 6, y + 6);
    ctx.lineTo(x - 6, y + 6);
    ctx.closePath();
    ctx.fill();
  }

  // The pit, with marquee bulbs along its lip.
  const pit = ctx.createLinearGradient(0, 0, 0, LANE_TOP_Y);
  pit.addColorStop(0, '#040209');
  pit.addColorStop(1, '#160c2b');
  ctx.fillStyle = pit;
  ctx.fillRect(0, 0, LANE_W, LANE_TOP_Y);
  for (let k = 0; k < 21; k++) {
    const x = 24 + k * 29.6;
    ctx.fillStyle = k % 2 ? '#ffd23f' : '#ff3ea5';
    ctx.shadowColor = ctx.fillStyle;
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(x, LANE_TOP_Y - 9, 3.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.shadowBlur = 0;
  ctx.font = '18px Bungee, Impact, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#29e7ff';
  ctx.shadowColor = '#29e7ff';
  ctx.shadowBlur = 12;
  ctx.fillText('LANE 7', CENTER_X, 16);
  ctx.shadowBlur = 0;

  const vignette = ctx.createRadialGradient(CENTER_X, LANE_H * 0.55, LANE_H * 0.35, CENTER_X, LANE_H * 0.55, LANE_H * 0.95);
  vignette.addColorStop(0, 'rgba(10, 4, 24, 0)');
  vignette.addColorStop(1, 'rgba(10, 4, 24, 0.55)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, LANE_W, LANE_H);
  return canvas;
}
