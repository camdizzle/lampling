import { bedAt } from '../../src/sim-adrift';
import { BEDS_AT as A } from '../../src/levels/beds';
import type { State } from '../../src/sim';
import { at, post, relic, win, type Way } from './ways';

/** On bed `k`, with its right end at `x` or past it. */
const sail = (k: number, x: number): Way => ({ name: `bed ${k + 1} to ${x}`, x, y: A.DECK, done: s => s.ride === A.beds[k] && bedAt(s, A.beds[k])[1] >= x - 0.6, score: (s: State) => { const [a, b, top] = bedAt(s, A.beds[k]); return Math.abs(x - s.x) + Math.max(0, x - b) * 0.4 + (s.ride === A.beds[k] ? 0 : 2 + Math.max(0, a - s.x, s.x - b) + Math.abs(s.y - top) * 0.3); } });
export const route = (): Way[] => [at('the landing stage', 11, A.SHORE), at('the footbridge', 24, 1.5, 1.2), relic(0), sail(0, 38), at('the second shore', 40.4, A.SHORE), at('on the chest', 47, 2.4), post(0), sail(1, 60), relic(1),
  at('the first reeds', 68.6, 1.5, 1.4), sail(1, 80), at('the second reeds', 84.6, 1.5, 1.4), sail(1, 96), at('the third shore', 99.4, A.SHORE), post(1), sail(2, 122), at('the low arch', 128.3, 1.5, 1.4), sail(2, 143), at('the high arch', 147.2, 3, 1.4), relic(2), sail(2, 160), post(2), at('the towel', 169, A.SHORE), at('the chest', 178, 2.4), sail(3, 200), sail(3, 214), win()];
