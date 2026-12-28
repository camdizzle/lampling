/** What the rule files of World 2 (sim-gazer, sim-flock, sim-bolt, sim-hatch, sim-star, sim-rush, sim-shade, sim-folderol) and World 3 (sim-tide, sim-adrift, sim-ferry, sim-letter, sim-tow, sim-aunt, sim-globe, sim-rattle, sim-cuff, sim-wend, sim-buttonby, sim-shell) are built from.
 * They take values from here and from level.ts only, never from sim.ts or sim-noon.ts, which import them: those would not be ready yet. Types are free. */
import { level } from './level';
import type { GameEvent, State } from './sim';

export const DT = 1 / 120;
export const HERO = { w: 0.7, h: 1.05 };
export const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
export const ease = (k: number) => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
export type Emit = (type: GameEvent['type'], x?: number, y?: number, i?: number, n?: number) => void;

/** What the moving things of Worlds 2 and 3 remember; `State.noon`, null in every level that has none of them. A rule adds its own memory here and makes it in `start`:
 *   declare module './sim-base' { interface NoonState { gazer?: { met: boolean[] } } }
 * Numbers, booleans, strings, null, and arrays and plain objects of them only: the whole thing is copied for the test player. */
export interface NoonState {
  /** Per platform: how far it is from its place in the level data, now and one step ago. */ x: number[]; y: number[]; px: number[]; py: number[];
  /** The height he last stood at. */ feet: number;
}
/** He is bruised, and knocked away from this x; or, with `post`, bruised and set down at that post, dash or no dash. */
export type Touch = number | { from: number; post: number };
/** One rule. `i` is the platform's number in `level.solids`; for a rule that belongs to the whole level and to no platform (the rush, the sea, the Aunt, the encounters) it is -1.
 * RIDING: `step` runs before he moves. The common part has just copied `x`, `y` to `px`, `py`; the rule only sets `n.x[i]`, `n.y[i]`. Whoever stands on it (`s.ride === i`) is then moved by the difference, and stays on however far it carries him.
 *   If it leaps by more than a unit in one step (back to the start of its row) it leaves him behind. Going up faster than he does, it picks him up. Its speed adds nothing to a jump: that is the same everywhere.
 * BEING GONE: while `gone` says so it is not there for anybody, and whoever stood on it falls. Something solid (the hatch) must never come back where he is. */
export interface Rule {
  /** Makes the rule's own memory. Called once, when the level begins, if the level has anything of this kind. */ start(n: NoonState): void;
  /** Once a step, before the platforms: clocks that several of them share. */ tick?(s: State, dt: number, emit: Emit): void;
  /** Once a step for each. */ step(s: State, i: number, dt: number, emit: Emit): void;
  /** Where it is, from its place in the level data. Without it, `x` and `y`, or `px` and `py`, which is right for all that move as told above. */ at?(s: State, i: number, before: boolean): [number, number];
  gone?(s: State, i: number): boolean;
  /** He has just come to stand on it. */ land?(s: State, i: number, emit: Emit): void;
  /** Whether it hurts him where he is now, after he has moved. Asked in every step, also while he is safe; the common part lets him off then. */ touch?(s: State, i: number, emit: Emit): Touch | null;
  /** He has been set down at a post, or at the start. `out`: he had no hearts left, so an encounter begins again; in gentle mode it keeps what is done. */ back?(s: State, out: boolean): void;
  /** Encounters: whether it is over. Until then the bell does not ring. */ over?(s: State): boolean;
  /** For the test player: what else decides what comes next, for the platforms near him. Two states with the same key count as one. */ key?(s: State): string;
}
/** Whether a point lies in a pool of night: one flower that is awake is near enough. (The pools that faces make are only drawn.) */
export const inPool = (s: State, x: number, y: number) => { const r = level.pool ?? 8; return level.blooms.some((b, i) => s.glow[i] > 0 && (b.x - x) ** 2 + (b.y - y) ** 2 < r * r); };
/** The numbers of all platforms of a kind. */
export const every = (kind: string) => level.solids.flatMap((o, i) => (o.kind === kind ? [i] : []));
