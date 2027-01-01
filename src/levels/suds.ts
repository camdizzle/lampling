import type { LevelData } from '../level';
import { airyKit, draught, none5, pts } from './airy-kit';
import { arc, line } from './kit';

// World 5, 5. Rafts of soapsuds: they bear him for a moment. Whoever keeps going never learns what happens then.
const { solids, leaf, cloud, suds } = airyKit();
cloud(-14, 16, 0, 4);
// 1. Three, with a cloud after them.
suds(18.6, 0); suds(21.4, 0); suds(24.2, 0); cloud(26.6, 36, 0, 3);
// 2. A long row, then a stair of them.
for (let i = 0; i < 6; i++) suds(38.6 + i * 2.7, 0.2); cloud(54.6, 62, 0.4, 3); suds(65, 1.6); suds(68.8, 3.4); suds(72.6, 5.2); suds(76.4, 7, 2.8); cloud(79, 94, 8, 3);
// 3. Single ones over nothing, with company.
suds(97.2, 8, 2.6); suds(102, 8.6, 2.6); suds(106.8, 8, 2.6); suds(111.6, 8.6, 2.6); cloud(114.4, 126, 8, 3);
// 4. Under the cloud: a raft, a gust, and what is hidden there.
leaf(116, 123.6, 2.4); suds(112.6, 3.2, 2.8, 1.2);
// 5. Two rows, one above the other.
for (let i = 0; i < 7; i++) suds(129 + i * 3.4, 7.6 - i * 0.3); suds(133, 11); suds(137.6, 12.2); suds(142.2, 12.2); cloud(151.6, 162, 5.6, 3);
// 6. The last run: small ones, further apart.
suds(165, 5.6, 2); suds(169.6, 6.2, 2); suds(174.2, 5.6, 2); suds(178.8, 6.2, 2); leaf(181.6, 185.6, 6.4); suds(188, 5.4, 2); suds(192.4, 4.2, 2); cloud(195, 230, 3, 4);
const place: LevelData = {
  ...none5(), id: 'suds', name: 'The Soapsuds', line: 'Do not stop to look at the colours.', start: { x: 0, y: 0 }, solids, winds: [draught(126.2, -4, 2.2, 15, 11)],
  blooms: pts([[6, 0], [30, 0], [58, 0.4], [87, 8], [120.5, 8], [156, 5.6], [183.3, 6.4], [203, 3], [211, 3]]), posts: pts([[34, 0], [60, 0.4], [91.6, 8], [117, 8], [159.6, 5.6], [184.8, 6.4]]),
  motes: [...line(18.6, 24.2, 1.4, 3), ...line(38.6, 52.1, 1.6, 6), ...arc(65, 76.4, 6.4, 0.6, 4).map((m, i) => ({ x: m.x, y: 3 + i * 1.8 })), ...arc(97, 112, 10, 0.8, 6), ...line(118, 121, 3.6, 2), ...line(129, 149, 9.4, 7), ...line(134, 142, 13.6, 3), ...arc(165, 179, 7.6, 0.8, 5)],
  relics: pts([[119.5, 3.8], [142.2, 14], [190, 9]]), goal: { x: 220, y: 3 },
  spawns: [
    { kind: 'snuffer', x: 32, y: 0, range: 2 }, { kind: 'moth', x: 45.4, y: 3.4, range: 2.4 }, { kind: 'kitefish', x: 70.6, y: 7.6, range: 1.2 }, { kind: 'moth', x: 104.4, y: 12.2, range: 2 }, { kind: 'skater', x: 83, y: 8, range: 2.4 }, { kind: 'cinder', x: 141, y: 10, range: 13 },
    { kind: 'moth', x: 172, y: 8.6, range: 1.6 }, { kind: 'kitefish', x: 190.2, y: 7, range: 1 }, { kind: 'snuffer', x: 207.6, y: 3, range: 2 },
    { kind: 'puffer', x: 31, y: 4.8, range: 3 }, { kind: 'puffer', x: 83.4, y: 12.4, range: 2 }, { kind: 'puffer', x: 154.6, y: 10, range: 1.6 },
  ],
  signs: [{ x: 13.6, y: 0, text: 'It bears you for one breath. If you hop off in time, it forgets you were there.' }, { x: 124.6, y: 8, text: 'Somebody left a kite burning.' }],
};
export { place as suds };
