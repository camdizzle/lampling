/** What World 3's small folk sound like: china, a wet spoon, silk, velvet, a lamp that is put out. Notes are written in D. Called by `nightEffect` (audio-three.ts) for whatever it does not know itself.
 * Every sound says what the thing is made of, and what it is about to do: the ring before the leap, the rattle before the hop, the drawn breath before the reach. */
import type { Kit } from './audio-noon-fx';
import type { Want } from './audio-synth';
import { level } from './level';

/** To have ready before they are asked for. */
export const CUPBOARD_SOUNDS: readonly Want[] = [['tick'], ['brush'], ...[78, 81, 83, 86, 90].map(m => ['glass', m] as const), ...[62, 66, 69, 74].map(m => ['bowl', m] as const), ...[50, 57, 62, 69].map(m => ['kalimba', m] as const)];
const rnd = (a: number, b: number) => a + Math.random() * (b - a);
/** The scale all of it is taken from: D, E, F sharp, A, B. */
const five = (n: number) => 62 + 12 * Math.floor(n / 5) + [0, 2, 4, 7, 9][((n % 5) + 5) % 5];
let warmed = 0, last = -9;
/** Plays an event and returns true, or false to leave it to World 1's. `n` and `i` as the events have them. */
export function cupboardEffect(k: Kit, type: string, t: number, n: number, i: number): boolean {
  switch (type) {
    // The ring on the water: one round drop, and its echo.
    case 'plip': k.drop(74, t, 0.3); k.drop(81, t + 0.11, 0.18); k.note('bowl', 74, t + 0.02, 0.12, 0.7); return true;
    // It leaps: silver, struck once and singing, with water falling off it.
    case 'spoon': k.whoosh(500, 1900, 900, t, 0.34, 0.2, 0.7); k.note('glass', 86, t + 0.01, 0.26, 1.3); k.note('bell', 74, t + 0.01, 0.08, 0.8); k.note('glass', 93, t + 0.03, 0.07, 0.9); for (let j = 0; j < 4; j++) k.drop(78 + j * 3, t + 0.09 + j * 0.055, 0.1 - j * 0.018); return true;
    case 'clink': {
      // All that hear him leave the shelf together: cups against saucers, never two at quite the same moment.
      const m = Math.max(1, Math.min(8, n || 1)), loud = 0.19 / Math.sqrt(m); for (let j = 0; j < Math.min(6, m + 1); j++) { const at = t + j * 0.021 + rnd(0, 0.014); k.note('glass', five(8 + ((j * 2 + i) % 5)), at, loud + 0.05, 0.5); k.note('block', five(5 + ((j * 3) % 5)), at, loud * 0.9, 0.3); } for (let j = 0; j < 5; j++) k.air('tick', t + j * 0.028, 0.12 - j * 0.016, 1.9 + rnd(-0.1, 0.2)); k.note('bowl', 74, t, 0.1, 0.6);
      // And down they come, a second later.
      for (let j = 0; j < Math.min(4, m); j++) { const at = t + 1 + j * 0.026 + rnd(0, 0.02); k.note('block', five(3 + (j % 4)), at, loud * 0.8, 0.3); k.note('glass', five(6 + j), at, loud * 0.6, 0.4); } return true;
    }
    // A hill, hollow: a gong of china, and the whole street is awake.
    case 'boom': k.hush(0.7, 0.8, t); k.drum(38, t, 0.55, 0.75); k.note('bowl', 50, t, 0.5, 2.4); k.note('bowl', 57, t + 0.02, 0.32, 2.2); k.note('bell', 50, t, 0.16, 2); k.tone(50, 48, t, 0.02, 1.5, 0.12, 'triangle', 700); k.whoosh(160, 420, 120, t, 1, 0.24, 0.6); return true;
    // Velvet over velvet, and one button; it goes upwards, like a question.
    case 'sleeve': k.air('brush', t, 0.24, 0.55); k.whoosh(180, 620, 480, t, 0.75, 0.22, 0.7); k.tone(50, 57, t + 0.04, 0.16, 0.6, 0.1, 'triangle', 620); k.note('kalimba', 57, t + 0.1, 0.16, 0.8); k.note('glass', 81, t + 0.16, 0.06, 0.7); return true;
    // Stretched out: a stitch creaks, and two notes shiver and wait for a third.
    case 'tremble-hand': for (let j = 0; j < 7; j++) { k.note('kalimba', j % 2 ? 69 : 66, t + 0.05 + j * 0.085, 0.2 - j * 0.014, 0.4); } k.tone(62, 63, t, 0.12, 0.8, 0.07, 'triangle', 1100); k.whoosh(260, 420, 300, t, 0.7, 0.1, 0.8); return true;
    case 'warm': {
      // There is the third note. Each handshake in a row begins a step higher.
      warmed = t - last < 25 && t > last ? warmed + 1 : 0; last = t; const up = Math.min(3, warmed) as 0 | 1 | 2 | 3, row = [five(5 + up), five(7 + up), five(9 + up), five(10 + up)]; k.hush(0.75, 0.9, t); row.forEach((m, j) => { k.note('kalimba', m - 12, t + j * 0.1, 0.34); k.note('bowl', m - 12, t + j * 0.1, 0.24, 1.6); k.note('glass', m, t + 0.02 + j * 0.1, 0.12, 1.2); }); for (const m of [50, 57, 62]) k.tone(m, m, t + 0.1, 0.25, 1.5, 0.08, 'triangle', 900); k.air('brush', t, 0.12, 0.7); return true;
    }
    case 'stir': k.air('brush', t, 0.18, 0.7); k.note('block', five(-2), t + 0.05, 0.24, 0.5); k.note('block', five(-1), t + 0.19, 0.28, 0.5); return true;
    case 'stomp': {
      // Each in a row a step further up; and each says what he has landed on.
      const m = five(Math.max(0, Math.min(7, (n || 1) - 1)) + 2), what = level.spawns[i]?.kind; k.note('kalimba', m, t, 0.3, 0.9); k.note('bowl', m, t + 0.01, 0.2, 1.1);
      if (what === 'cup') { k.note('glass', m + 12, t, 0.26, 0.9); k.note('block', m, t, 0.3, 0.4); for (let j = 0; j < 5; j++) k.air('tick', t + 0.04 + j * j * 0.012 + j * 0.04, 0.16 - j * 0.025, 1.8 - j * 0.1); }
      else if (what === 'bolster') { k.drum(43, t, 0.3, 0.7, 0.35); k.whoosh(520, 380, 180, t + 0.03, 0.7, 0.16, 0.5); k.whoosh(700, 420, 200, t, 0.5, 0.24, 0.6); k.note('box', m, t + 0.12, 0.12, 1.2); }
      else if (what === 'spoon') { k.note('bell', m + 12, t, 0.16, 1); k.note('glass', m + 19, t + 0.02, 0.12, 1.2); }
      else if (what === 'brolly') { k.whoosh(1800, 700, 260, t, 0.28, 0.26, 0.8); k.air('brush', t, 0.24, 1.2); k.note('block', m - 12, t + 0.12, 0.26, 0.4); }
      else if (what === 'swing') { k.note('bell', m, t, 0.2, 1.2); k.whoosh(900, 300, 140, t + 0.03, 0.5, 0.18, 0.6); k.air('tick', t + 0.02, 0.2, 0.7); }
      else { k.drum(45, t, 0.2, 0.8, 0.3); k.air('brush', t, 0.14, 0.6); } return true;
    }
  }
  return false;
}
