// ornaments.js — pelengkap serasi: bunga blossom kecil, rangkaian baby's breath, kelopak jatuh, kilau bintang
import { PAL, mix, holo, rng } from './flower.js';
import { ease } from './animation.js';

// [x, y (0..1), ukuran relatif, warna]
const BLOSSOMS = [[.06, .08, .10, 'baby'], [.94, .09, .11, 'pink'], [.04, .40, .12, 'white'], [.17, .43, .09, 'pink'], [.96, .38, .12, 'pink'], [.83, .42, .09, 'white'],
  [.06, .80, .13, 'baby'], [.18, .74, .09, 'white'], [.31, .84, .11, 'pink'], [.69, .84, .11, 'baby'], [.82, .76, .09, 'pink'], [.95, .82, .13, 'white']];
const SPRIGS = [[.13, .35], [.36, -.25], [.64, .25], [.87, -.35]]; // [x dasar, kemiringan]

function cvs(w, h, q) {
  const c = document.createElement('canvas'); c.width = Math.ceil(w * q); c.height = Math.ceil(h * q);
  const g = c.getContext('2d'); g.scale(q, q); return [c, g];
}
function petalPath(g, r) { // kelopak berlekuk di ujung (gaya sakura)
  g.beginPath(); g.moveTo(0, 0);
  g.bezierCurveTo(-r * .55, -r * .2, -r * .5, -r * .95, -r * .12, -r * .98); g.quadraticCurveTo(0, -r * .84, r * .12, -r * .98);
  g.bezierCurveTo(r * .5, -r * .95, r * .55, -r * .2, 0, 0); g.closePath();
}
function blossom(P, q) { // bunga 5 kelopak + benang sari
  const r = 40, S = r * 2 + 12, [c, g] = cvs(S, S, q); g.translate(S / 2, S / 2);
  const f = g.createRadialGradient(0, 0, 0, 0, 0, r); f.addColorStop(0, mix(P.b1, P.b0, .2)); f.addColorStop(1, mix(P.t0, P.t1, .3));
  g.globalAlpha = .88; g.fillStyle = f;
  for (let i = 0; i < 5; i++) { g.save(); g.rotate(i * 1.2566); petalPath(g, r); g.fill(); g.restore(); }
  holo(g, -r, -r, r, r, false, P.holo);
  g.globalAlpha = 1; g.shadowColor = P.sh; g.shadowBlur = 5 * q; g.strokeStyle = P.edge; g.lineWidth = .9;
  for (let i = 0; i < 5; i++) { g.save(); g.rotate(i * 1.2566); petalPath(g, r); g.stroke(); g.restore(); }
  g.shadowBlur = 0; g.fillStyle = 'rgba(255,225,170,.9)';
  for (let i = 0; i < 8; i++) { g.beginPath(); g.arc(Math.sin(i * .785) * r * .2, -Math.cos(i * .785) * r * .2, 1.7, 0, 6.2832); g.fill(); }
  return { c };
}
function fallPetal(P, q) {
  const r = 22, [c, g] = cvs(r * 2, r * 2 + 4, q); g.translate(r, r * 2);
  const f = g.createLinearGradient(0, 0, 0, -r * 2); f.addColorStop(0, mix(P.b0, P.b1, .2)); f.addColorStop(1, mix(P.t0, P.t1, .2));
  g.globalAlpha = .85; g.fillStyle = f; petalPath(g, r * 1.8); g.fill(); holo(g, -r, -r * 2, r, 0, false, P.holo);
  return { c, w: r * 2, h: r * 2 + 4 };
}
function sprig(H, q, seed) { // baby's breath: ranting bercabang dengan bulatan kecil
  const W = H * .9, [c, g] = cvs(W, H + 10, q), r = rng(seed); g.translate(W / 2, H + 5); g.lineCap = 'round';
  const dot = (x, y) => { const k = r(); g.fillStyle = `rgba(${k < .5 ? '255,255,255' : k < .8 ? '255,190,225' : '215,190,255'},.85)`;
    g.shadowColor = 'rgba(255,170,215,.8)'; g.shadowBlur = 4 * q; g.beginPath(); g.arc(x, y, 1.6 + r() * 1.8, 0, 6.2832); g.fill(); };
  (function br(x, y, a, l, d) {
    const x2 = x + Math.sin(a) * l, y2 = y - Math.cos(a) * l;
    g.shadowBlur = 0; g.strokeStyle = 'rgba(190,230,225,.5)'; g.lineWidth = d > 1 ? 1.4 : .8; g.beginPath(); g.moveTo(x, y); g.lineTo(x2, y2); g.stroke();
    if (d === 0) { dot(x2, y2); return; }
    br(x2, y2, a - .5 - r() * .25, l * .62, d - 1); br(x2, y2, a + .5 + r() * .25, l * .62, d - 1);
    if (d > 1) br(x2, y2, a + (r() - .5) * .2, l * .7, d - 1);
  })(0, 0, 0, H * .3, 3);
  holo(g, -W / 2, -H, W / 2, 0, false, .2);
  return { c, ox: W / 2, oy: H + 5, w: W, h: H + 10 };
}

export class Ornaments {
  resize(w, h, q) {
    const B = Math.min(w * .3, h * .25, 300), r = rng(5), small = w < 700;
    Object.assign(this, { w, h, q, B });
    this.bl = { pink: blossom(PAL.pink, q), baby: blossom(PAL.baby, q), white: blossom(PAL.white, q) };
    this.fp = ['pink', 'baby', 'white'].map((k) => fallPetal(PAL[k], q));
    this.sp = [1, 2].map((s) => sprig(Math.min(h * .4, B * 1.6), q, s * 5));
    this.fall = Array.from({ length: small ? 8 : 14 }, () => ({ x: r() * w, y: r() * h, v: 16 + r() * 26, rot: r() * 6.28, spin: (r() - .5) * 1.2, ph: r() * 6.28, k: (r() * 3) | 0, sc: .5 + r() * .5 }));
    this.sparks = Array.from({ length: small ? 10 : 18 }, () => ({ x: r() * w, y: r() * h, s: 3 + r() * 6, ph: r() * 6.28, sp: .8 + r() }));
  }

  drawBack(ctx, t) { // di belakang bunga utama
    const { q, B, w, h } = this; ctx.setTransform(q, 0, 0, q, 0, 0);
    SPRIGS.forEach(([x, lean], i) => {
      const k = ease((t - 7 - i * .8) / 6); if (k < .01) return; const s = this.sp[i % 2];
      ctx.save(); ctx.translate(w * x, h + 4); ctx.rotate(lean + Math.sin(t * .6 + i) * .03); ctx.scale(k, k); ctx.globalAlpha = .75 * k;
      ctx.drawImage(s.c, -s.ox, -s.oy, s.w, s.h); ctx.restore();
    });
    BLOSSOMS.forEach(([x, y, sz, p], i) => {
      const k = ease((t - 9 - i * .7) / 3); if (k < .01) return; const d = B * sz * 2 * k;
      ctx.save(); ctx.translate(w * x, h * y + Math.sin(t * .7 + i * 1.7) * B * .02); ctx.rotate(t * .15 * (i % 2 ? 1 : -1) + i);
      ctx.globalAlpha = .92; ctx.drawImage(this.bl[p].c, -d / 2, -d / 2, d, d); ctx.restore();
    });
    ctx.globalAlpha = 1;
  }

  drawFront(ctx, t, dt) { // di depan: kelopak jatuh & kilau bintang
    const { q, w, h, B } = this; ctx.setTransform(q, 0, 0, q, 0, 0);
    const fa = ease((t - 12) / 4), sa = ease((t - 10) / 4);
    if (fa > .01) for (const p of this.fall) {
      p.y += p.v * dt; p.rot += p.spin * dt; if (p.y > h + 30) { p.y = -30; p.x = Math.random() * w; }
      const f = this.fp[p.k], d = B * .16 * p.sc;
      ctx.save(); ctx.translate(p.x + Math.sin(t * .7 + p.ph) * 24, p.y); ctx.rotate(p.rot); ctx.globalAlpha = .7 * fa;
      ctx.drawImage(f.c, -d / 2, -d * .6, d, d * (f.h / f.w)); ctx.restore();
    }
    if (sa > .01) {
      ctx.globalCompositeOperation = 'lighter';
      for (const s of this.sparks) {
        const a = Math.max(0, Math.sin(t * s.sp + s.ph)), o = a * a * a * sa; if (o < .02) continue;
        const r = s.s * (.6 + .4 * a), x = s.x, y = s.y; ctx.globalAlpha = o; ctx.fillStyle = s.ph > 3.5 ? '#e6f7ff' : '#fff0f8';
        ctx.beginPath(); ctx.moveTo(x, y - r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.quadraticCurveTo(x, y, x, y + r);
        ctx.quadraticCurveTo(x, y, x - r, y); ctx.quadraticCurveTo(x, y, x, y - r); ctx.fill();
      }
      ctx.globalCompositeOperation = 'source-over';
    }
    ctx.globalAlpha = 1;
  }
}
