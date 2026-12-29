import { at, awake, into, light, past, relic, win, type Way } from './dusk-ways';
/** The two long roads of World 8. */
export const WAYS: Record<string, () => Way[]> = {
  ashes: () => [awake(0), awake(1), awake(2), awake(3), awake(4), at('l1', 75.6, 6.2), at('shelf', 82, 8.2), relic(0), past(110, 1, 1.6), awake(7), into(0), awake(8), relic(1), awake(9), awake(10), into(1), past(166, 0, 1.6), awake(13), light(0), relic(2), awake(14), awake(15), at('p1', 211.4, 0.6), at('p2', 215, 1.2), awake(16), win()],
  quicksoot: () => [awake(0), awake(1), awake(2), awake(3), relic(0), awake(4), awake(5), awake(6), into(0), awake(7), awake(8), relic(1), awake(9), into(2), awake(12), awake(13), relic(2), awake(14), awake(15), win()],
};
