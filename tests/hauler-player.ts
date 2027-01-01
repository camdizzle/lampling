/** Imperfect players for The Dusk Hauler. They know where they stand; everything that moves they see `late` seconds late. */
import { level, type Solid } from '../src/level';
import { DT, TALLOW, bellDown, clone, create, isGone, solidOffset, step, waxHot, waxSet, windOn, type State } from '../src/sim';

export interface Kind {
  /** how late he sees what moves */ late: number;
  /** pauses this long wherever he lands on something new, to look */ look?: number;
  /** seconds he hesitates before each errand in the fight, give or take a third */ wait?: number;
  /** never dashes but through the tangle and the wick */ walks?: boolean;
  /** does not wait for the wind: goes at once, and dashes when short */ hasty?: boolean;
  /** share of his jumps, dodges and waits that go wrong */ slips?: number;
  seed?: number; gentle?: boolean; /** starts at this post, at this time */ post?: number; t?: number; /** or goes on from here */ from?: State; limit?: number; /** told of every step */ spy?: (s: State, x: number, errand: string, n: number) => void;
}
export interface Tale { s: State; secs: number; /** seconds in the fight */ fight: number; hurts: { x: number; y: number; t: number; why: string; /** seconds since the last post or return */ since: number; /** and since he landed, and from how high */ landed: number; drop: number }[]; path: { x: number; y: number }[] }
const top = (o: Solid) => o.y + o.h, holdUp = 48;
export const topAt = (s: State, i: number) => { const o = level.solids[i], [ox, oy] = solidOffset(o, s.t, 0, s.woke[o.lamp!]); return { x0: o.x + ox, x1: o.x + ox + o.w, y: top(o) + oy }; };
export const footing = (s: State) => level.solids.findIndex((_, i) => { if (isGone(s, i)) return false; const p = topAt(s, i); return s.x + 0.35 > p.x0 && s.x - 0.35 < p.x1 && Math.abs(p.y - s.y) < 0.05; });
export const find = (x: number, y: number, kind?: string) => { const i = level.solids.findIndex(o => (!kind || o.kind === kind) && x >= o.x && x <= o.x + o.w && Math.abs(top(o) - y) < 0.01); if (i < 0) throw new Error(`nothing to stand on at ${x}, ${y}`); return i; };

/** Where to go next from solid `foot`: another solid, or a place on this one. */
function next(s: State, foot: number): { to?: number; x?: number } {
  const L = level, hoists = L.solids.flatMap((o, i) => (o.kind === 'hoist' ? [i] : [])), o = L.solids[foot], h = hoists.indexOf(foot);
  if (h >= 0) return s.woke[o.lamp!] < o.period! + 0.1 ? { x: s.woke[o.lamp!] ? Math.max(o.x + 0.6, Math.min(o.x + o.w - 0.6, s.x)) : L.blooms[o.lamp!].x } : { to: AFTER[foot] };
  if (AFTER[foot] !== undefined) return { to: AFTER[foot] };
  // On a deck: the next lamp to the right, or its rungs if the yard is up already.
  for (const i of hoists) { const y = L.solids[i], b = L.blooms[y.lamp!]; if (b.x > o.x && b.x < o.x + o.w && s.x < RUNG[i][1]) {
    // A yard that sets off without him: after it, while it can still be reached.
    if (s.glow[y.lamp!] > 0 && b.x < y.x && s.x < y.x + y.w && topAt(s, i).y - top(o) < 2.2) return { to: i };
    return s.glow[y.lamp!] > 0 ? { to: RUNG[i][0] } : { x: b.x };
  } }
  return { x: o.x + o.w + 5 };
}
let AFTER: Record<number, number> = {}, RUNG: Record<number, [number, number]> = {};
/** Call after useLevel. */
export function learn() {
  const f = find, h = (n: number) => level.solids.findIndex(o => o.kind === 'hoist' && o.lamp === n), way = (...a: number[]) => { for (let k = 1; k < a.length; k++) AFTER[a[k - 1]] = a[k]; };
  AFTER = {}; const cabin = f(23, 4.1), y1 = f(36, 4.4), cabin2 = f(82, 5.2), y3 = f(92, 5.6), y4 = f(104.5, 5), deckB = f(120, 0), y5 = f(156, 6.6), y6 = f(168, 6.8), y7 = f(177, 5.6), fore = f(186, 2.5);
  way(f(0, 0), f(9, 0), f(12, 0)); way(f(11, 7.3), h(0)); way(h(0), cabin, y1); way(f(19.5, 2.2), cabin); way(f(29, 2.3), y1); way(f(32, 0.9), f(12, 0)); way(y1, f(12, 0)); way(h(1), cabin2, y3, y4, deckB); way(f(77, 2.6), cabin2); way(f(87, 2.5), y3);
  way(h(2), y5, y6, y7, fore); way(f(151.9, 2.3, 'ground'), f(153, 4.5)); way(f(150.5, 2.3), f(153, 4.5), y5); way(f(168, 9.6), y7);
  RUNG = { [h(0)]: [f(19.5, 2.2), 21], [h(1)]: [f(77, 2.6), 79], [h(2)]: [f(150.5, 2.3), 152] };
}
/** Seconds this gust has been blowing over x, or -1. */
const blowing = (s: State, x: number, y: number) => { const w = level.winds.find(k => x > k.x - 1.5 && x < k.x + k.w && y + 2 > k.y && y < k.y + k.h); if (!w) return -2; if (!windOn(w, s.t)) return -1; return (s.t / w.period! + (w.phase ?? 0)) % 1 * w.period!; };

export function play(k: Kind): Tale {
  learn(); const s = k.from ? clone(k.from) : create(k.gentle); if (k.t) s.t = k.t; if (k.post !== undefined && k.post >= 0) { const p = level.posts[k.post]; Object.assign(s, { post: k.post, x: p.x, y: p.y }); level.blooms.forEach((b, i) => { if (b.x < p.x - 1) { s.blooms[i] = true; s.glow[i] = 1; s.woke[i] = 60; } }); }
  let seed = k.seed ?? 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const seen: State[] = [], tale: Tale = { s, secs: 0, fight: 0, hurts: [], path: [] };
  let hold = 0, rest = 0, foot = -1, from = -1, look = 0, short = 0, errand = '', left = 0, since = 0, landed = 0, want = 0, edge = 0.2, dodge = 0, daze = 0, rash = false, peak = 0, drop = 0;
  for (let n = 0; n < (k.limit ?? 240) * 120 && !s.won; n++) {
    if (n % 2 === 0 || !seen.length) seen.push(clone(s)); if (seen.length > Math.max(1, k.late * 60)) seen.shift(); const old = seen[0];
    if (hold > 0) { if (!--hold) rest = 5; } else if (rest > 0) rest--;
    let x = 0, dash = false; const press = (h = holdUp) => { if (hold <= 0 && rest <= 0) hold = h; }, go = (to: number, near = 0.3) => (Math.abs(to - s.x) < near ? 0 : Math.sign(to - s.x));
    const b = s.tallow!, a = level.boss!;
    if (s.x > a.x0 - 3 && s.y > a.y - 1) {
      const v = old.tallow!; if (b.mode !== 'sleep' && b.mode !== 'calm') tale.fight += DT;
      // Out from under the shadow comes first, and needs no thought.
      const air = v.mode === 'aim' && v.t > 0.1 || v.mode === 'slam', under = air && Math.abs(s.x - v.bx) < 3; if (!air) dodge = 0;
      const hot = v.mode === 'lit' ? a.wax!.findIndex((w, i) => v.wax[i] > 0 && !waxSet(v, i) && s.x > w.x0 - 0.6 && s.x < w.x1 + 0.6) : -1;
      if (daze > 0) { daze -= DT; x = 0; }
      else if (under) { if (!dodge) { if (rnd() < (k.slips ?? 0)) daze = 0.9; dodge = Math.sign(s.x - v.bx) || (s.x > (a.x0 + a.x1) / 2 ? -1 : 1); if (dodge < 0 ? s.x - a.x0 < 5 : a.x1 - s.x < 5) dodge = -dodge; } x = dodge; }
      else if (hot >= 0) { const w = a.wax![hot]; x = s.x > (w.x0 + w.x1) / 2 ? 1 : -1; }
      else {
        const job = v.mode === 'sleep' ? 'in' : v.mode === 'calm' ? 'end' : v.mode === 'stop' ? 'watch' : v.mode === 'tug' ? (b.on || errand === 'jump' && !s.grounded ? 'jump' : needsBell(b) ? 'climb' : 'go') : 'keep';
        if (job !== errand) { errand = job; left = (job === 'keep' || job === 'watch' || job === 'in' ? 0 : k.wait ?? 0) * (0.7 + 0.6 * rnd()); want = 0; } else left -= DT;
        if (job === 'in') x = 1; else if (left > 0) x = 0; else if (job === 'end') x = go(level.goal.x); else if (job === 'climb') x = climb(s, press);
        else if (job === 'jump' || job === 'go') { const r = strike(s, press); x = r.x; dash = r.dash; }
        else if (job === 'keep') { const c = (a.x0 + a.x1) / 2, away = v.mode === 'aim' || v.mode === 'lift' ? 0 : go(b.bx + (s.x > b.bx ? 3 : -3), 1.5); x = v.mode === 'fetch' || v.mode === 'lit' ? 0 : away || go(c, 9); }
      }
    } else {
      if (s.grounded) { const f = footing(s); if (f >= 0) { if (f !== from) { look = k.look ?? 0; from = f; edge = 0.05 + 0.3 * rnd(); rash = rnd() < (k.slips ?? 0); if (rash) edge = 0.8 + rnd(); } foot = f; } }
      if (foot >= 0) {
        const p = topAt(s, foot), nx = next(s, foot), g = nx.to === undefined ? null : topAt(s, nx.to);
        const wall = level.solids.find((o, i) => o.kind === 'bramble' && !s.brambles[i] && o.x > s.x && o.x - s.x < 3 && s.y < top(o) && s.y > o.y - 0.5);
        if (!s.grounded) {
          const aim = g ? (g.x1 - g.x0 > 8 ? g.x0 + 1.6 : (g.x0 + g.x1) / 2) : (nx.x ?? s.x + 9); x = Math.abs(aim - s.x) < 0.3 ? 0 : Math.sign(aim - s.x);
          if (!g && s.vy !== 0) x = 1;
          if (g && !k.walks && s.vy < 2 && s.canDash && x > 0) { let cx = s.x, cy = s.y, cv = s.vy; for (let q = 0; q < 90 && !(cv < 0 && cy <= g.y); q++) { cv = Math.max(-19, cv - (cv < 0 ? 52.5 : 37.5) / 60); cy += cv / 60; cx += Math.max(8, s.vx) / 60; } if (g.x0 - 0.2 > cx && s.y > g.y - 1) { if (++short > k.late * 60) dash = true; } else short = 0; }
        } else if (look > 0) look -= DT;
        else if (wall) { x = wall.x - s.x > 1.2 ? 1 : 0; if (!x) { x = s.face > 0 ? 0 : 1; dash = n % 60 < 20; } }
        else if (g) {
          const dir = g.x0 > s.x ? 1 : g.x1 < s.x ? -1 : Math.sign((g.x0 + g.x1) / 2 - s.x) || 1, end = dir > 0 ? Math.min(p.x1, g.x0 - 0.2) : Math.max(p.x0, g.x1 + 0.2), gap = dir > 0 ? g.x0 - p.x1 : p.x0 - g.x1, up = g.y - p.y;
          const drop = up < -4 && gap < 2, d = (end - s.x) * dir;
          if (gap > 6.3 && !k.hasty && !rash && blowing(old, p.x1, p.y) > -2) { const wind = blowing(old, p.x1, p.y); const ready = wind >= 0 && wind < 0.6; x = d > 1.1 ? dir : d < 0.7 && !want ? -dir : 0; if (ready && d < 1.6) want = 1; if (want) { x = dir; if (d < edge) { press(); want = 0; } } }
          else { x = dir; if (!drop && (d < edge || gap < 0.3 && up > 0.3 && d < 1.2)) press(); }
          if (up > 0.3 && gap < 0 && d < 0) x = -dir;
        } else { x = go(nx.x!); if (x && level.solids.some(o => o.kind === 'ground' && top(o) > s.y + 0.3 && top(o) < s.y + 3 && o.y <= s.y + 0.1 && (x > 0 ? o.x - s.x > 0 && o.x - s.x < 1.2 : s.x - o.x - o.w > 0 && s.x - o.x - o.w < 1.2))) press(); }
        // What a gun has sent towards him comes faster than anybody walks; he hops over it, standing or not.
        old.enemies.forEach((e, i) => { if (level.spawns[i].kind === 'gun' && s.grounded && e.x !== level.spawns[i].x && e.x > s.x && e.x - s.x < 3.4 && Math.abs(e.y - s.y - 1.1) < 1.2) press(30); });
        for (const e of old.enemies) if (s.grounded && x && e.alive && (e.x - s.x) * x > 0 && Math.abs(e.x - s.x) < 2.6 && Math.abs(e.y - s.y) < 1) press();
      }
    }
    const post = s.post, was = s.grounded;
    step(s, { x, jump: hold > 0, dash }); since += DT; landed += DT; tale.secs += DT;
    if (s.post !== post) since = 0; peak = s.grounded && was ? s.y : Math.max(peak, s.y); if (s.grounded && !was) { landed = 0; drop = peak - s.y; peak = s.y; } if (n % 30 === 0) tale.path.push({ x: s.x, y: s.y });
    for (const e of s.events) {
      if (e.type === 'hurt' || e.type === 'fall') tale.hurts.push({ x: e.x, y: e.y, t: tale.secs, since, landed, drop, why: e.type === 'fall' ? 'fall' : s.tallow!.mode === 'lit' ? 'wax' : s.tallow!.mode !== 'sleep' ? 'bell' : 'folk' });
      if (e.type === 'respawn') { hold = 0; seen.length = 0; foot = from = -1; errand = ''; since = 0; }
    }
    k.spy?.(s, x, errand, n);
  }
  return tale;
}
/** From where he stands, does he need the bell to reach the wick? */
function needsBell(b: State['tallow'] & object) { return b.y + b.tall - level.boss!.y > 4.1; }
function climb(s: State, press: (h?: number) => void) {
  const b = s.tallow!, a = level.boss!, up = b.by + TALLOW.top - s.y, d = b.bx - s.x; if (!bellDown(b)) return 0;
  // Two steps up: by way of the lower one.
  if (up > 3.2) { const w = a.wax!.filter((q, i) => waxSet(b, i) && q.top - s.y > 0.3 && q.top - s.y < 3.2).sort((p, q) => Math.abs((p.x0 + p.x1) / 2 - s.x) - Math.abs((q.x0 + q.x1) / 2 - s.x))[0]; if (w) { const m = (w.x0 + w.x1) / 2; if (Math.abs(m - s.x) < 1.3 && s.grounded) press(); return Math.abs(m - s.x) < 0.3 ? 0 : Math.sign(m - s.x); } }
  if (Math.abs(d) < 2.4 && s.grounded) press(); return Math.abs(d) < 0.25 ? 0 : Math.sign(d);
}
/** Jump so that the dash passes through the wick. */
function strike(s: State, press: (h?: number) => void) {
  const b = s.tallow!, d = b.x - s.x, wick = b.y + b.tall, up = wick - s.y, side = Math.sign(d) || 1;
  if (Math.abs(d) < 1.2 && s.grounded && !b.on) return { x: -side, dash: false };
  if (Math.abs(d) > 3.2) return { x: side, dash: false };
  if (s.face !== side) return { x: side, dash: false };
  if (up < 0.8 && up > -0.3) return { x: side, dash: true };
  if (s.grounded) press(); return { x: s.grounded ? 0 : Math.abs(d) > 2.6 ? side : 0, dash: false };
}
export { waxHot };
