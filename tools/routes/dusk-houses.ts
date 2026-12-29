import { awake, win, type Way } from './dusk-ways';
export const WAYS: Record<string, () => Way[]> = {
  halves: () => [awake(0), awake(1), win()],
};
