import { level } from '../../src/level';
import { windOn } from '../../src/sim';
import { at, near, post, relic, win, type Way } from './ways';

/** Sinking below `min` counts as lost, so the search does not cling to cliffs. */
const above = (w: Way, min: number): Way => ({ ...w, score: s => Math.hypot(s.x - w.x, (s.y - w.y) * 1.3) - (s.grounded ? 0.6 : 0) + (s.y < min ? 20 : 0) });

/** At the top of updraft `i` while it blows. */
const top = (name: string, i: number): Way => { const w = level.winds[i], x = w.x + w.w / 2, y = w.y + w.h - 1; return { name, x, y, beam: 500, done: s => windOn(w, s.t) && windOn(w, s.t + 0.4) && s.y > y && Math.abs(s.x - x) < w.w / 2 && s.dashT <= 0 && s.canDash }; };

export const route = (): Way[] => [
  at('first flower', 7, 0), at('lifted', 20, 6), at('drop in', 32.6, -0.5, 2.4), relic(0), at('back up', 26.4, 6, 1.6), post(0), at('headwind 1', 53.6, 6.8, 1.4), relic(1), at('headwind 2', 58.8, 8.2, 1.2), post(1),
  at('kitefish', 73.4, 9), post(2), at('gust up', 99, 15.5), post(3), post(4), at('stack end', 116.8, 14.5), { name: 'sky boat', x: 121, y: 14.5, done: s => s.ride >= 0 }, { name: 'boat far side', x: 130, y: 17.5, score: s => 18 - s.y + Math.abs(s.x - 130) * 0.1 + (s.ride >= 0 ? 0 : 12), done: s => s.ride >= 0 && s.y > 17.3 }, above(post(5), 15.8),
  near('wind 1', 144, 20.4), near('wind 2', 154, 25), relic(2), near('wind 2 again', 154, 25), at('needle', 159.6, 23, 1), top('wind 3', 9), above(post(7), 25),
  at('edge', 182.4, 26, 0.5), top('wind 4', 10), at('crow leaf', 189.2, 30.4, 1), above(post(8), 29), at('crow deck', 199.6, 33.5, 1), above(win(), 33),
];
