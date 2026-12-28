/** The bonus houses: one small room each, no lamp posts, no Old Flames, nothing that hurts. They are not in the list of levels, so nothing counts them. */
import { none, room } from './house-kit';
import { dreams } from './house-dreams';
import { drowsy } from './house-drowsy';
import { row } from './house-row';
import { chest } from './house-chest';
import { spare } from './house-spare';
import { sail } from './house-sail';
import { cup } from './house-cup';
import { lost, odd } from './houses-five';
import { drawers, post } from './houses-four';
import type { HouseKind, LevelData, Pt } from '../level';

/** A: two shelves to climb. `turn`: which of the three creatures hangs there. */
const shadow = (turn: number): LevelData => {
  const { solids, leaf } = room(14); leaf(7.9, 11.2, 1.7); leaf(3.9, 7.2, 3.4);
  return { ...none(), id: 'shadow', house: 'shadow', turn, name: 'The Shadow House', line: 'You are the lamp. What will your shadow be?', start: { x: 2, y: 0 }, solids, view: { x0: -0.4, x1: 14.4, y0: -0.9, y1: 9.3 },
    signs: [{ x: 2, y: 0, text: 'Your light throws these shadows. Walk until the scraps fit together, then stand still.' }] };
};
/** Where the drums stand and how high their skins are: the higher, the higher the note. */
export const DRUM_AT: Pt[] = [0, 1, 2, 3, 4].map(i => ({ x: 3.7 + i * 2.35, y: 0.9 + i * 0.32 })), DRUM_WIDE = 1.75;
/** Where the moth children wait, and their beds. The last one is Crumb's. */
export const COLD: Pt[] = [{ x: 5, y: 0.9 }, { x: 6.1, y: 1.2 }, { x: 8.4, y: 0.8 }, { x: 10.8, y: 1.0 }, { x: 7.2, y: 0.6 }];
export const BEDS: Pt[] = [{ x: 12.5, y: 0.85 }, { x: 14.6, y: 1.75 }, { x: 16.2, y: 1.75 }, { x: 18.1, y: 2.65 }, { x: 20.7, y: 3.55 }];
/** `turn`: 0 the first visit, 1 again with Crumb beside him, 2 again while she lives at home. */
const moths = (turn: number): LevelData => {
  const { solids, ground } = room(22); ground(13.6, 22, 0.9, 1); ground(16.9, 22, 1.8, 1); ground(19.3, 22, 2.7, 1);
  return { ...none(), id: 'moths', house: 'moths', turn, name: 'The Moth Nursery', line: 'Mother went up to the clockwork to get warm.', start: { x: 2, y: 0 }, solids, view: { x0: -0.4, x1: 22.4, y0: -0.9, y1: 8.4 },
    signs: [{ x: 2, y: 0, text: ['Five cold children. Warm them, then walk them to bed. If one falls behind, wait for it.', 'Up again, all four, and the stove is out. Once more to bed?', 'Up again, all five, and the stove is out. Once more to bed?'][turn] }] };
};
const drums = (): LevelData => {
  const { solids, leaf } = room(16.4); for (const d of DRUM_AT) leaf(d.x - DRUM_WIDE / 2, d.x + DRUM_WIDE / 2, d.y);
  return { ...none(), id: 'drums', house: 'drums', name: 'The Drum House', line: 'It has been drumming all this time.', start: { x: 1.4, y: 0 }, solids, view: { x0: -0.4, x1: 16.8, y0: -0.9, y1: 8.6 },
    signs: [{ x: 1.4, y: 0, text: 'Watch the drums hum, then land on the same ones. There is no hurry.' }] };
};
/** Every version of each house's room. */
<<<<<<< HEAD
const ROOMS: Record<HouseKind, LevelData[]> = { shadow: [0, 1, 2].map(shadow), moths: [0, 1, 2].map(moths), drums: [drums()], drowsy: [drowsy()], dreams: [0, 1, 2, 3].map(dreams), spare: [spare()], sail: [sail()], cup: [cup()], post: [post()], drawers: [drawers()], lost: [lost()], odd: [odd()], row: [0, 1, 2].map(row), chest: [0, 1, 2].map(chest) };
=======
const ROOMS: Record<HouseKind, LevelData[]> = { shadow: [0, 1, 2].map(shadow), moths: [0, 1, 2].map(moths), drums: [drums()], drowsy: [drowsy()], dreams: [0, 1, 2, 3].map(dreams), spare: [spare()], sail: [sail()], cup: [cup()], post: [post()], drawers: [drawers()], row: [0, 1, 2].map(row), chest: [0, 1, 2].map(chest) };
>>>>>>> origin/main
/** The room of a house, in one of its versions; null if there is no such house. */
export const houseRoom = (house = '', turn = 0): LevelData | null => { const all = Object.hasOwn(ROOMS, house) ? ROOMS[house as HouseKind] : null; return all && all[turn % all.length]; };
