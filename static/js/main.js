// main.js — inisialisasi canvas, resize, interaksi & kontrol UI
import { Loop, tvAmount } from './animation.js';
import { Flower } from './flower.js';
import { Particles } from './particles.js';
import { TV } from './tv.js';
import { Ornaments } from './ornaments.js';

const $ = (id) => document.getElementById(id);
const cv = $('stage'), ctx = cv.getContext && cv.getContext('2d');

if (!ctx) {
  document.body.insertAdjacentHTML('beforeend', '<p class="fallback">Browser Anda belum mendukung HTML5 Canvas. Coba Chrome, Safari, Edge, atau Firefox terbaru.</p>');
} else {
  // Urutan gambar: belakang -> depan. Bunga pink (hero) paling depan & besar.
  const flowers = [
    // pengisi ruang: bunga kecil melayang pelan (tanpa batang)
    new Flower({ pal: 'baby', x: 0.12, y: 0.24, s: 0.3, t0: 2, dir: 1, seed: 31, float: true }),
    new Flower({ pal: 'white', x: 0.88, y: 0.22, s: 0.28, t0: 3, dir: 1, seed: 37, float: true }),
    new Flower({ pal: 'pink', x: 0.27, y: 0.2, s: 0.22, t0: 4, dir: 1, seed: 41, float: true }),
    new Flower({ pal: 'baby', x: 0.74, y: 0.19, s: 0.24, t0: 5, dir: 1, seed: 43, float: true }),
    // bunga kecil bertangkai di tepi buket
    new Flower({ pal: 'pink', x: 0.07, y: 0.58, s: 0.38, t0: 3.6, dir: -1, seed: 53 }),
    new Flower({ pal: 'baby', x: 0.93, y: 0.6, s: 0.34, t0: 4.4, dir: 1, seed: 59 }),
    // buket utama
    new Flower({ pal: 'baby', x: 0.26, y: 0.56, s: 0.68, t0: 1.8, dir: -1, seed: 11 }),
    new Flower({ pal: 'white', x: 0.75, y: 0.52, s: 0.6, t0: 3.2, dir: 1, seed: 23 }),
    new Flower({ pal: 'pink', x: 0.5, y: 0.4, s: 1, t0: 0, dir: 1, seed: 7, rays: true }),
  ];
  const hero = flowers.find((f) => f.useRays), parts = new Particles(), tv = new TV(), orn = new Ornaments();
  const coarse = matchMedia('(pointer:coarse)').matches;
  let glow = +$('glow').value, lean = 0, rt;

  function resize() {
    const w = innerWidth, h = innerHeight, q = Math.min(devicePixelRatio || 1, coarse ? 1.5 : 2);
    cv.width = Math.round(w * q); cv.height = Math.round(h * q);
    flowers.forEach((f) => f.resize(w, h, q)); parts.resize(w, h, coarse || w < 700); orn.resize(w, h, q);
  }

  const loop = new Loop((t, dt) => {
    const q = hero.q;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.setTransform(q, 0, 0, q, 0, 0);
    parts.draw(ctx, t, 'back', 1);
    orn.drawBack(ctx, t); // sprig & blossom di belakang buket
    for (const f of flowers) { f.lean += (lean - f.lean) * Math.min(1, dt * 3); f.draw(ctx, t, glow); }
    ctx.setTransform(q, 0, 0, q, 0, 0);
    orn.drawFront(ctx, t, dt); // kelopak jatuh & kilau bintang
    parts.update(dt, t, hero.cx, hero.cy, hero.R);
    parts.draw(ctx, t, 'front', Math.min(1, t / 1.5));
    tv.draw(ctx, t, tvAmount(t), hero.w, hero.h, q); // efek televisi paling atas
  });

  // Interaksi: mouse & sentuhan (Pointer Events)
  const move = (e) => { parts.m.x = e.clientX; parts.m.y = e.clientY; parts.m.on = true; lean = (e.clientX / innerWidth - 0.5) * 2; };
  const leave = () => { parts.m.on = false; lean = 0; };
  cv.addEventListener('pointermove', move); cv.addEventListener('pointerdown', move);
  cv.addEventListener('pointerleave', leave);
  cv.addEventListener('pointerup', (e) => e.pointerType === 'touch' && leave());

  // Kontrol
  const tg = $('toggle');
  const setPaused = (p) => { loop.paused = p; tg.textContent = p ? 'Play' : 'Pause'; tg.setAttribute('aria-pressed', p); };
  tg.onclick = () => setPaused(!loop.paused);
  $('restart').onclick = () => { loop.t = 0; setPaused(false); };
  $('glow').oninput = (e) => { glow = +e.target.value; };
  $('speed').oninput = (e) => { loop.speed = +e.target.value; };
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { loop.speed = 0.5; $('speed').value = 0.5; }

  const root = document.documentElement, req = root.requestFullscreen || root.webkitRequestFullscreen;
  const exit = document.exitFullscreen || document.webkitExitFullscreen;
  if (!req) $('fs').hidden = true; // mis. iPhone Safari tidak mendukung fullscreen
  else $('fs').onclick = () => ((document.fullscreenElement || document.webkitFullscreenElement) ? exit.call(document) : req.call(root));

  addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(resize, 120); });
  addEventListener('pagehide', () => loop.stop());
  addEventListener('pageshow', () => loop.start());

  resize(); loop.start();
}
