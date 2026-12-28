/** World 3's sea (`level.tide`). Its surface is one height for the whole level, and it comes to the feet of the tide flower he touched last (`Pt.tide`). docs/world3/plan.md 6.2.
 * Swimming is as everywhere else, but nobody runs out of breath in it, and it never hurts. sim.ts asks for `n.tide.h` where other levels have their `waters`, and moves him in a draught (`Wind.sea`).
 * What lies in it or stands beside it: `float`, a platform the sea lifts; `sill`, a front door that opens and shuts by the sea alone. What drifts (`adrift`) has files of its own.
 * Events: `tide` (it sets off; `i` the flower, `n` the height it goes to), `tide-step` (it lies still for a moment; `n` how high), `door` (`i` the sill, `n` 1 opens, 0 shuts); from sim.ts `draw` (a stove is lit, `i` its draught) and `chimney` (he is thrown out at the top). */
import { level, type Pt, type Solid } from './level';
import { HERO, clamp, type Emit, type Rule } from './sim-base';
import type { State } from './sim';

export const TIDE = { /** units a second */ up: 3.2, down: 3.2, /** it sets off and settles this gently (units a second, each second) */ acc: 9, /** its surface lies so far under the foot of its flower */ under: 0.3, /** the top of a float lies so far above the surface */ rides: 0.35,
  /** how long a rising sea lies still at each of `steps` */ rest: 0.5, /** an upstairs door is open while the sea is this near to its step */ step: 0.6, /** a door never shuts while his middle is nearer to it than this */ doorway: 1.45,
  /** the best a draught can do in a second to turn him, and how fast a chimney throws him out */ pull: 34, throws: 17, /** a bud opens once her bow is this near */ bow: 8 };
declare module './sim-base' { interface NoonState {
  tide?: { /** the surface now */ h: number; v: number; /** where it goes */ to: number; /** the flower that holds it, -1 at the start */ by: number; /** the flower that held it at the last post */ kept: number; /** seconds it still lies on this step */ rest: number; /** seconds for which no other flower can call it: somebody has sent it away (`send`) */ buds: number };
  /** per platform: this front door is open */ sill?: boolean[] } }

/** How high the sea lies when flower `i` holds it, -1: at the start. A flower in a boat goes down with the sea, or up, so the boat says how far. */
export const seaAt = (i: number) => (i < 0 ? level.tide!.start : level.blooms[i].boat ?? level.blooms[i].y - TIDE.under);
/** Puts every tide flower to sleep but the one that holds the sea. Ordinary flowers are never put to sleep by it. */
const doze = (s: State, by: number) => level.blooms.forEach((b, k) => { if (b.tide && k !== by) s.glow[k] = s.woke[k] = 0; });
/** He has touched tide flower `i`: the sea comes. */
export function call(s: State, i: number, emit?: Emit) {
  const t = s.noon!.tide!; if (t.by === i) return; t.by = i; t.to = seaAt(i); t.rest = 0; doze(s, i); emit?.('tide', level.blooms[i].x, level.blooms[i].y, i, t.to);
}
/** Somebody else sends the sea away, back to flower `to` or, with -1, to where it was at the start. For `buds` seconds no flower can call it back, or whoever still stands at one would do so at once. The next post does not have to be touched for this to last. */
export function send(s: State, to: number, buds = 2.5, emit?: Emit) {
  const t = s.noon!.tide!; t.by = t.kept = to; t.to = seaAt(to); t.rest = 0; t.buds = buds; doze(s, to); if (to >= 0) s.glow[to] = 1; emit?.('tide', s.x, t.h, to, t.to);
}
/** Whether a flower is a bud: it waits for a ship, or the sea has just been sent away. A bud cannot be touched. */
export function isBud(s: State, i: number) {
  const b = level.blooms[i], n = s.noon; if (n?.tide && n.tide.buds > 0 && b.tide && n.tide.by !== i) return true;
  if (b.needs === undefined) return false; const o = level.solids[b.needs], x = o.x + (n?.x[b.needs] ?? 0); return Math.min(Math.abs(x + o.w - b.x), Math.abs(x - b.x)) >= TIDE.bow;
}
/** How far something that stands on a float (`rides`) is above its place in the level data. */
export const buoyed = (s: State, p: Pt) => { const o = level.solids[p.rides!]; return o.y + o.h + (s.noon?.y[p.rides!] ?? 0) - p.y; };

export const TIDES: Rule = {
  start(n) { const h = seaAt(-1); n.tide = { h, v: 0, to: h, by: -1, kept: -1, rest: 0, buds: 0 }; },
  tick(s, dt, emit) {
    const t = s.noon!.tide!; t.buds = Math.max(0, t.buds - dt); if (t.h === t.to) { t.v = 0; return; } if (t.rest > 0) { t.rest = Math.max(0, t.rest - dt); return; }
    // Rising, it goes from step to step, and settles on each as gently as at the end.
    const up = t.to > t.h, next = up ? Math.min(t.to, ...(level.tide!.steps ?? []).filter(y => y > t.h + 1e-6)) : t.to, d = next - t.h, dir = Math.sign(d);
    const goal = Math.min(up ? TIDE.up : TIDE.down, Math.sqrt(2 * TIDE.acc * Math.abs(d)) + 0.02);
    t.v = Math.min(goal, Math.max(0, t.v * dir) + TIDE.acc * dt) * dir;
    if (Math.abs(d) <= Math.abs(t.v) * dt) { t.h = next; t.v = 0; if (next !== t.to) { t.rest = TIDE.rest; emit('tide-step', s.x, next, undefined, next); } } else t.h += t.v * dt;
  },
  step() {},
  back(s) { const t = s.noon!.tide!; t.by = t.kept; t.h = t.to = seaAt(t.by); t.v = t.rest = t.buds = 0; doze(s, t.by); if (t.by >= 0) s.glow[t.by] = 1; },
  key(s) { const t = s.noon!.tide!; return `${t.by}:${Math.round(t.h * 2)}${t.rest > 0 ? 'r' : ''}${t.buds > 0 ? 'b' : ''}`; },
};

/** How far each float may rise: never so far that somebody on it is pressed against what is above. Kept for the level being played. */
let known: unknown = null, room: number[] = [];
const rise = (i: number) => { if (known !== level.solids) { known = level.solids; room = level.solids.map(o => (o.kind !== 'float' ? 0 : Math.max(0, Math.min(o.my ?? 99, ...level.solids.filter(q => q.kind === 'ground' && q.x < o.x + o.w + 0.35 && q.x + q.w > o.x - 0.35 && q.y >= o.y + o.h).map(q => q.y - HERO.h - 0.05 - o.y - o.h))))); } return room[i]; };
const floats = (h: number, i: number) => { const o = level.solids[i]; return clamp(h + TIDE.rides - (o.y + o.h), 0, rise(i)); };
export const FLOAT: Rule = {
  start(n) { level.solids.forEach((o, i) => { if (o.kind === 'float') n.y[i] = n.py[i] = floats(level.tide!.start, i); }); },
  step(s, i) { s.noon!.y[i] = floats(s.noon!.tide!.h, i); },
};

/** The sea on a door. Every house has two: the one on the street is open while its step is dry, the one upstairs while the sea lies at its step. With a `mark` it is open while the sea is no higher than that. */
export const isOpenAt = (h: number, o: Pick<Solid, 'y' | 'dry' | 'mark'>) => (o.mark !== undefined ? h <= o.mark : o.dry ? h <= o.y + 0.05 : Math.abs(h + TIDE.under - o.y) < TIDE.step);
/** The light under a door says what is behind it: honey a dry lamp, rose the sea, and nothing where the cupboard is. A pure function, so that drawing, rule and test cannot disagree. */
export const lightOf = (o: Pick<Solid, 'y' | 'leads'>, h: number): 'honey' | 'rose' | 'dark' => (o.leads === 'cupboard' ? 'dark' : o.leads === 'sea' || h > o.y + 0.05 ? 'rose' : 'honey');
/** Whether front door `i` stands open, for whoever draws it. */
export const sillOpen = (s: State, i: number) => !!s.noon?.sill?.[i];
const inWay = (s: State, o: Solid) => {
  const n = s.noon!; if (s.x > o.x - TIDE.doorway && s.x < o.x + o.w + TIDE.doorway && s.y < o.y + o.h && s.y + HERO.h > o.y) return true;
  return level.solids.some((q, k) => q.kind === 'adrift' && q.x + n.x[k] < o.x + o.w + 0.1 && q.x + n.x[k] + q.w > o.x - 0.1 && q.y + n.y[k] < o.y + o.h && q.y + n.y[k] + q.h > o.y);
};
export const SILL: Rule = {
  start(n) { n.sill = level.solids.map(o => o.kind === 'sill' && isOpenAt(level.tide!.start, o)); },
  step(s, i, _dt, emit) { const o = level.solids[i], n = s.noon!, want = isOpenAt(n.tide!.h, o); if (want === n.sill![i] || (!want && inWay(s, o))) return; n.sill![i] = want; emit('door', o.x + o.w / 2, o.y, i, want ? 1 : 0); },
  gone: (s, i) => s.noon!.sill![i],
  key: s => s.noon!.sill!.map((v, i) => (level.solids[i].kind === 'sill' ? +v : '')).join(''),
};
