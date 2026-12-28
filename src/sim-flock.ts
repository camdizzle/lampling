/** Sheep in endless rows (`flock`): they walk evenly from gate to gate and hop over their fences. docs/world2-board.md 6.2.
 * In the level data `y` is where its feet are and `h` how high its back is over them; (x, y) is where it steps out of its gate, `mx` how far it goes. It walks on the ground there is: up a bank, and down again behind it.
 * With a `lamp` it lies as a white stone until its flower wakes, then gets up, stands for a moment and sets off. Nobody is ever thrown or hurt: he always just stands on it. */
import { level, type Solid } from './level';
import { ease, every, inPool, type Rule } from './sim-base';
import type { State } from './sim';

declare module './sim-base' { interface NoonState { flock?: { /** per platform: seconds it has walked, */ walked: number[]; /** how far it has got up, 0..1, */ up: number[]; /** and whether it is over a fence */ air: boolean[] } } }
export const SHEEP = {
  /** Seconds to get up, a wave of it this fast away from the flower, seconds until it walks, and until it walks its full speed. */ rise: 0.7, wave: 32, wait: 1.1, start: 0.6,
  /** How much lower its back is while it lies. */ lie: 0.42,
  /** A hop reaches this far to each side of the fence. */ reach: 2.2,
  /** It starts up a bank so far before it. */ ramp: 2.2,
  /** So near its gate it has not come out yet, or has gone in. */ door: 0.4,
};
/** The ground a row walks on, higher than where it starts from: sampled once for each row, and found by any of its sheep. */
interface Road { p: Float32Array; from: number } let known: Solid[] | null = null, roads = new Map<Solid, Road>(); const CELL = 0.1;
/** What it can walk on: broad, and not a wall that hangs over its way. */
const broad = (o: Solid, feet: number) => o.kind === 'ground' && o.w > 2.6 && o.y < feet + 0.2 && o.y + o.h > feet && o.y + o.h < feet + 4;
function road(o: Solid): Road {
  if (known !== level.solids) { known = level.solids; roads = new Map(); }
  let r = roads.get(o); if (r) return r; for (const [q, v] of roads) if (q.x === o.x && q.y === o.y && q.mx === o.mx) { roads.set(o, v); return v; }
  const from = Math.min(o.x, o.x + o.mx!) + o.w / 2, n = Math.ceil(Math.abs(o.mx!) / CELL) + 2, p = new Float32Array(n), floors = level.solids.filter(q => broad(q, o.y)); roads.set(o, r = { p, from });
  for (let i = 0; i < n; i++) { const x = from + i * CELL; for (const q of floors) { const off = Math.max(0, q.x - x, x - q.x - q.w); if (off < SHEEP.ramp) p[i] = Math.max(p[i], (q.y + q.h - o.y) * ease(1 - off / SHEEP.ramp)); } }
  return r;
}
/** How much higher than where it started a sheep's feet are at x, its middle, on the ground. */
export function flockGround(o: Solid, x: number) { const { p, from } = road(o), k = Math.max(0, Math.min(p.length - 1.001, (x - from) / CELL)), i = Math.floor(k); return p[i] + (p[i + 1] - p[i]) * (k - i); }
/** How high over the ground its hops take it there. */
export function flockHop(o: Solid, x: number) { let y = 0; for (const [at, up] of o.fences ?? []) { const d = (x - at) / SHEEP.reach; if (d > -1 && d < 1) y = Math.max(y, up * (1 - d * d)); } return y; }
/** Which way through it is on, counted from 0, and how far along it, 0..1. */
export const flockWay = (s: State, i: number): [lap: number, share: number] => { const o = level.solids[i], k = s.noon!.flock!.walked[i] / o.period! + (o.phase ?? 0), n = Math.floor(k); return [n, k - n]; };
const place = (s: State, i: number) => {
  const n = s.noon!, f = n.flock!, o = level.solids[i], x = o.mx! * flockWay(s, i)[1], at = o.x + o.w / 2 + x, hop = flockHop(o, at);
  n.x[i] = x; n.y[i] = flockGround(o, at) + hop - (1 - f.up[i]) * SHEEP.lie; return hop;
};
export const FLOCK: Rule = {
  start(n) {
    n.flock = { walked: n.x.map(() => 0), up: n.x.map((_, i) => (level.solids[i].kind === 'flock' && level.solids[i].lamp === undefined ? 1 : 0)), air: n.x.map(() => false) };
    // It stands where its phase says from the first moment, not only after one step.
    for (const i of every('flock')) { place({ noon: n } as State, i); n.px[i] = n.x[i]; n.py[i] = n.y[i]; }
  },
  step(s, i, dt, emit) {
    const f = s.noon!.flock!, o = level.solids[i], S = SHEEP; let go = 1;
    if (o.lamp !== undefined) {
      const w = s.glow[o.lamp] > 0 ? s.woke[o.lamp] : 0, far = Math.abs(o.x + o.w / 2 + s.noon!.x[i] - level.blooms[o.lamp].x);
      f.up[i] = Math.max(f.up[i], ease((w - Math.min(S.wait - 0.2, far / S.wave)) / S.rise)); go = ease((w - S.wait) / S.start);
    }
    f.walked[i] += dt * go; const air = place(s, i) > 0; if (air && !f.air[i] && go > 0) emit('bleat', o.x + o.w / 2 + s.noon!.x[i], o.y + o.h + s.noon!.y[i], i); f.air[i] = air;
  },
  gone(s, i) { const o = level.solids[i], x = Math.abs(s.noon!.x[i]); return x < SHEEP.door || x > Math.abs(o.mx!) - SHEEP.door; },
};
/** Whether a sheep lies in the night, for whoever draws or sounds it. */
export const flockInNight = (s: State, i: number) => { const o = level.solids[i]; return inPool(s, o.x + o.w / 2 + s.noon!.x[i], o.y + s.noon!.y[i] + 1); };
