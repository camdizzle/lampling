/** For tests of World 3's rules: small rooms, people who press what they are told, and what somebody sees who reacts late. */
import { addLevels, level, levels, useLevel, type LevelData, type Solid } from '../src/level';
import { none3 } from '../src/levels/night-kit';
import { create, step, type Input, type State } from '../src/sim';

export const still: Input = { x: 0, jump: false, dash: false }, right: Input = { x: 1, jump: false, dash: false }, left: Input = { x: -1, jump: false, dash: false };
export const ground = (x0: number, x1: number, top: number, h = 20): Solid => ({ kind: 'ground', x: x0, y: top - h, w: x1 - x0, h });
export const leaf = (x0: number, x1: number, top: number): Solid => ({ kind: 'leaf', x: x0, y: top - 0.3, w: x1 - x0, h: 0.3 });
export const raft = (x: number, w: number, top: number, my = 99): Solid => ({ kind: 'float', x, y: top - 0.5, w, h: 0.5, my });
/** A level of its own, made the one being played. */
export function room(o: Partial<LevelData>, gentle = false): State {
  const l = { ...none3(), id: 'night-trial', name: '', line: '', start: { x: 0, y: 0 }, goal: { x: -999, y: 0 }, ...o } as LevelData, i = levels.findIndex(q => q.id === l.id);
  if (i < 0) addLevels([l]); else levels[i] = l; useLevel(i < 0 ? levels.length - 1 : i); return create(gentle);
}
/** Puts him somewhere, in the air or in the water. */
export const put = (s: State, x: number, y: number) => Object.assign(s, { x, y, vx: 0, vy: 0, grounded: false, ride: -1 });
/** Runs so many seconds and returns what was said, or stops when `until` says so. */
export function run(s: State, secs: number, inp: Input | ((s: State, i: number) => Input) = still, until?: (s: State) => boolean) {
  const said: { type: string; i?: number; n?: number; t: number }[] = [];
  for (let i = 0; i < secs * 120; i++) { step(s, typeof inp === 'function' ? inp(s, i) : inp); said.push(...s.events.map(e => ({ type: e.type, i: e.i, n: e.n, t: s.t }))); if (until?.(s)) break; }
  return said;
}
/** Somebody sees what was `secs` ago: put in what is, get out what he sees. */
export function late<T>(secs: number) { const n = Math.max(1, Math.round(secs * 120)), q: T[] = []; return (v: T): T => { q.push(v); return q.length > n ? q.shift()! : q[0]; }; }
export const sea = (s: State) => s.noon!.tide!;
export { level };
