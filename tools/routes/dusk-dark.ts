import { awake, win, type Way } from './dusk-ways';
export const WAYS: Record<string, () => Way[]> = {
  darkhouse: () => [awake(0), awake(1), win()],
};
