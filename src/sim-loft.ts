/** World 5's footholds.
 * whirl: an arm of an airer. It lies flat for the share `on` of every `period`, then spins; whoever stands on it when it starts is thrown up (`my` units a second, 0: he just falls).
 * suds:  a raft of soapsuds. It bears him for `period` seconds (default 0.8), then it goes, with him on it; whoever hops off in time finds it whole again.
 * goose: one of a long row that flies against him, `mx` far in `period` seconds, over and over. Under him it dips, then climbs, up to `my`; without him it sinks back into its row. */
import { level, type Solid } from './level';
import { clamp, every, type Rule } from './sim-base';

declare module './sim-base' { interface NoonState { suds?: number[]; goose?: number[] } }
export const WHIRL = { warn: 0.4 };
export const SUDS = { bear: 0.85, sink: 0.5, back: 2.4 };
export const GOOSE = { dip: 0.5, climb: 1.5, sink: 1.2 };
/** Where an airer's arm is in its round, 0 to 1: flat below `on`. */
export const whirlPhase = (o: Solid, t: number) => { const k = t / o.period! + (o.phase ?? 0); return k - Math.floor(k); };
export const WHIRLS: Rule = {
  start() {},
  step(s, i, dt, emit) { const o = level.solids[i], a = whirlPhase(o, s.t - dt), b = whirlPhase(o, s.t); if (a < o.on! && b >= o.on! && Math.abs(o.x + o.w / 2 - s.x) < 22) { if (s.ride === i && o.my) { s.vy = o.my; s.y += 0.1; s.grounded = false; s.ride = -1; s.coyote = 0; s.jumping = false; s.canDash = true; emit('flung', s.x, s.y, i); } else emit('whirl', o.x + o.w / 2, o.y + o.h, i); } },
  gone: (s, i) => whirlPhase(level.solids[i], s.t) >= level.solids[i].on!,
};
/** `suds[i]`: how long it has borne him; past what it bears, how long it has been going, then gone. */
export const SUD: Rule = {
  start(n) { n.suds = n.x.map(() => 0); },
  step(s, i, dt, emit) {
    const n = s.noon!, q = n.suds!, bear = level.solids[i].period ?? SUDS.bear, on = s.ride === i, was = q[i];
    if (q[i] < bear) { q[i] = on ? q[i] + dt : Math.max(0, q[i] - dt * 2.5); n.y[i] = -0.12 * clamp(q[i] / bear, 0, 1); if (was < bear && q[i] >= bear) emit('suds-go', level.solids[i].x + level.solids[i].w / 2, level.solids[i].y + level.solids[i].h, i); return; }
    q[i] += dt; const u = q[i] - bear; if (u < SUDS.sink) n.y[i] = -0.12 - 14 * u * u; else if (u < SUDS.back) n.y[i] = 0; else { q[i] = 0; emit('suds-back', level.solids[i].x + level.solids[i].w / 2, level.solids[i].y + level.solids[i].h, i); }
  },
  gone: (s, i) => { const u = s.noon!.suds![i] - (level.solids[i].period ?? SUDS.bear); return u >= SUDS.sink; },
  back(s) { const n = s.noon!; n.suds!.fill(0); for (const i of every('suds')) n.y[i] = n.py[i] = 0; },
  key: s => every('suds').map(i => (Math.abs(level.solids[i].x - s.x) < 10 && s.noon!.suds![i] ? Math.round(s.noon!.suds![i] * 8) : '')).join('.'),
};
/** `goose[i]`: seconds it has carried him, below 0 while it does not. */
export const GEESE: Rule = {
  start(n) { n.goose = n.x.map(() => 0); for (const i of every('goose')) n.x[i] = n.px[i] = along(level.solids[i], 0); },
  step(s, i, dt, emit) {
    const n = s.noon!, q = n.goose!, o = level.solids[i], on = s.ride === i; n.x[i] = along(o, s.t); if (Math.abs(n.x[i] - n.px[i]) > 1) { n.y[i] = 0; q[i] = 0; return; }
    if (on) { if (!q[i]) emit('honk', o.x + n.x[i] + o.w / 2, o.y + o.h, i); q[i] += dt; } else q[i] = 0;
    if (on) n.y[i] += (q[i] < 0.25 ? -GOOSE.dip * 2 : n.y[i] < (o.my ?? 8) ? GOOSE.climb : 0) * dt; else n.y[i] += clamp(-n.y[i], -GOOSE.sink * dt, GOOSE.sink * dt);
  },
  back(s) { const n = s.noon!; n.goose!.fill(0); for (const i of every('goose')) n.y[i] = n.py[i] = 0; },
};
const along = (o: Solid, t: number) => { const k = t / o.period! + (o.phase ?? 0); return o.mx! * (k - Math.floor(k)); };
