import type { LevelData } from '../level';
import { airyKit, none5, pts } from './airy-kit';
import { line } from './kit';

// World 5, T. The Winding Post: a tower with the thread of the whole sky on it. Up inside it, floor by floor; at the top the thread goes on by itself, into the clouds.
const { solids, leaf, block } = airyKit(), L = 0, R = 34;
block(-14, R + 14, 0, 10, 'brick'); block(L - 6, L, 38, 34, 'post'); block(R, R + 6, 38, 38, 'post');
const deck = (x0: number, x1: number, top: number) => block(x0, x1, top, 1.2, 'brick');
// First floor to the right, second to the left, and so on. Each is reached by steps at its open end.
leaf(24, 27.5, 2.6); leaf(30, 34, 4.8); deck(L, 28, 7.4);
leaf(6, 9.5, 10); leaf(0, 4, 12.2); deck(6, R, 14.8);
leaf(24.5, 28, 17.4); leaf(30, 34, 19.6); deck(L, 28, 22.2);
leaf(6, 9.5, 24.8); leaf(0, 4, 27); deck(6, R, 29.6);
leaf(23, 26.5, 32.2); leaf(17, 20.5, 34.4); leaf(11, 14.5, 36.4); deck(L, 8, 38);
block(-26, 0, 38, 3, 'cloud');
export const winding: LevelData = {
  ...none5(), id: 'winding', name: 'The Winding Post', line: 'All of the sky hangs by one thread.', start: { x: 5, y: 0 }, solids, floor: -9,
  blooms: pts([[10, 0], [20, 7.4], [3, 7.4], [17, 14.8], [32, 14.8], [15, 22.2], [2.4, 22.2], [30, 29.6], [4, 38]]), posts: pts([[24.5, 7.4], [9.5, 14.8], [24.5, 22.2], [9.5, 29.6]]),
  motes: [...line(14, 21, 1, 3), ...line(7, 17, 8.6, 4), ...line(12, 28, 16, 5), ...line(7, 21, 23.4, 4), ...line(14, 28, 30.8, 4), ...pts([[25.2, 34], [18.7, 36.2], [12.7, 38.2]])],
  relics: pts([[1.8, 14.2], [32.2, 21.6], [32.4, 33.2]]), goal: { x: -10, y: 38 },
  spawns: [
    { kind: 'snuffer', x: 16, y: 0, range: 3 }, { kind: 'flail', x: 13, y: 10, range: 1.7, every: 3.6 }, { kind: 'press', x: 20.5, y: 20.2, range: 1.4, over: 5.4 },
    { kind: 'hopper', x: 12, y: 22.2, range: 3.5 }, { kind: 'flail', x: 20, y: 24.6, range: 1.7, every: -3.6 }, { kind: 'hopper', x: 20, y: 29.6, range: 4 }, { kind: 'flail', x: 21.5, y: 36.6, range: 1.6, every: 4 }, { kind: 'flail', x: 15, y: 38.8, range: 1.5, every: -4 },
  ],
  signs: [{ x: 7.6, y: 0, text: 'One thread goes up from here. Everything up there is sewn on with it.' }, { x: 5.8, y: 38, text: 'Hold on to the thread, and do not look down. All right. Look.' }],
};
