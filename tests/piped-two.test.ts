import { PIPED_IDS, pipedPlaces } from '../src/level';
import { checkLevel } from './check';
pipedPlaces(true);
for (const id of PIPED_IDS.slice(7, 14)) checkLevel(id);
