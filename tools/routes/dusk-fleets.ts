import { at, awake, into, landed, near, past, relic, vane, win, type Way } from './dusk-ways';
/** The coal barges and the night balloons. */
export const WAYS: Record<string, () => Way[]> = {
  barges: () => [awake(0), awake(1), awake(2), at('coal', 45.4, 4.4, 1.6), relic(0), awake(3), near('dive', 62, -3.6, 2), near('under', 74, -4.4, 2), relic(1), near('up', 95, -1.6, 1.4), awake(6), at('hatch', 107.2, 2.6, 1.4), at('hatch 2', 113.2, 4.2, 1.4), relic(2), awake(7), awake(8), past(158, 2.6, 2), awake(9), into(0), awake(10), landed(2), landed(1), landed(0), awake(11), win()],
  balloons: () => [awake(0), awake(1), awake(2), awake(3), at('l1', 55.6, 3.8, 1.6), relic(0), awake(4), at('p1', 71.6, 3.6, 1), relic(1), awake(5), vane(0, 103, 5.2, 4), awake(6), at('l2', 114.2, 8.4, 1.8), relic(2), awake(7), awake(8), awake(9), into(0), awake(10), landed(2), landed(1), landed(0), awake(11), win()],
};
