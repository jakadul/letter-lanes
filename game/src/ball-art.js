// The house ball: glossy purple resin with a neon swirl and three finger holes that turn as it rolls.

export function drawBall(ctx, x, y, r, spin = 0, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;

  ctx.fillStyle = 'rgba(20, 8, 32, 0.35)';
  ctx.beginPath();
  ctx.ellipse(x + r * 0.1, y + r * 0.88, r * 0.95, r * 0.28, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.clip();
  const base = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r * 1.05);
  base.addColorStop(0, '#ff7ad9');
  base.addColorStop(0.45, '#8f2bd1');
  base.addColorStop(1, '#250847');
  ctx.fillStyle = base;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);

  ctx.lineCap = 'round';
  for (let k = 0; k < 3; k++) {
    ctx.strokeStyle = k === 1 ? 'rgba(255, 210, 63, 0.45)' : 'rgba(41, 231, 255, 0.5)';
    ctx.lineWidth = r * (0.1 - k * 0.02);
    ctx.beginPath();
    ctx.arc(x + Math.cos(spin + k * 2.1) * r * 0.3, y + Math.sin(spin * 0.7 + k) * r * 0.25, r * (0.45 + k * 0.17), spin + k, spin + k + 1.7);
    ctx.stroke();
  }

  // Finger holes ride over the top of the ball as it rolls away from you.
  const phase = (spin % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
  const facing = Math.cos(phase);
  if (facing > -0.2) {
    const cy = y - r * 0.15 - Math.sin(phase) * r * 0.55;
    const squash = Math.max(0.15, facing);
    ctx.fillStyle = '#12051f';
    for (const [dx, dy, size] of [[-0.22, 0, 0.13], [0.22, 0, 0.13], [0, 0.36, 0.15]]) {
      ctx.beginPath();
      ctx.ellipse(x + dx * r, cy + dy * r * squash, size * r, size * r * squash, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const shine = ctx.createRadialGradient(x - r * 0.42, y - r * 0.48, 0, x - r * 0.42, y - r * 0.48, r * 0.65);
  shine.addColorStop(0, 'rgba(255, 255, 255, 0.85)');
  shine.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = shine;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.restore();

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(x, y, r - 0.75, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}
