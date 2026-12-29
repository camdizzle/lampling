import type { LevelData } from '../level';
import { duskKit, none8, pts } from './dusk-kit';

const { solids, ash } = duskKit();
ash(-14, 40, 0);
export const ashes: LevelData = {
  ...none8(), id: 'ashes', name: 'The Lampless Mile', line: 'A lamp stood here every ten paces. You can still count the posts.', start: { x: 0, y: 0 }, solids,
  blooms: pts([[5, 0], [20, 0]]), posts: pts([[12, 0]]), motes: [], relics: pts([[8, 2], [14, 2], [24, 2]]), goal: { x: 30, y: 0 }, spawns: [], signs: [],
};
