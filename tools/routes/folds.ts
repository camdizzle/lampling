import { level } from '../../src/level';
import { pullOut } from './folderol';
import { at, awake, post, relic, win, type Way } from './ways';
/** Every flower and all three Old Flames: past the first nights, up on one to the shelf, through the long row in one breath, up the shaft, and over the three that stay. */
export const route = (): Way[] => {
  const nights = level.solids.flatMap((o, i) => (o.kind === 'bolt' ? [i] : [])), ride = (k: number, up: number): Way => { const i = nights[k], o = level.solids[i]; return { name: `rides night ${k + 1}`, x: o.x + 1.2, y: up, steps: 420, done: s => s.ride === i && s.y > up, score: s => Math.abs(s.x - o.x - 1.2) * 2 + (s.ride === i ? 0 : 6) + (up - s.y) * 0.5 }; };
  return [at('through the first door', 16, 0), awake(0), at('through the second', 38.6, 0), at('past the three', 58.8, 0), ride(6, 6.6), relic(0), post(0), awake(1), relic(1), awake(2), post(1), ride(12, 8.7), relic(2),
    at('second floor', 148.4, 9), ride(13, 9.9), at('on the first press', 154.4, 12.5, 0.8), ride(14, 13.4), at('on the second press', 163.2, 16, 1), awake(3), at('first step', 174.4, 9.4, 1.2), at('second step', 178, 9.4, 1.2), at('third step', 181.6, 9.4, 1.2), at('over the stair', 185.4, 9, 1), post(2), awake(4), pullOut(2), pullOut(1), pullOut(0), win()].map(w => ({ beam: 90, ...w }));
};
