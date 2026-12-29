import type { LevelData } from '../level';
import { duskKit, none8, pts } from './dusk-kit';

const { solids, ash } = duskKit();
ash(-14, 40, 0);
export const balloons: LevelData = {
  ...none8(), id: 'balloons', name: 'The Night Balloons', line: 'They are filled with dark. That is why they fly so badly and so fast.', start: { x: 0, y: 0 }, solids,
  blooms: pts([[5, 0], [20, 0]]), posts: pts([[12, 0]]), motes: [], relics: pts([[8, 2], [14, 2], [24, 2]]), goal: { x: 30, y: 0 }, spawns: [], signs: [],
};
