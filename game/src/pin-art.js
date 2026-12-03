// One bowling pin drawn in code: a white maple body, twin red neck stripes, and its letter on the belly.

export const PIN_HEIGHT = 128;

// The pin's right-hand profile from base to crown: [share of the height, half-width at scale 1].
const PROFILE = [
  [0, 13], [0.06, 18.5], [0.17, 26], [0.3, 29], [0.42, 27], [0.53, 20], [0.62, 13], [0.69, 10.8],
  [0.76, 11.8], [0.84, 14.6], [0.91, 14], [0.97, 9.5], [1, 0],
];

const BELLY = 0.3; // where the letter sits, as a share of the height

/** Trace the pin outline around (0, 0) = the middle of its base. */
function tracePin(ctx, s) {
  const h = PIN_HEIGHT * s;
  const right = PROFILE.map(([f, w]) => [w * s, -f * h]);
  const left = right.slice().reverse().map(([x, y]) => [-x, y]);
  ctx.beginPath();
  ctx.moveTo(-right[0][0], 0);
  ctx.lineTo(right[0][0], 0);
  smoothThrough(ctx, right);
  smoothThrough(ctx, left);
  ctx.closePath();
}

function smoothThrough(ctx, points) {
  for (let i = 1; i < points.length - 1; i++) {
    const [x, y] = points[i];
    const [nx, ny] = points[i + 1];
    ctx.quadraticCurveTo(x, y, (x + nx) / 2, (y + ny) / 2);
  }
  const [lx, ly] = points[points.length - 1];
  ctx.lineTo(lx, ly);
}

/**
 * Draw a pin standing at (x, y) (the middle of its base) at scale s.
 * look: { selected, order, alpha, angle, letterScaleX, error }
 */
export function drawPin(ctx, x, y, s, letter, look = {}) {
  const h = PIN_HEIGHT * s;
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha = look.alpha ?? 1;

  if (!look.angle) {
    ctx.fillStyle = 'rgba(25, 12, 40, 0.28)';
    ctx.beginPath();
    ctx.ellipse(4 * s, 2 * s, 24 * s, 7 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.rotate(look.angle);
  }

  tracePin(ctx, s);
  const body = ctx.createLinearGradient(-29 * s, 0, 29 * s, 0);
  if (look.error) {
    body.addColorStop(0, '#e9a3ad');
    body.addColorStop(0.4, '#ffe4e8');
    body.addColorStop(1, '#c97482');
  } else if (look.selected) {
    body.addColorStop(0, '#e8b84a');
    body.addColorStop(0.38, '#fff7cf');
    body.addColorStop(0.62, '#ffe48a');
    body.addColorStop(1, '#c88f22');
  } else {
    body.addColorStop(0, '#cfc6b8');
    body.addColorStop(0.38, '#ffffff');
    body.addColorStop(0.62, '#f4f0e8');
    body.addColorStop(1, '#bdb3a4');
  }
  ctx.fillStyle = body;
  if (look.selected) {
    ctx.shadowColor = 'rgba(255, 210, 63, 0.95)';
    ctx.shadowBlur = 26 * s;
  }
  ctx.fill();
  ctx.shadowBlur = 0;

  ctx.save();
  ctx.clip();
  ctx.fillStyle = '#d7263d';
  ctx.fillRect(-20 * s, -0.672 * h, 40 * s, 0.03 * h);
  ctx.fillRect(-20 * s, -0.728 * h, 40 * s, 0.03 * h);
  ctx.restore();

  ctx.lineWidth = 1.5 * s;
  ctx.strokeStyle = look.selected ? 'rgba(140, 80, 0, 0.7)' : 'rgba(40, 24, 60, 0.5)';
  ctx.stroke();

  ctx.save();
  ctx.translate(0, -BELLY * h + 2 * s);
  ctx.scale(look.letterScaleX ?? 1, 1);
  ctx.font = `${Math.round(34 * s)}px Bungee, Impact, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = look.selected ? '#a3104a' : '#1f1438';
  ctx.fillText(letter.toUpperCase(), 0, 0);
  ctx.restore();

  if (look.order) {
    // The pin's place in the word, small and pink under its letter, so no other pin ever hides it.
    ctx.font = `${Math.round(15 * s)}px Bungee, Impact, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#e0127a';
    ctx.fillText(String(look.order), 0, -0.1 * h);
  }
  ctx.restore();
}

/** Where a pin's letter is, for clicking: the belly's centre and size at scale s. */
export function pinBelly(x, y, s) {
  return { x, y: y - BELLY * PIN_HEIGHT * s, rx: 32 * s, ry: 0.42 * PIN_HEIGHT * s };
}
