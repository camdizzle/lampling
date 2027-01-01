import type { LevelData } from '../level';
import { duskKit, leaper, none8, pts, rocket, way } from './dusk-kit';
import { arc, line } from './kit';

// World 8, N. Five coal barges on black water, one behind the other, all going the same way and nobody at the tiller. The water is as good a road as the decks: he can swim under every one of them but the last, which has run aground.
const { solids, ash, hull, leaf, ferry, iron, brick, pipe, hang } = duskKit(), deck = (x0: number, x1: number, top: number) => hull(x0, x1, top, top + 3.4);
const gun = (x: number, y: number, way: 1 | -1, range: number, every = 3.2, phase = 0) => ({ kind: 'gun' as const, x, y, way, range, every, phase });
ash(-14, 11, 0, 14); ash(11, 180, -8, 6);
// 1. The small one, with one gun.
deck(14, 31, 0.6); deck(22, 25, 2.6);
// 2. The heap of coal amidships, and the rocket behind it.
deck(35.4, 40, 0.6); deck(40, 51, 2.4); deck(43.4, 47.4, 4.4); hull(49.8, 51, 4.4, 2); deck(51, 57, 0.6); ferry(59, 0, 3.8, 0, 0.9, 3.6);
// 3. The battery: three guns, one above the other, and a gallery over them.
deck(65, 71, 0.6); deck(71, 78, 2.4); deck(78, 81.4, 5.6); deck(81.4, 93, 1.4); leaf(72.4, 76.4, 5.2); leaf(84, 88, 4.4);
// 4. The one that is full of water. What is left of her: bow, stern, and the boards of her hatch.
deck(97, 103.4, 0.6); leaf(105.4, 109, 2.6); leaf(111.4, 115, 4.2); leaf(117, 120.4, 2.6); deck(122.4, 130, 0.6);
// 5. Lighters on a rope, then the flagship, aground.
ferry(132.6, 0, 3.6, 0, 1, 3.4); ferry(138.8, 0.4, 3.6, 0, 1, 3.4, 0.5); ferry(145, 0, 3.6, 0, 1, 3.4);
hull(151, 180, 0.6, 8.6); hull(156, 171, 2.6, 2); hull(161, 164.4, 5, 2.4); leaf(155, 158.6, 5.4);
// 6. The way down, and the keeper's cabin.
pipe(176, 0.6, 1.8); iron(180, 184, 14, 22); brick(184, 236, 0, 5); brick(184, 236, 16, 3); hang(188, 9, 4); brick(232, 240, 16, 20);
export const barges: LevelData = {
  ...none8(), id: 'barges', name: 'The Coal Barges', line: 'A whole harbour of dark, going somewhere.', start: { x: 0, y: 0 }, solids, floor: -14,
  waters: [{ x: 11, y: -8, w: 169, h: 7 }], sweep: { x0: 5, x1: 180, speed: 2.4, up: [[0, 0], [5, 0], [16, -4.8], [190, -4.8]] },
  pipes: [way([176, 2.4, 'u'], [188, 9, 'd'], true)],
  blooms: pts([[5, 0], [17, 0.6], [37.4, 0.6], [54, 0.6], [68, 0.6], [86, 1.4], [100, 0.6], [126, 0.6], [153.4, 0.6], [168, 2.6], [191.4, 0], [226, 0]]), posts: pts([[8.6, 0], [55.6, 0.6], [101.6, 0.6], [154.6, 0.6], [192.6, 0]]),
  motes: [...line(18.6, 20.6, 1.8, 2), ...arc(26, 30, 3, 0.6, 3), ...line(33.2, 33.2, 2.8, 1), ...line(41.4, 42.4, 3.6, 2), ...line(42, 50, -5.6, 4), ...line(60.9, 60.9, 3, 1), ...line(73.4, 75.4, 6.4, 2), ...line(72, 84, -5.8, 4), ...line(85, 87, 5.6, 2), ...arc(107, 118.6, 4, 1.6, 4), ...line(110, 116, -3.4, 3), ...arc(134.4, 146.8, 3, 0.8, 4), ...line(156, 158, 6.6, 2), ...line(165.6, 167, 3.8, 2), ...line(171.8, 173.4, 1.8, 2)],
  relics: pts([[45.4, 7.4], [79.7, -5.2], [113.2, 7.2]]), goal: { x: 230, y: 0 },
  spawns: [
    gun(21.8, 1.7, -1, 7, 3.4), leaper(33.2, -1.4, 4.4, 0.6, 3.4), rocket(49.6, 3.5, -1, 9, 4.4), leaper(63.8, -1.4, 5, 0.6, 3.2, 0.4), gun(77.8, 3.4, -1, 11, 3.4, 0.2), gun(81.6, 2.4, 1, 10, 3.6, 0.6), gun(78, 4.9, -1, 11, 3.4, 0.7),
    { kind: 'snuffer', x: 90, y: 1.4, range: 1.6 }, leaper(95, -1.4, 5, 0.6, 3.4), leaper(110.2, -1.4, 6.4, 0.6, 3.6, 0.2), leaper(116, -1.4, 6.4, 0.6, 3.6, 0.6), { kind: 'moth', x: 113, y: -4.6, range: 1.6 }, leaper(137.5, -1.4, 5, 0.6, 3.4, 0.1), leaper(143.7, -1.4, 5, 0.6, 3.4, 0.6),
    rocket(160.8, 3.8, -1, 11, 4.4), { kind: 'tosser', x: 169.8, y: 2.6, range: 0 },
    // Squibs out of the doors of the first two.
    { kind: 'alarm', x: 25.1, y: 1.2, range: 4.6, way: 1, every: 5, phase: 0.5 }, { kind: 'alarm', x: 43.3, y: 3, range: 3, way: -1, every: 5, phase: 0.5 },
  ],
  signs: [{ x: 7, y: 0, text: 'Coal for Father Douse. He does not burn it. He only wants it dark.' }, { x: 52.4, y: 0.6, text: 'Under the barges the water is black, but nobody shoots down there.' }, { x: 173.4, y: 0.6, text: 'The cabin. Somebody is standing in it, very straight.' }, { x: 194.6, y: 0, text: 'Old Starch again. Three landings on his collar.' }],
  boss: { who: 'starch', x0: 199, x1: 219, y: 0, lamps: [] }, starch: 'walks',
};
