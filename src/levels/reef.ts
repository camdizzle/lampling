import { arc, kit, line } from './kit';
import type { LevelData, Pt, Spawn, Wind } from '../level';

const { solids, ground, leaf, bramble } = kit();
const winds: Wind[] = [];
/** Coral bud: opens into a fan once flower `wake` has been awake for `after` seconds, and stays open. */
const fan = (wake: number, after: number, x0: number, x1: number, top: number) => { leaf(x0, x1, top); Object.assign(solids[solids.length - 1], { wake, after }); };
/** Column of light-fish that swims up once flower `wake` is awake. */
const shoal = (wake: number, x0: number, x1: number, y0: number, y1: number) => winds.push({ x: x0, y: y0, w: x1 - x0, h: y1 - y0, vy: 9, wake });

// 1. The sand: two fans are the only way up. The cliff behind the start closes the world.
ground(-14, -12, 7, 16); ground(-12, 21, 0, 9); fan(0, 0.3, 11, 14, 2.6); fan(0, 0.6, 16, 19, 5); ground(21, 30, 6, 15);
// 2. The rib street: the first shoal, with an Old Flame behind it for whoever looks back.
ground(30, 57.6, 0, 9); shoal(1, 42, 45, 0, 9); fan(1, 0.6, 36.6, 39.6, 8.8); fan(1, 0.5, 47.2, 50, 7.6); fan(1, 0.8, 52.2, 55, 8.4);
// 3. Look for the root: the flower on the path leads back and up, to the one that opens the wall.
ground(57.6, 85, 8, 17); fan(2, 0.3, 69, 72, 10.8); fan(2, 0.6, 65.2, 67.8, 13); ground(58.4, 64, 14, 1);
fan(3, 1.2, 77.4, 80.4, 10.8); fan(3, 1.5, 81.2, 84.2, 13.2); ground(85, 90, 15, 24);
// 4. The great shell: three turns down to the flower at its heart, and the same turns back up on two shoals.
ground(90, 104, 0, 9); ground(90, 99, 10, 1); ground(95, 104, 5, 1); /** grown shut */ bramble(98, 5, 4); shoal(4, 91, 94, 0, 8); shoal(4, 100.4, 103.4, 5, 18); ground(104, 111, 17, 26);
// 5. The islets, on two heights: fans unroll ahead of a runner, a shoal lifts him back over his own path, and a longer wave runs out above it. The last flower also opens a way down to the Old Flame, in a hollow under the first islet that can only be entered from below, so nobody falls into it by chance. One more islet halfway along the long wave gives a post and a flower of its own.
fan(5, 0.2, 113.8, 116.8, 17.4); fan(5, 0.5, 119.4, 122.4, 17.8); ground(124.8, 130.8, 17, 1.2); ground(124.8, 125.7, 15.8, 1.8); ground(129.5, 130.8, 15.8, 1.8);
fan(6, 0.2, 132.8, 135.8, 17.6); fan(6, 0.5, 138.2, 141.2, 18.2); ground(143.8, 149, 18.6, 2.2);
shoal(7, 139, 142, 10, 25); fan(7, 0.5, 132.4, 137, 22.8); fan(7, 0.8, 127.4, 130.4, 24.4); fan(7, 1.1, 119.8, 124.2, 25.4); ground(110.4, 116.6, 27, 3);
for (const [i, top] of [28, 28.4, 28, 27.2, 26].entries()) fan(8, 0.2 + i * 0.35, 120 + i * 6.3, 123 + i * 6.3, top);
ground(151, 155, 24.6, 3); fan(13, 0.3, 157.8, 160.8, 23);
fan(8, 0.8, 115.8, 120, 13.4); fan(8, 1, 121.4, 124.2, 14.6); fan(8, 1.2, 123.4, 129.4, 12.4);
// 6. The antler coral: right along its foot, left through its branches, right over its crown, and back up to the bell. The branches are one long road that unrolls just ahead of a runner and ends in a leap; who falls short lands on the foot, unhurt.
ground(169.9, 208, 19.8, 12); fan(9, 0.9, 190.4, 193.4, 22.2); fan(9, 1.2, 195.4, 198.4, 24.6); bramble(202, 19.8, 4.8); ground(201, 208, 26.6, 2);
for (let i = 0; i < 5; i++) fan(10, 0.3 + i * 0.3, 198 - i * 3, 201 - i * 3, 26.6); ground(175.2, 181, 27.6, 2);
shoal(11, 171, 174, 26.4, 36.6); fan(11, 0.5, 176.2, 179, 35); fan(11, 0.8, 181.2, 184.2, 35.8); fan(11, 1.1, 186.8, 189.8, 36); ground(192.6, 208, 35.4, 2.4);
fan(12, 0.3, 201.6, 204.6, 37.8); fan(12, 0.6, 197.4, 200.4, 39.6); ground(188.4, 195.8, 41.4, 1.2); ground(208, 210, 45, 37.2);

const pts = (a: [number, number][]) => a.map(([x, y]) => ({ x, y })) as Pt[];
export const reef: LevelData = {
  id: 'reef', name: 'The Bare Reef', line: 'The sea left, and the day stayed.', world: 2, dashFromStart: true,
  start: { x: 0, y: 0 }, floor: -7, solids,
  blooms: pts([[7, 0], [34, 0], [78, 8], [60.4, 14], [101.6, 0], [108.4, 17], [128.4, 17], [146, 18.6], [113, 27], [185, 19.8], [205.4, 26.6], [177.4, 27.6], [206, 35.4], [153.8, 24.6]]),
  posts: pts([[58.6, 8], [86.4, 15], [125.8, 17], [115.4, 27], [152, 24.6], [171.2, 19.8], [203, 26.6]]),
  motes: [
    ...pts([[15, 5.4]]), ...line(11.8, 13.2, 3.4, 2), ...line(16.8, 18.2, 5.8, 2), ...line(27, 27, 6.8, 1),
    ...line(40, 40, 0.8, 1), ...pts([[43.5, 2.4], [43.5, 4.8], [43.5, 7.2]]), ...arc(45, 48, 9.6, 0.5, 3), ...line(51.2, 51.2, 10.2, 1), ...line(56.4, 56.4, 10.4, 1),
    ...pts([[70.5, 11.7], [66.5, 13.9], [79, 11.7], [82.7, 14.1], [85.4, 16.4]]),
    ...line(95.6, 95.6, 10.8, 1), ...pts([[101.8, 8], [98, 6], [94.2, 3], [97.8, 1.8]]), ...pts([[92.5, 4.4], [92.5, 6.8], [102, 12], [102, 14.4], [102, 16.8]]),
    ...pts([[112.6, 18.8], [118, 19.9], [123.4, 19.4], [131.8, 19], [137, 19.8], [142.5, 20.4]]),
    ...pts([[140.5, 17.6], [140.5, 22.6], [134.1, 23.7], [127.9, 25.3], [121.9, 26.3]]), ...pts([[118.1, 24], [118.1, 20.6], [122.8, 15.7]]),
    ...pts([[118.4, 29.4], [124.6, 30.6], [130.9, 30.4], [137.2, 29.8], [143.5, 28.8], [149.8, 27.6], [156.1, 26]]), ...arc(162.2, 168.8, 24.4, 1.2, 4),
    ...pts([[192, 23.1], [197, 25.5], [199.7, 26.9]]), ...line(196.5, 190.5, 27.5, 2), ...arc(186.6, 180.4, 28.2, 1.7, 3),
    ...pts([[172.5, 29], [172.5, 32], [172.5, 35], [175.2, 36.8], [179.9, 37], [185.5, 37.6], [191.1, 37.4]]), ...line(196, 202, 36.2, 2), ...pts([[202.9, 38.7], [198.9, 40.5], [196.7, 42.6]]),
  ],
  relics: pts([[37.8, 10], [127.6, 14.9], [205.6, 20.9]]),
  drums: [], thorns: [{ x: 97.2, y: 0, w: 1.3, h: 0.55 }], dash: null, waters: [], bubbles: [], winds,
  goal: { x: 191.6, y: 41.4 },
  // In groups of one to three with a rest after each. Four sleep when a flower opens; the ones that `roam` get up and come.
  spawns: [
    { kind: 'squint', x: 17.6, y: 0, range: 0, roams: true },
    { kind: 'squint', x: 38, y: 0, range: 1.6, wake: 1 }, { kind: 'roly', x: 49, y: 0, range: 2 }, { kind: 'drifter', x: 51.1, y: 6.5, range: 0.3 },
    // Spaced so that a bounce off one comes down on the next, and the last leaves you at the flower.
    { kind: 'squint', x: 70.4, y: 8, range: 0, roams: true }, { kind: 'squint', x: 73.8, y: 8, range: 0, roams: true }, { kind: 'squint', x: 77.2, y: 8, range: 0, roams: true },
    { kind: 'squint', x: 82, y: 8, range: 1.6, wake: 2 }, { kind: 'squint', x: 62, y: 14, range: 0.9 },
    // Nobody inside the shell: its shelves are short and entered by falling, so any creature there hits whoever lands. Its thorns are enough.
    { kind: 'squint', x: 147.6, y: 18.6, range: 0.9, wake: 7 }, { kind: 'drifter', x: 125.8, y: 23.5, range: 0.5 },
    { kind: 'squint', x: 189.6, y: 19.8, range: 0, roams: true }, { kind: 'squint', x: 192.8, y: 19.8, range: 1.4, wake: 9 }, { kind: 'roly', x: 197, y: 19.8, range: 2 }, { kind: 'roly', x: 26, y: 6, range: 1.6 },
    { kind: 'drifter', x: 180.1, y: 34.3, range: 0.3 }, { kind: 'squint', x: 199.6, y: 35.4, range: 0, roams: true }, { kind: 'squint', x: 203, y: 35.4, range: 0, roams: true },
  ] as Spawn[],
  signs: [
    { x: 3, y: 0, text: 'You know the flowers by now. This one opens the coral.' },
    { x: 10.4, y: 0, text: 'Nightcaps walk in their sleep. Hop on.' },
    { x: 40, y: 0, text: 'Shoals swim up. Step in and be carried.' },
    { x: 79, y: 8, text: 'The root runs back. Climb the fans behind you.' },
    { x: 88, y: 15, text: 'The shell winds down and is grown shut. Its flower is below.' },
    { x: 109, y: 17, text: 'Hop from fan to fan. The next one is already opening.' },
    { x: 145, y: 18.6, text: 'This shoal swims back over your own path. Ride it.' },
    { x: 115, y: 27, text: 'Fans open far below, by the Old Flame. The long run is ahead.' },
    { x: 154.4, y: 24.6, text: 'The last gap is long. Jump, then dash.' },
    { x: 173.4, y: 19.8, text: 'The Night Bell hangs at the top of this coral.' },
    { x: 203.6, y: 26.6, text: 'The branch unrolls as you run. Leap from its end.' },
    { x: 199.4, y: 19.8, text: 'Dead coral breaks when you dash into it.' },
  ],
};
