import { awake, into, landed, past, pull, relic, win, type Way } from './dusk-ways';
/** The good way through the house, with the detours into the wrong rooms for the old flames. */
export const WAYS: Record<string, () => Way[]> = {
  halves: () => [awake(0), awake(1), into(0), awake(2), past(19, 0, 1), awake(3), into(1), awake(4), past(49, 0, 0.9), relic(0), awake(7), into(3), into(2, 1), into(2), awake(5), awake(6), into(4), awake(8), relic(1), past(83, 20, 2.4), into(5), awake(9), pull(0), into(6), awake(10), into(8), awake(11), into(9), awake(12), past(134.6, 20, 1.2), relic(2), into(10), awake(13), into(12), awake(14), landed(2), landed(1), landed(0), awake(15), win()],
};
