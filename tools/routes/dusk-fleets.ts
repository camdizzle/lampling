import { awake, win, type Way } from './dusk-ways';
export const WAYS: Record<string, () => Way[]> = {
  barges: () => [awake(0), awake(1), win()],
  balloons: () => [awake(0), awake(1), win()],
};
