import { awake, win, type Way } from './dusk-ways';
export const WAYS: Record<string, () => Way[]> = {
  ashes: () => [awake(0), awake(1), win()],
  quicksoot: () => [awake(0), awake(1), win()],
};
