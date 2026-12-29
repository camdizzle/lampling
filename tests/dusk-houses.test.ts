import { duskPlaces } from '../src/level';
import { checkLevel } from './check';
duskPlaces(true);
for (const id of ['halves']) checkLevel(id);
