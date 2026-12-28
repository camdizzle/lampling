/** Beds and the piano (`adrift` without `bow`). It goes where the light goes: stand at the foot and it sails, stand in the middle and it stops, jump and it slides back under you, fall off and it comes for you. docs/world3/plan.md 6.3; the trial is in docs/world3/trial/rules/sim-adrift.ts.
 * It lies `draught` deep in the sea (`n.tide.h`), its place is `n.x[i]`, `n.y[i]`, and the common part carries whoever stands on it. A sill with a `mark` in its way stops it while that is shut (`sillOpen`); a sill never shuts on it.
 * Head and foot have a rail: nobody walks over an end by mistake, he leans against it. A jump or a dash goes over. So whoever only runs to the foot stands there, and sails.
 * Under anything low it ducks a little. What is lower than he is brushes him off or, if he jumps, lets him run over it while the bed slips through beneath.
 * It keeps what sleeps in it dry: a spoon that would leap up through a bed knocks from below and stays down, and one that comes down on a bed is gone.
 * Events: `aboard`, `astern` (he has gone overboard, or has only just come, and it sets off after him; `n` how far it has to go), and on the piano `key-note` (`n` the key, 0 at the left). */
import { level } from './level';
import { HERO, clamp, type Emit, type NoonState, type Rule } from './sim-base';
import type { State } from './sim';
import { spoonFrom, spoonTime } from './sim-cupboard';
import './sim-tide';

declare module './level' { interface Solid { /** adrift: a piano with so many white keys along its top, which his feet play */ keys?: number } }
declare module './sim-base' { interface NoonState { adrift?: { /** per platform: its speed */ v: number[]; /** which way she is going, seconds she has spent turning round, seconds for which she still hurts nobody (ferry) */ way: number[]; turn: number[]; kind: number[] };
  beds?: { /** per platform: it is on its way to him */ after: boolean[]; /** how far it ducks */ duck: number[]; /** the key under his feet or -1, and seconds until the next may sound */ key: number; rest: number; /** seconds since something knocked at it from below */ knock: number[] } } }
export const ADRIFT = { /** how far past its ends it sees him; in its own water it always does */ see: 16, /** best speed, and how it gets there */ top: 10, acc: 16, keen: 4.6, /** half as wide as the middle where it stands still */ slack: 0.5, /** never drawn or built narrower */ wide: 6.5,
  /** how far his middle stays from an end */ rail: 0.45, /** how far it ducks at most, how fast, and how far ahead of what is low */ duck: 0.3, ducks: 2.4, ahead: 1.6, /** seconds between two notes of the piano */ note: 0.11 };
/** For this rule and the ferry's. Whichever starts first makes it. */
export const newAdrift = () => ({ v: level.solids.map(() => 0), way: level.solids.map(() => 0), turn: level.solids.map(() => 0), kind: level.solids.map(() => 0) });
const isBed = (i: number) => level.solids[i].kind === 'adrift' && !level.solids[i].bow;
/** Its left end, its right end and its top, now. */
export const bedAt = (s: State, i: number): [x0: number, x1: number, top: number] => { const o = level.solids[i], n = s.noon!; return [o.x + n.x[i], o.x + n.x[i] + o.w, o.y + o.h + n.y[i]]; };
/** Which bed he is on, or -1. */
export const inBed = (s: State) => (s.ride >= 0 && isBed(s.ride) ? s.ride : -1);
/** The key at `x`, or -1 if this is no piano. */
export function keyAt(s: State, i: number, x: number) { const o = level.solids[i]; return o.keys ? clamp(Math.floor(((x - o.x - s.noon!.x[i]) / o.w) * o.keys), 0, o.keys - 1) : -1; }
/** How fast it wants to go when he is `d` to the right of its middle. */
export const keenOn = (d: number, top = ADRIFT.top) => (Math.abs(d) < ADRIFT.slack ? 0 : clamp((d - Math.sign(d) * ADRIFT.slack) * ADRIFT.keen, -top, top));
/** How much lower it would have to lie for him to pass under what is above it, as far as it can. */
function low(i: number, x: number, up: number) { const o = level.solids[i], top = o.y + o.h + up; let d = 0; for (const q of level.solids) if (q.kind === 'ground' && q.y > top - 0.2 && q.x < x + o.w + ADRIFT.ahead && q.x + q.w > x - ADRIFT.ahead) d = Math.max(d, top + HERO.h + 0.1 - q.y); return clamp(d, 0, ADRIFT.duck); }
/** Spoons do not come up through a mattress, and do not go down through one. */
function shelter(s: State, i: number, n: NoonState) {
  const [a, b, top] = bedAt(s, i); level.spawns.forEach((p, k) => {
    const e = s.enemies[k]; if (p.kind !== 'spoon' || !e.alive || !e.roam || Math.abs(p.x - (a + b) / 2) > 12) return; const [leap, t] = spoonTime(p, s.t);
    if (t > 0.6 ? (p.every ?? 3.4) - t < 0.03 && inside(spoonFrom(p, leap + 1)[1], a, b) : e.y < top + 0.1 && t > 0.3 && inside(e.x, a, b)) { e.roam = 0; n.beds!.knock[i] = 0; }
  });
}
const inside = (x: number, a: number, b: number) => x > a + 0.05 && x < b - 0.05;
/** He sets his foot on a key. */
function play(s: State, i: number, emit: Emit, landed: boolean) { const b = s.noon!.beds!, k = keyAt(s, i, s.x); if (k < 0 || !landed && (k === b.key || b.rest > 0)) return; b.key = k; b.rest = ADRIFT.note; emit('key-note', s.x, s.y, i, k); }

export const DRIFTER: Rule = {
  start(n) { n.adrift ??= newAdrift(); n.beds = { after: level.solids.map(() => false), duck: level.solids.map(() => 0), key: -1, rest: 0, knock: level.solids.map(() => 9) }; level.solids.forEach((o, i) => { if (isBed(i)) n.y[i] = n.py[i] = Math.max(0, level.tide!.start - (o.draught ?? 0.4) - o.y); }); },
  tick(s, dt) { const b = s.noon!.beds!; b.rest = Math.max(0, b.rest - dt); if (inBed(s) < 0) b.key = -1; },
  step(s, i, dt, emit) {
    const n = s.noon!, o = level.solids[i], b = n.beds!, a = n.adrift!, on = s.ride === i, x0 = o.x + n.x[i], half = o.w / 2, float = Math.max(0, n.tide!.h - (o.draught ?? 0.4) - o.y), up = float > 0.02;
    const press = up ? low(i, x0, float) : 0; b.duck[i] += clamp(press - b.duck[i], -ADRIFT.ducks * dt, ADRIFT.ducks * dt); n.y[i] = Math.max(0, float - b.duck[i]); b.knock[i] = Math.min(9, b.knock[i] + dt);
    let lo = o.x0 ?? o.x, hi = o.x1 ?? o.x + o.w; const own = s.x > lo - 3 && s.x < hi + 3;
    // He leans on the rail.
    if (on && s.dashT <= 0) { const r = s.x - x0, lean = half - ADRIFT.rail; if (r > half + lean && s.vx > 0) { s.x = x0 + half + lean; s.vx = 0; } else if (r < half - lean && s.vx < 0) { s.x = x0 + half - lean; s.vx = 0; } }
    const d = s.x - x0 - half, near = on || (own || Math.abs(d) < (o.see ?? ADRIFT.see) + half) && Math.abs(s.y - o.y - o.h - n.y[i]) < 12; let want = up && near ? keenOn(d, o.top) : 0;
    level.solids.forEach((q, k) => { if (q.kind !== 'sill' || q.mark === undefined || n.sill![k]) return; if (x0 + half < q.x) hi = Math.min(hi, o.pen ?? q.x - 0.3); else lo = Math.max(lo, q.x + q.w + 0.3); });
    // It comes to rest at the end of its water, and does not run into it.
    const left = Math.max(0, want > 0 ? hi - o.w - x0 : x0 - lo); want = Math.sign(want) * Math.min(Math.abs(want), Math.sqrt(2 * ADRIFT.acc * 0.9 * left)); if (!up) a.v[i] = 0;
    a.v[i] += clamp(want - a.v[i], -ADRIFT.acc * dt, ADRIFT.acc * dt); let x = x0 + a.v[i] * dt; if (x < lo || x > hi - o.w) { x = clamp(x, lo, hi - o.w); a.v[i] = 0; } n.x[i] = x - o.x;
    if (on || Math.abs(d) < half + 0.4 || !want) b.after[i] = false; else if (!b.after[i] && Math.abs(d) > half + 1.2 && Math.abs(want) > 2) { b.after[i] = true; emit('astern', x + half, o.y + o.h + n.y[i], i, Math.abs(d)); }
    if (on) play(s, i, emit, false); shelter(s, i, n);
  },
  land(s, i, emit) { emit('aboard', s.x, s.y, i); s.noon!.beds!.key = -1; play(s, i, emit, true); },
  /** Back where it lay: at the bank where he begins again. */
  back(s) { const n = s.noon!, b = n.beds!; level.solids.forEach((_, i) => { if (!isBed(i)) return; n.x[i] = n.adrift!.v[i] = b.duck[i] = 0; b.after[i] = false; }); b.key = -1; },
  key: s => level.solids.map((o, i) => (isBed(i) && Math.abs(o.x + s.noon!.x[i] - s.x) < 30 ? Math.round(s.noon!.adrift!.v[i]) : '')).join(','),
};
