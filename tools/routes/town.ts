import { at, awake, called, near, post, relic, win, type Way } from './ways';
/** Out of a chimney and on to the roof beside it. */
const up = (name: string, x0: number, x1: number, y = 9.2): Way => ({ name, x: (x0 + x1) / 2, y, done: s => s.grounded && s.x > x0 && s.x < x1 && Math.abs(s.y - y) < 0.2 });
export const route = (): Way[] => [
  called(0, false), awake(1), awake(2), up('out at the chimney', 39.6, 43), post(0), awake(3), near('into the one that breathes in', 56.4, 7.4), awake(4), near('nursery', 62, 4), near('the hall', 57, 1.4), near('street door', 68, 1), relic(0), post(1),
  awake(5), relic(1), up('beside the loft', 99, 103), awake(6), near('alley', 107, 2), awake(7), up('third house', 120, 122.4), post(2),
  near('street door', 136, 1), near('before the hearth', 146, 0.6), relic(2), at('over the beds', 167, 9.2), near('down the cold chimney', 170.8, 4), awake(8), post(3), at('dry steps', 186, 6.5, 1.5), win(),
].map(w => ({ beam: 140, ...w }));
