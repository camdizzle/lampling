/** T of World 3, the room: the Sail Loft. One bare floor, and a bell over its right end. The camera looks steeply down, or nobody could read what lies on the floor. The rule is in sim-sail.ts. */
import type { LevelData } from '../level';
import { none, room } from './house-kit';

export const sail = (): LevelData => { const { solids } = room(16); return { ...none(), id: 'sail', house: 'sail', name: 'The Sail Loft', line: 'A sail this size, and not a mark on it.', start: { x: 2, y: 0 }, solids, view: { x0: -0.4, x1: 16.4, y0: -1.1, y1: 8.9, tilt: 22 }, signs: [{ x: 2, y: 0, text: 'Wet your feet. Then run.' }] }; };
