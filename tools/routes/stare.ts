import { level } from '../../src/level';
import { at, awake, post, relic, win, type Way } from './ways';
/** Stand on the `n`th face, once it has carried him to its full height. */
const face = (n: number): Way => { const i = level.solids.flatMap((o, k) => (o.kind === 'gazer' ? [k] : []))[n], o = level.solids[i], x = o.x + o.w / 2, y = o.y + o.h; return { name: `face ${n + 1}`, x, y, steps: 400, done: s => s.ride === i && s.y > y - 0.3, score: s => (s.ride === i ? (y - s.y) * 0.5 : 6 + Math.hypot(s.x - x - s.noon!.x[i], (s.y - y - s.noon!.y[i]) * 1.3)) }; };
export const route = (): Way[] => [awake(0), face(0), at('bank', 27.5, 5.5, 1.4), awake(1), post(0), face(1), relic(0), face(2), at('meadow', 77, 5.5, 2), awake(2), post(1), face(3), face(4), relic(1), face(5), face(6), { ...relic(2), name: 'old flame 3, dash kept', done: s => s.relics[2] && s.canDash }, post(2), awake(3), at('crown', 184.5, 12, 1.4), win()];
