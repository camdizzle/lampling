/** The room where Miss Folderol keeps house, at the end of the House of Folded Nights: its floor, two shelves out of the way of her pile, and the heap that the second night makes. The way to it ends at the door, x 203; the bell stands on the sill, x 223. */
import type { LevelData, Solid } from '../level';

export const ARENA = { x0: 204, x1: 219, y: 9, door: 203, sill: 223 };
const { x0, y } = ARENA, shelf = (a: number, b: number, up: number): Solid => ({ kind: 'leaf', x: x0 + a, y: y + up - 0.3, w: b - a, h: 0.3 });
export const arena = (): Solid[] => [
  { kind: 'ground', x: ARENA.door, y: 0, w: 29, h: y }, { kind: 'ground', x: 232, y: y, w: 2, h: 14 },
  shelf(3.2, 6, 2.5), shelf(9, 11.8, 2.5),
  /** The heap: only there once two nights have been pulled. */ { ...shelf(6.2, 8.8, 1.2), pulled: 2 },
];
/** Her signs, in her own hand. levels/folds.ts puts them among the others. */
export const ARENA_SIGNS: LevelData['signs'] = [
  { x: x0 - 2.2, y, text: 'At the wall she stops. The pile does not. Dash, and pull out the lowest night.' },
  { x: x0 + 16.6, y, text: 'She had saved so many nights that she had forgotten to go out in one.' },
];
