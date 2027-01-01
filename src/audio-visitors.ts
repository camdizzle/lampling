/** What the guests of Worlds 5 to 8 sound like (sim-visitors.ts, sim-nut.ts, and those who have moved in from other worlds). World 5's sounds end here, and Worlds 6, 7 and 8 end in World 5's. Notes are written in D and moved to the key of whatever is playing. */
import type { Kit } from './audio-noon-fx';
import type { TineName, Want } from './audio-synth';

const at = (name: TineName, ...ms: number[]): Want[] => ms.map(m => [name, m] as const);
export const VISITOR_SOUNDS: readonly Want[] = [['tick'], ['brush'], ['soft'], ['drop'], ['drum', 36], ['drum', 45], ...at('kalimba', 62, 66, 69, 74, 78, 81), ...at('wood', 50, 54, 57), ...at('block', 50, 57, 62), ...at('glass', 74, 78, 81, 86), ...at('bell', 69, 74, 81)];
/** `n`: how many, or how the thing went on; `far`: 0 where he is, 1 far off. */
export function visitorEffect(k: Kit, type: string, t: number, n: number, far: number): boolean {
  const v = 1 - 0.7 * Math.min(1, far);
  switch (type) {
    // Fluff: hardly anything; but when it sticks, he sinks a little, and when it is off he is light again.
    case 'fluff': k.whoosh(900, 1700, 700, t, 0.24, 0.1 * v, 0.7); k.note('kalimba', 81, t + 0.02, 0.1 * v, 0.3); return true;
    case 'cling': k.air('soft', t, 0.34, 0.8); k.tone(64 - 2 * n, 55 - 2 * n, t, 0.01, 0.24, 0.16, 'triangle', 900); k.note('wood', n > 2 ? 50 : n > 1 ? 54 : 57, t + 0.05, 0.24, 0.3); return true;
    case 'shed': k.whoosh(600, 2200, 1100, t, 0.28, 0.16, 0.7); k.note('kalimba', 74, t + 0.04, 0.18, 0.4); k.note('kalimba', 81, t + 0.11, 0.16, 0.5); return true;
    // The smallest rank of the organ comes out and says so.
    case 'toot': k.tone(74, 74, t, 0.02, 0.13, 0.12 * v, 'square', 1500); k.tone(78, 78, t + 0.16, 0.02, 0.2, 0.12 * v, 'square', 1600); k.air('brush', t, 0.1 * v, 1.6); return true;
    case 'toot-gone': k.tone(78, 69, t, 0.02, 0.18, 0.08 * v, 'square', 1200); return true;
    case 'lotus-open': k.tone(57, 69, t, 0.2, 0.5, 0.1 * v, 'triangle', 900); k.note('glass', 74, t + 0.1, 0.14 * v, 0.8); return true;
    case 'lotus': [74, 78, 81, 86].forEach((m, j) => k.note('glass', m, t + j * 0.045, (0.2 - 0.02 * j) * v, 0.7)); k.drop(62, t, 0.18 * v); k.whoosh(300, 900, 400, t, 0.4, 0.16 * v, 0.7); return true;
    // Once round on the screw: three teeth of a ratchet, and the iron under it.
    case 'nut': for (let j = 0; j < 5; j++) k.air('tick', t + 0.03 + j * 0.055, 0.2, 0.7 + 0.08 * j); k.note('bell', n % 2 ? 69 : 74, t, 0.14, 0.4); k.tone(45 + Math.min(n, 9), 50 + Math.min(n, 9), t, 0.02, 0.3, 0.14, 'triangle', 700); return true;
    case 'pan': k.note('wood', n > 0 ? 57 : 50, t, 0.26 * v, 0.4); for (let j = 0; j < 5; j++) k.air('tick', t + 0.06 + j * 0.07, 0.14 * v * (1 - j * 0.14), 0.5 + 0.05 * j); return true;
    case 'roly-down': [57, 54, 50].forEach((m, j) => k.note('wood', m, t + j * 0.05, (0.42 - 0.08 * j) * v, 0.4)); k.drum(45, t + 0.06, 0.3 * v, 0.9, 0.2); return true;
    case 'roly-up': [50, 54, 57].forEach((m, j) => k.note('wood', m, t + j * 0.07, 0.24 * v, 0.4)); return true;
    case 'gamp-lunge': k.whoosh(260, 900, 300, t, 0.42, 0.24 * v, 0.8); k.tone(45, 54, t, 0.02, 0.2, 0.12 * v, 'triangle', 700); k.drop(66, t + 0.08, 0.16 * v); return true;
    // The fitter's spanner: it hums round, and is caught.
    case 'moon-off': for (let j = 0; j < 7; j++) k.whoosh(400, 1000, 500, t + j * 0.12, 0.1, (0.24 - 0.02 * j) * v, 1.1); k.note('bell', 69, t, 0.12 * v, 0.4); return true;
    case 'moon-back': k.note('block', 50, t, 0.26 * v, 0.3); k.note('bell', 74, t, 0.1 * v, 0.3); return true;
    case 'moon-pop': k.note('bell', 81, t, 0.3 * v, 0.7); k.note('bell', 69, t + 0.06, 0.2 * v, 0.6); k.air('tick', t, 0.3 * v, 0.6); return true;
    // A squib is let out, its fuse burns, it goes off.
    case 'alarm-toss': k.drum(45, t, 0.4 * v, 0.8, 0.25); k.note('block', 50, t, 0.3 * v, 0.3); k.whoosh(300, 900, 400, t, 0.25, 0.2 * v, 0.7); return true;
    case 'alarm-ring': for (let j = 0; j < 26; j++) k.air('tick', t + j * 0.085, (0.07 + 0.008 * j) * v, 1.6 + 0.02 * j); k.whoosh(2600, 3200, 4200, t, 2.1, 0.07 * v, 0.8); return true;
    case 'alarm-knock': k.note('block', 57, t, 0.34 * v, 0.3); k.drum(45, t, 0.24 * v, 1.1, 0.2); return true;
    case 'alarm-bang': k.hush(0.4, 0.8, t); k.drum(36, t, 0.8 * v, 0.7, 0.7); k.drum(45, t + 0.02, 0.4 * v, 0.8, 0.4); k.whoosh(1500, 500, 100, t, 0.8, 0.5 * v, 0.5); return true;
  }
  return false;
}
