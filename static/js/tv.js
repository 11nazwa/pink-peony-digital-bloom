// tv.js — efek televisi/CRT: scanline, pita cahaya bergerak, glitch irisan horizontal
export class TV {
  draw(ctx, t, a, w, h, q) {
    const cv = ctx.canvas;
    if (!this.pat) { // tile 1x3 px: satu garis gelap tiap 3 px
      const c = document.createElement('canvas'); c.width = 1; c.height = 3;
      const g = c.getContext('2d'); g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(0, 0, 1, 1);
      this.pat = ctx.createPattern(c, 'repeat');
    }
    ctx.setTransform(q, 0, 0, q, 0, 0);
    ctx.globalAlpha = 0.2 + a * 0.5; ctx.fillStyle = this.pat; ctx.fillRect(0, 0, w, h);
    const y = ((t * 110) % (h + 200)) - 100, g = ctx.createLinearGradient(0, y - 80, 0, y + 80);
    const k = 0.06 + 0.12 * a; // pita holografik: cyan -> pink -> lavender
    g.addColorStop(0, 'rgba(255,170,215,0)'); g.addColorStop(0.3, `rgba(140,220,255,${k})`); g.addColorStop(0.5, `rgba(255,175,215,${k})`); g.addColorStop(0.7, `rgba(205,160,255,${k})`); g.addColorStop(1, 'rgba(255,170,215,0)');
    ctx.globalAlpha = 1; ctx.fillStyle = g; ctx.fillRect(0, y - 80, w, 160);
    if (a > 0.2) { // glitch: irisan layar bergeser ke samping
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      for (let i = 0, n = Math.round(a * 4); i < n; i++) {
        if (Math.random() > 0.6) continue;
        const sy = (Math.random() * cv.height) | 0, hh = Math.min(((4 + Math.random() * 24) * q) | 0, cv.height - sy);
        ctx.drawImage(cv, 0, sy, cv.width, hh, ((Math.random() - 0.5) * 50 * a * q) | 0, sy, cv.width, hh);
      }
    }
  }
}
