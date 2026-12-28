/** Folded nights (`bolt`) that slip off their shelf when he is under them, unroll, lie, and wind themselves up again; upstairs (`stays`) they are not put back. docs/world2-board.md 6.3.
 * One clock for each: shaking, falling, lying, winding up, resting, and then it waits again. Whoever stands on a roll rides it. While it falls it bruises whoever is under it, him or a creature. Doors ask `boltOpens` (sim-hatch.ts has the door itself). */
import { level, type Solid } from './level';
import { DT, HERO, every, type Rule } from './sim-base';
import type { State } from './sim';

declare module './sim-base' { interface NoonState { bolt?: { /** per platform: seconds since it began to slip, 0 on its shelf */ since: number[] } } }
/** near: how far beside its edge it notices him; far: the same for one that stays, which he calls down from a safe place. shake: seconds before it falls. acc, max: how it falls. lie: how long it stays down. wind: how fast it goes up again. rest: before it can slip once more. */
export const SLIP = { near: 1.3, far: 2.4, shake: 0.45, acc: 60, max: 22, lie: 1.1, wind: 3.2, rest: 0.6 };
const FAST = SLIP.max / SLIP.acc, RUN = (SLIP.acc * FAST * FAST) / 2;
/** Seconds from the first shiver until it lies. */
export const boltDown = (o: Solid) => SLIP.shake + (RUN >= o.my! ? Math.sqrt((2 * o.my!) / SLIP.acc) : FAST + (o.my! - RUN) / SLIP.max);
/** How far below its shelf it is, so many seconds after it began. */
export function boltDrop(o: Solid, c: number) {
  if (c <= SLIP.shake) return 0; const end = boltDown(o), t = c - SLIP.shake;
  if (c < end) return t < FAST ? (SLIP.acc * t * t) / 2 : RUN + (t - FAST) * SLIP.max;
  return o.stays || c <= end + SLIP.lie ? o.my! : Math.max(0, o.my! - (c - end - SLIP.lie) * SLIP.wind);
}
/** What roll `i` is doing: for whoever draws it. */
export type BoltMode = 'shelf' | 'shake' | 'fall' | 'lie' | 'wind' | 'rest';
export function boltMode(s: State, i: number): BoltMode {
  const o = level.solids[i], c = s.noon!.bolt!.since[i], end = boltDown(o);
  return c <= 0 ? 'shelf' : c <= SLIP.shake ? 'shake' : c < end ? 'fall' : o.stays || c <= end + SLIP.lie ? 'lie' : c < end + SLIP.lie + o.my! / SLIP.wind ? 'wind' : 'rest';
}
export const boltSince = (s: State, i: number) => s.noon!.bolt!.since[i];

export const BOLT: Rule = {
  start(n) { n.bolt = { since: n.x.map(() => 0) }; },
  step(s, i, dt, emit) {
    const n = s.noon!, m = n.bolt!, o = level.solids[i], x = o.x + o.w / 2, was = m.since[i];
    if (!was) {
      // Also while he cannot be hurt: the doors depend on it.
      if (!s.won && Math.abs(s.x - x) < o.w / 2 + (o.stays ? SLIP.far : SLIP.near) && s.y < o.y && s.y > o.y - o.my! - 1.6) { m.since[i] = dt; emit('slip', x, o.y, i); }
      return;
    }
    const end = boltDown(o); let now = was + dt;
    if (was < end && now >= end) emit('unroll', x, o.y - o.my!, i);
    if (o.stays) now = Math.min(now, end + 9);
    else if (was < end + SLIP.lie && now >= end + SLIP.lie) emit('windup', x, o.y - o.my!, i);
    else if (now > end + SLIP.lie + o.my! / SLIP.wind + SLIP.rest) now = 0;
    m.since[i] = now; n.y[i] = -boltDrop(o, now);
    // It does not ask whom it falls on. No `n`: he did not land on them.
    if (n.y[i] < n.py[i]) s.enemies.forEach((e, k) => { const sp = level.spawns[k]; if (e.alive && (sp.kind === 'squint' || sp.kind === 'peep') && Math.abs(e.x - x) < o.w / 2 + 0.2 && e.y + 0.9 > o.y + n.y[i] && e.y < o.y + n.y[i] + 0.3) { e.alive = false; emit('stomp', e.x, e.y, k); } });
  },
  touch(s, i) {
    const n = s.noon!, o = level.solids[i]; if (n.y[i] >= n.py[i]) return null;
    const foot = o.y + n.y[i], half = HERO.w / 2 - 0.1;
    return s.x + half > o.x && s.x - half < o.x + o.w && s.y + HERO.h > foot && s.y < foot + 0.2 ? o.x + o.w / 2 : null;
  },
  key: s => every('bolt').map(i => { const c = s.noon!.bolt!.since[i]; return c && Math.abs(level.solids[i].x - s.x) < 14 ? (level.solids[i].stays && c > boltDown(level.solids[i]) ? 'd' : Math.round(c * 8)) : ''; }).join('.'),
};
/** Whether roll `i` holds its door open just now: while it lies, and for the first half of its way up. */
export function boltOpens(s: State, i: number): boolean { const o = level.solids[i], c = s.noon!.bolt!.since[i]; return c >= boltDown(o) - DT / 2 && -s.noon!.y[i] >= o.my! / 2; }
