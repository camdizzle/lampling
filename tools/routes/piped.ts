import { level } from '../../src/level';
import type { State } from '../../src/sim';
import { at, near, relic, win, type Way } from './ways';

/** World 7. The numbers are places in the levels, by what stands there. */
const nth = (kind: string, n: number) => level.solids.flatMap((o, i) => (o.kind === kind ? [i] : []))[n];
const awake = (i: number): Way => ({ name: `flower ${i + 1}`, ...level.blooms[i], done: s => s.grounded && s.glow[i] > 0.5 });
const steady = (w: Way): Way => (w.score ? w : { ...w, steps: w.steps ?? 300, score: s => Math.hypot(s.x - w.x, (s.y - w.y) * 1.3) - (s.grounded ? 0.6 : 0) + (s.y < w.y - 2.5 && !s.grounded && !s.wet ? 12 : 0) });
const past = (x: number, y: number, r = 3): Way => ({ ...at(`past ${x}`, x, y, r), steps: 500 });
const swim = (x: number, y: number, r = 1.3): Way => ({ ...near(`by ${x}`, x, y, r), steps: 500 });
/** In at an end of pipe `n`. */
const into = (n: number, end = 0): Way => { const p = level.pipes![n], [x, y, d] = end ? p.b : p.a, fy = d === 'd' ? y - 1.05 : y; return { name: `pipe ${n + 1}`, x, y: fy, steps: 500, done: s => s.noon!.organ!.pipe === n && s.noon!.organ!.end === end, score: s => Math.hypot(s.x - x, (s.y - fy) * 1.3) - (s.duck ? 0.5 : 0) - s.noon!.organ!.hold * 9 }; };
/** Thrown by key `n`. */
const key = (n: number): Way => { const i = nth('key', n), o = level.solids[i]; return { name: `key ${n + 1}`, x: o.x + o.w / 2, y: o.y + o.h, steps: 400, done: s => s.noon!.y[i] < -0.2 }; };
/** Bump into unseen foothold `n` from below. */
const bump = (n: number): Way => { const i = nth('unseen', n), o = level.solids[i]; return { name: `unseen ${n + 1}`, x: o.x + o.w / 2, y: o.y - 1.1, steps: 400, done: s => !!s.brambles[i] }; };
/** Stand still there. */
const stand = (name: string, x: number, y: number, r = 0.6): Way => ({ ...at(name, x, y, r), steps: 400, done: s => s.grounded && Math.abs(s.x - x) < r && Math.abs(s.y - y) < 0.3 && Math.abs(s.vx) < 3 });
const pull = (n: number): Way => ({ name: `stop ${n + 1}`, ...level.stops![n], done: s => s.noon!.organ!.stop > 5 && Math.abs(s.x - level.stops![n].x) < 2 });
const light = (n: number): Way => ({ name: `light ${n + 1}`, ...level.brights![n], done: s => s.noon!.organ!.bright > 6.5 && Math.abs(s.x - level.brights![n].x) < 3 });
/** On vane `n`, once that is by (x, y). */
const vane = (n: number, x: number, y: number, r = 1.2): Way => { const i = nth('vane', n), o = level.solids[i], from = (s: State) => Math.abs(o.x + o.w / 2 + s.noon!.x[i] - x) + Math.abs(o.y + o.h + s.noon!.y[i] - y); return { name: `vane ${n + 1} at ${x}, ${y}`, x, y, steps: 700, done: s => s.ride === i && from(s) < r, score: s => from(s) * 2 + Math.hypot(s.x - o.x - o.w / 2 - s.noon!.x[i], s.y - o.y - o.h - s.noon!.y[i]) }; };
/** On vane `n`, and standing still on it. */
const board = (n: number): Way => { const w = vane(n, level.solids[nth('vane', n)].x + 1.7, level.solids[nth('vane', n)].y + 0.45, 3), i = nth('vane', n); return { ...w, name: `aboard ${n + 1}`, done: s => s.ride === i && Math.abs(s.vx) < 4 && Math.abs(s.x - level.solids[i].x - 1.7 - s.noon!.x[i]) < 1 }; };
/** One landing on Old Starch, or on Maestro Bombard. */
const landed = (left: number): Way => ({ name: `down to ${left}`, x: 0, y: 0, beam: 200, steps: 420, done: s => (s.noon!.starch ?? s.noon!.bombard)!.hp <= left,
  score: s => { const q = (s.noon!.starch ?? s.noon!.bombard)!, a = level.boss!; if (q.mode === 'sleep') return 900 + Math.abs(s.x - a.x0 - 4); if (q.hp <= left) return -999; const away = ['dive', 'under', 'rattle', 'burst', 'wake', 'spin'].includes(q.mode) || q.mode === 'crouch' && !!s.noon!.starch, d = Math.abs(s.x - q.x); return away ? Math.abs(d - 4) + 20 : d + Math.abs(s.y - q.y - 2) * 0.5; } });
const WAYS: Record<string, () => Way[]> = {
  mouths: () => [awake(0), awake(1), into(0), awake(2), relic(0), awake(3), awake(4), into(1), awake(5), at('p2', 14.6, 18.8), at('p3', 21, 21.4), awake(6), relic(1), into(2), awake(7), relic(2), at('p4', 11, 28), awake(8), at('l2', 23, 31.8), into(4), awake(9), awake(10), win()],
  twice: () => [awake(0), into(0), awake(1), { ...relic(0), steps: 500 }, awake(2), into(1), awake(3), past(55, 0, 1.5), past(67, 0, 1.4), into(2), relic(1), into(2, 1), awake(4), into(3), awake(5), { ...awake(6), steps: 500 }, into(4), awake(7), awake(8), into(5), awake(9), { ...relic(2), steps: 500 }, awake(10), into(6), awake(11), past(180.4, 0, 1.4), awake(12), awake(13), win()],
  bright: () => [awake(0), awake(1), light(0), at('l1', 35, 2.6, 1.6), at('l2', 41.5, 5.4), relic(0), awake(2), awake(3), light(1), awake(4), at('l3', 90.3, 3.8), relic(1), awake(5), light(2), awake(6), awake(7), at('l4', 138.4, 3.2, 1.6), relic(2), awake(8), light(3), awake(9), awake(10), light(4), awake(11), awake(12), win()],
  deep: () => [awake(0), awake(1), swim(33, 0), relic(0), awake(2), swim(53, 0.6), awake(3), awake(4), relic(1), swim(101, 0), awake(5), awake(6), swim(133.6, -1.4), swim(135, 3, 1.6), relic(2), awake(7), awake(8), awake(9), into(0), awake(10), awake(11), win()],
  maze: () => [awake(0), awake(1), at('found', 21.4, 3.1), at('high', 27, 6), into(1), awake(2), awake(3), awake(4), into(3), awake(5), into(4), relic(0), into(3), awake(6), into(6), relic(1), into(5), awake(7), bump(1), at('found2', 139, 3.9), awake(8), awake(9), relic(2), past(142, 0, 3), key(0), at('found3', 139, 3.9), at('b1', 146, 6.6), at('b2', 153.4, 7.4), into(8), awake(10), awake(11), into(9), awake(12), win()],
  reeds: () => [awake(0), awake(1), relic(0), awake(2), at('p5', 43.6, 0.6), at('p6', 49, 2), at('p7', 54.4, 0.6), awake(3), at('p9', 72.4, 3.8), relic(1), awake(4), key(0), key(1), relic(2), awake(5), awake(6), win()],
  windchest: () => [awake(0), pull(0), awake(1), awake(2), pull(1), relic(0), awake(3), awake(4), pull(2), at('t1', 72.8, 0.6, 2), at('t2', 80, 2, 2), at('t3', 87, 3.4, 2), relic(1), at('t4', 94, 2, 2), awake(5), pull(3), awake(6), pull(4), past(121, 0, 1.5), pull(5), awake(7), into(0), awake(8), pull(6), at('t5', 151, 6, 2), relic(2), awake(9), landed(2), landed(1), landed(0), win()],
  contrary: () => [awake(0), awake(1), vane(0, 7, 6.6), vane(0, 24, 6.6, 4), awake(2), relic(0), past(11, 0, 3), vane(0, 7, 6.6), vane(0, 17, 8, 3), awake(3), relic(1), past(9, 0, 4), vane(0, 7, 6.6), vane(0, 17, 8, 3), vane(0, 17, 13.4, 2), awake(4), awake(5), vane(1, 19.6, 24), vane(1, 9, 26, 3), awake(6), vane(2, 7, 32, 3), vane(2, 23, 33, 3), vane(2, 23, 37, 2), vane(2, 23, 39.4, 1), awake(8), awake(9), awake(7), relic(2), awake(10), win()],
  thistles: () => [awake(0), awake(1), light(0), awake(2), relic(0), awake(3), light(1), awake(4), relic(1), awake(5), light(2), awake(6), awake(7), awake(8), light(3), awake(9), relic(2), awake(10), awake(11), awake(12), win()],
  choir: () => [awake(0), awake(1), awake(2), awake(3), at('p6', 49.6, 2), at('p7', 55.6, 3.4), at('p8', 61.6, 1.4), awake(4), awake(5), at('l', 91, 6.6), relic(0), into(0), awake(6), relic(1), into(1), awake(7), awake(8), at('p9', 121.6, 2.4), at('p10', 127.4, 4), awake(9), at('p11', 137, 4), at('p12', 143, 2), awake(10), at('p13', 161, 4.6), stand('p14', 167, 5.8), at('l2', 171.5, 8.6), relic(2), awake(11), awake(12), awake(13), win()],
  cracks: () => [awake(0), awake(1), key(0), key(1), key(2), awake(2), into(0), key(3), relic(0), into(2), awake(3), into(1), awake(4), key(4), awake(5), into(3), awake(6), awake(7), key(5), key(6), relic(1), key(8), awake(8), into(4), awake(9), key(9), key(10), relic(2), key(11), awake(10), into(5), awake(11), key(12), key(13), key(14), awake(12), awake(13), awake(14), key(15), key(16), win()],
  lowrank: () => [awake(0), awake(1), stand('p1', 28, 0.8), at('p2', 34, 2), relic(0), stand('p3', 40, 0.8), awake(2), awake(3), vane(0, 75, 0.4, 2), at('rest', 81.6, 3), vane(1, 87.2, 3.8, 1), awake(4), at('b', 108, 5.4, 1.4), relic(1), awake(5), into(1), awake(6), relic(2), awake(7), stand('p4', 149.6, 0), at('p5', 155.6, 1.4), stand('p6', 161.6, 0), awake(8), landed(2), landed(1), landed(0), awake(9), win()],
  last: () => [awake(0), awake(1), key(0), key(1), key(2), at('p', 35.8, 2), key(3), key(4), relic(0), key(5), awake(2), awake(3), key(6), key(7), key(8), relic(1), at('l', 87, 7.4), at('p2', 92.6, 3.6), key(9), awake(4), at('p3', 112, 3.2), relic(2), awake(5), win()],
  bellows: () => [awake(0), awake(1), awake(2), at('l1', 32, 2.8), relic(0), awake(3), vane(0, 58, 3, 5), awake(4), awake(5), relic(1), at('l2', 102.4, 7.2), awake(6), past(116.6, 5.4, 1.2), board(1), past(127, 5.8, 2), past(133, 5, 2), awake(7), awake(8), relic(2), awake(9), into(0), awake(10), landed(2), landed(1), landed(0), awake(11), win()],
};
export const PIPED_ROUTES: Record<string, () => Way[]> = Object.fromEntries(Object.entries(WAYS).map(([k, f]) => [k, () => f().map(steady)]));

