import { aboard } from './ways';
import { at, awake, into, landed, past, relic, win, type Way } from './dusk-ways';
import { level } from '../../src/level';
/** On platform `n` of its kind that moves, wherever it is. */
const on = (kind: string, n: number): Way => ({ ...aboard(level.solids.flatMap((o, i) => (o.kind === kind ? [i] : []))[n], `${kind} ${n + 1}`), beam: 200, steps: 500 });
const boss = () => [landed(2), landed(1), landed(0)];
/** The picture sets the pace here, so a narrow search is enough. */
const brisk = (f: () => Way[]) => () => f().map(w => ({ ...w, beam: w.beam ?? 70 }));
const ALL: Record<string, () => Way[]> = {
  engines: () => [awake(0), awake(1), awake(2), at('cab', 34, 5, 1.4), relic(0), awake(3), at('l1', 45, 3, 1.4), at('l2', 47.8, 6, 1.4), at('back', 53, 9, 1.6), relic(1), past(68, 9, 2), awake(5), at('step', 81, 2.2, 1.2), at('c1', 86.7, 4.4, 1.2), awake(6), at('c3', 98.8, 7.6, 1.3), at('c4', 104.9, 5.2, 1.2), awake(7), at('g1', 119.8, 3.8, 1.1), awake(8), at('g2', 128.3, 3.8, 1), relic(2), at('g3', 137.4, 4, 1.3), awake(9), on('ferry', 0), on('ferry', 1), awake(10), at('box', 166, 5.4, 1.4), awake(11), into(0), awake(12), ...boss(), awake(13), win()],
  greatengine: () => [awake(0), awake(1), awake(2), on('ferry', 0), on('ferry', 1), awake(3), at('leaf', 68, 6.8, 1.5), at('roof', 74, 9.6, 2), relic(0), awake(5), relic(1), at('end', 104.4, 6.2, 1.4), awake(6), awake(7), awake(8), on('ferry', 2), on('ferry', 3), awake(9), at('t1', 157.4, 11, 1.4), at('t2', 166.4, 11.2, 1.4), at('high', 171.5, 13.4, 1.4), relic(2), at('t3', 177.4, 11, 1.4), awake(11), into(0), awake(12), ...boss(), awake(13), win()],
};
export const WAYS: Record<string, () => Way[]> = Object.fromEntries(Object.entries(ALL).map(([k, f]) => [k, brisk(f)]));
