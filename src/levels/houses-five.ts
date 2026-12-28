/** The two rooms of World 5: the shelves with what was found, and the drums that never agree. Their rules are in sim-lost.ts. */
import type { LevelData } from '../level';
import { none, room } from './house-kit';

type Top = readonly [from: number, to: number, y: number];
/** The three baskets: he can stand on each of them. */
export const BASKETS_AT: readonly Top[] = [[2.9, 5.1, 1.5], [6.3, 8.5, 2.9], [9.7, 11.9, 1.5]];
/** The treadle under each drum. */
export const TREADLES_AT: readonly Top[] = [[2.7, 4.9, 0.9], [6.1, 8.3, 0.9], [9.5, 11.7, 0.9]];
export const lost = (): LevelData => { const { solids, leaf } = room(14.4); for (const p of BASKETS_AT) leaf(...p); leaf(5.3, 6.1, 1.5); leaf(8.7, 9.5, 1.5);
  return { ...none(), id: 'lost', house: 'lost', name: 'Lost Property', line: 'Everything the wind has brought. Somebody sorted it.', start: { x: 1.6, y: 0 }, solids, view: { x0: -0.4, x1: 14.8, y0: -0.9, y1: 8.2 }, signs: [{ x: 1.6, y: 0, text: 'One of these baskets is for you. Stand on the one you like. The others stay shut.' }] }; };
export const odd = (): LevelData => { const { solids, leaf } = room(14.4); for (const p of TREADLES_AT) leaf(...p);
  return { ...none(), id: 'odd', house: 'odd', name: 'The Odd Drawer', line: 'Three drums, three pictures, and a treadle for each.', start: { x: 1.2, y: 0 }, solids, view: { x0: -0.4, x1: 14.8, y0: -0.9, y1: 8.2 }, signs: [{ x: 1.2, y: 0, text: 'Land on a treadle and its drum stops. Three parts of one picture, and it is yours.' }] }; };
