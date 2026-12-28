/** Cups (`cup`) are nervous: a moment after he lands or bounces, every one near him hops. docs/world3/plan.md 6.5.
 * They walk by themselves (sim.ts, like a peep), and go on walking in the air. This rule only lifts them. Knocked over, a cup is up again after a while, once he is far enough away; put to sleep by its flower (`wake`), it stays down.
 * A hollow hill of china: a `ground` or `leaf` with `see`. Whoever lands on it is heard so far off to each side, and `boom` is said.
 * When the bell has rung they all hop once, for joy. Events: `clink` (`n` how many of them hop, `x`, `y` where he is), `boom` (`i` in `solids`). */
import { level } from './level';
import type { Emit, Rule } from './sim-base';
import type { State } from './sim';

declare module './sim-base' { interface NoonState { rattle?: { /** seconds until they hop, 0 if nobody has landed; and how far off they hear it */ wait: number; near: number; /** he stood a step ago, how fast he fell, and how many he had bounced off */ stood: boolean; vy: number; chain: number; rung: boolean; /** per creature: how high it is, how fast it rises, how long it has lain there */ up: number[]; v: number[]; down: number[] } } }
export const RATTLE = { near: 5, late: 0.2, high: 2.75, air: 1, /** seconds until it stands up again, and how far off he must be */ up: 4, far: 6, /** a softer landing than this nobody hears */ soft: 4 };
/** How fast it leaves the ground, and what pulls it back. */
const HOP = (4 * RATTLE.high) / RATTLE.air, FALL = (2 * HOP) / RATTLE.air;
const cups = () => level.spawns.flatMap((p, i) => (p.kind === 'cup' ? [i] : []));
/** What he has just come down on, if it is hollow. */
const hollow = (s: State) => level.solids.findIndex(o => o.see !== undefined && (o.kind === 'ground' || o.kind === 'leaf') && Math.abs(o.y + o.h - s.y) < 0.05 && s.x > o.x - 0.35 && s.x < o.x + o.w + 0.35);
function hop(s: State, near: number, emit: Emit) {
  const r = s.noon!.rattle!; let n = 0;
  for (const i of cups()) {
    const e = s.enemies[i], p = level.spawns[i]; if (!e.alive || r.up[i] || e.vy || Math.abs(e.x - s.x) > near || near === RATTLE.near && Math.abs(e.y - s.y) > 6) continue;
    // One that walks in its sleep falls by its own rule (`roam` in sim.ts): upwards is below 0 there.
    if (p.roams && e.roam >= 0.4) e.vy = -HOP * 0.95; else { r.v[i] = HOP; r.up[i] = 1e-3; } n++;
  }
  if (n) emit('clink', s.x, s.y, undefined, n);
}
export const RATTLES: Rule = {
  start(n) { const zero = () => level.spawns.map(() => 0); n.rattle = { wait: 0, near: 0, stood: true, vy: 0, chain: 0, rung: false, up: zero(), v: zero(), down: zero() }; },
  step(s, _i, dt, emit) {
    const r = s.noon!.rattle!, landed = s.grounded && !r.stood && r.vy < -RATTLE.soft, bounced = s.chain > r.chain, on = landed ? hollow(s) : -1; r.stood = s.grounded; r.chain = s.chain; if (!s.grounded) r.vy = s.vy;
    if (on >= 0) emit('boom', s.x, s.y, on);
    if (landed || bounced) { r.near = Math.max(r.wait > 0 ? r.near : 0, on < 0 ? RATTLE.near : level.solids[on].see!); r.wait = RATTLE.late; }
    else if (r.wait > 0 && (r.wait = Math.max(0, r.wait - dt)) === 0) hop(s, r.near, emit);
    if (s.won && !r.rung) { r.rung = true; hop(s, 16, emit); }
    for (const i of cups()) {
      const e = s.enemies[i], p = level.spawns[i];
      if (!e.alive) {
        if (r.up[i]) { r.v[i] -= FALL * dt; r.up[i] = Math.max(0, r.up[i] + r.v[i] * dt); if (!r.up[i]) r.v[i] = 0; }
        r.down[i] += dt; if (r.down[i] < RATTLE.up || Math.abs(s.x - e.x) < RATTLE.far || s.won || p.wake !== undefined && s.blooms[p.wake]) continue;
        // It gets up where it fell, or at home if it walks in its sleep.
        Object.assign(e, { alive: true, vy: 0, y: p.y }); if (p.roams) Object.assign(e, { x: p.x, roam: 0 }); r.down[i] = r.up[i] = r.v[i] = 0; continue;
      }
      if (p.roams && e.roam >= 0.4) { if (r.up[i]) { e.vy = -r.v[i]; r.up[i] = r.v[i] = 0; } continue; }
      if (r.up[i]) { r.v[i] -= FALL * dt; r.up[i] = Math.max(0, r.up[i] + r.v[i] * dt); if (!r.up[i]) r.v[i] = 0; e.y = p.y + r.up[i]; }
    }
  },
  back(s) { const r = s.noon!.rattle!; r.wait = r.vy = r.chain = 0; r.stood = true; for (const i of cups()) if (r.up[i]) { r.up[i] = r.v[i] = 0; if (s.enemies[i].alive) s.enemies[i].y = level.spawns[i].y; } },
  key: s => { const r = s.noon!.rattle!; return `${Math.ceil(r.wait * 20)}.${cups().filter(i => Math.abs(s.enemies[i].x - s.x) < 14).map(i => (r.up[i] ? Math.round(r.v[i] / 3) : s.enemies[i].alive ? '' : 'o')).join()}`; },
};
/** For whoever draws a cup: how high it is off its floor, 0 while it walks. */
export const hopOf = (s: State, i: number) => s.noon?.rattle?.up[i] ?? 0;
