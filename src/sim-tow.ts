/** The train of quays (`tow`), which answers: he lands on a piece, its rope goes taut and pulls it forward; a little later the next one lurches away. Whoever runs on is carried. docs/world3/plan.md 6.5; the trial is in docs/world3/trial/runs/tow.ts.
 * Harbour lamps (`swing`) hang still until the piece in their `hangs` has lurched, then swing for a while. So whoever goes with the rope runs past them asleep, and whoever stops has them before him. Events: `rope`, `lurch` (`i` the piece), `hook`.
 * For whoever writes a level:
 *   One piece may be made of several floors: give them the same `group`. They move as one, and whoever stands on any of them stands on the piece.
 *   `mx` is how far it goes (3 if absent). It goes once, and never comes back while he is on his way; when he has been set down at a post all lie where they lay.
 *   The next piece is the one after it, if that is no further off than `ROW`: so a pier in between ends a row, and the wave does not run on.
 *   With `my` it is no quay but the seat on the crane's hook: once he sits on it, it takes him up by `my` and across by `mx` in `period` seconds and waits there. When he has left it, it comes back down for him. */
import { level, type Solid, type Spawn } from './level';
import { ease, type NoonState, type Rule } from './sim-base';
import type { State } from './sim';

declare module './sim-base' { interface NoonState { tow?: { /** per platform: seconds until it lurches, 0 if nothing is due; seconds since he landed on it, 0 before; seconds since it lurched and came to a stop with a jolt (that is when its lamps fly out), -1 if never */ due: number[]; on: number[]; jerk: number[]; /** seconds since it set off, -1 if never */ ran: number[];
  /** how often he has fallen in since the last post he reached, which that was, and whether he has stood on something since */ dips: number; post: number; dry: boolean } } }
export const TOW = { long: 8, apart: 5.4, /** his rope */ taut: 0.25, pull: 3, speed: 6, /** then the next one */ next: 1.5, away: 3, /** seconds its lamps swing */ swings: 6,
  /** Whoever has fallen in so often between two posts, and whoever plays gently: the next one waits so long for him, so that the gap stays small. */ dips: 3, waits: 6,
  /** how far a piece dips under his feet, and when its rope jerks */ dip: 0.09, /** the seat: how long it holds still first, and how long it stays away from an empty pier */ sit: 0.45, home: 1.2, sinks: 2.2 };
/** Two pieces further apart than this are not tied to each other. */
const ROW = 6.5;
/** How far a lamp swings out, how fast that dies down, and seconds there and back. */
const SWING = { out: 0.75, dies: 0.35, time: 2.4 };

export interface Piece { /** numbers in `solids`; the first one keeps the clocks */ parts: number[]; x: number; end: number; top: number; pull: number; next: Piece | null; seat: boolean }
let known: Solid[] | null = null, pieces: Piece[] = [], mine: (Piece | undefined)[] = [];
/** The pieces of the level being played, from left to right. */
export function train(): Piece[] {
  if (known === level.solids) return pieces; known = level.solids; mine = []; const by = new Map<unknown, Piece>();
  known.forEach((o, i) => { if (o.kind !== 'tow') return; const k = o.group ?? `alone ${i}`; let p = by.get(k); if (!p) by.set(k, p = { parts: [], x: o.x, end: o.x + o.w, top: o.y + o.h, pull: o.mx ?? TOW.pull, next: null, seat: o.my !== undefined }); p.parts.push(i); p.x = Math.min(p.x, o.x); p.end = Math.max(p.end, o.x + o.w); p.top = Math.min(p.top, o.y + o.h); mine[i] = p; });
  pieces = [...by.values()].sort((a, b) => a.x - b.x); const row = pieces.filter(p => !p.seat); row.forEach((p, k) => { const n = row[k + 1]; if (n && n.x - p.end <= ROW) p.next = n; }); return pieces;
}
export const pieceOf = (i: number) => (train(), mine[i]);
/** Whether the next one waits for him. */
export const patient = (s: State) => s.gentle || s.noon!.tow!.dips >= TOW.dips;
const lay = (n: NoonState, p: Piece, x: number, y: number) => { for (const k of p.parts) { n.x[k] = x; n.y[k] = y; } };
/** A quay lies on the water: it gives a little when somebody lands on it, and when it is jerked. */
const heave = (u: number) => (u <= 0 || u > 1.6 ? 0 : -TOW.dip * Math.exp(-2.6 * u) * Math.sin(u * 7) * 1.6);

/** The seat on the hook: `on` is how far it is on its way, in seconds; `due` how long it has been empty; `jerk` 0 once it has let go. */
function seat(s: State, p: Piece, dt: number, emit: (type: 'rope' | 'hook', x: number, y: number, i: number) => void) {
  const n = s.noon!, t = n.tow!, i = p.parts[0], o = level.solids[i], long = o.period ?? 5, aboard = p.parts.includes(s.ride); let q = t.on[i];
  if (aboard) { if (q === 0) emit('rope', o.x + o.w / 2, o.y + o.h, i); t.due[i] = 0; q = Math.min(TOW.sit + long, q + dt); if (q === TOW.sit + long && t.jerk[i] < 0) { t.jerk[i] = 0; emit('hook', o.x + o.w / 2 + n.x[i], o.y + o.h + n.y[i], i); } }
  // Empty, it comes back, but never down on anybody's head: it goes through him, as a floor from above does.
  else if (q > 0 && (t.due[i] += dt) > TOW.home) { q = Math.max(0, q - dt * TOW.sinks); if (q < long * 0.9) t.jerk[i] = -1; if (q === 0) t.due[i] = 0; }
  t.on[i] = q; const u = Math.max(0, (q - TOW.sit) / long); lay(n, p, (o.mx ?? 0) * ease((u - 0.3) / 0.7), o.my! * ease(u)); for (const k of p.parts) { t.on[k] = t.on[i]; t.jerk[k] = t.jerk[i]; t.due[k] = t.due[i]; }
}

export const TRAIN: Rule = {
  start(n) { const l = n.x.length, all = (v: number) => Array<number>(l).fill(v); n.tow = { due: all(0), on: all(0), jerk: all(-1), ran: all(-1), dips: 0, post: -1, dry: true }; },
  tick(s) { const t = s.noon!.tow!; if (s.post !== t.post) { t.post = s.post; t.dips = 0; } if (s.wet && t.dry) { t.dips++; t.dry = false; } else if (s.grounded) t.dry = true; },
  step(s, i, dt, emit) {
    const p = pieceOf(i)!, n = s.noon!, t = n.tow!; if (p.parts[0] !== i) return; if (p.seat) { seat(s, p, dt, emit); return; }
    if (t.on[i] > 0) t.on[i] += dt; if (t.ran[i] >= 0) t.ran[i] += dt; if (t.jerk[i] >= 0) t.jerk[i] += dt;
    if (t.due[i] > 0 && (t.due[i] -= dt) <= 1e-9) {
      t.due[i] = t.ran[i] = 0; emit('lurch', p.x + n.x[i], p.top, i); const q = p.next?.parts[0]; if (q !== undefined && t.ran[q] < 0 && !t.due[q]) for (const k of p.next!.parts) t.due[k] = patient(s) ? TOW.waits : TOW.next;
    }
    const x = t.ran[i] < 0 ? 0 : Math.min(p.pull, n.x[i] + TOW.speed * dt); if (x === p.pull && t.jerk[i] < 0) t.jerk[i] = 0;
    lay(n, p, x, heave(t.on[i]) + heave(t.jerk[i])); for (const k of p.parts) { t.due[k] = t.due[i]; t.on[k] = t.on[i]; t.jerk[k] = t.jerk[i]; t.ran[k] = t.ran[i]; }
  },
  land(s, i, emit) {
    const p = pieceOf(i)!, t = s.noon!.tow!, k = p.parts[0]; if (p.seat) return; for (const q of p.parts) t.on[q] = 1e-6;
    if (t.ran[k] < 0 && (!t.due[k] || t.due[k] > TOW.taut)) { for (const q of p.parts) t.due[q] = TOW.taut; emit('rope', p.end, p.top, k); }
  },
  /** He has been set down at a post: they lie where they lay. */
  back(s) { const n = s.noon!, t = n.tow!; for (const p of train()) { lay(n, p, 0, 0); for (const k of p.parts) { t.due[k] = t.on[k] = 0; t.jerk[k] = t.ran[k] = -1; } } t.dry = true; },
  key: s => { const t = s.noon!.tow!; return train().map(({ parts: [i] }) => (t.ran[i] >= 0 || t.due[i] ? `${Math.round(t.due[i] * 4)}${t.jerk[i] < 0 || t.jerk[i] > TOW.swings ? 0 : Math.round(t.jerk[i] * 4)}` : '')).join('.'); },
};
/** How far the rope of a harbour lamp is out of plumb, so many seconds after its quay has stopped: first it flies ahead. */
export const swingOf = (u: number, out = SWING.out) => (u <= 0 ? 0 : out * Math.exp(-u * SWING.dies) * Math.sin((2 * Math.PI * u) / SWING.time) * (u < TOW.swings ? 1 : Math.max(0, 1 - (u - TOW.swings))));
/** Where the lamp at the end of a harbour lamp's rope is, for the rule, the drawing and the test player alike: `p.x`, `p.y` is where the rope hangs, and that goes with its quay. */
export function swingAt(p: Spawn, s: State): [x: number, y: number] {
  const n = s.noon, i = p.hangs, c = p.cord ?? 3; if (i === undefined || !n?.tow) return [p.x, p.y - c]; 
  // While the quay slides it hangs back a little, and hurts nobody yet: whoever runs is past it before it flies.
  const pull = pieceOf(i)?.pull ?? TOW.pull, j = n.tow.jerk[i], a = j < 0 ? -0.3 * Math.sin((Math.PI * n.x[i]) / pull) : swingOf(j, p.swing); return [p.x + n.x[i] + c * Math.sin(a), p.y + n.y[i] - c * Math.cos(a)];
}
