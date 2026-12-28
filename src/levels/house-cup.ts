/** P of World 3, the room: on the foot of the upturned cup, under the open sky. Its two walls are only air. The rule is in sim-cup.ts. */
import type { LevelData } from '../level';
import { none } from './house-kit';
import { kit } from './kit';

export const cup = (): LevelData => { const k = kit(); k.ground(-4, 18, 0, 4); k.ground(-4, 0, 60, 60); k.ground(14, 18, 60, 60); return { ...none(), id: 'cup', house: 'cup', name: 'The Cup', line: 'A hill that is not a hill.', start: { x: 1, y: 0 }, solids: k.solids, view: { x0: -0.6, x1: 14.6, y0: -2.6, y1: 7, follow: 4 }, signs: [{ x: 1, y: 0, text: 'Tight as a drum. Try it.' }] }; };
