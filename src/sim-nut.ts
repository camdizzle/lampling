/** A nut on a screw that lies across a gap (`nut`). Every time he lands on it, it turns once and goes `on` units along, at most `mx` from its place (`mx` below 0: to the left). Left alone it unscrews itself again, slowly.
 * It is a floor from above only, and it carries him: he goes on by jumping on the spot. */
import { level } from './level';
import { clamp, every, type Rule } from './sim-base';

declare module './sim-base' { interface NoonState { nut?: { /** how far along each is to be */ to: number[]; /** seconds since he was last on it */ idle: number[] } } }
export const NUT = { step: 2.2, speed: 6.5, wait: 3.5, home: 1.1 };
export const NUTS: Rule = {
  start(n) { n.nut = { to: n.x.map(() => 0), idle: n.x.map(() => 0) }; },
  step(s, i, dt) {
    const n = s.noon!, q = n.nut!, o = level.solids[i], d = Math.sign(o.mx!);
    // While he is in the air over it, it waits for him.
    const over = Math.abs(s.x - o.x - o.w / 2 - n.x[i]) < o.w && s.y > o.y && s.y < o.y + o.h + 5; if (s.ride === i || over) q.idle[i] = 0; else if (q.to[i]) { q.idle[i] += dt; if (q.idle[i] > NUT.wait) q.to[i] = d * Math.max(0, q.to[i] * d - NUT.home * dt); }
    n.x[i] += clamp(q.to[i] - n.x[i], -NUT.speed * dt, NUT.speed * dt);
  },
  land(s, i, emit) { const o = level.solids[i], q = s.noon!.nut!, d = Math.sign(o.mx!), to = d * Math.min(Math.abs(o.mx!), Math.abs(q.to[i]) + (o.on ?? NUT.step)); q.idle[i] = 0; if (to === q.to[i]) return; q.to[i] = to; emit('nut', o.x + o.w / 2 + s.noon!.x[i], o.y + o.h, i, Math.round(Math.abs(to) / (o.on ?? NUT.step))); },
  back(s) { const n = s.noon!, q = n.nut!; for (const i of every('nut')) { q.to[i] = q.idle[i] = 0; n.x[i] = n.px[i] = 0; } },
  key: s => s.noon!.nut!.to.map((t, i) => (t && Math.abs(level.solids[i].x + t - s.x) < 16 ? Math.round(t * 2) : '')).join(','),
};
