import { arc, kit, line } from './kit';
import type { LevelData, Pt, Spawn } from '../level';

const { solids, ground, crumble, ferry, gear, shutter } = kit();
const TICK = 3.2;

// 1. The first wheel: over solid floor, so nothing can go wrong. Then the same wheel over a drop.
ground(-14, 21.2, 0, 5); gear(16.4, 3.7, 3, 4, 2.6, 11);
ground(21.2, 32, 5, 10); gear(37.2, 5, 3.2, 4, 2.4, -11); ground(35.9, 38.5, -0.6, 1.2);
ground(42.4, 51, 5, 6);
// 2. Flaps: first over a shallow pit, then over nothing, then a long jump that needs the dash.
ground(51, 61, 3, 4); shutter(52.6, 55.2, 5.3, TICK, 0.62); shutter(57, 59.6, 6.4, TICK, 0.66, -0.3);
ground(61, 69, 8, 9);
shutter(70.8, 73.3, 8, TICK, 0.62); shutter(75.1, 77.6, 9, TICK, 0.62, -0.25); shutter(79.4, 82, 10, TICK, 0.66, -0.5);
ground(90.8, 99, 9, 6);
// 3. The great wheel, and a nest for whoever stays on it past the top.
gear(105.8, 15.2, 5.6, 6, 2.4, 16); ground(93.6, 98.4, 20.6, 1.2);
ground(113.6, 122, 17.6, 5);
// 4. Counterweights: one up, one down.
ferry(123.5, 14, 2.6, 0, 7.6, 7); ferry(128.4, 14, 2.6, 0, 7.6, 7, 0.5);
ground(132.8, 142.6, 24, 1.4);
// 5. Down the broken stair.
crumble(144.3, 146.6, 21.6); ground(148.3, 150.6, 19.2, 1.2); shutter(152.2, 154.8, 17, TICK, 0.66, 0.2);
ground(142.8, 146, 15.4, 1.2); ground(157, 165.2, 14.5, 6);
// 6. Everything at once, then the bell chamber.
gear(170.7, 18.2, 3.5, 3, 2.2, 9); shutter(177.8, 180.4, 20.8, TICK, 0.62);
ground(183.4, 211, 22, 6); ground(211, 212, 26, 10);
// Behind the broken stair: the block it hangs from is hollow. Its side is only painted on (`hook.cover`). Last, so that everything else keeps its number.
ground(132.8, 142.6, 19.6, 0.6); ground(132.8, 133.6, 22.6, 3);

const pts = (a: [number, number][]) => a.map(([x, y]) => ({ x, y })) as Pt[];
export const nest: LevelData = {
  id: 'nest', name: 'The Clockwork Nest', line: 'Something up here is keeping time.', dashFromStart: true,
  start: { x: 0, y: 0 }, floor: -8, solids,
  blooms: pts([[7, 0], [-9.4, 0], [24.5, 5], [44.6, 5], [56, 3], [67, 8], [97.6, 9], [94.6, 20.6], [120.4, 17.6], [140.8, 24], [144, 15.4], [163.6, 14.5], [184.6, 22]]),
  posts: pts([[30.4, 5], [49.6, 5], [63, 8], [93, 9], [115.4, 17.6], [134.8, 24], [158.8, 14.5], [186.4, 22]]),
  motes: [
    ...line(10, 12.4, 0.8, 3), ...arc(16.6, 21, 5.6, 1.6, 4), ...line(26, 29, 5.8, 3), ...arc(33.6, 40.8, 6.4, 3, 6), ...line(37.2, 37.2, 1.6, 1),
    ...line(50, 50, 5.8, 1), ...line(53.2, 54.6, 6.2, 2), ...line(57.6, 59, 7.3, 2), ...arc(60, 62, 8.8, 0.6, 2),
    ...arc(69.4, 74.6, 9, 1.4, 4), ...arc(75.6, 80, 10.2, 1.3, 4), ...arc(82.4, 91.4, 11.4, 1.9, 7),
    ...line(101, 101, 11.6, 1), ...pts([[105.8, 10.6], [109.6, 12], [111.4, 15.4], [109.8, 20.2], [105.8, 22], [101.8, 21.4]]), ...line(96, 97.4, 21.5, 2),
    ...line(117.4, 119, 18.4, 2), ...line(124.8, 124.8, 20, 1), ...line(129.7, 129.7, 19, 1), ...line(129.7, 129.7, 21.4, 1), ...line(129.7, 129.7, 23.8, 1),
    ...line(136.6, 139, 24.8, 3), ...line(145.4, 145.4, 22.6, 1), ...line(149.4, 149.4, 20.2, 1), ...line(153.5, 153.5, 18, 1), ...line(155.8, 155.8, 16.4, 1),
    ...line(160.6, 162, 15.3, 2), ...pts([[170.7, 15.6], [174.6, 18.8], [176.4, 22.4], [179.1, 21.8], [181.9, 23.6]]),
  ],
  relics: pts([[37.2, 0.3], [95.9, 21.5], [143.1, 16.3]]),
  drums: [], thorns: [], dash: null, waters: [], bubbles: [], winds: [],
  hook: { x: 135.2, y: 20.9, cover: { x: 132.8, y: 19, w: 9.8, h: 5 } },
  goal: { x: 199, y: 22 }, boss: { x0: 188, x1: 210, y: 22, lamps: pts([[190, 22], [199, 22], [208, 22]]) },
  spawns: [
    { kind: 'snuffer', x: 27.6, y: 5, range: 1.8 }, { kind: 'moth', x: 37.2, y: 11, range: 1.4 }, { kind: 'ticker', x: 46.8, y: 5, range: 1.2 },
    { kind: 'ticker', x: 66, y: 8, range: 1.7 }, { kind: 'moth', x: 86.4, y: 9.4, range: 1.6 }, { kind: 'snuffer', x: 95.6, y: 9, range: 1.6 },
    { kind: 'moth', x: 105.8, y: 15.2, range: 2.2 }, { kind: 'ticker', x: 118.4, y: 17.6, range: 2 },
    { kind: 'ticker', x: 138.4, y: 24, range: 2.6 }, { kind: 'moth', x: 151.6, y: 22, range: 1.4 }, { kind: 'snuffer', x: 161.4, y: 14.5, range: 1.6 },
    { kind: 'moth', x: 170.7, y: 18.2, range: 1.2 },
  ] as Spawn[],
  signs: [
    { x: 11, y: 0, text: 'The wheels never stop. Step on, ride up, step off.' },
    { x: 39.2, y: 6, text: 'Tickers wind their own keys, then sprint. Land on one while it winds.' },
    { x: 51.2, y: 5, text: 'Flaps rattle before they fold. Go when they come back.' },
    { x: 77, y: 9, text: 'Long gap after the next flap. Jump, then dash at the very top.' },
    { x: 121, y: 17.6, text: 'One weight goes up, the other comes down. Change over as they pass.' },
    { x: 185.4, y: 22, text: 'She is only cold. Wait until she lands, then dash into her with your flame.' },
  ],
};
