import type { LevelData } from '../level';
import { duskKit, none8, pts } from './dusk-kit';

const { solids, ash } = duskKit();
ash(-14, 40, 0);
export const darkhouse: LevelData = {
  ...none8(), id: 'darkhouse', name: 'The Dark House', line: 'Somebody in there has been awake for a very long time.', start: { x: 0, y: 0 }, solids,
  blooms: pts([[5, 0], [20, 0]]), posts: pts([[12, 0]]), motes: [], relics: pts([[8, 2], [14, 2], [24, 2]]), goal: { x: 30, y: 0 }, spawns: [], signs: [],
};
