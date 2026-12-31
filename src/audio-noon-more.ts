/** What the creatures of sim-glint.ts sound like, and those that World 2 shares with later worlds. Notes are written in D and moved to the key of whatever is playing. */
import { coldEffect } from './audio-six';
import { duskEffect } from './audio-eight';
import { tallEffect } from './audio-four';
import type { Kit } from './audio-noon-fx';
import type { TineName, Want } from './audio-synth';

const TALL = ['reel', 'reel-out', 'press-shake', 'press-down', 'roly-down', 'roly-up', 'leap', 'leap-back', 'flop'], DUSK = ['scowl-wake', 'scowl-dive', 'scowl-end', 'soot-in', 'soot-out', 'press-shake', 'press-down', 'flop', 'leap', 'leap-back'], COLD = ['shy-off', 'shy-stop', 'press-shake', 'press-down', 'flop'];
const at = (name: TineName, ...ms: number[]): Want[] => ms.map(m => [name, m] as const);
export const GLINT_SOUNDS: readonly Want[] = [...at('kalimba', 69, 74, 78, 81), ...at('marimba', 50, 57, 62, 66), ...at('wood', 50, 54, 57), ['tick'], ['brush'], ['soft']];
export function glintEffect(k: Kit, type: string, t: number, n: number, i: number, far: number): boolean {
  const v = 1 - 0.7 * Math.min(1, far);
  switch (type) {
    case 'ray-hop': k.tone(62, 78, t, 0.004, 0.13, 0.1 * v, 'triangle', 2200); k.note('kalimba', 81, t, 0.16 * v, 0.3); k.air('tick', t, 0.1 * v, 1.8); return true;
    case 'ray-curl': [81, 78, 74].forEach((m, j) => k.note('kalimba', m, t + j * 0.09, (0.2 - 0.04 * j) * v, 0.6)); k.whoosh(1800, 700, 300, t, 0.4, 0.09 * v, 0.6); return true;
    // A paper moon: two flutters out, and a soft clap when he has it again.
    case 'moon-off': for (let j = 0; j < 7; j++) k.whoosh(700, 1500, 800, t + j * 0.12, 0.1, (0.2 - 0.018 * j) * v, 1.2); k.note('glass', 78, t, 0.12 * v, 0.6); return true;
    case 'moon-back': k.air('brush', t, 0.2 * v, 1.4); k.note('kalimba', 69, t, 0.18 * v, 0.4); return true;
    case 'moon-pop': k.air('brush', t, 0.32 * v, 1.7); k.note('glass', 81, t, 0.2 * v, 0.6); k.note('glass', 74, t + 0.05, 0.16 * v, 0.6); return true;
    case 'twist': k.whoosh(240, 1900, 700, t, 0.7, 0.5 * v, 0.7); [57, 62, 66, 69, 74, 78].forEach((m, j) => k.note('marimba', m, t + j * 0.05, 0.24 * v, 0.4)); for (let j = 0; j < 6; j++) k.air('tick', t + j * 0.07, 0.15 * v, 0.7 + 0.12 * j); return true;
    case 'scowl-lost': k.tone(57, 50, t, 0.03, 0.4, 0.13 * v, 'triangle', 800); k.note('bowl', 69, t + 0.05, 0.2 * v, 1); k.note('bowl', 66, t + 0.25, 0.16 * v, 1); return true;
    case 'dazzle': k.note('glass', 86, t, 0.22 * v, 1); k.note('glass', 81, t + 0.06, 0.18 * v, 1); k.whoosh(900, 300, 160, t, 0.5, 0.2 * v, 0.7); return true;
    // The tail of the great bird swings out, and comes to rest.
    case 'sweep': k.hush(0.5, 1.2, t); k.whoosh(160, 620, 420, t, 1.6, 0.34, 0.6); [50, 57, 64, 69].forEach((m, j) => k.note('bowl', m, t + 0.1 + j * 0.14, 0.3, 1.2)); return true;
    case 'sweep-end': [69, 64, 57].forEach((m, j) => k.note('bowl', m, t + j * 0.13, 0.26, 1.2)); k.whoosh(600, 360, 150, t, 1.1, 0.2, 0.6); return true;
  }
  return TALL.includes(type) && tallEffect(k, type, t, n, i, far) || DUSK.includes(type) && duskEffect(k, type, t, n, i, far) || COLD.includes(type) && coldEffect(k, type, t, n, i, far);
}
