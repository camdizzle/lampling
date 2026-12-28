/** What the rule of every bonus house is made of. A house's own file takes values from here, sim-base.ts and level.ts only, never from sim.ts or sim-house.ts, which import it. */
import type { Emit } from './sim-base';
import type { HouseState } from './sim-house';
import type { Input, State } from './sim';

/** How long he pushes at the door before it lets him out: longer while the house is not done, so that nobody leaves by mistake. */
export const DOOR = { x: 0.75, shy: 1.3, done: 0.12 };
/** One house: what it starts with, how to copy that, and its step, after he has moved. `fell`: how fast he was falling if he has landed in this step, else 0. In a bonus house nothing can hurt him, and the door always lets him out; the lamplighter's store has guards, and gives back where he was hurt from. */
export interface HouseRule<P> { start(): P; copy(p: P): P; step(s: State, h: HouseState, p: P, dt: number, emit: Emit, inp: Input, fell: number): void | number }
/** The house has given its gift: from now on it counts as visited. */
export const give = (h: HouseState, emit: Emit) => { if (!h.gift) { h.gift = 1e-3; emit('gift'); } };
