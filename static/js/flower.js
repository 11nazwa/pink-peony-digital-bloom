// flower.js — peony prosedural multi-warna: kelopak (sprite), batang, daun, glow & sinar
import { ease, timeline } from './animation.js';

const RINGS = [12, 14, 14, 13, 12, 10, 8, 6]; // kelopak per lapisan (luar -> dalam) = 89
// b = pangkal kelopak, t = ujung kelopak (indeks 0 = lapisan luar, 1 = lapisan dalam)
export const PAL = {
  pink: { b0: [214, 64, 132], b1: [150, 16, 78], t0: [255, 150, 196], t1: [236, 72, 140], edge: 'rgba(255,160,205,.7)', sh: '#ff3d94', vein: 'rgba(255,215,235,.2)', gl: '255,70,160', holo: 0.2 },
  baby: { b0: [232, 140, 180], b1: [200, 100, 148], t0: [255, 215, 232], t1: [246, 168, 203], edge: 'rgba(255,215,232,.75)', sh: '#ff9cc9', vein: 'rgba(255,255,255,.22)', gl: '255,150,200', holo: 0.3 },
  white: { b0: [222, 196, 212], b1: [184, 142, 168], t0: [255, 252, 253], t1: [246, 222, 234], edge: 'rgba(255,255,255,.8)', sh: '#ffd6ea', vein: 'rgba(190,120,160,.22)', gl: '255,205,228', holo: 0.36 },
};
const FADE = [228, 214, 234], FADE_A = 0.12; // memudar: campur sedikit dengan lavender pucat
export const mix = (a, b, u) => `rgb(${a.map((v, i) => { const c = v + (b[i] - v) * u; return (c + (FADE[i] - c) * FADE_A) | 0; })})`;
const HOLO = ['140,220,255', '205,160,255', '255,175,215', '255,230,175', '150,255,222'];
export function holo(g, x0, y0, x1, y1, flip, a) { // kilau holografik; hanya menimpa piksel yang sudah ada
  const f = g.createLinearGradient(x0, y0, x1, y1), c = flip ? [...HOLO].reverse() : HOLO;
  c.forEach((v, i) => f.addColorStop(i / 4, `rgba(${v},${a})`));
  g.shadowBlur = 0; g.globalCompositeOperation = 'source-atop'; g.fillStyle = f; g.fillRect(-2000, -2000, 4000, 4000); g.globalCompositeOperation = 'source-over';
}
export const rng = (a) => () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const bez = (a, b, c, d, u) => { const v = 1 - u; return v * v * v * a + 3 * v * v * u * b + 3 * v * u * u * c + u * u * u * d; };

function canvas(w, h, q) {
  const c = document.createElement('canvas');
  c.width = Math.ceil(w * q); c.height = Math.ceil(h * q);
  const g = c.getContext('2d'); g.scale(q, q);
  return [c, g];
}

// Kelopak: bentuk membulat, tepi atas bergelombang, gradasi pekat, tepi neon tipis, garis holografik
function petalSprite(L, W, u, q, r, P, flip) {
  const pad = 14, SW = W * 1.4 + pad * 2, SH = L * 1.15 + pad * 2, [c, g] = canvas(SW, SH, q);
  g.translate(SW / 2, SH - pad);
  const a = r() * 0.05, b = r() * 0.05;
  g.beginPath(); g.moveTo(0, 0);
  g.bezierCurveTo(-W * 0.62, -L * 0.12, -W * 0.72, -L * 0.72, -W * 0.3, -L * (0.94 + a));
  g.quadraticCurveTo(-W * 0.16, -L * (1.1 + b), -W * 0.03, -L * 0.97);
  g.quadraticCurveTo(W * 0.12, -L * (1.1 - b), W * 0.3, -L * (0.94 - a));
  g.bezierCurveTo(W * 0.72, -L * 0.72, W * 0.62, -L * 0.12, 0, 0); g.closePath();
  let f = g.createLinearGradient(0, 0, 0, -L);
  f.addColorStop(0, mix(P.b0, P.b1, u)); f.addColorStop(1, mix(P.t0, P.t1, u));
  g.globalAlpha = 0.88; g.fillStyle = f; g.fill();
  f = g.createRadialGradient(0, -L * 0.85, 0, 0, -L * 0.85, W * 0.45); // highlight ujung (halus)
  f.addColorStop(0, 'rgba(255,245,248,.18)'); f.addColorStop(1, 'rgba(255,245,248,0)');
  g.fillStyle = f; g.fill();
  holo(g, -W * 0.5, -L * 0.1, W * 0.5, -L * 0.95, flip, P.holo); g.globalAlpha = 1; g.shadowColor = P.sh; g.shadowBlur = 6 * q; g.strokeStyle = P.edge; g.lineWidth = 1; g.stroke();
  g.shadowBlur = 0; g.strokeStyle = P.vein; g.lineWidth = 0.7; g.beginPath();
  for (const i of [-1, 0, 1]) { g.moveTo(0, -L * 0.05); g.quadraticCurveTo(i * W * 0.22, -L * 0.5, i * W * 0.36, -L * 0.88); }
  g.stroke();
  return { c, ox: SW / 2, oy: SH - pad, w: SW, h: SH };
}

// Daun menjari (3 lobus), hijau emerald -> forest
function leafSprite(L, q) {
  const pad = 12, W = L * 1.9 + pad * 2, H = L * 1.1 + pad * 2, [c, g] = canvas(W, H, q);
  g.translate(W / 2, H - pad);
  const f = g.createLinearGradient(0, 0, 0, -L); f.addColorStop(0, '#1d4a47'); f.addColorStop(1, '#5fbfa8');
  g.fillStyle = f; g.strokeStyle = 'rgba(190,255,235,.5)'; g.shadowColor = '#7fe8d0'; g.shadowBlur = 6 * q; g.lineWidth = 1;
  for (const [ang, s] of [[-0.95, 0.8], [0, 1], [0.95, 0.8]]) {
    g.save(); g.rotate(ang); g.beginPath(); g.moveTo(0, 0);
    g.bezierCurveTo(-L * 0.3 * s, -L * 0.25 * s, -L * 0.28 * s, -L * 0.7 * s, 0, -L * s);
    g.bezierCurveTo(L * 0.28 * s, -L * 0.7 * s, L * 0.3 * s, -L * 0.25 * s, 0, 0);
    g.fill(); g.stroke(); g.restore();
  }
  holo(g, -L * 0.8, -L * 0.2, L * 0.8, -L, false, 0.22);
  return { c, ox: W / 2, oy: H - pad, w: W, h: H };
}

// Sinar cahaya lembut (dirender sekali, diputar pelan tiap frame)
function raySprite(R, q) {
  const S = Math.ceil(R * 5 * q), c = document.createElement('canvas'); c.width = c.height = S;
  const g = c.getContext('2d'); g.translate(S / 2, S / 2); g.scale(q, q);
  const f = g.createRadialGradient(0, 0, R * 0.3, 0, 0, R * 2.5);
  f.addColorStop(0, 'rgba(255,120,190,.3)'); f.addColorStop(1, 'rgba(255,120,190,0)'); g.fillStyle = f;
  for (let i = 0; i < 9; i++) {
    const w = R * 0.25 * (1 + (i % 3) * 0.4); g.rotate(6.2832 / 9);
    g.beginPath(); g.moveTo(0, 0); g.lineTo(-w, -R * 2.5); g.lineTo(w, -R * 2.5); g.fill();
  }
  return c;
}

export class Flower {
  // o: { pal, x, y (posisi 0..1), s (skala), t0 (detik mulai), dir (lengkung batang), seed, rays }
  constructor(o) {
    Object.assign(this, { lean: 0, x: o.x, y: o.y, s: o.s, t0: o.t0, dir: o.dir, pal: PAL[o.pal], useRays: !!o.rays, float: !!o.float, ph: o.t0 * 1.7 });
    const r = rng(o.seed); this.petals = [];
    (o.s < 0.45 ? RINGS.map((n) => Math.ceil(n * 0.55)) : RINGS).forEach((n, k) => { // bunga kecil: kelopak lebih sedikit
      const u = k / (RINGS.length - 1);
      for (let j = 0; j < n; j++) this.petals.push({ k, v: r() < 0.5 ? 0 : 1, vs: 0.93 + r() * 0.14, dist: 0.1 - 0.07 * u,
        ang: (j / n) * 6.2832 + k * 0.47 + (r() - 0.5) * 0.3, delay: u * 0.5 + r() * 0.05, ph: r() * 6.28 });
    });
  }

  resize(w, h, q) {
    const R = Math.min(w * 0.3, h * 0.25, 300) * this.s;
    Object.assign(this, { w, h, q, R, cx: w * this.x, cy: h * this.y, bx: w * (0.5 + (this.x - 0.5) * 0.3) }); // batang menyatu ke bawah
    this.sp = RINGS.map((_, k) => {
      const u = k / (RINGS.length - 1), L = R * (1 - 0.72 * u), r = rng(k + 3);
      return [0, 1].map((v) => petalSprite(L, L * 0.95, u, q, r, this.pal, v));
    });
    this.leaf = this.float ? null : leafSprite(R * 0.55, q); this.rayImg = this.useRays ? raySprite(R, q) : null;
  }

  stemPt(u, sway) {
    const { cx, cy, R, h, bx, dir } = this;
    return [bez(bx, bx - dir * R * 0.45, cx + dir * R * 0.45 + sway * 0.5, cx + sway, u), bez(h + 10, cy + (h - cy) * 0.8, cy + (h - cy) * 0.4, cy, u)];
  }

  glow(ctx, x, y, r, a) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r), c = this.pal.gl;
    g.addColorStop(0, `rgba(${c},${a})`); g.addColorStop(0.5, `rgba(${c},${a * 0.35})`); g.addColorStop(1, `rgba(${c},0)`);
    ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
  }

  draw(ctx, t, glow) {
    const { R, q } = this, tl = Math.max(0, t - this.t0), st = timeline(tl), idle = ease((tl - 15) / 3);
    const sway = (Math.sin(tl * 0.7 + this.ph) * 0.05 * (0.4 + 0.6 * idle) + this.lean * 0.05) * R;
    const pulse = glow * st.boost * (0.85 + 0.15 * Math.sin(tl * 1.6 + this.ph));
    const fl = this.float, bob = fl ? Math.sin(tl * 0.8 + this.ph) * R * 0.1 : 0; // fl = bunga melayang tanpa batang
    const [fx, fy] = fl ? [this.cx + sway, this.cy + bob] : this.stemPt(1, sway), [hx, hy] = fl ? [fx, fy] : this.stemPt(st.stem, sway);

    // 1) cahaya ambient (lembut) + sinar di belakang bunga
    ctx.setTransform(q, 0, 0, q, 0, 0); ctx.globalCompositeOperation = 'lighter';
    this.glow(ctx, fx, fy, R * 2.4, 0.2 * pulse * st.glowIntro);
    if (this.rayImg && st.bloom > 0.02) {
      const a = t * 0.05, c = Math.cos(a), s = Math.sin(a), S = this.rayImg.width;
      ctx.setTransform(c, s, -s, c, fx * q, fy * q); ctx.globalAlpha = Math.min(1, 0.35 * pulse) * st.bloom;
      ctx.drawImage(this.rayImg, -S / 2, -S / 2); ctx.globalAlpha = 1;
    }
    ctx.globalCompositeOperation = 'source-over'; ctx.setTransform(q, 0, 0, q, 0, 0);

    // 2) batang (tumbuh dari bawah)
    if (!fl && st.stem > 0.01) {
      ctx.lineCap = 'round'; ctx.beginPath();
      const n = Math.max(2, Math.ceil(40 * st.stem));
      for (let i = 0; i <= n; i++) { const [x, y] = this.stemPt((i / n) * st.stem, sway); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
      const sg = ctx.createLinearGradient(hx, hy, this.bx, this.h); // holografik & agak pudar: mint -> biru es -> lavender
      sg.addColorStop(0, 'rgba(150,225,205,.6)'); sg.addColorStop(0.5, 'rgba(135,190,225,.56)'); sg.addColorStop(1, 'rgba(190,155,230,.52)');
      ctx.shadowColor = '#9fe8e0'; ctx.shadowBlur = 8; ctx.strokeStyle = sg; ctx.lineWidth = R * 0.055; ctx.stroke();
      ctx.shadowBlur = 0; ctx.strokeStyle = 'rgba(235,255,250,.35)'; ctx.lineWidth = R * 0.012; ctx.stroke();
    }

    // 3) daun (muncul bertahap, ikut bergoyang)
    for (const [u, side, z] of fl ? [] : [[0.3, -1, 0.5], [0.45, 1, 0.46], [0.62, -1, 0.4], [0.74, 1, 0.36]]) {
      const lf = ease(st.leaves * 1.5 - (u - 0.3)) * ease((st.stem - u) * 8);
      if (lf < 0.01) continue;
      const [x, y] = this.stemPt(u, sway), a = side * (1.1 + 0.06 * Math.sin(tl * 0.9 + u * 9)) + sway / R;
      const f = lf * (z / 0.5) * q, c = Math.cos(a) * f, s = Math.sin(a) * f, L = this.leaf;
      ctx.setTransform(c, s, -s, c, x * q, y * q); ctx.drawImage(L.c, -L.ox, -L.oy, L.w, L.h);
    }

    // 4) kelopak: lapisan luar mekar dulu, lalu ke tengah; digambar luar -> dalam
    if (st.bud > 0.01) {
      for (const p of this.petals) {
        const o = ease((st.bloom - p.delay) / 0.45), s = Math.sin(tl * 1.1 + p.ph) * (0.3 + 0.7 * idle);
        const ang = p.ang + (1 - o) * (p.k % 2 ? 0.7 : -0.7) + s * 0.03;
        const f = st.bud * (0.32 + 0.68 * o) * p.vs * (1 + s * 0.025) * q, d = R * p.dist * o * st.bud;
        const c = Math.cos(ang + 1.5708) * f, sn = Math.sin(ang + 1.5708) * f, sp = this.sp[p.k][p.v];
        ctx.setTransform(c, sn, -sn, c, (hx + Math.cos(ang) * d) * q, (hy + Math.sin(ang) * d) * q);
        ctx.drawImage(sp.c, -sp.ox, -sp.oy, sp.w, sp.h);
      }
    }

    // 5) kilau tipis di atas bunga + cincin digital
    ctx.setTransform(q, 0, 0, q, 0, 0); ctx.globalCompositeOperation = 'lighter';
    this.glow(ctx, hx, hy, R * 1.2, 0.06 * pulse * st.bloom * st.bud);
    ctx.strokeStyle = `rgba(${this.pal.gl},${0.22 * st.bloom * Math.min(1, glow)})`; ctx.lineWidth = 1;
    ctx.setLineDash([2, 8]); ctx.lineDashOffset = -tl * 8; ctx.beginPath(); ctx.arc(hx, hy, R * 1.35, 0, 6.2832); ctx.stroke();
    ctx.setLineDash([]); ctx.globalCompositeOperation = 'source-over';
  }
}
