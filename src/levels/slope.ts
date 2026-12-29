import type { LevelData } from '../level';
import { coldKit, frozen, none6, pts } from './cold-kit';
import { arc, line } from './kit';

// World 6, 7. Down the long hill and up the other side, and the picture goes with the toboggans. The ice is thin, and two stars come along.
const { solids, snow, ice, sheet, thin, frost, cloud } = coldKit(), up: [number, number][] = [[10, 22], [34, 22], [100, 4], [118, 4], [176, 18], [190, 18]];
const h = (x: number) => { let i = 1; while (i < up.length - 1 && up[i][0] < x) i++; const [a, b] = [up[i - 1], up[i]]; return a[1] + (b[1] - a[1]) * Math.max(0, Math.min(1, (x - a[0]) / (b[0] - a[0]))); };
snow(-14, 22, 24, 5);
// 1. Down, on whatever bears.
ice(24.5, 34, 23, 2); thin(37, 22.4); thin(40.6, 21.4); thin(44.2, 20.4); ice(47, 56, 19, 2); const a = frost(51, 19); thin(58.6, 18.4); thin(62.2, 17); sheet(65, 70, 15.6); thin(72.6, 14.6); thin(76.2, 13.2); ice(79, 88, 12, 2); thin(90.8, 11); sheet(93.6, 98, 9.6); thin(100.4, 8.4);
// 2. The bottom of it.
snow(103, 122, 6.6, 6); const b = frost(107, 6.6), c = frost(109, 6.6); thin(124.6, 7.4); thin(128.4, 8.6);
// 3. Up again.
sheet(131, 136, 10); thin(138.6, 11.2); thin(142.4, 12.6); ice(145, 154, 14, 2); const d = frost(149, 14, 2, 2.2); thin(156.6, 15, 3); thin(160.4, 16.2, 3); sheet(163, 168, 17.6); thin(170.6, 18.6, 3); thin(174.4, 19.8, 3); cloud(177, 184, 21, 2.4); thin(186.8, 21.2, 2.8); thin(190.6, 21.2, 2.8); snow(193.6, 232, 21, 5);
export const slope: LevelData = {
  ...none6(), id: 'slope', name: 'The Long Slide', line: 'Down is quick. Up is quick too, today.', start: { x: 0, y: 24 }, solids, floor: -4, sweep: { x0: 10, x1: 212, speed: 2.5, up }, floors: Array.from({ length: 38 }, (_, i) => ({ x0: 22 + i * 5, x1: 27 + i * 5, y: Math.min(h(22 + i * 5 - 20), h(27 + i * 5)) - 3 })),
  blooms: pts([[5, 24], [31, 23], [54.6, 19], [67.5, 15.6], [85.5, 12], [114, 6.6], [133.5, 10], [152.6, 14], [165.5, 17.6], [181, 21], [197, 21], [211, 21]]), posts: pts([[14, 24], [49, 19], [81.6, 12], [105, 6.6], [147, 14], [195, 21]]),
  motes: [...line(9, 20, 25, 4), ...frozen(solids, a, b, c, d), ...line(37, 44.2, 24, 3).map((m, i) => ({ x: m.x, y: 24 - i })), ...line(58.6, 62.2, 19.6, 2), ...line(72.6, 76.2, 16, 2), ...arc(90, 101, 12.4, 0.6, 4), ...arc(124.6, 142.4, 11, 2, 6).map((m, i) => ({ x: m.x, y: 9.4 + i * 1.1 })), ...line(156.6, 174.4, 0, 5).map((m, i) => ({ x: m.x, y: 17 + i * 1.2 })), ...line(200, 208, 22, 4)],
  relics: pts([[58.6, 22], [116.6, 10], [188.7, 25]]), goal: { x: 222, y: 21 },
  spawns: [{ kind: 'snuffer', x: 28, y: 23, range: 2 }, { kind: 'cinder', x: 66, y: 22, range: 30 }, { kind: 'snuffer', x: 118.6, y: 6.6, range: 2 }, { kind: 'cinder', x: 148, y: 18, range: 20 }, { kind: 'moth', x: 188.6, y: 24.6, range: 0.8 }, { kind: 'snuffer', x: 204, y: 21, range: 3 }],
  signs: [{ x: 8, y: 24, text: 'The hill leaves now. Thin ice bears you for one breath.' }, { x: 104.2 + 7.6, y: 6.6, text: 'Halfway. The rest is up, which makes no sense to anybody.' }],
};
