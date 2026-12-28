import { heldFor } from '../../src/sim-shade';
import { at, awake, near, post, relic, win, type Way } from './ways';
/** Stands on the toes of shadow `i` until it will hold still for `n` more seconds. */
const tread = (i: number, x: number, n: number): Way => ({ name: `toes at ${x}`, x, y: 0, done: s => s.grounded && Math.abs(s.x - x) < 0.9 && heldFor(s, i) >= n, score: s => Math.abs(s.x - x) - heldFor(s, i) * 2 });
export const route = (): Way[] => [
  at('over the bridge', 10.5, 2.4), awake(0), near('under the bridge', 5.4, 0.5), post(0), tread(1, 30, 1), at('first gate', 37.5, 0), at('first block', 53, 2.2, 1.4), at('second block', 67, 2.3, 1.8),
  tread(4, 71, 1.6), relic(0), at('out again', 71, 0), awake(1), post(1), near('past the cart', 117, 0.5), awake(2), at('past the peeps', 128.5, 0), tread(9, 138, 1.4), at('second gate', 151.4, 0), post(2),
  near('the stair', 170.4, -2.5), awake(3), relic(1), awake(4), tread(12, 203, 1.7), relic(2), at('past both', 218.5, 0), tread(14, 231, 1.7), at('last gate', 245.8, 0), win(),
];
