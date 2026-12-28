/** Letters (`letter`): folded paper that hangs in the air until he lands on it. Then it lights from inside and is posted: it climbs, carries him for a while, lets him go and flies on; later a new one drifts into its place. docs/world3/plan.md 6.5.
 * `Solid.top`: how fast it climbs, `period`: how long it holds him, from when he lands.
 * STREAMS: with `my` a letter does not hang still but is carried along by the wind from (x, y) by (mx, my), over and over; `phase`, 0 to 1, says where it begins. Letters of one stream have the same way and phases spread evenly. Posted like any other, it leaves the stream, and is there again when its turn comes at the lower end.
 * Whoever falls three times from one post, and everybody in gentle mode, gets letters that hold longer (`slow`).
 * Events, `i` in `solids`: `posted` (it lights; `n` how many have been posted), `letter-gone` (it lets go: from here on whoever draws it lets it fly). Its place is `n.x[i]`, `n.y[i]`; `letterThere` says how much of it there is, for the drawing. */
import { level, type Solid } from './level';
import { every, type Rule } from './sim-base';
import type { State } from './sim';

declare module './sim-base' { interface NoonState { letter?: { /** per platform: seconds since he landed on it, 0 while it waits */ t: number[]; /** how fast it climbs */ v: number[]; /** how many have been posted, how often he fell from this post, and which */ sent: number; falls: number; post: number } } }
export const LETTERS = { wait: 0.2, acc: 7, up: 3.2, hold: 1.6, /** seconds until a new one lies there */ back: 5, /** the hold of slow players, in multiples, and after how many falls */ slow: 1.5, falls: 3, /** how fast a stream runs, and how much of its way it needs to come and to go */ stream: 1.75, ends: 0.08, /** it trembles so long before it lets go */ warn: 0.45, /** a new one needs so long to drift in */ drift: 1.1 };
export const isStream = (o: Solid) => o.my !== undefined;
/** How long this one holds him just now. */
export const holdOf = (s: State, i: number) => (level.solids[i].period ?? LETTERS.hold) * (s.gentle || (s.noon?.letter?.falls ?? 0) >= LETTERS.falls ? LETTERS.slow : 1);
/** Where on its way a letter of a stream is, 0 to 1. */
export const streamAt = (o: Solid, t: number) => { const k = (t * LETTERS.stream) / Math.hypot(o.mx ?? 0, o.my!) + (o.phase ?? 0); return k - Math.floor(k); };
/** How much of it there is, 0 to 1, before it is posted or when a new one comes: 1 is a foothold. */
export function letterThere(s: State, i: number) {
  const o = level.solids[i], t = s.noon!.letter!.t[i], hold = holdOf(s, i);
  if (t > hold) return isStream(o) ? 0 : Math.max(0, 1 - (hold + LETTERS.back - t) / LETTERS.drift); if (t || !isStream(o)) return 1;
  const k = streamAt(o, s.t); return Math.min(1, k / LETTERS.ends, (1 - k) / LETTERS.ends);
}
const still = (s: State, i: number) => { const n = s.noon!, o = level.solids[i], k = isStream(o) ? streamAt(o, s.t) : 0; n.x[i] = (o.mx ?? 0) * k; n.y[i] = (o.my ?? 0) * k; };
/** It is put back without a movement: nobody is carried along. */
const put = (s: State, i: number) => { still(s, i); s.noon!.px[i] = s.noon!.x[i]; s.noon!.py[i] = s.noon!.y[i]; };
export const LETTER: Rule = {
  start(n) { n.letter = { t: n.x.map(() => 0), v: n.x.map(() => 0), sent: 0, falls: 0, post: -1 }; level.solids.forEach((o, i) => { if (o.kind === 'letter' && isStream(o)) { const k = streamAt(o, 0); n.x[i] = n.px[i] = (o.mx ?? 0) * k; n.y[i] = n.py[i] = o.my! * k; } }); },
  step(s, i, dt, emit) {
    const n = s.noon!, l = n.letter!, o = level.solids[i], hold = holdOf(s, i), was = l.t[i];
    if (!was) { if (isStream(o)) { if (streamAt(o, s.t) < streamAt(o, s.t - dt)) put(s, i); else still(s, i); } return; }
    l.t[i] += dt;
    if (was <= hold && l.t[i] <= hold) {
      if (was <= LETTERS.wait && l.t[i] > LETTERS.wait) emit('posted', o.x + n.x[i] + o.w / 2, o.y + n.y[i] + o.h, i, ++l.sent);
      // In a stream it never climbs slower than the wind.
      if (l.t[i] > LETTERS.wait) l.v[i] = Math.min(o.top ?? LETTERS.up, l.v[i] + LETTERS.acc * dt); n.y[i] += l.v[i] * dt; return;
    }
    if (was <= hold) { emit('letter-gone', o.x + n.x[i] + o.w / 2, o.y + n.y[i] + o.h, i); put(s, i); return; }
    // A new one: in its old place after a while, or when the stream's next turn is its own.
    if (isStream(o)) { if (streamAt(o, s.t) < streamAt(o, s.t - dt)) { l.t[i] = l.v[i] = 0; } put(s, i); } else if (l.t[i] > hold + LETTERS.back) l.t[i] = l.v[i] = 0;
  },
  gone: (s, i) => letterThere(s, i) < 1,
  land(s, i) { const l = s.noon!.letter!, o = level.solids[i]; if (l.t[i]) return; l.t[i] = 1 / 120; l.v[i] = isStream(o) ? (LETTERS.stream * o.my!) / Math.hypot(o.mx ?? 0, o.my!) : 0; },
  back(s) { const l = s.noon!.letter!; if (s.post === l.post) l.falls++; else { l.post = s.post; l.falls = 1; } l.t.fill(0); l.v.fill(0); for (const i of every('letter')) put(s, i); },
  key: s => { const l = s.noon!.letter!; return level.solids.map((o, i) => (o.kind === 'letter' && Math.abs(o.x + s.noon!.x[i] - s.x) < 14 && l.t[i] ? Math.round(l.t[i] * 5) : '')).join('.'); },
};
