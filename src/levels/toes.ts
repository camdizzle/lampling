import { arc, kit, line } from './kit';
import type { LevelData, Pt, Spawn } from '../level';
const { solids, ground, leaf } = kit();
const spawns: Spawn[] = [];
/** A shadow with its toes at x; returns its number. */
const shade = (x: number, range: number, more: Partial<Spawn> = {}) => spawns.push({ kind: 'shade', x, y: 0, range, ...more }) - 1;
const walk = (kind: Spawn['kind'], x: number, range: number) => { spawns.push({ kind, x, y: 0, range }); };
/** A clipped wall across the path with a gate in it, tied to the toes of shadow `held`; `x` is where the gate stands. */
const gate = (x: number, held: number) => { ground(x - 0.6, x + 1, 5.6, 5.6 - DOOR); solids.push({ kind: 'hatch', x, y: 0, w: 0.4, h: DOOR, held }); };
/** How high the opening in a clipped wall is, and the one in the first bush. */
const DOOR = 2.7, ARCH = 1.8;

ground(-14, -12, 12, 21);
// 1. The bridge. Under it, where it cannot touch him, a shadow shows all it can do; then a flower puts it out like a candle.
ground(-12, 2.5, 2.4, 11.4); leaf(2.5, 11.5, 2.4); ground(2.5, 167.2, 0, 9); ground(11.5, 12.7, 1.2, 1.2); shade(7, 4);
// 2. The bush in the gap: its toes are in the only way through, and the gate behind them is open for whoever simply runs on.
const first = shade(30, 5); ground(28.5, 31.5, 6.4, 6.4 - ARCH); gate(35, first);
// 3. Two at the feet of blocks. The second block is hollow, and an Old Flame lies at the very end of that shadow's reach.
shade(50, 5); ground(51.2, 54.8, 2.2, 2.2); walk('squint', 60.6, 1.1); ground(63.4, 70, 2.3, 0.55); ground(63.4, 64.2, 1.75, 1.75); shade(71, 6);
// 4. After the dry fountain, a reach that travels. Those who doze behind it are never in it.
shade(106, 6, { cart: [4, 8] }); walk('peep', 121, 0.8); walk('peep', 123.5, 0.8); walk('peep', 126, 0.8);
// 5. The first gate that asks for a moment's standing still.
gate(149, shade(138, 8)); walk('squint', 156, 1.2); walk('squint', 158.8, 1.2);
// 6. White gravel, and a stair down behind the last hedge: the sunken garden. Whoever jumps the stairwell walks on above it.
ground(166, 167.2, 1.2, 1.2); [-1.1, -2.2, -3.3, -4.4].forEach((y, i) => { ground(167.2 + i * 1.2, 168.4 + i * 1.2, y, 9); ground(187.6 - i * 1.2, 188.8 - i * 1.2, y, 9); });
ground(172, 184, -5.5, 5); ground(171.2, 184.4, 0, 0.8); ground(188.8, 256, 0, 9);
// 7. Two that overlap, and the one he cannot do without.
shade(203, 6); shade(213.5, 6); gate(243.6, shade(231, 9)); ground(256, 258, 12, 21);

const pts = (a: [number, number][]) => a.map(([x, y]) => ({ x, y })) as Pt[];
export const toes: LevelData = {
  id: 'toes', name: 'The Garden of Short Shadows', line: 'At noon a shadow is kept short. Mind the end of it.', world: 2, dashFromStart: true, pool: 8,
  start: { x: -3, y: 2.4 }, floor: -8, solids,
  blooms: pts([[14.6, 0], [81, 0], [118.4, 0], [175, -5.5], [189.4, 0]]), posts: pts([[20, 0], [88.5, 0], [163, 0]]),
  motes: [
    ...line(4, 10, 3.3, 3), ...line(9, 5, 0.8, 3),
    // Sparks over the toes, here and at every later pair or gate: this is where to stand. Under the bush they hang low.
    ...line(29.3, 30.7, 0.9, 3), ...line(37.5, 41.5, 0.9, 3), ...pts([[49.4, 1.3], [51.1, 2.9], [53, 3.1]]), ...arc(55.4, 58, 2.6, 0.6, 2), ...pts([[67, 3.2], [69.2, 3.2]]),
    // Where the water used to be.
    ...arc(79.6, 83.8, 1.2, 1.7, 5),
    ...line(94, 118, 0.9, 5), ...arc(121, 126, 1.6, 0.7, 3), ...line(137.3, 138.7, 1.5, 3), ...line(143, 147, 0.9, 2), ...arc(155, 160, 1.6, 0.7, 3),
    ...pts([[169.2, 1.6], [170.4, -2], [172.6, -4.4]]), ...line(179.4, 182.6, -4.6, 3), ...pts([[186.6, 1.6]]), ...line(194, 197, 0.9, 2), ...line(202.3, 203.7, 1.5, 3), ...line(212.8, 214.2, 1.5, 3), ...line(230.3, 231.7, 1.5, 3), ...line(235, 241, 0.9, 3),
  ],
  relics: pts([[65, 0.8], [177.6, -3.2], [208.7, 3.7]]), drums: [], thorns: [], dash: null, waters: [], bubbles: [], winds: [],
  goal: { x: 248.6, y: 0 }, spawns, /** each has a shadow in its way, and a row of walkers behind that */ tumbles: [{ x: 93, y: 0 }, { x: 131.5, y: 0 }],
  signs: [
    { x: 12.9, y: 0, text: 'No light, no shadow.' },
    { x: 24, y: 0, text: 'Mind its toes. No, do not. Stand on them.' },
    { x: 43, y: 0, text: 'It can only reach where the hedge is dark.' },
    { x: 90.6, y: 0, text: 'A lamp asleep. Dash, and it goes ahead of you.' },
    { x: 128.5, y: 0, text: 'That gate is a long way off. Stand a little longer, or send a light.' },
    { x: 218, y: 0, text: 'This one has waited for evening the longest. Hold it, then run.' },
  ],
};
