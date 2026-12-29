import type { LevelData } from '../level';
import { duskKit, none8, pts } from './dusk-kit';

const { solids, ash } = duskKit();
ash(-14, 40, 0);
export const halves: LevelData = {
  ...none8(), id: 'halves', name: 'The House with Two Halves', line: 'Every room is there twice. One of them is wrong.', start: { x: 0, y: 0 }, solids,
  blooms: pts([[5, 0], [20, 0]]), posts: pts([[12, 0]]), motes: [], relics: pts([[8, 2], [14, 2], [24, 2]]), goal: { x: 30, y: 0 }, spawns: [], signs: [],
};
