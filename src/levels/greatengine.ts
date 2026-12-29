import type { LevelData } from '../level';
import { duskKit, hotfoot, none8, pts, rocket, way } from './dusk-kit';
import { arc, line } from './kit';

// World 8, S. One engine, as long as the night. Over its wheels, through its gun deck or along the roof of it, under the caps, up the pistons, and along its crown to the hatch. There is no ground any more.
const { solids, ash, iron, leaf, ferry, gear, pipe, hang } = { ...duskKit(), gear: (cx: number, cy: number, r: number, n: number, w: number, period: number) => { for (let i = 0; i < n; i++) solids.push({ kind: 'gear', x: cx - w / 2, y: cy - 0.35, w, h: 0.35, mx: r, my: r, period, phase: i / n }); } };
const gun = (x: number, y: number, dir: 1 | -1, range: number, every = 3, phase = 0) => ({ kind: 'gun' as const, x, y, way: dir, range, every, phase }), cap = (x: number, floor: number) => ({ kind: 'press' as const, x, y: 11.4, range: 1.8, over: 11.3 - floor }), jet = (x: number, y: number, over: number, phase = 0) => ({ kind: 'jet' as const, x, y, range: 0, down: true as const, over, every: 3, phase }), hatch = (x: number, y: number) => ({ kind: 'tosser' as const, x, y, range: 0 });
ash(-14, 10, 0);
// 1. The bow, and the two great wheels.
iron(12.5, 27, 1, 5); iron(20, 23, 3, 2); gear(34, 2.4, 3.8, 4, 3, 9); gear(46, 3.6, 3.8, 4, 3, 9);
// 2. The gun deck: along inside, under the flames, or on the roof, against the rockets. The roof has a hole.
iron(53, 106, 4, 8); leaf(66.4, 69.6, 6.8); iron(71, 89, 9.6, 1.4); iron(93, 101, 9.6, 1.4); iron(80.4, 83, 5.8, 1.8); iron(96, 98.4, 5.8, 1.8); iron(103, 106, 6.2, 2.2);
// 3. The caps, each over its own step.
iron(109, 117.4, 5, 9); iron(117.4, 124, 6.6, 11); iron(124, 134, 5, 9); iron(110, 132, 13.6, 2.2);
// 4. The pistons.
ferry(136.4, 4.8, 4, 0, 2.4, 4.4); ferry(142.8, 6.8, 4, 0, 2.4, 4.4, 0.5);
// 5. The crown: three turrets, and the hatch.
iron(149.4, 196, 9, 14); iron(156, 159, 11, 2); iron(165, 168, 11.2, 2.2); leaf(170, 173, 13.4); iron(176, 179, 11, 2);
pipe(192, 9, 1.8); iron(196, 200, 20, 20); iron(200, 250, 0, 5); iron(200, 250, 19, 3); hang(204, 9, 7); iron(247, 253, 19, 24);
export const greatengine: LevelData = {
  ...none8(), id: 'greatengine', name: 'The Great Snuffer', line: 'The biggest one. It was built for one lamp only.', start: { x: 0, y: 0 }, solids, floor: -6, sweep: { x0: 5, x1: 196, speed: 2.4 },
  pipes: [way([192, 10.8, 'u'], [204, 9, 'd'], true)],
  blooms: pts([[5, 0], [16, 1], [25, 1], [55, 4], [73.4, 4], [91, 4], [111, 5], [122.6, 6.6], [132.8, 5], [152, 9], [170.4, 9], [186, 9], [207.4, 0], [242, 0]]), posts: pts([[14.4, 1], [56.4, 4], [101, 4], [133.2, 5], [153.4, 9], [187.4, 9], [208.6, 0]]),
  motes: [...line(17, 19, 2.2, 2), ...arc(30, 50, 6.8, 1.2, 6), ...line(60, 64, 5.2, 3), ...line(68, 68, 8, 1), ...line(74, 78, 10.8, 3), ...line(91, 91, 8, 2), ...line(114, 116, 6.2, 2), ...line(127, 131, 6.2, 3), ...line(138.4, 138.4, 9.4, 1), ...line(144.8, 144.8, 11.4, 1), ...line(161, 163, 10.2, 2), ...line(180.6, 184, 10.2, 3)],
  relics: pts([[85, 12.4], [97.2, 7.4], [171.5, 16]]), goal: { x: 245.6, y: 0 },
  spawns: [
    gun(19.7, 2, -1, 7), hatch(21.8, 3), gun(52.7, 2.6, -1, 13, 3.4), { kind: 'mole', x: 62.6, y: 4, range: 2 },
    jet(76.4, 8.2, 4.1), gun(80.1, 4.9, -1, 7, 3, 0.4), jet(86, 8.2, 4.1, 0.5), hotfoot(90, 4, 3), rocket(88.4, 10.5, -1, 14, 4), jet(94.4, 8.2, 4.1, 0.2), gun(102.7, 4.9, -1, 4, 3, 0.7), hatch(104.6, 6.2),
    cap(114, 5), cap(120, 6.6), cap(128, 5), { kind: 'mole', x: 131, y: 5, range: 1.2 }, jet(141.6, 13.4, 7),
    rocket(155.7, 10, -1, 14, 4), hatch(157.6, 11), gun(164.7, 10.2, -1, 5, 3, 0.2), gun(168.3, 10.2, 1, 7, 3, 0.7), gun(175.7, 10, -1, 7, 3, 0.2), hatch(177.6, 11), { kind: 'mole', x: 183.4, y: 9, range: 2 },
  ],
  signs: [{ x: 7, y: 0, text: 'He built this one to put out the moon. It was too short, by a little.' }, { x: 64.6, y: 4, text: 'Inside it is hot. On the roof they shoot. There is a hole in the roof.' }, { x: 189, y: 9, text: 'The engine driver is asleep. At least somebody.' }, { x: 210, y: 0, text: 'Old Starch has caught the wind again. Three landings, and mind your head.' }],
  boss: { who: 'starch', x0: 214, x1: 234, y: 0, lamps: [] }, starch: 'flies',
};
