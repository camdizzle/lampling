/** What the places of World 6 share. */
import type { Pt, Solid } from '../level';
import { airyKit, none5 } from './airy-kit';
export { draught, pins, pts } from './airy-kit';

/** A place of World 6 before anything is put in it. */
export const none6 = () => ({ ...none5(), world: 6 });
export function coldKit() {
  const k = airyKit(), { solids } = k, put = (o: Solid) => solids.push(o) - 1;
  return { ...k,
    /** Snow that somebody has trodden down: it bears, and does not slip. */
    snow: (x0: number, x1: number, top: number, h = 9) => put({ kind: 'ground', x: x0, y: top - h, w: x1 - x0, h }),
    /** Ice to walk on. */
    ice: (x0: number, x1: number, top: number, h = 9) => put({ kind: 'ground', x: x0, y: top - h, w: x1 - x0, h, skin: 'ice', ice: true }),
    /** A thin floor of ice. */
    sheet: (x0: number, x1: number, top: number) => put({ kind: 'leaf', x: x0, y: top - 0.3, w: x1 - x0, h: 0.3, skin: 'ice', ice: true }),
    /** A block that melts; gives its number, for what is frozen into it. */
    frost: (x: number, y: number, w = 2, h = 2) => put({ kind: 'frost', x, y, w, h }),
    /** A floor that travels. */
    belt: (x0: number, x1: number, top: number, v: number, h = 1.2) => put({ kind: 'ground', x: x0, y: top - h, w: x1 - x0, h, skin: 'belt', belt: v }),
    /** A nut on a screw: a turn and `on` further along with every landing, at most `mx`. */
    nut: (x0: number, top: number, mx: number, on?: number, w = 2) => put({ kind: 'nut', x: x0, y: top - 0.4, w, h: 0.4, mx, on }),
    /** Thin ice: it bears him for a moment, then it goes. */
    thin: (x: number, top: number, w = 2.4, bear?: number) => k.suds(x, top, w, bear),
  };
}
/** Motes in the middle of block number `n`. */
export const frozen = (solids: Solid[], ...ns: number[]): Pt[] => ns.map(n => ({ x: solids[n].x + solids[n].w / 2, y: solids[n].y + solids[n].h / 2 - 0.1, ice: n }));
