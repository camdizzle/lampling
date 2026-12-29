import { awake, win, type Way } from './dusk-ways';
export const WAYS: Record<string, () => Way[]> = {
  engines: () => [awake(0), awake(1), win()],
  greatengine: () => [awake(0), awake(1), win()],
};
