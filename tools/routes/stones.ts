import { level } from '../../src/level';
import { heapOf, heapSince, starLit } from '../../src/sim-star';
import { noonAt } from '../../src/sim-noon';
import type { State } from '../../src/sim';
import { at, awake, post, relic, win, type Way } from './ways';
/** Where a stone is now: its middle, and its top. */
const now = (s: State, i: number) => { const o = level.solids[i], [x, y] = noonAt(s, i); return [o.x + o.w / 2 + x, o.y + o.h + y]; };
/** Stand on the stones of heap g in this order; the last one makes it rise. */
const touch = (g: number, order: number[]): Way[] => order.map(k => { const i = heapOf(g)[k], o = level.solids[i]; return { name: `stone ${k + 1} of ${g + 1}`, x: o.x + o.w / 2, y: o.y + o.h, steps: 160, beam: 110, done: s => starLit(s, i) }; });
/** Stand on stone k of heap g while it is up, `t` seconds or more after it was lit. */
const aboard = (g: number, k: number, t = 1.6): Way => { const i = heapOf(g)[k]; return { name: `aboard ${k + 1} of ${g + 1}`, x: 0, y: 0, steps: 200, beam: 40, done: s => s.ride === i && heapSince(s, g) >= t, score: s => { const [x, y] = now(s, i); return Math.abs(s.x - x) + Math.abs(s.y - y) * 0.7 + (s.ride === i ? 0 : 2) - Math.min(t, heapSince(s, g)) * 0.4; } }; };
export const route = (): Way[] => [awake(0), ...touch(0, [0, 1, 2, 3]), post(0), awake(1), at('past the prickly one', 68, 6.5, 1.4), ...touch(1, [0, 1, 2, 5, 3, 4]), aboard(1, 4, 6), aboard(1, 4, 8.4), relic(0), post(1), awake(2),
  at('past the crowd', 135, 3, 1), at('over the crack', 141.4, 3, 1), post(2), ...touch(2, [0, 2, 1, 3, 4, 5, 7, 8, 6]), aboard(2, 8), relic(1), at('up the slow way', 205, 5.3, 1.6), aboard(2, 7, 7.5), aboard(2, 4, 8.6), relic(2), at('the cliff', 211, 7, 1.6), awake(4), win()];
