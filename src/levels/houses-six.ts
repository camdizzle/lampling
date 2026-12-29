/** The two rooms of World 6: a kitchen with a stove that has nearly gone out, and a shelf of snow globes that belong together in twos. Their rules are in sim-warm.ts. */
import type { LevelData } from '../level';
import { none, room } from './house-kit';

type Top = readonly [from: number, to: number, y: number];
/** The bellows in front of the stove; he jumps on them. */
export const BELLOWS: Top = [6.2, 9.0, 0.9];
/** The shelf boards, each with a globe above it. */
export const GLOBES_AT: readonly Top[] = [[2.6, 4.6, 0.9], [6.2, 8.2, 0.9], [9.8, 11.8, 0.9], [2.6, 4.6, 3.3], [6.2, 8.2, 3.3], [9.8, 11.8, 3.3]];
export const stove = (): LevelData => { const { solids, leaf } = room(14.4); leaf(...BELLOWS);
  return { ...none(), id: 'stove', house: 'stove', name: 'The Warm Kitchen', line: 'The only room in the whole winter with a fire in it. Nearly.', start: { x: 1.6, y: 0 }, solids, view: { x0: -0.4, x1: 14.8, y0: -0.9, y1: 8.2 }, signs: [{ x: 1.6, y: 0, text: 'The stove is going out. Jump on the bellows, and it will thank you with soup.' }] }; };
/** `turn`: 0 the first visit, 1 and 2 later ones, with the globes in other places. */
export const globes = (turn: number): LevelData => { const { solids, leaf } = room(14.4); for (const p of GLOBES_AT) leaf(...p); leaf(4.9, 5.9, 2.1); leaf(8.5, 9.5, 2.1);
  return { ...none(), id: 'globes', house: 'globes', turn, name: 'The Globe Maker', line: 'He makes small winters, and always two of each.', start: { x: 1.2, y: 0 }, solids, view: { x0: -0.4, x1: 14.8, y0: -0.9, y1: 8.2 }, signs: [{ x: 1.2, y: 0, text: 'Land beside a globe and the snow in it settles. Find the two that are the same.' }] }; };
