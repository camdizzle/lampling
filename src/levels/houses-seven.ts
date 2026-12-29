/** The two rooms of World 7: one full of tangled pipes, and one with five dusty keys. Their rules are in sim-music.ts. */
import type { LevelData } from '../level';
import { none, room } from './house-kit';

type Top = readonly [from: number, to: number, y: number];
/** The three stands, one under each mouth that a light may come out of; the mouths it goes in at are right above them. */
export const STANDS: readonly Top[] = [[2.7, 4.7, 0.8], [6.4, 8.4, 0.8], [10.1, 12.1, 0.8]];
/** The five keys. */
export const PRACTICE_KEYS: readonly Top[] = [0, 1, 2, 3, 4].map(i => [2.4 + i * 2.2, 4.4 + i * 2.2, 0.7] as const);
/** `turn`: 0 the first visit, 1 and 2 later ones, tangled in other ways. */
export const tangle = (turn: number): LevelData => { const { solids, leaf } = room(14.8); for (const p of STANDS) leaf(...p);
  return { ...none(), id: 'tangle', house: 'tangle', turn, name: 'The Tangle Room', line: 'Somebody meant to tidy this up.', start: { x: 1.2, y: 0 }, solids, view: { x0: -0.4, x1: 15.2, y0: -0.9, y1: 9.4 }, signs: [{ x: 1.2, y: 0, text: 'A light sits in one of the pipes. Jump onto the stand where you think it comes out.' }] }; };
export const practice = (): LevelData => { const { solids, leaf } = room(15.4); for (const p of PRACTICE_KEYS) leaf(...p);
  return { ...none(), id: 'practice', house: 'practice', name: 'The Practice Room', line: 'Nobody can hear you in here. That is the good thing about it.', start: { x: 1.2, y: 0 }, solids, view: { x0: -0.4, x1: 15.8, y0: -0.9, y1: 8.4 }, signs: [{ x: 1.2, y: 0, text: 'Play whatever you like. Then stand still and listen.' }] }; };
