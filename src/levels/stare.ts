import { arc, kit, line } from './kit';
import type { LevelData, Pt, Spawn } from '../level';
const { solids, ground } = kit();
/** A face on a stalk: its middle, and the height of its back while it stands straight. */
const face = (c: number, top: number, wakes: { lamp: number } | { from: number }) => solids.push({ kind: 'gazer', x: c - 1.7, y: top - 0.4, w: 3.4, h: 0.4, mx: 2.2, my: 5, ...wakes }) - 1;
const LOW = 0, BANK = 5.5, SHORE = 10, CROWN = 12;
// 1. The field by day; a flower, and one face over firm ground that lifts him on to the bank.
ground(-14, -12, 12, 21); ground(-12, 26, LOW, 9); face(20, 6.8, { lamp: 0 });
// 2. The bank, and two faces across a hollow that has a floor, with steps out on either side.
ground(26, 46, BANK, 14.5); ground(46, 47.5, 3.8, 12.8); ground(47.5, 49, 2.1, 11.1); ground(49, 72, 0.4, 9.4); ground(72, 73.5, 2.1, 11.1); ground(73.5, 75, 3.8, 12.8); face(54, 9.6, { lamp: 1 }); face(66, 9.6, { lamp: 1 });
// 3. The meadow by day. Then four faces over open sky: the flower wakes the first, and each wakes the next.
ground(75, 106, BANK, 14.5); { let last = face(114, 11, { lamp: 2 }); for (const [c, top] of [[126, 11.5], [138, 12], [150, 12.5]]) last = face(c, top, { from: last }); }
// 4. The shore, and the hill that turns round: its neck comes down across the gap, one floor after the other, and stays.
ground(157.5, 171, SHORE, 19); ground(171, 183, 6, 15); for (let i = 0; i < 3; i++) ground(171, 174.6 - i * 1.2, 6 + 1.3 * (i + 1), 15);
for (let i = 0; i < 12; i++) solids.push({ kind: 'ground', x: 171 + i, y: SHORE + (2 * (i + 1)) / 12 - 0.5, w: 1, h: 0.5, wake: 3, after: 0.8 + 0.045 * i });
// 5. The crown of the hill, a last crowd, the bell.
ground(183, 214, CROWN, 21); ground(214, 216, 26, 35);
const r = (kind: Spawn['kind'], x: number, y: number): Spawn => ({ kind, x, y, range: 0, roams: true });
const pts = (a: [number, number][]) => a.map(([x, y]) => ({ x, y })) as Pt[];
export const stare: LevelData = {
  id: 'stare', name: 'The Staring Field', line: 'They have looked at the sun for years. Be something better to look at.', world: 2, dashFromStart: true, pool: 8,
  start: { x: 0, y: 0 }, floor: -8, solids,
  blooms: pts([[9, LOW], [41, BANK], [99.6, BANK], [164, SHORE]]), posts: pts([[43.8, BANK], [103, BANK], [160, SHORE]]),
  motes: [
    ...line(11.4, 13, 0.9, 2), ...pts([[20, 3.4], [20, 5.2], [20, 8.2]]), ...arc(29, 38, 7, 1.6, 4), ...pts([[49, 9.3], [54, 11], [66, 11], [71.6, 10]]), ...line(57, 63, 1.4, 3), ...arc(80, 94, 6.4, 2, 6),
    ...arc(105.6, 110, 8, 1, 3), ...arc(117.6, 122.4, 13, 1, 3), ...arc(129.6, 134.4, 14, 0.6, 3), ...arc(141.6, 146.4, 14, 1, 3), ...arc(153.4, 158, 13.4, 0.6, 3), ...line(166, 170, 10.9, 3), ...pts([[172.5, 11.4], [175.5, 11.9], [178.5, 12.4], [181.5, 12.9]]), ...arc(185, 197, 13, 1.8, 5),
  ],
  relics: pts([[60, 12.8], [132, 16.7], [150.6, 15.8]]), drums: [], thorns: [], dash: null, waters: [], bubbles: [], winds: [],
  goal: { x: 200, y: CROWN },
  spawns: [
    { kind: 'squint', x: 14.6, y: LOW, range: 1.3 }, r('squint', 30.6, BANK), r('squint', 34, BANK), r('squint', 37.4, BANK),
    { kind: 'peep', x: 60, y: 0.4, range: 3 }, /* far enough from the hollow that he is up on the bank before they come */ { kind: 'peep', x: 88, y: BANK, range: 0.7 }, { kind: 'peep', x: 90.6, y: BANK, range: 0.7 }, r('squint', 94, BANK),
    // Sunbeams in the grass, and between them a paving stone that is none. The second beam lies where the flower's night will put it to bed.
    { kind: 'ray', x: 79.4, y: BANK, range: 2.4 }, { kind: 'hopper', x: 84.4, y: BANK, range: 1.8 }, { kind: 'ray', x: 97.6, y: BANK, range: 1.8 },
    { kind: 'drifter', x: 132, y: 12, range: 0.5 },
    r('squint', 187.6, CROWN), r('squint', 191, CROWN), r('squint', 194.4, CROWN), r('peep', 203, CROWN), r('peep', 204.6, CROWN),
  ],
  signs: [
    { x: 3, y: LOW, text: 'Go on. Touch it. They never look at anything else.' },
    { x: 16.6, y: LOW, text: 'They bend down to see you. Hop on.' },
    { x: 76.4, y: BANK, text: 'Stray sunbeams. They only lie down in the dark.' },
    { x: 103, y: BANK, text: 'Go to the edge. Let it find you.' },
  ],
};
