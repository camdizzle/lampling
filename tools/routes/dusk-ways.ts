import { level } from '../../src/level';
import type { State } from '../../src/sim';
import { at, near, type Way } from './ways';
export { at, near, relic, win, type Way } from './ways';

/** What the routes of World 8 are made of. The numbers are places in the levels, by what stands there. */
export const nth = (kind: string, n: number) => level.solids.flatMap((o, i) => (o.kind === kind ? [i] : []))[n];
export const awake = (i: number): Way => ({ name: `flower ${i + 1}`, ...level.blooms[i], done: s => s.grounded && s.glow[i] > 0.5 });
export const steady = (w: Way): Way => (w.score ? w : { ...w, steps: w.steps ?? 300, score: s => Math.hypot(s.x - w.x, (s.y - w.y) * 1.3) - (s.grounded ? 0.6 : 0) + (s.y < w.y - 2.5 && !s.grounded && !s.wet ? 12 : 0) });
export const past = (x: number, y: number, r = 3): Way => ({ ...at(`past ${x}`, x, y, r), steps: 500 });
export const swim = (x: number, y: number, r = 1.3): Way => ({ ...near(`by ${x}`, x, y, r), steps: 500 });
/** In at an end of pipe `n`. */
export const into = (n: number, end = 0): Way => { const p = level.pipes![n], [x, y, d] = end ? p.b : p.a, fy = d === 'd' ? y - 1.05 : y; return { name: `pipe ${n + 1}`, x, y: fy, steps: 500, done: s => s.noon!.organ!.pipe === n && s.noon!.organ!.end === end, score: s => Math.hypot(s.x - x, (s.y - fy) * 1.3) - (s.duck ? 0.5 : 0) - s.noon!.organ!.hold * 9 }; };
/** Thrown by key `n`. */
export const key = (n: number): Way => { const i = nth('key', n), o = level.solids[i]; return { name: `key ${n + 1}`, x: o.x + o.w / 2, y: o.y + o.h, steps: 400, done: s => s.noon!.y[i] < -0.2 }; };
/** Bump into unseen foothold `n` from below. */
export const bump = (n: number): Way => { const i = nth('unseen', n), o = level.solids[i]; return { name: `unseen ${n + 1}`, x: o.x + o.w / 2, y: o.y - 1.1, steps: 400, done: s => !!s.brambles[i] }; };
/** Stand still there. */
export const stand = (name: string, x: number, y: number, r = 0.6): Way => ({ ...at(name, x, y, r), steps: 400, done: s => s.grounded && Math.abs(s.x - x) < r && Math.abs(s.y - y) < 0.3 && Math.abs(s.vx) < 3 });
export const pull = (n: number): Way => ({ name: `stop ${n + 1}`, ...level.stops![n], done: s => s.noon!.organ!.stop > 5 && Math.abs(s.x - level.stops![n].x) < 2 });
export const light = (n: number): Way => ({ name: `light ${n + 1}`, ...level.brights![n], done: s => s.noon!.organ!.bright > 6.5 && Math.abs(s.x - level.brights![n].x) < 3 });
/** On vane `n`, once that is by (x, y). */
export const vane = (n: number, x: number, y: number, r = 1.2): Way => { const i = nth('vane', n), o = level.solids[i], from = (s: State) => Math.abs(o.x + o.w / 2 + s.noon!.x[i] - x) + Math.abs(o.y + o.h + s.noon!.y[i] - y); return { name: `vane ${n + 1} at ${x}, ${y}`, x, y, steps: 700, done: s => s.ride === i && from(s) < r, score: s => from(s) * 2 + Math.hypot(s.x - o.x - o.w / 2 - s.noon!.x[i], s.y - o.y - o.h - s.noon!.y[i]) }; };
/** On vane `n`, and standing still on it. */
export const board = (n: number): Way => { const w = vane(n, level.solids[nth('vane', n)].x + 1.7, level.solids[nth('vane', n)].y + 0.45, 3), i = nth('vane', n); return { ...w, name: `aboard ${n + 1}`, done: s => s.ride === i && Math.abs(s.vx) < 4 && Math.abs(s.x - level.solids[i].x - 1.7 - s.noon!.x[i]) < 1 }; };
/** One landing on Old Starch, or on Maestro Bombard. */
export const landed = (left: number): Way => ({ name: `down to ${left}`, x: 0, y: 0, beam: 200, steps: 420, done: s => (s.noon!.starch ?? s.noon!.bombard)!.hp <= left,
  score: s => { const q = (s.noon!.starch ?? s.noon!.bombard)!, a = level.boss!; if (q.mode === 'sleep') return 900 + Math.abs(s.x - a.x0 - 4); if (q.hp <= left) return -999; const away = ['dive', 'under', 'rattle', 'burst', 'wake', 'spin'].includes(q.mode) || q.mode === 'crouch' && !!s.noon!.starch, d = Math.abs(s.x - q.x); return away ? Math.abs(d - 4) + 20 : d + Math.abs(s.y - q.y - 2) * 0.5; } });
