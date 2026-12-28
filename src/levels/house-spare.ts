/** C of World 2, the room. He is inside a keepsake box: a tin, a reel of thread and three small boxes to jump from, each a step higher. The rule is in sim-spare.ts. */
import type { LevelData } from '../level';
import { none, room } from './house-kit';

/** From, up to, and how high. */
export const SPARE_TOPS: [number, number, number][] = [[4.7, 6.7, 1], [7.7, 9.7, 2], [10.6, 12.8, 3]];
export const spare = (): LevelData => {
  const { solids, leaf } = room(14); leaf(...SPARE_TOPS[0]); leaf(...SPARE_TOPS[1]); leaf(...SPARE_TOPS[2]);
  return { ...none(), id: 'spare', house: 'spare', name: 'The House of Spare Stars', line: 'A few would not stay down. She keeps them in a box.', start: { x: 2, y: 0 }, solids, view: { x0: -0.4, x1: 14.4, y0: -0.9, y1: 9.2 },
    secret: { x: 12.1, y: 3, turn: 2, gift: 5 },
    signs: [{ x: 2, y: 0, text: 'Jump. Each one stays where you were highest.' }] };
};
