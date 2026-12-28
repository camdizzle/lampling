import { level } from '../../src/level';
import { at, awake, near, post, relic, win, type Way } from './ways';
/** Stand on any sheep between x0 and x1. */
const aboard = (name: string, x0: number, x1: number, y = -0.2): Way => ({ name, x: (x0 + x1) / 2, y, done: s => s.ride >= 0 && level.solids[s.ride].kind === 'flock' && s.x > x0 && s.x < x1 });
/** Over the stile at x, high on the back of a sheep. */
const hop = (x: number, y: number): Way => ({ name: `over the stile at ${x}`, x, y, done: s => s.ride >= 0 && s.y > y && Math.abs(s.x - x) < 1.2, score: s => Math.abs(s.x - x) - (s.ride >= 0 ? 2 : 0) - Math.min(s.y, y) * 0.4 });
export const route = (): Way[] => [
  awake(0), aboard('gets on', 2, 9, 1), aboard('in the dip', 20, 25), hop(29, 1.2), relic(0), post(0), awake(1), aboard('on the river', 60, 68), awake(2), hop(74, 1.4), relic(1), aboard('second half', 80, 87), post(1), at('sign', 104, 0, 1),
  hop(114, 1.6), near('between the beds', 119.5, 0, 2), awake(3), hop(126, 1.6), at('meadow', 138, 0, 1.5), post(2), awake(4), aboard('gallops', 165, 180, 1.1), near('half way', 200, 3, 3), relic(2), aboard('on', 212, 226, 1.1), near('stable', 238, 1, 3), win(),
].map(w => ({ beam: 110, ...w }));
