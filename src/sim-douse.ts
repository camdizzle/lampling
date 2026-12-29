/** Father Douse. STUB: see the brief. */
import type { Rule } from './sim-base';
export type DouseMode = 'sleep' | 'wake' | 'stalk' | 'crouch' | 'jump' | 'land' | 'puff' | 'fall' | 'done';
declare module './sim-base' { interface NoonState { douse?: { mode: DouseMode; t: number; x: number; y: number; vx: number; vy: number; face: number; /** storeys he still has to fall through */ hp: number; turn: number; /** x, y, vx, age of each puff of dark */ puffs: number[][]; /** per solid that is a tile: 0 whole, 1 cracked, 2 gone */ tiles: number[] } } }
export const DOUSES: Rule = { start() {}, step() {} };
export const TILE: Rule = { start() {}, step() {} };
