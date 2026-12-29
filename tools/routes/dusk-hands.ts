import { awake, win, type Way } from './dusk-ways';
export const WAYS: Record<string, () => Way[]> = {
  grasp: () => [awake(0), awake(1), win()],
  grope: () => [awake(0), awake(1), win()],
  clutch: () => [awake(0), awake(1), win()],
};
