/** What the places of World 7 share. */
import type { Mouth, Pipe, Solid, Spawn } from '../level';
import { coldKit, none6 } from './cold-kit';
export { draught, pins, pts } from './airy-kit';

/** A place of World 7 before anything is put in it. */
export const none7 = () => ({ ...none6(), world: 7 });
export function pipeKit() {
  const k = coldKit(), { solids } = k, put = (o: Solid) => solids.push(o) - 1;
  return { ...k,
    /** The ground of the island. */
    moss: (x0: number, x1: number, top: number, h = 9) => put({ kind: 'ground', x: x0, y: top - h, w: x1 - x0, h }),
    /** A pipe that stands on `base`, `h` high; its mouth is on top, `x` its middle. */
    pipe: (x: number, base: number, h: number, w = 2.2) => put({ kind: 'ground', x: x - w / 2, y: base, w, h, skin: 'pipe' }),
    /** A pipe that hangs down to `y`, from `h` above. */
    hang: (x: number, y: number, h: number, w = 2.2) => put({ kind: 'ground', x: x - w / 2, y, w, h, skin: 'hang' }),
    /** A pipe out of a wall, whose mouth is at x and opens to that side; `y` is its sill. */
    duct: (x: number, y: number, dir: 'l' | 'r', long = 1.6) => put({ kind: 'ground', x: dir === 'l' ? x : x - long, y, w: long, h: 2.1, skin: dir === 'l' ? 'ductl' : 'ductr' }),
    /** A floor of brass, the case of the organ, a wall of pipes too high to climb, stone under the water. */
    brass: (x0: number, x1: number, top: number, h = 1.2) => put({ kind: 'ground', x: x0, y: top - h, w: x1 - x0, h, skin: 'brass' }),
    brick: (x0: number, x1: number, top: number, h: number) => put({ kind: 'ground', x: x0, y: top - h, w: x1 - x0, h, skin: 'case' }),
    post: (x0: number, x1: number, top: number, h: number) => put({ kind: 'ground', x: x0, y: top - h, w: x1 - x0, h, skin: 'rank' }),
    stone: (x0: number, x1: number, top: number, h: number) => put({ kind: 'ground', x: x0, y: top - h, w: x1 - x0, h, skin: 'stone' }),
    /** Gone while a stop is pulled; only there while one is. */
    plug: (x: number, y: number, w: number, h: number) => put({ kind: 'plug', x, y, w, h }),
    tone: (x0: number, x1: number, top: number) => put({ kind: 'tone', x: x0, y: top - 0.35, w: x1 - x0, h: 0.35 }),
    key: (x: number, top: number, w = 2.6) => put({ kind: 'key', x: x - w / 2, y: top - 0.45, w, h: 0.45 }),
    /** A foothold that nobody sees; `y` is its underside. */
    unseen: (x: number, y: number, w = 1.8, h = 1) => put({ kind: 'unseen', x: x - w / 2, y, w, h }),
    /** A lift that turns whenever he jumps off it. */
    vane: (x: number, top: number, turns: string, reach: [number, number, number, number], w = 3.4) => put({ kind: 'vane', x: x - w / 2, y: top - 0.45, w, h: 0.45, turns, reach }),
  };
}
/** From one mouth to the other; `one`: and not back. */
export const way = (a: Mouth, b: Mouth, one?: true): Pipe => (one ? { a, b, one } : { a, b });
export const reed = (x: number, y: number, over = 1.75, phase = 0, every?: number): Spawn => ({ kind: 'reed', x, y, range: 0, over, phase, every });
export const spitter = (x: number, y: number, over = 1.75, phase = 0, every?: number): Spawn => ({ kind: 'spitter', x, y, range: 0, over, phase, every });
/** The same out of a pipe that hangs. */
export const hanging = (x: number, y: number, over = 1.75, phase = 0, every?: number): Spawn => ({ kind: 'reed', x, y, range: 0, over, phase, every, down: true });
/** Out of a mouth in a wall that looks to the side `to`; (x, y) is the middle of the mouth. */
export const sideways = (x: number, y: number, to: 1 | -1, over = 1.6, phase = 0, every?: number): Spawn => ({ kind: 'reed', x, y, range: 0, over, phase, every, way: to });
/** A bed of thistles. */
export const bed = (x0: number, x1: number, y = 0) => ({ x: x0, y, w: x1 - x0, h: 0.75 });
