import type { LevelData } from '../level';
import { bed, none7, pipeKit, pts, reed } from './pipe-kit';
import { line } from './kit';

// World 7, 6. A stairwell without stairs. The vanes go where they like, and think better of it whenever he jumps.
const { solids, brass, brick, post, pipe, leaf, vane } = pipeKit();
brick(-16, 0, 50, 59); brick(32, 46, 44, 53); brick(0, 32, 0, 9);
// 1. Up on the left, under a floor, round its end.
vane(7, 0.45, 'uruluruu', [-4.6, 21, 0, 14.6]); brass(0, 12.6, 10.4, 0.9); brass(24, 32, 5.4, 0.9); brass(22, 32, 16.6, 0.9);
// The way back from the ledge on the right, over the thistles; too high to be a way there.
leaf(18, 20.8, 4.2);
// 2. From the right over to the left.
vane(19.6, 17, 'ululurul', [-17.4, 2, 0, 13.6]); post(13, 14.6, 26.4, 4.6); brass(0, 6, 26, 0.9); pipe(27.4, 16.6, 2);
// Whoever comes off the second vane lands here, a step from where it starts.
leaf(11.4, 15.8, 16.6);
// 3. Between two beds of thistles.
vane(8.6, 26.4, 'urururul', [-6, 20.4, 0, 14]); brass(9.4, 20, 34.4, 0.9); brass(25.6, 32, 39, 0.9);
// The same under the third.
leaf(15.4, 19.4, 28.4);
// 4. The top.
brass(12, 22.4, 44, 0.9); brass(28.4, 46, 44, 1); leaf(23.8, 27, 41.6); brass(0, 8.6, 44, 0.9);
export const contrary: LevelData = {
  ...none7(), id: 'contrary', name: 'The Contrary Stair', line: 'Ask it for up. Then ask it for up again, and see.', start: { x: 2.4, y: 0 }, solids,
  thorns: [bed(15.4, 31, 0), bed(9.4, 20, 34.4)],
  blooms: pts([[4.4, 0], [12.4, 0], [28, 5.4], [3, 10.4], [30.6, 16.6], [24, 16.6], [2.6, 26], [6.4, 44], [30, 39], [18, 44], [36, 44]]), posts: pts([[25.6, 16.6], [4.4, 26], [27, 39]]),
  motes: [...line(7, 7, 4, 1), ...line(7, 7, 7, 1), ...line(14.6, 14.6, 8.6, 1), ...line(18, 18, 9.4, 1), ...line(18, 18, 13, 1), ...line(27, 30, 6.6, 2), ...line(1.6, 5, 11.6, 3), ...line(19.6, 19.6, 21, 1), ...line(16.8, 16.8, 25, 1), ...line(10.4, 10.4, 26.6, 1), ...line(9, 9, 30, 1), ...line(7, 7, 32.4, 1), ...line(12, 18, 37.4, 3), ...line(23, 23, 35, 1), ...line(24.6, 26, 42.8, 2), ...line(14, 16, 44.9, 2), ...line(32, 34, 44.9, 2)],
  relics: pts([[30.6, 6.6], [2, 12], [2.6, 44.9]]), goal: { x: 42, y: 44 },
  spawns: [{ kind: 'moth', x: 19, y: 6.6, range: 2 }, { kind: 'snuffer', x: 8.6, y: 10.4, range: 2 }, reed(27.4, 18.6, 1.7, 0.4), { kind: 'moth', x: 8, y: 21, range: 2.4 }, { kind: 'moth', x: 22.4, y: 29.4, range: 1.6 }, { kind: 'burr', x: 20, y: 44, range: 1.6 }],
  signs: [{ x: 9.8, y: 0, text: 'It turns whenever you jump off it. Left alone, it goes home.' }],
};
