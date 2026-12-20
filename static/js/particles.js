// particles.js — bintang latar + partikel pink/putih (mengorbit, naik, menghindari pointer)
export class Particles {
  constructor() { this.m = { x: -999, y: -999, on: false }; this.stars = []; this.dust = []; }

  resize(w, h, light) {
    this.w = w; this.h = h;
    const n = Math.round(Math.min(200, Math.max(50, (w * h) / 9000)) * (light ? 0.6 : 1));
    this.stars = Array.from({ length: n }, () => ({ x: Math.random() * w, y: Math.random() * h, r: Math.random() + 0.3, p: Math.random() * 6.28 }));
    this.dust = Array.from({ length: n }, () => this.spawn());
  }

  spawn() {
    return { orbit: Math.random() < 0.55, a: Math.random() * 6.28, d: 0.6 + Math.random() * 1.2, w: (Math.random() - 0.5) * 0.6,
      x: Math.random() * this.w, y: Math.random() * this.h, vy: 8 + Math.random() * 24, ox: 0, oy: 0, bx: 0, by: 0,
      r: Math.random() * 1.6 + 0.5, al: 0.3 + Math.random() * 0.6, white: Math.random() < 0.3, ph: Math.random() * 6.28 };
  }

  update(dt, t, cx, cy, R) {
    const m = this.m, k = Math.exp(-1.6 * dt);
    for (const p of this.dust) {
      if (p.orbit) {
        p.a += p.w * dt;
        p.bx = cx + Math.cos(p.a) * p.d * R;
        p.by = cy + Math.sin(p.a) * p.d * R * 0.85 + Math.sin(t + p.ph) * 6;
      } else {
        p.y -= p.vy * dt;
        if (p.y < -10) { p.y = this.h + 10; p.x = Math.random() * this.w; }
        p.bx = p.x + Math.sin(t * 0.6 + p.ph) * 14; p.by = p.y;
      }
      if (m.on) { // dorong menjauh dari pointer
        const dx = p.bx + p.ox - m.x, dy = p.by + p.oy - m.y, d2 = dx * dx + dy * dy;
        if (d2 < 16900 && d2 > 1) { const d = Math.sqrt(d2), f = (130 - d) * 3 * dt; p.ox += (dx / d) * f; p.oy += (dy / d) * f; }
      }
      p.ox *= k; p.oy *= k;
    }
  }

  draw(ctx, t, layer, vis) {
    ctx.globalCompositeOperation = 'lighter';
    if (layer === 'back') {
      ctx.fillStyle = '#ffd6ea';
      for (const s of this.stars) { ctx.globalAlpha = vis * (0.25 + 0.25 * Math.sin(t * 1.2 + s.p)); ctx.fillRect(s.x, s.y, s.r, s.r); }
    } else {
      for (const p of this.dust) {
        ctx.globalAlpha = p.al * vis * (0.7 + 0.3 * Math.sin(t * 2 + p.ph));
        ctx.fillStyle = p.white ? '#fff' : '#ff8fc8';
        ctx.beginPath(); ctx.arc(p.bx + p.ox, p.by + p.oy, p.r, 0, 6.2832); ctx.fill();
      }
    }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  }
}
