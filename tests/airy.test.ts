import { AIRY_IDS, airyPlaces } from '../src/level';
import { checkLevel } from './check';
airyPlaces(true);
for (const id of AIRY_IDS) checkLevel(id);
