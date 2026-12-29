/** What is about in World 8, where every lamp is out. STUB: see the brief. */
import type { Spawn } from './level';
import type { Emit, Rule } from './sim-base';
import type { Enemy, State } from './sim';
export const isDuskKind = (p: Spawn) => p.kind === 'glare' || p.kind === 'hotfoot' || p.kind === 'rocket' || p.kind === 'leaper';
export function stepDusk(_s: State, _e: Enemy, _sp: Spawn, _i: number, _dt: number, _emit: Emit): boolean { return false; }
export function calmDusk(_e: Enemy, _p: Spawn) {}
export const duskKey = (_s: State) => '';
export const SOOTS: Rule = { start() {}, step() {} };
export const SCOWLS: Rule = { start() {}, step() {} };
