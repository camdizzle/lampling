/** The lamplighter's store, three times: what is behind the doors that nobody is meant to find (`LevelData.secret`). `turn`: 0 behind The Old Sorting House, 1 over The Clockwork Nest, 2 behind The House of Spare Stars, where it is guarded. The rule is in sim-chest.ts. */
import type { LevelData, Prize } from '../level';
import { none, room } from './house-kit';

/** Where the hooks are, by `turn`, as the save calls them. */
export const CHESTS = ['sorting', 'nest', 'spare'] as const;
export const CHEST_AT = 12.5, FLOOR_W = 17;
/** The same vault, somewhere along a road: `turn` 3 with one of his road snuffers in it, 4 with two. In their chest is something for his pocket. */
export const ambush = (two: boolean, prize: Prize): LevelData => ({ ...chest(2), turn: two ? 4 : 3, prize, name: two ? 'Two on the Road' : 'One on the Road', line: 'They were on their way to put something out.', signs: [{ x: 2, y: 0, text: 'Land on their hats, or dash. What they guard is yours.' }] });
const rows = (x0: number, x1: number, y: number) => Array.from({ length: x1 - x0 + 1 }, (_, i) => ({ x: x0 + i, y }));
/** Who comes to see him on the map (foes.ts): `turn` 5 the Mote Barge, its hold full of motes and two to guard it; 6 the Pale House, in which there is nobody. */
export const called = (gift: 'pale' | 'barge', prize: Prize): LevelData => gift === 'pale'
  ? { ...chest(0), turn: 6, prize, name: 'The Pale House', line: 'It comes to whoever leaves nothing lying about.', motes: [...rows(5, 9, 4.4), ...rows(5, 9, 5.4)], trove: { boxes: [[6, 2.1, 'tx'], [7, 2.1, 'tw'], [8, 2.1, 'tx']] } }
  : { ...chest(2), turn: 5, prize, name: 'The Mote Barge', line: 'Its hold is full, and two of them keep count.', signs: [{ x: 2, y: 0, text: 'All of it is for your purse. So is what the two are guarding.' }], motes: [...rows(4, 15, 0.7), ...rows(4, 15, 1.6), ...rows(3, 15, 4.3), ...rows(3, 15, 5.3), ...rows(4, 14, 6.3)], trove: { boxes: [[5, 2.4, 'mm'], [6, 2.4, 'tx'], [7, 2.4, 'mm']] } };
/** Somebody stands before the chest. */
export const guarded = (l: LevelData) => l.house === 'chest' && (l.turn ?? 0) >= 2 && l.turn !== 6;
export const chest = (turn: number): LevelData => ({
  ...none(), id: 'chest', house: 'chest', turn, name: 'The Lamplighter\u2019s Store', line: ['He kept a few things where the post never came.', 'He kept a few things where nobody looks up.', 'He kept a few things, and two who keep them.'][turn], start: { x: 2, y: 0 }, solids: room(FLOOR_W).solids, view: { x0: -0.4, x1: FLOOR_W + 0.4, y0: -0.9, y1: 8.6 },
  signs: turn === 2 ? [{ x: 2, y: 0, text: 'His two old snuffers. Land on their hats, or dash.' }] : [],
});
