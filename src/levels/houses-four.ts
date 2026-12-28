/** The two rooms of World 4: the doorpost with a week's marks on it, and the chest with the seeds. Their rules are in sim-marks.ts. */
import type { LevelData } from '../level';
import { none, room } from './house-kit';

type Top = readonly [from: number, to: number, y: number];
/** A shelf to the right of the post, then one to the left, and so on up: one for each day of the week. Between them it goes straight down, to where he is measured himself. */
export const POST_AT: readonly Top[] = [0, 1, 2, 3, 4, 5, 6].map(i => (i % 2 ? [0, 6.4, 1.35 * (i + 1)] : [7.6, 14, 1.35 * (i + 1)]) as Top);
/** The drawers that stand open. */
export const DRAWERS_AT: readonly Top[] = [[2.4, 5, 1.4], [5.9, 8.5, 1.4], [9.4, 12, 1.4], [4.1, 6.7, 2.9], [7.7, 10.3, 2.9], [2.4, 5, 4.4], [9.4, 12, 4.4]];
export const post = (): LevelData => { const { solids, leaf } = room(14); for (const p of POST_AT) leaf(...p);
  return { ...none(), id: 'post', house: 'post', name: 'The Doorpost', line: 'Somebody was measured here, once a day.', start: { x: 2, y: 0 }, solids, view: { x0: -0.4, x1: 14.4, y0: -0.9, y1: 8.2, follow: 4 }, signs: [{ x: 2, y: 0, text: 'He grew a little every day that week. Go and see how far. Then stand against the post yourself.' }] }; };
export const drawers = (): LevelData => { const { solids, leaf } = room(14.4); for (const p of DRAWERS_AT) leaf(...p);
  return { ...none(), id: 'drawers', house: 'drawers', name: 'The Seed Drawers', line: 'Every drawer has a label. Nobody believed them.', start: { x: 1.6, y: 0 }, solids, view: { x0: -0.4, x1: 14.8, y0: -0.9, y1: 8.8 }, signs: [{ x: 1.6, y: 0, text: 'Seven drawers are open. Land in each of them.' }] }; };
