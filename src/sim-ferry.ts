/** The Late Ferry (`adrift` with `bow`), the great sleeper. She steers for the only light she can see, and with him on deck for the end where he stands. docs/world3/plan.md 6.4; the trial is in docs/world3/trial/rules/sim-adrift.ts, where she is `o.bow`.
 * She shares the memory of the beds (`n.adrift`): `way` is where her bow is, -1 left, 1 right, 0 before she has seen him; she has one at each end and only changes lamps. Her bow hurts only somebody who swims or falls in front of it; without the sea under her she lies in the grass. After two such hurts, and in gentle mode, she is slower.
 * What floats beside her (`float`) heaves when her bow goes past and dips when he lands on it: this file adds that to what sim-tide.ts says, for floats that carry no flower.
 * Whoever sleeps on a jetty of hers (`LevelData.guests`) comes aboard when she lies still beside it, and stays.
 * Events: `horn` (she has seen him), `aground`, `afloat`, `berth` (she lies at an end of her channel, he is aboard), `guest` (`n` which). A flower with `needs` opens when her bow is near (`isBud`). */
import { level } from './level';
import { HERO, clamp, type Rule } from './sim-base';
import type { State } from './sim';
import { newAdrift } from './sim-adrift';

declare module './level' { interface Solid { /** a ferry: she lies far back, where nobody can reach her, until this flower has been touched once; `FERRY.come` seconds later she is here */ comes?: number }
  interface LevelData { /** World 3: who sleeps on the ferry's jetties, each on its jetty (x, y). */ guests?: Pt[] } }
declare module './sim-base' { interface NoonState { ferry?: { /** how often her bow has caught him */ hits: number; /** seconds until she may sound her horn again */ mute: number; /** per ferry (number in `solids`): it floats; it lies at its berth */ up: boolean[]; there: boolean[];
  /** per guest: seconds she has lain beside him; 9 once he is aboard */ guest: number[]; /** per platform: how far a float is pushed down by his landing, and how fast */ dip: number[]; dv: number[]; /** what he stood on one step ago */ stood: number; /** per ferry: seconds since she was called out of her corner */ come: number[] } } }

export const FERRY = { long: 22, high: 5, draught: 2, /** best speed without him and with him, and how she gets there */ alone: 4.4, led: 6.5, acc: 2.6, brake: 2.2, see: 36, /** seconds to turn round */ turn: 3.5, /** slower than this her bow hurts nobody, nor for so long after he was aboard */ harmless: 1.5, kind: 1.2,
  /** best speed alone once she has hurt him twice, and in gentle mode */ slow: 3.4, /** he stands so near her middle: she stops */ middle: 1.5, /** seconds from her corner to the place where she lies */ come: 3, /** so near to the flower that waits for her he has to be, or every other stays shut while she is on her way */ home: 12, /** a guest comes aboard when she makes less than this, for so long */ still: 0.9, board: 0.5, /** how high her wash lifts what floats, and how far it reaches */ wash: 0.42, reach: 5 };
/** Never pressed against what is above her: he has room on her deck. */
const lid = (i: number, x: number, up: number) => { const o = level.solids[i]; for (const q of level.solids) if (q.kind === 'ground' && q.y > o.y + o.h && q.x < x + o.w && q.x + q.w > x) up = Math.min(up, q.y - HERO.h - 0.1 - o.y - o.h); return Math.max(0, up); };
/** How fast she may go without him. */
const best = (s: State, i: number) => (s.gentle || s.noon!.ferry!.hits >= 2 ? FERRY.slow / FERRY.alone : 1) * (level.solids[i].top ?? FERRY.alone);
/** Whether she is still far back in her corner. */
export const isBack = (s: State, i: number) => level.solids[i].comes !== undefined && s.noon!.ferry!.come[i] < FERRY.come;
/** Which guests are aboard. */
export const isAboard = (s: State, g: number) => (s.noon?.ferry?.guest[g] ?? 0) >= 9;
/** How much a float at `x` is lifted by a bow at `tip` that makes `v`. */
export const washAt = (x: number, tip: number, v: number) => FERRY.wash * Math.min(1, Math.abs(v) / FERRY.alone) * Math.exp(-(((x - tip) / FERRY.reach) ** 2));

/** While she is on her way home from her corner, the flowers she has left behind stay shut: whoever falls into the water beside one of them would otherwise call the sea back and bar her way. They open again when he is near the flower that waits for her. */
const keepShut = (s: State) => { const n = s.noon!, t = n.tide; if (t) level.solids.forEach((o, i) => { if (o.comes !== undefined && t.by === o.comes && !isBack(s, i) && level.blooms.every(b => b.needs !== i || Math.abs(s.x - b.x) > FERRY.home)) t.buds = Math.max(t.buds, 0.1); }); };

export const STEAMER: Rule = {
  start(n) { n.adrift ??= newAdrift(); const zero = () => level.solids.map(() => 0); n.ferry = { hits: 0, mute: 0, up: level.solids.map(o => !!o.bow && !!level.tide && level.tide.start - (o.draught ?? FERRY.draught) - o.y > 0.02), there: level.solids.map(() => false), guest: (level.guests ?? []).map(() => 0), dip: zero(), dv: zero(), stood: -1, come: zero() };
    level.solids.forEach((o, i) => { if (o.bow) n.y[i] = n.py[i] = Math.max(0, level.tide!.start - (o.draught ?? FERRY.draught) - o.y); }); },
  tick(s, dt) {
    const n = s.noon!, f = n.ferry!; f.mute = Math.max(0, f.mute - dt); keepShut(s); const on = s.ride, light = (i: number) => !level.blooms.some(b => b.rides === i);
    if (on !== f.stood) { if (on >= 0 && level.solids[on].kind === 'float' && light(on)) f.dv[on] = -1.6; f.stood = on; }
    level.solids.forEach((o, i) => {
      if (o.kind !== 'float' || !light(i) || n.y[i] <= 0) { f.dip[i] = f.dv[i] = 0; return; }
      f.dv[i] += (-70 * f.dip[i] - 7 * f.dv[i]) * dt; f.dip[i] = clamp(f.dip[i] + f.dv[i] * dt, -0.3, 0.3); let up = f.dip[i];
      level.solids.forEach((q, k) => { if (q.bow && n.y[k] > 0) { const v = n.adrift!.v[k], x = q.x + n.x[k]; up += washAt(o.x + o.w / 2, v > 0 ? x + q.w : x, v); } }); n.y[i] = Math.max(0, n.y[i] + up);
    });
  },
  step(s, i, dt, emit) {
    const n = s.noon!, f = n.ferry!, o = level.solids[i], a = n.adrift!, on = s.ride === i, x0 = o.x + n.x[i], mid = x0 + o.w / 2;
    n.y[i] = lid(i, x0, Math.max(0, n.tide!.h - (o.draught ?? FERRY.draught) - o.y));
    if (o.comes !== undefined && f.come[i] < FERRY.come) { a.kind[i] = FERRY.kind; f.up[i] = true; if (s.blooms[o.comes]) { if (!f.come[i]) emit('horn', mid, o.y + n.y[i] + o.h, i); f.come[i] += dt; } return; }
    a.kind[i] = on ? FERRY.kind : Math.max(0, a.kind[i] - dt);
    const up = n.y[i] > 0.02, d = s.x - mid, near = on || (Math.abs(d) < (o.see ?? FERRY.see) + o.w / 2 && Math.abs(s.y - o.y - n.y[i]) < 12); if (up !== f.up[i]) { f.up[i] = up; emit(up ? 'afloat' : 'aground', mid, o.y + n.y[i], i); }
    // Without him she wants him over her middle; with him she goes where he stands, faster the nearer he is to that end.
    let want = !up || !near ? 0 : on ? Math.sign(d) * clamp((Math.abs(d) - FERRY.middle) * 1.5, 0, FERRY.led) : Math.sign(d) * clamp((Math.abs(d) - 0.5) * 0.9, 0, best(s, i));
    const way = Math.sign(want);
    if (way && way !== a.way[i]) {
      if (!a.way[i] || on) { a.way[i] = way; a.turn[i] = 0; if (!on && !f.mute) { f.mute = 9; emit('horn', mid + (way * o.w) / 2, o.y + n.y[i] + o.h, i); } }
      else { a.turn[i] += dt; want = 0; if (a.turn[i] > FERRY.turn) { a.way[i] = way; a.turn[i] = 0; if (!f.mute) { f.mute = 9; emit('horn', mid + (way * o.w) / 2, o.y + n.y[i] + o.h, i); } } }
    } else a.turn[i] = 0;
    let lo = o.x0 ?? -999, hi = o.x1 ?? 999; level.solids.forEach((q, k) => { if (q.kind !== 'sill' || q.mark === undefined || n.sill![k]) return; if (mid < q.x) hi = Math.min(hi, o.pen ?? q.x - 0.3); else lo = Math.max(lo, q.x + q.w + 0.3); }); hi -= o.w;
    const left = Math.max(0, want > 0 ? hi - x0 : x0 - lo); want = Math.sign(want) * Math.min(Math.abs(want), Math.sqrt(2 * FERRY.brake * left)); if (!up) a.v[i] = a.way[i] = a.turn[i] = 0;
    a.v[i] += clamp(want - a.v[i], -FERRY.acc * dt, FERRY.acc * dt); let x = x0 + a.v[i] * dt; if (x < lo || x > hi) { x = clamp(x, lo, hi); a.v[i] = 0; } n.x[i] = x - o.x;
    const there = up && (x - lo < 0.3 || hi - x < 0.3); if (there !== f.there[i]) { f.there[i] = there; if (there && on) emit('berth', hi - x < 0.3 ? x + o.w : x, o.y + n.y[i] + o.h, i); }
    level.guests?.forEach((g, k) => { if (f.guest[k] >= 9) return; f.guest[k] = up && Math.abs(a.v[i]) < FERRY.still && g.x > x + 0.5 && g.x < x + o.w - 0.5 && Math.abs(o.y + o.h + n.y[i] - g.y) < 1.6 ? f.guest[k] + dt : 0; if (f.guest[k] > FERRY.board) { f.guest[k] = 9; emit('guest', g.x, g.y, i, k); } });
  },
  touch(s, i) {
    const n = s.noon!, o = level.solids[i], v = n.adrift!.v[i]; if (Math.abs(v) < FERRY.harmless || n.adrift!.kind[i] > 0 || s.ride === i || s.grounded || s.safe > 0) return null;
    const x = o.x + n.x[i], y = o.y + n.y[i], dir = Math.sign(v), tip = dir > 0 ? x + o.w : x;
    if (Math.abs(s.x - tip) >= 0.7 || s.y >= y + o.h - 0.4 || s.y + HERO.h <= y) return null; n.ferry!.hits++; return tip - dir * 3;
  },
  gone: (s, i) => isBack(s, i),
  /** Back to where she lay: the next try begins like the first. Her guests stay aboard, and she stays slow. */
  back(s) { const n = s.noon!, f = n.ferry!; level.solids.forEach((o, i) => { if (!o.bow) return; n.x[i] = 0; n.y[i] = Math.max(0, n.tide!.h - (o.draught ?? FERRY.draught) - o.y); n.adrift!.v[i] = n.adrift!.way[i] = n.adrift!.turn[i] = n.adrift!.kind[i] = 0; f.up[i] = n.y[i] > 0.02; f.there[i] = false; }); f.dip.fill(0); f.dv.fill(0); f.stood = -1; f.mute = 0; },
  key: s => level.solids.map((o, i) => (o.bow ? `${Math.round(s.noon!.adrift!.v[i])}${s.noon!.adrift!.way[i]}${s.noon!.adrift!.turn[i] > 0 ? 't' : ''}${isBack(s, i) ? 'b' : ''}` : '')).join(',') + s.noon!.ferry!.guest.map(g => +(g >= 9)).join(''),
};
