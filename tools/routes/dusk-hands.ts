import { at, awake, past, relic, win, type Way } from './dusk-ways';
/** The three hands. The numbers are places in the levels, by what stands there. */
export const WAYS: Record<string, () => Way[]> = {
  grasp: () => [awake(0), awake(1), awake(2), relic(0), past(44.6, 1, 0.8), awake(3), awake(4), relic(1), awake(5), awake(6), relic(2), win()],
  grope: () => [awake(0), awake(1), at('tip 2', 25.7, 0.8), { ...relic(0), steps: 400 }, at('back', 25.7, 0.8, 1.6), awake(2), relic(1), awake(3), at('tip', 60.5, 2.8), awake(4), relic(2), awake(5), awake(6), win()],
  clutch: () => [awake(0), awake(1), awake(2), relic(0), awake(3), awake(4), relic(1), awake(5), relic(2), awake(6), win()],
};
