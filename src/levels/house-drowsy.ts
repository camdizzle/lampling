/** A of World 2, the room. docs/world2-board.md 5 has the rules. */
import type { LevelData } from '../level';
import { none, room } from './house-kit';

export const drowsy = (): LevelData => {
  const { solids } = room(14);
  return { ...none(), id: 'drowsy', house: 'drowsy', name: 'The Drowsy House', line: 'Nobody in here is in a hurry. Not even the kettle.', start: { x: 2, y: 0 }, solids, view: { x0: -0.4, x1: 14.4, y0: -0.9, y1: 9 },
    signs: [{ x: 2, y: 0, text: 'Shh. Do nothing. Do it for a while.' }] };
};
