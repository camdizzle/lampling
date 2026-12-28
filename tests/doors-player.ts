/** Somebody walking through the House with Too Many Front Doors. He sees doors, lights, the sea and whoever walks about `late` seconds late, and knows nothing but what they show him. */
import { level, levels, nightPlaces, useLevel } from '../src/level';
import * as L from '../src/levels/doors';
import { clone, create, isGone, lightOf, sillOpen, step, type State } from '../src/sim';

nightPlaces(true);
export const I = levels.findIndex(l => l.id === 'doors'), D = levels[I];
export interface Guest { late: number; dashes?: boolean; seed?: number; /** what he does with doors: only honey; whatever is open, nearest first; or he keeps hopping along the water and to the right */ habit: 'honey' | 'open' | 'hops'; /** how hard he pushes the stick */ pace?: number }
export interface Visit { x?: number; y?: number; post?: number; /** the flower that holds the sea */ by?: number; safe?: number; gentle?: boolean; secs?: number; until?: (s: State) => boolean }
type Spot = [x: number, y: number];
/** Ways inside each hall, from landing to landing: which spots can be walked or jumped between, up and down. */
const LINKS: [Spot, Spot][] = [
  [[1, 0], [13, 0]], [[13, 0], [16, 0]], [[16, 0], [23, 0]], [[23, 0], [34.6, 0]], [[23, 0], [26.4, 2.5]], [[34.6, 0], [26.4, 2.5]], [[26.4, 2.5], [30.4, 5]], [[30.4, 5], [35, 5]], [[35, 5], [38, 5]], [[34.6, 0], [37.8, 0]], [[38, 5], [58, 5]], [[58, 5], [70, 5]], [[70, 5], [74, 5]],
  [[74, 5], [83, 5]], [[74, 5], [78.6, 7.5]], [[74, 0], [78.4, 2.5]], [[78.4, 2.5], [74, 5]], [[78.6, 7.5], [73.6, 10]], [[83, 5], [87, 5]], [[87, 5], [94.2, 5]], [[87, 5], [89.4, 7.5]], [[94.2, 5], [89.4, 7.5]], [[89.4, 7.5], [93.8, 10]], [[93.8, 10], [98.4, 10]], [[74, 0], [88, 0]], [[88, 0], [94.6, 0]], [[94.6, 0], [98, 0]], [[94.2, 5], [98.6, 5]], [[73.6, 10], [70.2, 10]],
  [[98.4, 10], [106.6, 10]], [[106.6, 10], [117.4, 10]], [[106.6, 10], [112, 6.6]], [[112, 6.6], [117.4, 10]], [[117.4, 10], [128, 10]], [[128, 10], [133.6, 10]], [[133.6, 10], [140.5, 10]], [[140.5, 10], [147.4, 5]], [[133.6, 10], [136, 0]],
  [[136, 0], [145, 2.5]], [[145, 2.5], [147.4, 5]], [[147.4, 5], [150, 5]], [[150, 5], [154, 5]], [[136, 0], [149.8, 0]], [[149.8, 0], [153.4, 0]], [[154, 5], [159, 2.5]], [[153.4, 0], [159, 2.5]], [[159, 2.5], [161.6, 0]], [[153.4, 0], [161.6, 0]], [[161.6, 0], [167, 0]],
  [[167, 0], [174, 0]], [[174, 0], [176.8, 1.3]], [[176.8, 1.3], [190.4, 0]], [[190.4, 0], [193.2, 1.4]], [[193.2, 1.4], [200, 0]], [[200, 0], [211, 0]],
];
const SPOTS: Spot[] = []; for (const [a, b] of LINKS) for (const p of [a, b]) if (!SPOTS.some(q => q[0] === p[0] && q[1] === p[1])) SPOTS.push(p);
const same = (a: Spot, b: Spot) => a[0] === b[0] && a[1] === b[1], num = (p: Spot) => SPOTS.findIndex(q => same(p, q));
const NEXT = SPOTS.map((_, i) => LINKS.flatMap(([a, b]) => (num(a) === i ? [num(b)] : num(b) === i ? [num(a)] : [])));
const DOORS = level && D.solids.flatMap((o, i) => (o.kind === 'sill' ? [i] : []));
const RIDE = num([140.5, 10]);
/** The door between two spots, if there is one. */
const between = (a: number, b: number) => DOORS.find(i => { const o = D.solids[i], [x0, x1] = [SPOTS[a][0], SPOTS[b][0]].sort((p, q) => p - q); return Math.abs(SPOTS[a][1] - o.y) < 0.1 && Math.abs(SPOTS[b][1] - o.y) < 0.1 && x0 < o.x && x1 > o.x; });
/** Where he is when nothing says otherwise. */
const nearest = (s: State) => SPOTS.map((p, i) => ({ i, d: Math.abs(p[0] - s.x) + 2.5 * Math.abs(p[1] - s.y) + (walled(s.x, p[0], s.y) ? 30 : 0) + (p[1] > s.y + 0.6 ? 6 : 0) })).sort((a, b) => a.d - b.d)[0].i;
const walled = (x0: number, x1: number, y: number) => D.solids.some(o => o.kind === 'ground' && o.x > Math.min(x0, x1) && o.x + o.w < Math.max(x0, x1) && o.y < y + 0.5 && o.y + o.h > y + 3);
/** Outside, where one has come by a wrong door: the way back in. */
function outside(s: State): Spot[] | null {
  if (s.x > 36.6 && s.x < 44 && s.y < 3.9 || s.x > 17.9 && s.x < 44 && s.y < -1) return s.x > 36 && s.y > -2.6 ? [[40.6, -4.6]] : [[L.HALL1.trap + 1.5, s.x < 24 ? 1 : -4]];
  if (s.x > 96.8 && s.x < 106 && s.y < 8.7 && (s.y > 3.6 || s.x > 100.4) || s.x > 75.9 && s.x < 106 && s.y < -1) return s.y > -2.6 && s.x > 96 ? [[103, -4.6]] : [[L.HALL2.trap + 1.5, s.x < 88.6 ? 1 : -4]];
  if (s.x < 71.3 && s.x > 57 && s.y > 8.3) return [[62.5, s.x < 64 ? 7 : 9]]; return null;
}
export function visit(who: Guest, o: Visit = {}) {
  useLevel(I); const s = create(o.gentle); if (o.post !== undefined) { s.post = o.post; Object.assign(s, D.posts[o.post]); const by = D.posts[o.post].keeps ?? L.CALLS.floor3, t = s.noon!.tide!; t.by = t.kept = by; t.h = t.to = D.blooms[by].y - 0.3; s.glow[by] = 1; } if (o.by !== undefined) { const t = s.noon!.tide!; t.by = t.kept = o.by; t.h = t.to = D.blooms[o.by].boat ?? D.blooms[o.by].y - 0.3; s.glow[o.by] = 1; step(s, { x: 0, jump: false, dash: false }); } if (o.x !== undefined) { s.x = o.x; if (o.post === undefined) s.post = D.posts.filter(p => p.x <= o.x!).length - 1; } if (o.y !== undefined) s.y = o.y; s.safe = o.safe ?? 0;
  let seed = who.seed ?? 7, hold = 0, goal = -1, was = -1, wrong = 0, hurts = 0, dash = 0, wait = 0, still = 0, longest = 0, vain = 0; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, hist: State[] = [], log: string[] = [], tried = new Set<number>(), until = o.until ?? (q => q.x > 209 && q.y < 1), path: number[] = [], touched = new Map<number, number>();
  const press = (n = 48) => { if (hold <= 0 && !s.prevJump) hold = Math.round(n * (0.85 + 0.15 * rnd())); };
  for (let n = 0; n < (o.secs ?? 240) * 120 && !until(s); n++) {
    if (n % 3 === 0 || !hist.length) { hist.push(clone(s)); if (hist.length > who.late * 40 + 1) hist.shift(); } const q = hist[0], h = q.noon!.tide!.h; if (hold > 0) hold--;
    let to: Spot; const out = outside(s);
    if (who.habit === 'hops') { // to the right, always at the top of the water, into every door that is open
      const up = D.solids.some((b, i) => (b.kind === 'ground' || b.kind === 'sill') && !isGone(q, i) && b.x > s.x && b.x - s.x < 1.2 && b.y < s.y + 0.9 && b.y + b.h > s.y + 0.3); if (s.wet ? s.bob > 0 || s.y < h - 0.5 : up || n % 200 < 2) press(up ? 60 : 30); to = [s.x + 3, s.y]; if (up) { if (++still > 240) { wait = 200; still = 0; } } if (wait > 0) { wait--; to = [s.x - 3, s.y]; }
    } else if (out) { to = out[0]; goal = -1; path.length = 0; }
    else {
      // Which way on? The nearest door he trusts, by the steps between here and there; a flower that sleeps if there is none; else on to the right.
      const here = nearest(s); if (goal < 0 || (s.grounded || s.wet) && Math.abs(s.x - SPOTS[goal][0]) < 0.5 && Math.abs(s.y - SPOTS[goal][1]) < 0.8) {
        const open = (a: number, b: number) => { const d = between(a, b); if (d === undefined) return true; const l = D.solids[d], light = lightOf(l, h); if (tried.has(d) && l.leads && (SPOTS[b][0] > l.x) === (d !== L.ROOF2)) return false; if (who.habit === 'honey' && d !== L.PORCH && !(l.leads === 'cupboard' && SPOTS[a][0] > l.x)) return light === 'honey' && sillOpen(q, d); return sillOpen(q, d); };
        const dist = new Map<number, number>([[here, 0]]), from = new Map<number, number>(), line = [here]; while (line.length) { const a = line.shift()!; for (const b of NEXT[a]) if (!dist.has(b) && open(a, b) && (b !== RIDE || h > 9) && !(a === num([136, 0]) && b === num([133.6, 10]) && h < 8)) { dist.set(b, dist.get(a)! + 1); from.set(b, a); line.push(b); } }
        // How much he wants to be somewhere: far to the right, behind a door, at a flower beside a light like honey.
        const flower = (p: Spot) => D.blooms.findIndex((b, i) => b.tide && !b.boat && i !== q.noon!.tide!.by && Math.abs(b.x - p[0]) < 1.4 && Math.abs(b.y - p[1]) < 0.3);
        let best = here, value = -1e9; for (const [i, d] of dist) { const p = SPOTS[i], f = flower(p), side = NEXT[i].map(k => between(i, k)).find(k => k !== undefined), honey = side !== undefined && lightOf(D.solids[side], h) === 'honey', wrongDoor = [[37.8, 0], [98.6, 5], [70.2, 10], [98, 0]].some(w => p[0] === w[0] && p[1] === w[1]); let v = p[0] - d * 0.6 + (f >= 0 ? (honey ? 30 : 24) - 12 * (touched.get(f) ?? 0) : 0) + (wrongDoor && who.habit === 'open' && !NEXT[i].some(k => tried.has(between(i, k) ?? -1)) ? 40 : 0); if (p[1] === 0 && h > 1 && f < 0) v -= 6; if (v > value) { value = v; best = i; } }
        path.length = 0; for (let i = best; i !== here; i = from.get(i)!) path.unshift(i); was = here; goal = path[0] ?? here; if (Math.abs(s.x - SPOTS[here][0]) + 2 * Math.abs(s.y - SPOTS[here][1]) > 2) goal = here; const d = was >= 0 ? between(was, goal) : undefined; if (d !== undefined && D.solids[d].leads && (SPOTS[goal][0] > D.solids[d].x) === (d !== L.ROOF2)) { tried.add(d); wrong++; log.push(`wrong door ${D.solids[d].x},${D.solids[d].y} t${s.t.toFixed(1)}`); }
      }
      to = SPOTS[goal];
    }
    vain = Math.abs(to[0] - s.x) < 1 ? vain + 1 : 0; if (vain > 150) { goal = -1; vain = 0; } // it does not work from here
    const dx = to[0] - s.x, dy = to[1] - s.y; let x = Math.abs(dx) > 0.25 ? Math.sign(dx) : 0; const ahead = (l: number) => D.solids.some((b, i) => (b.kind === 'ground' || b.kind === 'leaf' || b.kind === 'float') && !isGone(s, i) && s.x + l * x > b.x - 0.1 && s.x + l * x < b.x + b.w + 0.1 && Math.abs(b.y + b.h - s.y) < 1.2);
    if (who.habit !== 'hops') {
      if (s.wet) { const top = q.noon!.tide!.h; if (dy > 0.3) { if (s.vy < 1.5) press(s.y > top - 1.6 ? 40 : 8); } else if (dy < -1 && Math.abs(dx) < 1) x = 0; }
      else if (s.grounded) {
        const step1 = D.solids.some((b, i) => (b.kind === 'ground' || b.kind === 'float') && !isGone(s, i) && (x > 0 ? b.x > s.x && b.x - s.x < 1 : b.x + b.w < s.x && s.x - b.x - b.w < 1) && b.y < s.y + 0.5 && b.y + b.h > s.y + 0.25 && b.y + b.h < s.y + 2.7);
        if (step1 || dy > 0.6 && Math.abs(dx) < 4.6 || dy > -1.5 && x && !ahead(0.75) && Math.abs(dx) > 1) press();
        // Down through nothing: over the edge.
      }
      const foe = q.enemies.find(e => e.alive && Math.abs(e.y - s.y) < 0.8 && (e.x - s.x) * x > 0.3 && Math.abs(e.x - s.x) < 2.8); if (foe && s.grounded) press(30);
    }
    dash = who.dashes && s.grounded && x && n % 90 === 0 && Math.abs(dx) > 5 ? 4 : dash - 1; if (Math.abs(s.vx) < 0.5 && Math.abs(s.vy) < 0.5) longest = Math.max(longest, ++still); else if (who.habit !== 'hops') still = 0;
    step(s, { x: x * (who.pace ?? 1), jump: hold > 0, dash: dash > 0 });
    for (const e of s.events) { if (e.type === 'tide' && e.i !== undefined) touched.set(e.i, (touched.get(e.i) ?? 0) + 1); if (e.type === 'hurt') { hurts++; log.push(`hurt ${s.x.toFixed(1)},${s.y.toFixed(1)} t${s.t.toFixed(1)}`); } if (e.type === 'respawn') { hist.length = 0; hold = 0; goal = -1; } }
    if (who.habit !== 'hops' && n % 240 === 239 && goal >= 0 && still > 200) goal = -1;
  }
  return { s, ok: until(s), time: s.playTime, wrong, hurts, falls: s.falls, still: longest / 120, log };
}
