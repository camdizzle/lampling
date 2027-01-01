import type { LevelData } from '../level';
import { none7, pipeKit, pts, reed, sideways, way } from './pipe-kit';
import { arc, line } from './kit';

// World 7, 1. Up the case of the organ, floor by floor. In at a mouth on the right, out at a mouth on the left, one floor higher.
const { solids, brass, brick, post, pipe, hang, duct, leaf } = pipeKit();
brick(-16, 0, 37, 46); brick(30, 44, 37, 46); brick(0, 30, 0, 9);
// 1. The ground floor: an empty pipe, one with a reed in it, and then room to look at the first mouth.
duct(28.4, 0, 'l'); pipe(13, 0, 2); pipe(20.5, 0, 2.6);
// 2. The gallery, open to the floor below.
duct(1.6, 6.4, 'r'); brass(0, 10.6, 6.4); leaf(1.6, 5, 9.6); duct(1.6, 9.6, 'r'); leaf(13, 17, 8.4); leaf(19.4, 23.4, 10.4); brass(25.4, 30, 11.6); duct(28.4, 11.6, 'l');
// 3. The long rank.
brass(0, 30, 15.8); duct(1.6, 15.8, 'r'); pipe(8.4, 15.8, 1.8); pipe(14.6, 15.8, 3); pipe(21, 15.8, 5.6); duct(28.4, 15.8, 'l');
// 4. Under the roof.
brass(0, 30, 25.8); pipe(4, 25.8, 1.4); pipe(11, 25.8, 2.2); leaf(14.6, 18.6, 29.6); leaf(20.6, 25.4, 31.8); hang(23, 34.6, 0.9);
// 5. The roof.
brass(0, 30, 37, 1.5); pipe(12, 37, 1.4); post(-16, -14, 46, 9);
export const mouths: LevelData = {
  ...none7(), id: 'mouths', name: 'The First Mouth', line: 'In at one mouth, out at another. Nobody has said anything yet.', start: { x: 3, y: 0 }, solids,
  pipes: [way([28.4, 0, 'l'], [1.6, 6.4, 'r']), way([28.4, 11.6, 'l'], [1.6, 15.8, 'r']), way([28.4, 15.8, 'l'], [4, 27.2, 'u'], true), way([21, 21.4, 'u'], [4, 27.2, 'u']), way([23, 34.6, 'd'], [12, 38.4, 'u'])],
  blooms: pts([[7, 0], [25.4, 0], [7.2, 6.4], [15, 8.4], [26.6, 11.6], [4.8, 15.8], [25.4, 15.8], [7.4, 25.8], [16.6, 29.6], [7, 37], [-3, 37]]), posts: pts([[5, 6.4], [6, 15.8], [8.6, 25.8]]),
  motes: [...line(9, 10.6, 1.2, 2), ...arc(11.6, 14.4, 3.2, 0.6, 3), ...line(16.4, 18, 1.2, 2), ...line(20.5, 20.5, 4.2, 1), ...line(23.6, 26.8, 1.2, 3), ...line(14, 16, 9.7, 2), ...line(20.4, 22.4, 11.7, 2), ...line(8.4, 8.4, 19.4, 1), ...line(14.6, 14.6, 20.6, 1), ...line(17, 18.6, 17, 2), ...line(20.2, 21.8, 22.8, 2), ...line(11, 11, 29.8, 1), ...line(15.6, 17.6, 31, 2), ...line(21.4, 22.4, 33.2, 2), ...line(16, 24, 38.2, 4), ...line(-7, -1, 38.2, 3)],
  relics: pts([[3.4, 11], [27.4, 17.2], [28.4, 27.2]]), goal: { x: -10, y: 37 },
  spawns: [{ kind: 'snuffer', x: 16.8, y: 0, range: 1.4 }, reed(20.5, 2.6, 1.7, 0.5), { kind: 'moth', x: 12, y: 11, range: 2 }, reed(8.4, 17.6, 1.7, 0), reed(14.6, 18.8, 1.7, 0.45), reed(11, 28, 1.7, 0.2), { kind: 'snuffer', x: 20, y: 25.8, range: 4 }, { kind: 'moth', x: 19.6, y: 33.6, range: 1.4 }, { kind: 'snuffer', x: 20, y: 37, range: 4 },
    // Out of the mouths in the walls.
    sideways(1.6, 10.65, 1, 2, 0.3), sideways(28.4, 12.65, -1, 1.6, 0.6), sideways(28.4, 16.85, -1, 1.6, 0.1)],
  signs: [{ x: 23.4, y: 0, text: 'A mouth in the wall: walk in. It comes out again somewhere.' }, { x: 17.8, y: 15.8, text: 'A mouth that looks up: stand on it and make yourself small.' }, { x: 21.4, y: 31.8, text: 'A mouth that hangs: jump into it.' }],
};
