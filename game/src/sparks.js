// Sparks and flashes for the crash: bright streaks thrown off the pins, and the white flash of a strike.

const COLORS = ['#ffd23f', '#ff3ea5', '#29e7ff', '#ffffff', '#8aff3a'];

export class Sparks {
  constructor(random = Math.random) {
    this.random = random;
    this.list = [];
    this.flashAt = -Infinity;
  }

  burst(x, y, count, now) {
    for (let i = 0; i < count; i++) {
      const angle = -Math.PI * (0.05 + 0.9 * this.random());
      const speed = 140 + 380 * this.random();
      this.list.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        born: now,
        life: 0.45 + 0.5 * this.random(),
        color: COLORS[Math.floor(this.random() * COLORS.length)],
      });
    }
  }

  flash(now) {
    this.flashAt = now;
  }

  draw(ctx, now, width, height) {
    this.list = this.list.filter((p) => now - p.born < p.life);
    ctx.save();
    ctx.lineCap = 'round';
    for (const p of this.list) {
      const t = now - p.born;
      if (t < 0) continue;
      const drift = (1 - Math.exp(-2.5 * t)) / 2.5;
      const x = p.x + p.vx * drift;
      const y = p.y + p.vy * drift + 160 * t * t;
      const fade = 1 - t / p.life;
      ctx.strokeStyle = p.color;
      ctx.globalAlpha = fade;
      ctx.lineWidth = 3 * fade + 1;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - p.vx * 0.03 * fade, y - p.vy * 0.03 * fade);
      ctx.stroke();
    }
    const since = now - this.flashAt;
    if (since >= 0 && since < 0.45) {
      ctx.globalAlpha = 0.55 * (1 - since / 0.45);
      ctx.fillStyle = '#fff6d8';
      ctx.fillRect(0, 0, width, height);
    }
    ctx.restore();
  }
}
