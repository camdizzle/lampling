/** What the places of World 8 share. */
import type { Solid, Spawn } from '../level';
import { none7, pipeKit } from './pipe-kit';
export { bed, draught, hanging, pts, reed, spitter, way } from './pipe-kit';

/** A place of World 8 before anything is put in it. */
export const none8 = () => ({ ...none7(), world: 8 });
export function duskKit() {
  const k = pipeKit(), { solids } = k, put = (o: Solid) => solids.push(o) - 1, g = (skin: string) => (x0: number, x1: number, top: number, h: number) => put({ kind: 'ground', x: x0, y: top - h, w: x1 - x0, h, skin });
  return { ...k,
    /** Grey ground under a road without lamps. */
    ash: (x0: number, x1: number, top: number, h = 9) => put({ kind: 'ground', x: x0, y: top - h, w: x1 - x0, h }),
    /** Black iron of an engine: its deck, its wheels' case. Tar-black planks of a barge. A balloon's basket and boards. The black brick of a house. Cold iron bars and shelves. */
    iron: g('iron'), hull: g('hull'), wicker: g('wicker'), brick: g('brick'), shelf: (x0: number, x1: number, top: number, h = 0.8) => put({ kind: 'ground', x: x0, y: top - h, w: x1 - x0, h, skin: 'shelf' }),
    /** The palm or the finger of a stone hand. */
    hand: g('hand'),
    /** Soft soot: he sinks in it. `h`: how deep it is; what lies under it is a fall. */
    soot: (x0: number, x1: number, top: number, h = 2) => put({ kind: 'soot', x: x0, y: top - h, w: x1 - x0, h }),
    /** One storey of Father Douse's floor, tiles 2 wide from x0 to x1. */
    tiles: (x0: number, x1: number, top: number, h = 0.8) => { for (let x = x0; x < x1 - 0.01; x += 2) put({ kind: 'tile', x, y: top - h, w: 2, h }); },
    /** A plank that falls once he has stood on it. */
    plank: (x: number, top: number, w = 2.2) => put({ kind: 'crumble', x: x - w / 2, y: top - 0.4, w, h: 0.4 }),
  };
}
/** A stone face that sends a beam of dark slantwise down to its side: `way` -1 left, 1 right; (x, y) is its eye. */
export const glare = (x: number, y: number, way: 1 | -1, phase = 0, every?: number): Spawn => ({ kind: 'glare', x, y, range: 0, way, phase, every });
/** A flame on two feet that walks up behind him while he looks away. */
export const hotfoot = (x: number, y: number, range = 6): Spawn => ({ kind: 'hotfoot', x, y, range });
/** A gun whose shot turns after him for a while. */
export const rocket = (x: number, y: number, way: 1 | -1, range = 14, every?: number): Spawn => ({ kind: 'rocket', x, y, range, way, every });
/** Leaps `over` high out of the dark at (x, y), half its leap `range` long. */
export const leaper = (x: number, y: number, over = 5, range = 2.4, every?: number, phase = 0): Spawn => ({ kind: 'leaper', x, y, range, over, every, phase });
