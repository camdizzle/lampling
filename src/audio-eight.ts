/** STUB: see the brief. */
import type { Land } from './audio-land';
import type { Kit } from './audio-noon-fx';
import type { Want } from './audio-synth';
import { LANDS_SEVEN, PIPED_SOUNDS, pipedEffect } from './audio-seven';
export const duskEffect = (k: Kit, type: string, t: number, n: number, i: number, far: number) => pipedEffect(k, type, t, n, i, far);
export const DUSK_SOUNDS: readonly Want[] = PIPED_SOUNDS;
export const LANDS_EIGHT: Record<string, Land> = Object.fromEntries(['engines', 'barges', 'grasp', 'grope', 'clutch', 'balloons', 'ashes', 'quicksoot', 'halves', 'greatengine', 'darkhouse', 'douse'].map(id => [id, LANDS_SEVEN.bright]));
