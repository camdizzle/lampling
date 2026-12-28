import { AUNT, lies } from '../../src/sim-aunt';
import type { State } from '../../src/sim';
import { at, awake, near, post, relic, win, type Way } from './ways';
const by = (s: State, x: number, y: number, r = 0.7) => s.noon!.aunt!.p.find(p => Math.abs(p.x - x) < r && Math.abs(p.y - y) < 0.2);
/** A noise at (`x`, `y`), so that she aims there; then he waits aside until it lies; then he is on it. */
const noise = (x: number, y: number, aside = x - 3.4): Way[] => [
  { name: `noise at ${x}`, x, y, done: s => !!by(s, x, y), score: s => Math.abs(s.x - x) + (s.grounded ? 0.4 : 0) },
  { name: `aside of ${x}`, x: aside, y, done: s => { const p = by(s, x, y); return !!p && lies(s, p) && s.grounded; }, score: s => Math.max(0, Math.abs(s.x - aside) - 0.5) + (by(s, x, y) ? 0 : 30) },
  { name: `on the pillow at ${x}`, x, y: y + AUNT.high, done: s => s.grounded && Math.abs(s.x - x) < 1.2 && Math.abs(s.y - y - AUNT.high) < 0.1 },
];
const wall = (face: number, floor: number, top: number): Way[] => [...noise(face - AUNT.wide / 2, floor), at(`wall at ${face}`, face + 1.4, top, 1.2)];
/** A dash into the pillow that lies there already. */
const push = (from: number, to: number): Way => ({ name: 'push', x: from - 2, y: 0, done: s => s.noon!.aunt!.p.some(p => p.kept && p.x > to && !p.vx), score: s => { const p = s.noon!.aunt!.p.find(p => p.kept && p.y === 0); return p ? (to + 1 - p.x) * 3 + Math.abs(s.x - p.x) * 0.4 : 99; } });
export const route = (): Way[] => [
  awake(0), at('the hollow', 26, 0), push(32, 34.6), { ...at('on it', 35.6, 1.6, 1.4) }, at('first wall', 40.4, 4, 1.2), awake(1), post(0), awake(2), near('up the pillar', 58, 10), relic(0), at('down again', 67, 1.2, 1.6),
  at('past the cups', 78, 1.2, 1.4), ...wall(88, 1.2, 5.4), ...noise(92, 5.4, 89), at('stone table', 94.2, 9.4, 1), relic(1), awake(3), post(1), awake(4),
  at('foot of the stair', 119, 1.2, 1.6), ...wall(128, 1.2, 5.6), ...wall(138, 5.6, 10), ...wall(148, 10, 14.4), awake(5), post(2),
  at('first leap', 166.4, 11.4, 1.6), relic(2), at('longest leap', 178.6, 7.6, 1.6), at('last leap', 188, 1.2, 1.5), ...wall(198, 1.2, 5.8), awake(6), post(3), awake(7), win(),
];
