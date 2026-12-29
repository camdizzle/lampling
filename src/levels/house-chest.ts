/** The lamplighter's store, three times: what is behind the doors that nobody is meant to find (`LevelData.secret`). `turn`: 0 behind The Old Sorting House, 1 over The Clockwork Nest, 2 behind The House of Spare Stars, where it is guarded. The rule is in sim-chest.ts. */
import type { LevelData, Prize } from '../level';
import { none, room } from './house-kit';

/** Where the hooks are, by `turn`, as the save calls them. */
export const CHESTS = ['sorting', 'nest', 'spare'] as const;
export const CHEST_AT = 12.5, FLOOR_W = 17;
/** The same vault, somewhere along a road: `turn` 3 with one of his road snuffers in it, 4 with two. In their chest is something for his pocket. */
export const ambush = (two: boolean, prize: Prize): LevelData => ({ ...chest(2), turn: two ? 4 : 3, prize, name: two ? 'Two on the Road' : 'One on the Road', line: 'They were on their way to put something out.', signs: [{ x: 2, y: 0, text: 'Land on their hats, or dash. What they guard is yours.' }] });
/** Somebody stands before the chest. */
export const guarded = (l: LevelData) => l.house === 'chest' && (l.turn ?? 0) >= 2;
export const chest = (turn: number): LevelData => ({
  ...none(), id: 'chest', house: 'chest', turn, name: 'The Lamplighter\u2019s Store', line: ['He kept a few things where the post never came.', 'He kept a few things where nobody looks up.', 'He kept a few things, and two who keep them.'][turn], start: { x: 2, y: 0 }, solids: room(FLOOR_W).solids, view: { x0: -0.4, x1: FLOOR_W + 0.4, y0: -0.9, y1: 8.6 },
  signs: turn === 2 ? [{ x: 2, y: 0, text: 'His two old snuffers. Land on their hats, or dash.' }] : [],
});
