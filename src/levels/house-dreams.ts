/** B of World 2, the room: a bell, a long bench, and air enough to ride through. docs/world2-board.md 5 has the rules, sim-dreams.ts the ways of the three dreams. */
import type { LevelData } from '../level';
import { none, room } from './house-kit';

/** `turn`: 0 the first visit; 1 to 3 a later one, and which of the three dreams gets up first. */
export const dreams = (turn = 0): LevelData => {
  const { solids } = room(18);
  return { ...none(), id: 'dreams', house: 'dreams', turn, name: 'The Waiting Room', line: 'They came to be dreamed. Nobody came to dream them.', start: { x: 2, y: 0 }, solids, view: { x0: -0.4, x1: 18.4, y0: -0.9, y1: 9.4 },
    signs: [{ x: 2, y: 0, text: turn ? 'Ring, and the next one will get up. Hop on.' : 'Ring, and one of them will get up. Hop on.' }] };
};
