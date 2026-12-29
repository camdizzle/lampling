/**
 * Captain Tallow, the eighth Great Lamp, who walked away because every hour alight made him shorter. He is relit, not beaten.
 * He throws up his hat, a brass bell. Its round shadow slides after the hero, stops, and the bell slams down there: once in the first round, three times in the second, four times in the third.
 * After the last slam it sticks. Until he gets to it he holds both hands over his wick; then he needs both to pull. Whoever stands on the bell keeps it stuck, for as long as they like.
 * Dash through his wick while he pulls and it catches. Alight, he runs about dripping wax, which is hot for a moment and then sets into steps that stay. The third time he stops running.
 * Only the falling bell and hot wax hurt. He himself never does: whoever touches him or lands on him slides off.
 * The steps are floors from above only and nothing ever closes a way, so there is nowhere to be trapped. Each time he gets his hat back unlit, it sticks for longer the next time.
 */
import { level } from './level';
import type { State } from './sim';

/** wake: he notices. aim: the hat is up, its shadow slides, then stands still. slam: it falls. lift: it hops up again. fetch: he runs to it, hands on his wick. tug: he pulls, his wick bare. lit: alight and running. don: he puts it on again. stop: he walks to his place. */
export type TallowMode = 'sleep' | 'wake' | 'aim' | 'slam' | 'lift' | 'fetch' | 'tug' | 'lit' | 'don' | 'stop' | 'calm';
export interface TallowState {
  /** wick-lightings still to go */ hp: number; mode: TallowMode; t: number;
  /** his feet, which way he faces, and how high his wick is above his feet just now */ x: number; y: number; dir: number; tall: number;
  /** where the bell's shadow lies, and where its rim stands or will land */ bx: number; by: number; /** the shadow has stopped */ still: boolean;
  /** slams still to come in this round, this one too */ left: number; /** times he got his hat back unlit in this round */ missed: number;
  /** the hero stands on the bell */ on: boolean; /** where he runs next, while alight */ way: number[];
  /** per step: 0 none, then seconds since the wax dripped there */ wax: number[];
}
export const TALLOW = {
  wick: [4.4, 2.9, 1.7], wake: 1.5, /** the shadow slides, by round, and how fast: at first anyone outruns it, in the end only whoever turns on his heel, or keeps moving when it stops */ aim: [0.95, 0.85, 0.75], slide: [5.5, 7, 8.4], /** then it stops, and only settles in the middle of what lies under it */ hold: [0.34, 0.31, 0.28], settle: 9, fall: 0.14, high: 10,
  slams: [1, 3, 4], lift: 0.32, /** how fast he runs to his hat, and alight */ run: 10, flee: [9.5, 10.5], beside: 1.95, /** how long the hat sticks, by round, and longer after each miss */ stuck: [4.2, 3.8, 3.4], longer: 1.6, most: 11,
  don: 0.95, /** within it: when the bell leaves the floor */ free: 0.45, walk: 5.5, bow: 0.8, /** how far from him his hat is left */ room: 1.65,
  /** The bell: half its width, its reach when it falls, half the width and the height of the top one stands on. */ r: 1.15, hit: 1.4, foot: 1.1, top: 1.7,
  /** Seconds after the drip: harmless until `hot`, a step from `set` on. */ hot: 0.7, set: 2.2, shrink: 2.4,
};
const T = TALLOW, round = (b: TallowState) => Math.max(0, Math.min(2, 3 - b.hp));
export const hatOn = (b: TallowState) => b.mode === 'sleep' || b.mode === 'wake' || b.mode === 'don' && b.t >= T.free;
/** The bell stands on the floor. */
export const bellDown = (b: TallowState) => b.mode === 'fetch' || b.mode === 'tug' || b.mode === 'lit' || b.mode === 'stop' || b.mode === 'calm' || b.mode === 'don' && b.t < T.free;
export const waxHot = (b: TallowState, k: number) => b.wax[k] >= T.hot && b.wax[k] < T.set;
export const waxSet = (b: TallowState | null, k: number) => !!b && b.wax[k] >= T.set;
/** How long the hat sticks this time. */
export const sticks = (s: State, b: TallowState) => Math.min(T.most, T.stuck[round(b)] + b.missed * T.longer) * (s.gentle ? 1.6 : 1);
/** `hp` below 3: gentle mode goes on where it was, with the steps of the rounds that are over. */
export function newTallow(hp = 3): TallowState {
  const a = level.boss!, x = (a.x0 + a.x1) / 2 + 3;
  return { hp, mode: 'sleep', t: 0, x, y: a.y, dir: -1, tall: T.wick[3 - hp], bx: x, by: a.y, still: false, left: 0, missed: 0, on: false, way: [], wax: (a.wax ?? []).map(w => (w.round < 3 - hp ? T.set : 0)) };
}
export const cloneTallow = (b: TallowState): TallowState => ({ ...b, way: b.way.slice(), wax: b.wax.slice() });

/** Highest floor at x: a step that has set, or the deck. */
function floorAt(b: TallowState, x: number) { const a = level.boss!; let y = a.y; a.wax?.forEach((w, k) => { if (waxSet(b, k) && x >= w.x0 && x <= w.x1) y = Math.max(y, w.top); }); return y; }
/** Where the bell comes to rest if it falls at x: in the middle of a step, or on free deck, never half on one. */
export function bellRest(b: TallowState, x: number): [number, number] {
  const a = level.boss!, on = a.wax?.find((w, k) => waxSet(b, k) && x >= w.x0 && x <= w.x1); if (on) return [(on.x0 + on.x1) / 2, on.top];
  let lo = a.x0 + 0.1, hi = a.x1 - 0.1; a.wax?.forEach((w, k) => { if (!waxSet(b, k)) return; if (w.x1 <= x) lo = Math.max(lo, w.x1); if (w.x0 >= x) hi = Math.min(hi, w.x0); });
  return [Math.max(lo + T.r, Math.min(hi - T.r, x)), a.y];
}

type Said = 'boss-wake' | 'boss-aim' | 'boss-swoop' | 'boss-land' | 'boss-hit' | 'boss-calm' | 'drip' | 'set' | 'hat';
/** Returns the x of what hurt the hero, or null. Call after he has moved; it may set him down on the bell. */
export function stepTallow(s: State, b: TallowState, dt: number, heroH: number, fell: number, emit: (type: Said, x: number, y: number, i?: number) => void): number | null {
  const a = level.boss!, go = (m: TallowMode) => { b.mode = m; b.t = 0; }, r = round(b), near = (to: number, v: number) => { const d = to - b.x, m = v * dt; if (Math.abs(d) > 0.02) b.dir = Math.sign(d); b.x += Math.max(-m, Math.min(m, d)); return Math.abs(d) <= m; };
  const toss = () => { b.still = false; b.on = false; go('aim'); emit('boss-aim', b.bx, b.y + b.tall + 1); };
  b.t += dt; let hurt: number | null = null;
  b.tall += Math.max(-T.shrink * dt, Math.min(T.shrink * dt, T.wick[r] - b.tall));
  const under = floorAt(b, b.x); b.y += Math.max(-13 * dt, Math.min(13 * dt, under - b.y));
  a.wax?.forEach((w, k) => { if (!b.wax[k] || b.wax[k] >= T.set) return; b.wax[k] += dt; if (b.wax[k] >= T.set) emit('set', (w.x0 + w.x1) / 2, w.top, k); });

  if (b.mode === 'sleep') { if (s.x > a.x0 + 3 && s.x < a.x1 && s.y >= a.y - 0.5) { go('wake'); emit('boss-wake', b.x, b.y); } }
  else if (b.mode === 'wake') { b.bx = b.x; b.by = b.y; if (b.t >= T.wake) { b.left = T.slams[r]; toss(); } }
  else if (b.mode === 'aim') {
    b.dir = Math.sign(s.x - b.x) || b.dir;
    if (b.t < T.aim[r]) { const m = T.slide[r] * dt; b.bx = Math.max(a.x0 + 0.5, Math.min(a.x1 - 0.5, b.bx + Math.max(-m, Math.min(m, s.x - b.bx)))); b.by = bellRest(b, b.bx)[1]; }
    else { const [x, y] = bellRest(b, b.bx), m = T.settle * dt; b.still = true; b.bx += Math.max(-m, Math.min(m, x - b.bx)); b.by = y; }
    if (b.t >= T.aim[r] + T.hold[r]) { [b.bx, b.by] = bellRest(b, b.bx); go('slam'); emit('boss-swoop', b.bx, b.by); }
  } else if (b.mode === 'slam') {
    if (b.t >= T.fall) {
      // Whoever is under a step is sheltered by it.
      if (Math.abs(s.x - b.bx) < T.hit && s.y > b.by - 0.3 && s.y < b.by + T.high) hurt = b.bx;
      emit('boss-land', b.bx, b.by); b.left--; go(b.left > 0 ? 'lift' : 'fetch');
    }
  } else if (b.mode === 'lift') { if (b.t >= T.lift) toss(); }
  else if (b.mode === 'fetch') {
    const side = b.x < b.bx ? -1 : 1, to = b.bx + side * T.beside, x = to > a.x0 + 1 && to < a.x1 - 1 ? to : b.bx - side * T.beside;
    if (near(x, T.run) && Math.abs(floorAt(b, b.x) - b.y) < 0.05) { b.dir = Math.sign(b.bx - b.x); go('tug'); }
  } else if (b.mode === 'tug') {
    if (b.on) b.t = Math.max(0, b.t - dt);
    if (b.t >= sticks(s, b)) { b.missed++; go('don'); }
  } else if (b.mode === 'lit') {
    if (b.way.length) {
      const was = b.x, done = near(b.way[0], T.flee[Math.min(1, r - 1)]);
      a.wax?.forEach((w, k) => { const m = (w.x0 + w.x1) / 2; if (w.round === r - 1 && !b.wax[k] && (was - m) * (b.x - m) <= 0 && was !== b.x) { b.wax[k] = dt; emit('drip', m, a.y, k); } });
      if (done) b.way.shift();
    } else if (b.wax.every(w => !w || w >= T.set)) go('don');
  } else if (b.mode === 'don') {
    if (b.t - dt < T.free && b.t >= T.free) { if (b.on) { s.vy = 12; s.grounded = false; s.jumping = false; s.canDash = true; b.on = false; } emit('hat', b.bx, b.by); }
    if (b.t >= T.free) { b.bx = b.x; b.by = b.y; }
    if (b.t >= T.don) { b.left = T.slams[r]; toss(); }
  } else if (b.mode === 'stop') {
    // His hat makes room for him, unless somebody stands on it.
    const off = b.bx - level.goal.x, m = T.walk * dt; if (!b.on && b.by === a.y && Math.abs(off) < T.room) b.bx += Math.sign(off || -b.dir) * Math.min(m, T.room - Math.abs(off));
    if (!near(level.goal.x, T.walk)) b.t = 0; else if (b.t >= T.bow) { go('calm'); emit('boss-calm', b.x, b.y + b.tall); } }

  // The bell is a step of its own, from above only.
  b.on = false;
  if (bellDown(b) && s.vy <= 0 && Math.abs(s.x - b.bx) < T.foot + 0.3 && fell >= b.by + T.top - 0.12 && s.y <= b.by + T.top) { s.y = b.by + T.top; s.vy = 0; s.grounded = b.on = true; }
  if (s.won || b.mode === 'sleep') return hurt;
  const dx = s.x - b.x, up = s.y - b.y;
  if (b.mode !== 'calm' && b.mode !== 'stop' && Math.abs(dx) < 0.95 && up > -heroH && up < b.tall + 0.5) {
    if (b.mode === 'tug' && s.dashT > 0 && up > b.tall - 0.95 && up < b.tall + 0.45) {
      b.hp--; b.missed = 0; emit('boss-hit', b.x, b.y + b.tall, 3 - b.hp);
      if (b.hp > 0) {
        // To the nearer drip first, then to the other, then back to his hat.
        const xs = (a.wax ?? []).filter(w => w.round === r).map(w => (w.x0 + w.x1) / 2).sort((p, q) => Math.abs(p - b.x) - Math.abs(q - b.x)), over = xs.map((x, i) => x + Math.sign(x - (i ? xs[i - 1] : b.x)) * 0.6), side = b.x < b.bx ? -1 : 1;
        b.way = [...over, b.bx + side * T.beside]; go('lit');
      } else go('stop');
    } else if (s.dashT <= 0 && !b.on && up < b.tall - 0.2) s.x += (Math.sign(dx) || 1) * 4.5 * dt;
  }
  if (b.mode === 'lit') a.wax?.forEach((w, k) => { if (waxHot(b, k) && s.x > w.x0 - 0.2 && s.x < w.x1 + 0.2 && s.y < w.top - 0.1 && s.y > a.y - 1) hurt ??= (w.x0 + w.x1) / 2; });
  return hurt;
}
