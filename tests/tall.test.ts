import { TALL_IDS, tallPlaces } from '../src/level';
import { checkLevel } from './check';
tallPlaces(true);
for (const id of TALL_IDS) checkLevel(id);
