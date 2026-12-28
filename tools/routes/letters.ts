import { LETTERS_AT as A } from '../../src/levels/letters';
import { level } from '../../src/level';
import { aboard, at, awake, near, post, relic, win, type Way } from './ways';
/** On a letter, or on any of a stream. */
const on = (i: number, name = `letter ${i}`): Way => aboard(i, name);
const stream = (all: number[], name: string): Way => { const o = level.solids[all[0]]; return { name, x: o.x + o.w / 2, y: 9, done: s => all.includes(s.ride), score: s => Math.min(...all.map(i => { const q = level.solids[i], n = s.noon!; return Math.abs(s.x - q.x - q.w / 2 - n.x[i]) + Math.abs(s.y - q.y - q.h - n.y[i]) * 0.7; })) }; };
/** Stay on one until it has carried him so high. */
const up = (i: number, by: number): Way => { const o = level.solids[i], x = o.x + o.w - 0.6; return { name: `up with ${i}`, x, y: o.y + o.h + by, done: s => s.ride === i && s.noon!.y[i] >= by, score: s => Math.abs(s.x - x) * 0.3 + (s.ride === i ? 0 : 5) }; };
const still = () => level.solids.flatMap((o, i) => (o.kind === 'letter' && o.my === undefined && i !== A.back ? [i] : []));
export const route = (): Way[] => {
  const l = still(), row = l.slice(0, 6), out = l.slice(6, 11), thin = l.slice(11, 15), [a, b, c] = A.great;
  return [
    awake(0), on(row[0]), on(row[1]), on(row[2]), relic(0), awake(1), on(row[4]), on(row[5]), at('first look back', 41, 3.6), post(0), awake(2), on(out[0]), on(out[1]), on(out[2]), awake(3), on(out[3]), on(out[4]), post(1), awake(4),
    near('over the edge', 80.4, 5.2, 0.9), at('the niche', 83.4, 2.3), relic(1), at('out of the niche', 83.4, 2.3), on(A.back), at('on top again', 82, 6.8), at('before the first stream', 89, 6.8), stream(A.one, 'first stream'), at('isle', 99.4, 8), awake(5), stream(A.two, 'second stream'), stream(A.three, 'third stream'), post(2),
    on(thin[0]), on(thin[1]), on(thin[2]), awake(6), on(thin[3]), post(3), awake(7), on(a), relic(2), on(b), up(b, 2.2), on(c), up(c, 1.8), at('ledge', 176, 36.4), at('last rock', 186, 36.8), win(),
  ];
};
