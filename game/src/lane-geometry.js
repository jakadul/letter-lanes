// Where things sit on the lane canvas: its size, the lane's edges in perspective, the ten pin spots
// and the ball's home. Units are stage pixels; the canvas is drawn at a higher resolution.

import { PIN_ROWS } from './config.js';

export const LANE_W = 640;
export const LANE_H = 490;
export const CENTER_X = 320;
export const LANE_TOP_Y = 46; // where the lane meets the pit
export const DECK_END_Y = 392; // where the pin deck meets the lane boards
export const HALF_FAR = 200; // half the lane's width at the pit
export const HALF_NEAR = 262; // half its width at the bottom edge
export const BALL_HOME = { x: CENTER_X, y: 438, r: 38 };
export const BALL_END_Y = 118; // the ball disappears into the pit here

const ROW_Y = [176, 238, 300, 362];
const ROW_SCALE = [0.86, 0.9, 0.95, 1];
const PIN_GAP = 108;

/** Each pin's spot: x, y of the middle of its base, and its perspective scale. */
export const PIN_SPOTS = (() => {
  const spots = [];
  PIN_ROWS.forEach((row, r) => {
    row.forEach((pin, k) => {
      spots[pin] = { x: CENTER_X + (k - (row.length - 1) / 2) * PIN_GAP * ROW_SCALE[r], y: ROW_Y[r], scale: ROW_SCALE[r] };
    });
  });
  return spots;
})();

/** Pins in drawing order: back row first, so nearer pins overlap farther ones. */
export const PIN_DRAW_ORDER = PIN_ROWS.flat();

/** Half the lane's width at a given height on the canvas. */
export function halfWidthAt(y) {
  return HALF_FAR + ((HALF_NEAR - HALF_FAR) * (y - LANE_TOP_Y)) / (LANE_H - LANE_TOP_Y);
}
