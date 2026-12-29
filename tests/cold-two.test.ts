import { COLD_IDS, coldPlaces } from '../src/level';
import { checkLevel } from './check';
coldPlaces(true);
for (const id of COLD_IDS.slice(7, 14)) checkLevel(id);
