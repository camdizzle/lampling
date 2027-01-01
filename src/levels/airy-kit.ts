/** What the places of World 5 share. */
import type { LevelData, Pt, Solid, Spawn } from '../level';
import { kit } from './kit';
export { pts } from './tall-kit';

/** A place of World 5 before anything is put in it. */
export const none5 = () => ({ world: 5, own: true as const, calm: true as const, dashFromStart: true, floor: -9, drums: [] as Pt[], thorns: [] as LevelData['thorns'], dash: null, waters: [] as LevelData['waters'], bubbles: [], winds: [] as LevelData['winds'], spawns: [] as Spawn[], signs: [], relics: [] as Pt[] });
export function airyKit() {
  const k = kit(), { solids } = k, put = (o: Solid) => solids.push(o) - 1;
  return { ...k,
    /** Solid ground of its own stuff: brick, bale, linen, cloud, iron, wood. */
    block: (x0: number, x1: number, top: number, h: number, skin: string) => put({ kind: 'ground', x: x0, y: top - h, w: x1 - x0, h, skin }),
    /** A cloud that bears. */
    cloud: (x0: number, x1: number, top: number, h = 2.6) => put({ kind: 'ground', x: x0, y: top - h, w: x1 - x0, h, skin: 'cloud' }),
    /** An airer's arm: flat for `on` of every `period`, then it spins and throws him up at `up`. */
    whirl: (x: number, top: number, w: number, period: number, phase = 0, up = 0, on = 0.62) => put({ kind: 'whirl', x: x - w / 2, y: top - 0.3, w, h: 0.3, period, phase, on, my: up }),
    suds: (x: number, top: number, w = 2.4, bear?: number) => put({ kind: 'suds', x: x - w / 2, y: top - 0.5, w, h: 0.5, period: bear }),
    /** `n` geese on their way from x1 to x0, `my` as high as one climbs. */
    geese: (x0: number, x1: number, top: number, n: number, period: number, my = 8, phase = 0) => { for (let i = 0; i < n; i++) put({ kind: 'goose', x: x1, y: top - 0.4, w: 2.6, h: 0.4, mx: x0 - x1, period, phase: phase + i / n, my }); },
    /** Two baskets on one line, each [x0, x1, top]: the heavier goes down, at most `my`, and the lighter comes up. `more`: what sits in them (`load`, its number in `spawns`) or lies in them (`weigh`). */
    pans: (a: [number, number, number], b: [number, number, number], my: number, more: [Partial<Solid>, Partial<Solid>] = [{}, {}]) => { const i = solids.length; [a, b].forEach(([x0, x1, top], q) => put({ kind: 'pan', x: x0, y: top - 0.4, w: x1 - x0, h: 0.4, my, pair: i + 1 - q, ...more[q] })); return i; },
    /** A wall of soft stuff that a dash goes through. */
    wall: (x: number, y: number, h: number) => k.bramble(x, y, h),
  };
}
/** Rising air. */
export const draught = (x: number, y: number, w: number, h: number, vy = 11) => ({ x, y, w, h, vy });
export const pins = (x0: number, x1: number, y = 0) => ({ x: x0, y, w: x1 - x0, h: 0.75 });
