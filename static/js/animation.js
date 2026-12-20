// animation.js — timeline 5 tahap animasi + render loop (requestAnimationFrame)
export const ease = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
const seg = (t, a, b) => ease((t - a) / (b - a));

// Tahap: 1 initial, 2 bud, 3 blooming, 4 full bloom, 5 idle (t dalam detik animasi)
export function timeline(t) {
  return {
    glowIntro: seg(t, 0.3, 3),
    stem: seg(t, 2.5, 6.5),
    bud: seg(t, 5, 7.5),
    leaves: seg(t, 5, 10),
    bloom: seg(t, 7, 16),
    boost: 1 + 0.2 * seg(t, 13, 17), // glow menguat saat full bloom
    stage: t < 2.5 ? 1 : t < 7 ? 2 : t < 16 ? 3 : t < 18 ? 4 : 5,
  };
}

export class Loop {
  constructor(step) {
    this.step = step; this.t = 0; this.speed = 1; this.paused = false;
    this.raf = 0; this.last = 0; this.tick = this.tick.bind(this);
  }
  start() { if (!this.raf) { this.last = performance.now(); this.raf = requestAnimationFrame(this.tick); } }
  stop() { cancelAnimationFrame(this.raf); this.raf = 0; }
  tick(now) {
    const dt = this.paused ? 0 : Math.min(0.05, (now - this.last) / 1000) * this.speed;
    this.last = now; this.t += dt;
    this.step(this.t, dt);
    this.raf = requestAnimationFrame(this.tick);
  }
}

// Intensitas efek TV: kuat saat bunga-bunga muncul & mekar, lalu mereda jadi scanline tipis
export const tvAmount = (t) => Math.max(0.12, seg(t, 4, 5.5) * (1 - seg(t, 16, 24)));
