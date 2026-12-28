import { level } from '../../src/level';
import { at, awake, called, near, post, relic, win, type Way } from './ways';
/** Out on foot with every flower and the flame under the flights; then home: to the hat of the man of straw first, back to the well, and through the culvert with its stream. */
/** Flower `i` on the way to (x, y), as one stretch: whoever stops at it stands among cups. */
const past = (i: number, name: string, x: number, y: number): Way => ({ name, x, y, beam: 420, steps: 420, done: s => s.blooms[i] && s.grounded && Math.abs(s.x - x) < 1.6 && Math.abs(s.y - y) < 0.3, score: s => { const b = level.blooms[i]; return s.blooms[i] ? Math.hypot(s.x - x, s.y - y) : 60 + Math.hypot(s.x - b.x, s.y - b.y); } });
export const route = (): Way[] => [
  awake(1), at('the lowest step', 13, 0, 1.6), past(2, 'third pane', 30, 2.4), post(0), awake(3), at('fourth pane', 43, 3.6, 2), awake(4), near('under the flights', 60.8, 5.4), relic(0), near('out from under them', 60.6, 5.4), at('the first flight', 60.4, 6, 1.4), post(1), past(5, 'over the crossing', 73, 8.4), past(6, 'the last step', 90, 9.6), post(2), called(0, false),
  near('over the edge', 86, 9.6, 1.6), near('home', 74, 9.4, 1.8), near('home', 62, 9.2, 1.8), near('past the well', 53, 9, 1.6), near('nest', 44, 10.5, 1.4), relic(2), near('back again', 47, 9.2, 1.4), near('over the well', 54.5, 8.6, 1), near('down', 54.5, 0.4, 1.2), awake(7), relic(1), near('the lower pipe', 24, -3, 1.6), near('up like a cork', 15.2, 6, 1.4), win(),
].map(w => ({ beam: 160, ...w }));
