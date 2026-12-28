/** What the places of World 4 share. */
import type { LevelData, Pt, Solid, Spawn } from '../level';
import { kit } from './kit';

/** A place of World 4 before anything is put in it. */
export const none4 = () => ({ world: 4, own: true as const, calm: true as const, dashFromStart: true, floor: -9, drums: [] as Pt[], thorns: [], dash: null, waters: [] as LevelData['waters'], bubbles: [], winds: [], spawns: [] as Spawn[], signs: [], relics: [] as Pt[] });
export function tallKit() {
  const k = kit(), { solids } = k, put = (o: Solid) => solids.push(o) - 1;
  return { ...k,
    /** Solid ground of its own stuff: stone, a pot, a book, a boot. */
    block: (x0: number, x1: number, top: number, h: number, skin: string) => put({ kind: 'ground', x: x0, y: top - h, w: x1 - x0, h, skin }),
    /** A great beetle that plods to and fro with whoever stands on its back. */
    beetle: (x: number, top: number, w: number, mx: number, period: number, phase = 0) => put({ kind: 'ferry', x, y: top - 0.4, w, h: 0.4, mx, my: 0, period, phase, skin: 'beetle' }),
    /** Two pans on one rope. The creature numbers are those in `spawns`. */
    pans: (a: [x0: number, x1: number, top: number], b: [x0: number, x1: number, top: number], my: number, more: [Partial<Solid>, Partial<Solid>] = [{}, {}]) => { const i = solids.length; for (const [q, [x0, x1, top]] of [a, b].entries()) put({ kind: 'pan', x: x0, y: top - 0.4, w: x1 - x0, h: 0.4, my, pair: i + 1 - q, ...more[q] }); return i; },
    /** A dandelion seed: from (x, top), so far, in so many seconds, rising `up` higher on its way. */
    seed: (x: number, top: number, mx: number, my: number, period: number, up = 1) => put({ kind: 'seed', x: x - 1.1, y: top - 0.35, w: 2.2, h: 0.35, mx, my, period, top: up }),
    /** Overgrown: from x0 to x1 up to `top`, and `my` lower while its flower is awake. */
    grow: (x0: number, x1: number, top: number, my: number, lamp: number, small = false, h = 12) => put({ kind: 'grow', x: x0, y: top - h, w: x1 - x0, h, my, lamp, ...(small ? { phase: 1 } : {}) }),
  };
}
export const pts = (a: [number, number][]): Pt[] => a.map(([x, y]) => ({ x, y }));
