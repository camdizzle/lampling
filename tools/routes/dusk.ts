import { WAYS as engines } from './dusk-engines';
import { WAYS as fleets } from './dusk-fleets';
import { WAYS as hands } from './dusk-hands';
import { WAYS as roads } from './dusk-roads';
import { WAYS as houses } from './dusk-houses';
import { WAYS as dark } from './dusk-dark';
import { steady, type Way } from './dusk-ways';
export const DUSK_ROUTES: Record<string, () => Way[]> = Object.fromEntries(Object.entries({ ...engines, ...fleets, ...hands, ...roads, ...houses, ...dark }).map(([k, f]) => [k, () => f().map(steady)]));
