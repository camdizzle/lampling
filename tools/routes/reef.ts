import { at, awake, fan, near, post, relic, win, type Way } from './ways';

export const route = (): Way[] => [
  awake(0), fan('fan 1', 12.5, 2.6, 1.6), fan('fan 2', 17.5, 5, 1.6), awake(1), near('shoal 1', 43.5, 8.6, 1.5), relic(0), near('shoal 1 again', 43.5, 8.6, 1.5), fan('fan 3', 48.7, 7.6, 1.5), fan('fan 4', 53.7, 8.4, 1.5), post(0),
  awake(2), fan('back 1', 70.5, 10.8, 1.7), fan('back 2', 66.5, 13, 1.5), awake(3), fan('wall 1', 78.9, 10.8, 1.7), fan('wall 2', 82.7, 13.2, 1.7), post(1),
  at('shell turn 1', 97.6, 10, 1.2), at('shell turn 2', 96.6, 5, 1.2), awake(4), near('shoal 2', 92.5, 7.4, 1.4), at('shell turn 2 again', 98, 5, 1.8), near('shoal 3', 101.9, 17.4, 1.6),
  awake(5), fan('wave 1', 115.3, 17.4, 1.5), fan('wave 2', 120.7, 17.8, 1.5), post(2), awake(6), fan('wave 3', 134.4, 17.6, 1.4), fan('wave 4', 139.6, 18.2, 1.4), awake(7),
  near('shoal 4', 140.5, 21.5, 1.6), fan('back over 1', 134.4, 22.8, 1.9), fan('back over 2', 128.9, 24.4, 1.5), fan('back over 3', 122, 25.4, 1.5), post(3), awake(8),
  fan('under the gap', 118, 13.4, 1.9), fan('under the islet', 127, 12.4, 2.2), relic(1), fan('out of the hollow', 122.8, 14.6, 1.4), at('first islet again', 127, 17, 2), fan('wave 3 again', 134.4, 17.6, 1.4), near('shoal 4 again', 140.5, 21.5, 1.6), fan('back over 1 again', 134.4, 22.8, 1.9), fan('back over 2 again', 128.9, 24.4, 1.5), fan('back over 3 again', 122, 25.4, 1.5),
  ...[28, 28.4, 28, 27.2, 26].map((y, i) => fan(`high wave ${i + 1}`, 121.5 + i * 6.3, y, 1.5)), post(4), awake(13), fan('high wave 6', 159.3, 23, 1.5), post(5),
  awake(9), at('antler foot', 189, 19.8, 1.4), relic(2), at('out of the cave', 194, 19.8, 1.6), fan('antler 1', 192, 22.2, 1.6), fan('antler 2', 197, 24.6, 1.6), post(6), awake(10),
  fan('branch road', 196.5, 26.6, 1.5), fan('end of the road', 187, 26.6, 1), at('the leap', 178.4, 27.6, 2), awake(11), near('shoal 5', 172.5, 34.6, 1.6),
  fan('crown 1', 177.6, 35, 1.5), fan('crown 2', 182.7, 35.8, 1.5), fan('crown 3', 188.3, 36, 1.5), awake(12), fan('bell 1', 202.9, 37.8, 1.5), fan('bell 2', 198.9, 39.6, 1.5), win(),
];
