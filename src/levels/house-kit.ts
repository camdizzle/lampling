/** What the rooms of all bonus houses are made of. */
import { kit } from './kit';

/** What a house has none of, and the lamp that ends a level put where nobody can walk. */
export const none = () => ({ dashFromStart: true, floor: -30, blooms: [], posts: [], motes: [], relics: [], drums: [], thorns: [], dash: null, waters: [], bubbles: [], winds: [], spawns: [], goal: { x: -99, y: -99 } });
/** Floor and walls of a room from 0 to `w`. Its door is in the left wall. */
export const room = (w: number) => { const k = kit(); k.ground(-4, w + 4, 0, 4); k.ground(-4, 0, 14, 14); k.ground(w, w + 4, 14, 14); return k; };
