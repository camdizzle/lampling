/** Dandelion seeds (`seed`): he stands on the crown of one, it lets go of its clock and carries him by (`mx`, `my`) in `period` seconds, rising `top` higher on the way. There it waits a moment, then goes on without him, and a new one opens where it began. */
import { level } from './level';
import { ease, every, type Rule } from './sim-base';

declare module './sim-base' { interface NoonState { seed?: { /** per platform: seconds since it set off, 0 while it waits */ t: number[] } } }
export const SEEDS = { stay: 1.1, back: 1.6, wait: 0.25 };
export const SEED: Rule = {
  start(n) { n.seed = { t: n.x.map(() => 0) }; },
  step(s, i, dt, emit) {
    const n = s.noon!, q = n.seed!, o = level.solids[i], T = o.period!; if (!q.t[i]) return; const was = q.t[i], t = (q.t[i] += dt), end = SEEDS.wait + T + SEEDS.stay;
    if (was < SEEDS.wait && t >= SEEDS.wait) emit('seed-off', o.x + o.w / 2, o.y + o.h, i);
    if (t < end) { const u = Math.max(0, Math.min(1, (t - SEEDS.wait) / T)), k = ease(u); n.x[i] = o.mx! * k; n.y[i] = (o.my ?? 0) * k + (o.top ?? 0) * Math.sin(Math.PI * k); return; }
    if (was < end) { emit('seed-gone', o.x + n.x[i] + o.w / 2, o.y + n.y[i] + o.h, i); n.x[i] = n.y[i] = n.px[i] = n.py[i] = 0; return; }
    if (t > end + SEEDS.back) q.t[i] = 0;
  },
  gone: (s, i) => s.noon!.seed!.t[i] >= SEEDS.wait + level.solids[i].period! + SEEDS.stay,
  land(s, i) { const q = s.noon!.seed!; if (!q.t[i]) q.t[i] = 1 / 120; },
  back(s) { const n = s.noon!; n.seed!.t.fill(0); for (const i of every('seed')) n.x[i] = n.y[i] = n.px[i] = n.py[i] = 0; },
  key: s => level.solids.map((o, i) => (o.kind === 'seed' && Math.abs(o.x + s.noon!.x[i] - s.x) < 14 && s.noon!.seed!.t[i] ? Math.round(s.noon!.seed!.t[i] * 15) : '')).join('.'),
};
