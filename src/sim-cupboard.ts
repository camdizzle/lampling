/** What lives in the cupboard and under the bed, as far as it moves by the time alone: spoons, umbrellas, harbour lamps. docs/world3/plan.md 6.5.
 * bolster and cup are walkers like any other (sim.ts; cups hop by sim-rattle.ts); sleeves have sim-cuff.ts. Events, all with `i`, which sim.ts adds by itself: `plip` (the ring on the water), `spoon` (it leaps), `stomp`.
 * For whoever writes a level:
 *   spoon   `y` is the height of its water, `range` half the length of its leap, `over` how high, `every` how often, `phase` when. It leaps to the right and back to the left by turns. Two with the same `phase` leap together. In a level with a moving sea it stays down while there is no water at that height; without any water near it, it lives in a barrel and always leaps.
 *   brolly  `range` how far it goes up and down round `y`. It shuts, shoots up, opens, and sinks. Shut it is narrow: that is the moment to pass beside it.
 *   swing   (`x`, `y`) is where its rope hangs, `cord` how long that is, `swing` how far it goes (radians). With `hangs` it sleeps, and hurts nobody, until its quay lurches; without, it always swings, once in `every` seconds. */
import { level, type Spawn } from './level';
import { DT, HERO, ease, type Emit } from './sim-base';
import { TOW, swingAt } from './sim-tow';
import type { Enemy, State } from './sim';

export const SPOON = { every: 3.4, over: 3.4, air: 1.15, /** the ring on the water comes so long before */ ring: 0.6, /** it waits so far under the surface, and is as deep in at both ends of its leap */ deep: 2.5, dip: 0.4 };
export const BROLLY = { /** open */ wide: 1.5, /** and shut */ slim: 0.84, /** seconds up and down again, and the share of them it takes to shoot up */ time: 4.8, up: 0.4 };
export const LAMP = { r: 0.42, cord: 3, swing: 0.6, every: 3.2 };
/** Whether sim.ts hands this creature over to `stepCupboard`. */
export const isCupboard = (p: Spawn) => p.kind === 'spoon' || p.kind === 'brolly' || p.kind === 'swing' || p.kind === 'sleeve';

/** Which leap a spoon is at, and how many seconds have gone since that leap began. The rest of the time it is under water; in its last `SPOON.ring` seconds the ring shows where it will come up. */
export const spoonTime = (p: Spawn, t: number): [leap: number, secs: number] => { const e = p.every ?? SPOON.every, q = t / e + (p.phase ?? 0), n = Math.floor(q); return [n, (q - n) * e]; };
/** The way leap `n` goes, and where it leaves the water. */
export const spoonFrom = (p: Spawn, n: number): [way: 1 | -1, x: number] => { const d = Math.abs(n) % 2 ? -1 : 1; return [d, p.x - p.range * d]; };
/** Where a spoon is at time `t`, and whether it is out of the water. For the rule, the drawing and the test player alike. */
export function spoonAt(p: Spawn, t: number): [x: number, y: number, out: boolean] {
  const [n, k] = spoonTime(p, t), u = k / SPOON.air, d = spoonFrom(p, n)[0]; if (u >= 1) return [p.x, p.y - SPOON.deep, false];
  return [p.x + (2 * u - 1) * p.range * d, p.y - SPOON.dip + ((p.over ?? SPOON.over) + SPOON.dip) * 4 * u * (1 - u), true];
}
/** Whether there is water for it to leap from. */
export function spoonLive(s: State, p: Spawn) {
  const h = s.noon?.tide?.h, at = (y: number) => Math.abs(y - p.y) < 0.7, own = level.waters.filter(w => p.x > w.x - 1 && p.x < w.x + w.w + 1 && at(w.y + w.h));
  if (own.length) return own.some(w => (w.wake === undefined || s.glow[w.wake] > 0) && (h === undefined || h < w.y + w.h + 0.4));
  return h === undefined || at(h);
}
/** Where an umbrella is in its round, 0 to 1: it shoots up until `BROLLY.up`, then sinks. `i` is its number in `spawns`. */
export const brollyTime = (p: Spawn, t: number, i: number) => { const k = t / BROLLY.time + (p.phase ?? i * 0.37); return k - Math.floor(k); };
/** How far it is shut, 0 to 1. */
export const brollyShut = (k: number) => ease(k / 0.1) * (1 - ease((k - 0.3) / 0.14));
export function brollyAt(p: Spawn, t: number, i: number): [x: number, y: number] { const k = brollyTime(p, t, i), u = BROLLY.up; return [p.x, p.y + p.range * (k < u ? -Math.cos((Math.PI * k) / u) : Math.cos((Math.PI * (k - u)) / (1 - u)))]; }
/** Whether a harbour lamp is awake: then it swings, and hurts. */
export function lampAwake(p: Spawn, s: State) { if (p.hangs === undefined) return true; const j = s.noon?.tow?.jerk[p.hangs] ?? -1; return j >= 0 && j < TOW.swings; }
/** How far its rope is out of plumb, for one that swings by the time alone. */
export const lampAngle = (p: Spawn, t: number) => (p.swing ?? LAMP.swing) * Math.sin(2 * Math.PI * (t / (p.every ?? LAMP.every) + (p.phase ?? 0)));
/** Where the light at the end of its rope is. */
export function lampAt(p: Spawn, s: State): [x: number, y: number] { if (p.hangs !== undefined) return swingAt(p, s); const a = lampAngle(p, s.t), c = p.cord ?? LAMP.cord; return [p.x + c * Math.sin(a), p.y - c * Math.cos(a)]; }

/** How far a point is from him: from the box he fills, a little smaller than he is. */
export const apart = (s: State, x: number, y: number, slim = 0.08) => Math.hypot(Math.max(0, Math.abs(s.x - x) - HERO.w / 2 + slim), Math.max(0, y - s.y - HERO.h + slim, s.y + slim - y));
/** He has landed on it or dashed through it: it is out, and he is thrown up as by any other creature (sim.ts). */
function out(s: State, e: Enemy, emit: Emit, landed: boolean) {
  e.alive = false; s.canDash = true; if (landed) { s.vy = s.prevJump ? 15.5 : 10.5; s.jumping = false; s.grounded = false; s.dashCool = 0; } emit('stomp', e.x, e.y, undefined, landed ? ++s.chain : undefined); return false;
}
/** He meets something so wide: true if it bruises him. Under water nobody can land on anything. */
function meets(s: State, e: Enemy, wide: number, emit: Emit) {
  const dx = Math.abs(s.x - e.x), dy = s.y - e.y; if (dx > wide || dy > 0.8 || dy < -HERO.h) return false;
  if (s.dashT > 0) return out(s, e, emit, false); if (s.vy < 0 && dy > 0.3 && !s.wet) return out(s, e, emit, true);
  return !s.chain || s.vy <= 0 || dy < 0.3;
}
/** One step of creature `i`, after he has moved, called like the shade's. True if it bruises him. It sets `e.x`, `e.y`; landed on or dashed through, it is out (`e.alive`), throws him up and gives him his dash back. */
export function stepCupboard(s: State, e: Enemy, sp: Spawn, i: number, _dt: number, emit: Emit): boolean {
  if (sp.kind === 'sleeve' || !e.alive || Math.abs(sp.x - s.x) > 30) return false;
  if (sp.kind === 'spoon') {
    // `roam`: this leap has been announced. No ring, no leap: also when he has only just come near, or the sea is not there.
    const last = (sp.every ?? SPOON.every) - SPOON.ring, [n, k] = spoonTime(sp, s.t), was = spoonTime(sp, s.t - DT);
    if (k >= last && was[1] < last && was[0] === n && spoonLive(s, sp)) { e.roam = 1; e.vx = spoonFrom(sp, n + 1)[0]; emit('plip', spoonFrom(sp, n + 1)[1], sp.y); }
    if (n !== was[0] && e.roam) { e.vx = spoonFrom(sp, n)[0]; emit('spoon', spoonFrom(sp, n)[1], sp.y); }
    if (k >= SPOON.air && k < last) e.roam = 0;
    const [x, y, up] = spoonAt(sp, s.t); if (!up || !e.roam) { e.x = sp.x; e.y = sp.y - SPOON.deep; return false; }
    e.x = x; e.y = y; return !s.won && meets(s, e, 0.75, emit);
  }
  if (sp.kind === 'brolly') { [e.x, e.y] = brollyAt(sp, s.t, i); const shut = brollyShut(brollyTime(sp, s.t, i)); return !s.won && meets(s, e, (BROLLY.wide + (BROLLY.slim - BROLLY.wide) * shut) / 2, emit); }
  // A lamp: asleep it hurts nobody, but whoever lands on it puts it out all the same.
  [e.x, e.y] = lampAt(sp, s); if (s.won || apart(s, e.x, e.y) >= LAMP.r) return false; const dy = s.y - e.y;
  if (s.dashT > 0) return out(s, e, emit, false); if (s.vy < 0 && dy > 0 && !s.wet) return out(s, e, emit, true);
  return lampAwake(sp, s) && (!s.chain || s.vy <= 0);
}
