import { FERRY_AT as A } from '../../src/levels/ferry';
import { level } from '../../src/level';
import { aboard, at, awake, called, near, post, relic, win, type Way } from './ways';
/** On a loose hill, wherever it lies. */
const hill = (x: number): Way => aboard(level.solids.findIndex(o => o.kind === 'float' && x > o.x && x < o.x + o.w), `hill at ${x}`);
/** Aboard to the far side: he stands at her bow until she lies there, and steps off. */
const across = (i: number, name: string, x: number, y: number): Way => { const o = level.solids[i]; return { ...at(name, x, y), steps: 330, score: s => { const tip = o.x + s.noon!.x[i] + o.w, on = s.ride === i; return Math.max(0, x - 1.6 - tip) * 2 + (on ? Math.abs(tip - 1 - s.x) * 0.3 : s.x > x - 2 && s.y > y - 0.4 ? Math.abs(s.x - x) * 0.2 - 5 : s.y > y - 0.4 ? 3 + Math.abs(tip - 1 - s.x) * 0.3 : 40); } }; };
export const route = (): Way[] => [
  awake(2), at('crates', 11, 8.4), at('end of the jetty', 28.4, 9.9), aboard(A.first, 'on her deck'), relic(0), across(A.first, 'far bank', 57.6, 9.7), awake(3), post(0), hill(76), hill(84), at('weir', 87, 9.7), awake(4), hill(94), hill(102), post(1),
  called(0), at('through the gate', 124, 0), awake(5), at('past the cups', 141, 0), awake(6), post(2), at('along the dry bed', 190, 2.2, 6), near('under the far bank', 214, 0.6, 2), awake(8), relic(2), near('and back', 200, 0.6, 3), near('past the hills', 172, 0.6, 2), at('stair', 164.2, 4.6), called(1), relic(1), hill(176), hill(185), aboard(A.second, 'on her deck again'), across(A.second, 'last bank', 229.4, 9.7), awake(7), win(),
];
