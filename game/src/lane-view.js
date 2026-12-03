// The lane on screen: the painted lane, the letter pins, the ball, and the animations of a roll, a re-rack,
// a shuffle and a refused word. Time comes in from outside (in seconds), so a screenshot can freeze any moment.

import { PIN_COUNT } from './config.js';
import { LANE_W, LANE_H, CENTER_X, PIN_SPOTS, PIN_DRAW_ORDER, BALL_HOME, BALL_END_Y, DECK_END_Y, LANE_TOP_Y, halfWidthAt } from './lane-geometry.js';
import { paintLane } from './lane-paint.js';
import { drawPin, pinBelly, PIN_HEIGHT } from './pin-art.js';
import { drawBall } from './ball-art.js';
import { pinFlight, wobble } from './pin-physics.js';
import { Sparks } from './sparks.js';

const ROLL_TIME = 0.95;
const FLIGHT_TIME = 0.95;
const RERACK_TIME = 0.8;
const FLIP_TIME = 0.36;
const SHAKE_TIME = 0.42;

const ease = (p) => 1 - Math.pow(1 - p, 1.5);
const progressAtY = (y) => 1 - Math.pow(1 - (BALL_HOME.y - y) / (BALL_HOME.y - BALL_END_Y), 1 / 1.5);

export class LaneView {
  constructor(canvas, random = Math.random) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.ratio = canvas.width / LANE_W;
    this.lane = paintLane(this.ratio);
    this.sparks = new Sparks(random);
    this.letters = new Array(PIN_COUNT).fill(' ');
    this.standing = new Array(PIN_COUNT).fill(true);
    this.selected = [];
    this.aimX = CENTER_X;
    this.ballX = CENTER_X;
    this.roll = null;
    this.rerack = null;
    this.flip = null;
    this.shakeAt = -Infinity;
  }

  /** Show pins at once, without animation. */
  setPins(letters, standing) {
    this.letters = letters.slice();
    this.standing = standing.slice();
    this.roll = null;
    this.rerack = null;
    this.flip = null;
  }

  /** The pins of the word being spelled, in order; the ball lines up behind them. */
  setSelection(pins) {
    this.selected = pins.slice();
    const xs = pins.map((pin) => PIN_SPOTS[pin].x);
    const mid = xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : CENTER_X;
    this.aimX = Math.max(CENTER_X - 150, Math.min(CENTER_X + 150, mid));
  }

  snapAim() {
    this.ballX = this.aimX;
  }

  /** The standing pin under a point given in lane units, or -1. Nearer pins are tested first. */
  pinAt(x, y) {
    for (let k = PIN_DRAW_ORDER.length - 1; k >= 0; k--) {
      const pin = PIN_DRAW_ORDER[k];
      if (!this.standing[pin]) continue;
      const spot = PIN_SPOTS[pin];
      const belly = pinBelly(spot.x, spot.y, spot.scale);
      const dx = (x - belly.x) / belly.rx;
      const dy = (y - belly.y) / belly.ry;
      if (dx * dx + dy * dy <= 1) return pin;
    }
    return -1;
  }

  busy(now) {
    return Boolean((this.roll && now < this.roll.end) || (this.rerack && now < this.rerack.end));
  }

  /** Roll the ball through these pins; resolves when the last one has left the deck. No pins is a gutter ball. */
  rollBall(pins, now, { strike = false } = {}) {
    const startX = this.ballX;
    const gutter = pins.length === 0;
    const xs = pins.map((pin) => PIN_SPOTS[pin].x);
    const targetX = gutter
      ? CENTER_X + (startX < CENTER_X ? -1 : 1) * (halfWidthAt(BALL_END_Y) + 10)
      : strike ? CENTER_X + 22 : xs.reduce((a, b) => a + b, 0) / xs.length;
    const hits = pins.map((pin) => {
      const spot = PIN_SPOTS[pin];
      const p = progressAtY(spot.y + 10);
      const ballX = startX + (targetX - startX) * ease(p);
      return { pin, ballX, at: now + p * ROLL_TIME + Math.abs(spot.x - ballX) / 700 };
    });
    const firstHit = hits.length ? Math.min(...hits.map((h) => h.at)) : Infinity;
    const lastHit = hits.length ? Math.max(...hits.map((h) => h.at)) : now + ROLL_TIME;
    for (const pin of pins) this.standing[pin] = false;
    this.selected = [];
    return new Promise((resolve) => {
      this.roll = { start: now, startX, targetX, gutter, strike, hits, firstHit, end: lastHit + FLIGHT_TIME, burst: false, resolve };
    });
  }

  /** The ball comes back up the return for the next ball; fallen pins stay down. */
  returnBall() {
    this.roll = null;
    this.ballX = this.aimX = CENTER_X;
  }

  /** Sweep the deck and set a fresh rack of letters. */
  rerackPins(letters, now) {
    this.roll = null;
    this.letters = letters.slice();
    this.standing.fill(true);
    this.ballX = this.aimX = CENTER_X;
    return new Promise((resolve) => {
      this.rerack = { start: now, end: now + RERACK_TIME, resolve };
    });
  }

  /** Spin the standing pins' letters to new places. */
  shuffleTo(letters, now) {
    this.flip = { start: now, before: this.letters.slice() };
    this.letters = letters.slice();
  }

  /** Shake the spelled pins: the word was not in the book. */
  refuse(now) {
    this.shakeAt = now;
  }

  ballAt(now) {
    const roll = this.roll;
    if (!roll) return { x: this.ballX, y: BALL_HOME.y, r: BALL_HOME.r, spin: 0, alpha: 1 };
    const p = Math.min(1, Math.max(0, (now - roll.start) / ROLL_TIME));
    const e = ease(p);
    const y = BALL_HOME.y + (BALL_END_Y - BALL_HOME.y) * e;
    let x = roll.startX + (roll.targetX - roll.startX) * e;
    if (roll.gutter) {
      const side = Math.sign(roll.targetX - CENTER_X);
      const gutterX = CENTER_X + side * (halfWidthAt(y) + 13);
      x = roll.startX + (gutterX - roll.startX) * Math.min(1, e * 3.5);
    }
    const alpha = e < 0.8 ? 1 : Math.max(0, 1 - (e - 0.8) / 0.2);
    return { x, y, r: BALL_HOME.r * (1 - 0.42 * e), spin: p * 10, alpha };
  }

  pinLook(pin, now) {
    const look = { dx: 0, dy: 0, alpha: 1, letter: this.letters[pin] };
    const order = this.selected.indexOf(pin);
    if (order >= 0) {
      look.selected = true;
      look.order = order + 1;
    }
    if (this.rerack && now < this.rerack.end) {
      const t = (now - this.rerack.start) / RERACK_TIME;
      const drop = Math.max(0, Math.min(1, (t - 0.45) / 0.55));
      look.alpha = drop;
      look.dy = -46 * (1 - drop) * (1 - drop);
    }
    if (this.flip && now - this.flip.start < FLIP_TIME) {
      const t = (now - this.flip.start) / FLIP_TIME;
      look.letterScaleX = Math.abs(Math.cos(t * Math.PI));
      if (t < 0.5) look.letter = this.flip.before[pin];
    }
    if (order >= 0 && now - this.shakeAt < SHAKE_TIME) {
      const t = now - this.shakeAt;
      look.dx = Math.sin(t * 60) * 7 * (1 - t / SHAKE_TIME);
      look.error = true;
      look.selected = false;
    }
    if (this.roll) {
      let rock = 0;
      for (const hit of this.roll.hits) {
        const a = PIN_SPOTS[hit.pin];
        const b = PIN_SPOTS[pin];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < 140) rock += wobble(now - hit.at, 0.14 * (1 - d / 140));
      }
      if (rock) look.angle = rock;
    }
    return look;
  }

  drawAim(ctx, ball) {
    const pins = this.selected.map((pin) => PIN_SPOTS[pin]);
    const tx = pins.reduce((a, s) => a + s.x, 0) / pins.length;
    const ty = Math.max(...pins.map((s) => s.y)) - 30;
    ctx.save();
    for (let k = 1; k <= 9; k++) {
      const t = k / 10;
      const x = ball.x + (tx - ball.x) * t;
      const y = ball.y - ball.r + (ty - (ball.y - ball.r)) * t;
      ctx.fillStyle = `rgba(255, 210, 63, ${0.25 + 0.55 * t})`;
      ctx.shadowColor = '#ffd23f';
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(x, y, 2.5 + 2.5 * (1 - t), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  drawSweep(ctx, now) {
    const t = (now - this.rerack.start) / RERACK_TIME;
    if (t > 0.5) return;
    const reach = t < 0.25 ? t / 0.25 : 1 - (t - 0.25) / 0.25;
    const y = LANE_TOP_Y + (DECK_END_Y - 30 - LANE_TOP_Y) * reach;
    ctx.save();
    ctx.fillStyle = 'rgba(12, 6, 26, 0.92)';
    ctx.fillRect(CENTER_X - halfWidthAt(y) - 10, y - 22, (halfWidthAt(y) + 10) * 2, 22);
    ctx.fillStyle = '#ffd23f';
    ctx.fillRect(CENTER_X - halfWidthAt(y) - 10, y - 4, (halfWidthAt(y) + 10) * 2, 4);
    ctx.restore();
  }

  render(now) {
    const ctx = this.ctx;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(this.lane, 0, 0);
    ctx.setTransform(this.ratio, 0, 0, this.ratio, 0, 0);

    if (!this.roll) this.ballX += (this.aimX - this.ballX) * 0.18;
    const ball = this.ballAt(now);
    if (!this.roll && this.selected.length) this.drawAim(ctx, ball);

    const items = [];
    const sweeping = this.rerack && now < this.rerack.end && now - this.rerack.start < RERACK_TIME * 0.45;
    for (const pin of PIN_DRAW_ORDER) {
      const spot = PIN_SPOTS[pin];
      const hit = this.roll && this.roll.hits.find((h) => h.pin === pin);
      if (hit && now >= hit.at) {
        const t = now - hit.at;
        if (t > FLIGHT_TIME) continue;
        const f = pinFlight(spot, hit.ballX, pin * 7 + 3, t);
        items.push({ depth: f.y, draw: () => drawPin(ctx, f.x, f.y, f.scale, this.letters[pin], { angle: f.angle || 0.001, alpha: f.alpha }) });
      } else if ((this.standing[pin] || hit) && !sweeping) {
        const look = this.pinLook(pin, now);
        items.push({ depth: spot.y, draw: () => drawPin(ctx, spot.x + look.dx, spot.y + look.dy, spot.scale, look.letter, look) });
      }
    }
    if (ball.alpha > 0) items.push({ depth: ball.y + ball.r * 0.8, draw: () => drawBall(ctx, ball.x, ball.y, ball.r, ball.spin, ball.alpha) });
    items.sort((a, b) => a.depth - b.depth);
    for (const item of items) item.draw();

    if (this.rerack && now < this.rerack.end) this.drawSweep(ctx, now);

    const roll = this.roll;
    if (roll && !roll.burst && now >= roll.firstHit) {
      roll.burst = true;
      const head = PIN_SPOTS[0];
      this.sparks.burst(ball.x, head.y - PIN_HEIGHT * 0.35, roll.strike ? 70 : 12 + roll.hits.length * 4, now);
      if (roll.strike) this.sparks.flash(now);
    }
    this.sparks.draw(ctx, now, LANE_W, LANE_H);

    if (roll && roll.resolve && now >= roll.end) {
      const resolve = roll.resolve;
      roll.resolve = null;
      resolve();
    }
    if (this.rerack && this.rerack.resolve && now >= this.rerack.end) {
      const resolve = this.rerack.resolve;
      this.rerack.resolve = null;
      resolve();
    }
  }
}
