/** The board of each world, by its number from 0. This list is the switch: a world whose entry is missing or null is not in the game yet. Pure rules only, for the save asks here; what is drawn is in scenes.ts and what is said in index.ts. */
import type { Web } from '../board/web';
import { airyPlaces, coldPlaces, duskPlaces, nightPlaces, pipedPlaces, tallPlaces } from '../level';
import { EIGHT } from './eight/web';
import { FIVE } from './five/web';
import { FOUR } from './four/web';
import { ONE } from './one/web';
import { SEVEN } from './seven/web';
import { SIX } from './six/web';
import { THREE } from './three/web';
import { TWO } from './two/web';

export const WEBS: (Web | null)[] = [ONE, TWO, THREE, FOUR, FIVE, SIX, SEVEN, EIGHT];
/** World 3, twelve places, is in the list of levels only once its board is in this one. */
nightPlaces(!!WEBS[2]);
/** And so are the nine of World 4. */
tallPlaces(!!WEBS[3]);
/** And the thirteen of World 5. */
airyPlaces(!!WEBS[4]);
/** And the fourteen of World 6. */
coldPlaces(!!WEBS[5]);
/** And the fourteen of World 7. */
pipedPlaces(!!WEBS[6]);
/** And the eleven of World 8. */
duskPlaces(!!WEBS[7]);
export const webOf = (w: number): Web | null => WEBS[w] ?? null;

/** Boards that are still being made, by the number of their world. The preview page and the tests see them, the game does not, unless a development build is opened with `?drafts`. */
export const DRAFTS: Record<number, Web> = {};
/** Boards that only the preview page may see, because old saves would not come out right on them yet. */
const SKETCHES: Record<number, Web> = {};
export function seeDrafts(sketches = false) { for (const [w, web] of Object.entries(sketches ? { ...SKETCHES, ...DRAFTS } : DRAFTS)) WEBS[+w] ??= web; nightPlaces(!!WEBS[2]); tallPlaces(!!WEBS[3]); airyPlaces(!!WEBS[4]); coldPlaces(!!WEBS[5]); pipedPlaces(!!WEBS[6]); duskPlaces(!!WEBS[7]); }
if (import.meta.env?.DEV && typeof location !== 'undefined' && new URLSearchParams(location.search).has('drafts')) seeDrafts();
