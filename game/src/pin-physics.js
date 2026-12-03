// Where a knocked pin is t seconds after it is hit: thrown back and away from the ball, spinning,
// sliding into the pit and fading. Each pin's throw is fixed by its seed, so a replayed crash looks the same.

const unit = (n) => {
  const v = Math.sin(n * 12.9898 + 78.233) * 43758.5453;
  return v - Math.floor(v);
};

export function pinFlight(spot, ballX, seed, t) {
  const r1 = unit(seed);
  const r2 = unit(seed + 1.7);
  const r3 = unit(seed + 3.1);
  const offset = spot.x - ballX;
  const side = Math.abs(offset) < 12 ? (r1 < 0.5 ? -1 : 1) : Math.sign(offset);
  const vx = side * (70 + 170 * r1);
  const vy = -(150 + 150 * r2);
  const spin = side * (5 + 7 * r3);
  const travel = (1 - Math.exp(-3.2 * t)) / 3.2; // velocity under drag, integrated
  return {
    x: spot.x + vx * travel,
    y: spot.y + vy * travel + 30 * t * t,
    angle: spin * travel,
    scale: spot.scale * (1 - 0.18 * Math.min(1, t * 1.5)),
    alpha: t < 0.5 ? 1 : Math.max(0, 1 - (t - 0.5) / 0.45),
  };
}

/** A standing pin shaken by a neighbour falling nearby: a small rocking that dies away. */
export function wobble(t, strength) {
  if (t <= 0) return 0;
  return strength * Math.sin(t * 22) * Math.exp(-t * 5);
}
