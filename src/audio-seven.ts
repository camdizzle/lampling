/** Everything World 7 has for the ears, in one register: its fourteen places, the Maestro and the sounds they share. What it has in common with Worlds 5 and 6 (scalds, reels, presses, tubas with a ball, Old Starch) is heard as it is there. The board's tune is in audio-organ.ts. Notes of effects are written in D and moved to the key of the piece. */
import { ORGAN } from './audio-organ';
import { BOMBARD_TUNE, PIPED_SCORES } from './audio-piped';
import type { Land } from './audio-land';
import type { Kit } from './audio-noon-fx';
import { COLD_SOUNDS, coldEffect } from './audio-six';
import type { TineName, Want } from './audio-synth';

const run = (k: Kit, name: TineName, ms: readonly number[], t: number, gap: number, v: number, len = 1) => ms.forEach((m, j) => k.note(name, m, t + j * gap, v, len));
/** One organ pipe that is allowed to: the note, its octave, and the breath before it. */
export const pipe = (k: Kit, m: number, t: number, len: number, v: number) => { k.tone(m, m, t, 0.05, len, 0.085 * v, 'triangle', 2400); k.tone(m + 12, m + 12, t + 0.01, 0.06, len * 0.9, 0.04 * v, 'triangle', 3200); k.whoosh(900, 1500, 1200, t, 0.09, 0.09 * v, 1.2); };
const SCALE = [62, 64, 66, 69, 71, 74, 76, 78];
/** What World 7 plays for an event that every one of its places may have. `far`: 0 near to 1. */
export function pipedEffect(k: Kit, type: string, t: number, n: number, i: number, far: number): boolean {
  const v = 1 - 0.75 * Math.min(1, far);
  switch (type) {
    // ---- through the pipes: a hollow gulp, a run that the brass swallows, and a small pop at the other end
    case 'pipe-in': k.tone(57, 45, t, 0.02, 0.26, 0.2, 'triangle', 900); k.whoosh(300, 1500, 500, t + 0.05, 0.5, 0.26, 0.8); run(k, 'kalimba', [62, 66, 69, 74, 78], t + 0.16, 0.055, 0.26, 0.5); return true;
    case 'pipe-out': k.tone(50, 62, t, 0.02, 0.16, 0.18, 'triangle', 1200); k.note('pizz', 74, t + 0.05, 0.36, 0.5); k.air('soft', t, 0.24, 0.9); return true;
    // ---- the light nobody can look at
    case 'bright-on': k.whoosh(600, 3600, 1800, t, 0.5, 0.3, 0.6); run(k, 'harp', [62, 66, 69, 74, 78, 81, 86], t, 0.045, 0.34, 1.4); run(k, 'glass', [86, 90, 93], t + 0.3, 0.06, 0.16); return true;
    case 'bright-fade': /* it has 1.6 s left: a flicker that comes quicker and quicker, and lower */ [0, 0.32, 0.6, 0.84, 1.04, 1.2, 1.33, 1.44].forEach((d, j) => { const m = [81, 78, 81, 78, 74, 74, 69, 69][j]; k.note('kalimba', m, t + d, 0.2 + 0.015 * j, 0.3); if (j < 4) k.note('glass', m, t + d, 0.1, 0.25); }); return true;
    case 'bright-off': run(k, 'kalimba', [74, 69, 66], t, 0.09, 0.26, 0.6); return true;
    // ---- stops and keys
    case 'stop-pull': k.note('wood', 50, t, 0.46, 0.4); k.air('tick', t, 0.3, 0.8); for (const [j, m] of [50, 57, 62, 66, 69].entries()) pipe(k, m, t + 0.05 + j * 0.05, 1.1, 0.9); return true;
    case 'stop-tick': k.note('wood', 69, t, 0.34, 0.2); k.air('tick', t, 0.16, 0.8); return true;
    case 'stop-end': k.note('wood', 45, t, 0.44, 0.4); k.whoosh(700, 300, 160, t, 0.4, 0.22, 0.7); return true;
    case 'organ-key': { const m = SCALE[((i % 8) + 8) % 8]; pipe(k, m, t, 0.5, 1.5 * v); k.note('felt', m, t, 0.4 * v, 1); k.note('wood', 54, t, 0.2 * v, 0.3); return true; }
    case 'found': k.drum(50, t, 0.3, 1, 0.2); k.note('desk', 74, t, 0.34, 0.8); k.note('desk', 81, t + 0.08, 0.3, 1); return true;
    case 'vane-off': k.whoosh(260, 900, 600, t, 0.5, 0.18 * v, 0.8); k.note('pizz', 57, t, 0.28 * v, 0.4); return true;
    case 'vane-turn': k.air('tick', t, 0.34 * v, 0.9); k.note('wood', 66, t, 0.32 * v, 0.3); k.note('desk', 78, t + 0.05, 0.2 * v, 0.6); return true;
    case 'vane-home': run(k, 'pizz', [66, 62, 57], t, 0.07, 0.24 * v, 0.4); return true;
    // ---- reeds and ink
    case 'reed-up': k.tone(50, 59, t, 0.02, 0.26, 0.13 * v, 'triangle', 900); k.tone(52, 58, t, 0.02, 0.2, 0.07 * v, 'sawtooth', 700); k.air('shaker', t, 0.15 * v, 0.8); return true;
    case 'ink': k.tone(69, 50, t, 0.01, 0.2, 0.13 * v, 'triangle', 1400); k.drop(62, t + 0.03, 0.26 * v); return true;
    case 'ink-pop': case 'note-pop': for (let j = 0; j < 4; j++) k.drop(57 + j * 4, t + j * 0.03, 0.2 * v); return true;
    // ---- the Maestro: he taps his desk, he clears his throat, he is offended
    case 'bombard-wake': k.hush(0.3, 1, t); for (let j = 0; j < 3; j++) k.note('wood', 74, t + j * 0.14, 0.44, 0.3); k.sing([[0, 50, 500, 1100, 0], [0.12, 53, 560, 1200, 0.7], [0.4, 48, 480, 1000, 0.6], [0.7, 45, 420, 900, 0]], t + 0.5, 0.3, 0.3); return true;
    case 'bombard-jump': k.whoosh(260, 900, 500, t, 0.34, 0.24, 0.7); k.note('bow', 50, t, 0.3, 0.4); return true;
    case 'bombard-land': k.drum(33, t, 0.8, 0.8, 0.7); k.tone(38, 30, t, 0.01, 0.4, 0.16, 'sawtooth', 240); run(k, 'desk', [62, 63], t, 0.02, 0.2, 0.5); return true;
    case 'bombard-aim': k.note('wood', 78, t, 0.36, 0.2); k.note('wood', 78, t + 0.12, 0.36, 0.2); return true;
    case 'bombard-note': k.note('bow', 62 + 3 * (n % 3), t, 0.34, 0.4); k.tone(62, 68, t, 0.02, 0.22, 0.1, 'sawtooth', 900); return true;
    case 'bombard-hit': k.hush(0.4, 0.6, t); k.drum(45, t, 0.6, 1, 0.4); k.note('desk', 74 + 2 * n, t + 0.02, 0.36, 0.9); k.sing([[0, 60, 700, 1500, 0.8], [0.14, 55, 600, 1300, 0.6], [0.34, 48, 460, 1000, 0]], t + 0.04, 0.35, 0.32); for (const m of [50, 51, 56, 61]) k.tone(m, m, t, 0.01, 0.6, 0.06, 'sawtooth', 800); return true;
    case 'bombard-under': k.tone(57, 38, t, 0.02, 0.4, 0.2, 'triangle', 800); k.whoosh(900, 300, 160, t, 0.5, 0.3, 0.8); return true;
    case 'bombard-rattle': for (let j = 0; j < 7; j++) k.note('wood', j % 2 ? 57 : 54, t + j * 0.06, 0.3, 0.15); return true;
    case 'bombard-burst': k.whoosh(200, 1800, 700, t, 0.4, 0.4, 0.6); k.drum(38, t, 0.6, 0.9, 0.5); k.note('desk', 69, t, 0.3, 0.6); return true;
    // He lets the wind go; every pipe says its one note; and there is the last one.
    case 'bombard-done': k.hush(0.05, 3.6, t); k.whoosh(200, 2400, 900, t, 1.8, 0.4, 0.5); k.sing([[0, 52, 560, 1200, 0.7], [0.4, 57, 640, 1400, 0.6], [1.0, 50, 520, 1100, 0]], t + 0.1, 0.4, 0.28); [50, 57, 62, 66, 69, 74, 78].forEach((m, j) => pipe(k, m, t + 1.0 + j * 0.16, 2.6 - j * 0.1, 1)); run(k, 'harp', [50, 57, 62, 66, 69, 74, 78, 81, 86], t + 2.1, 0.1, 0.32, 2.4); k.note('bell', 62, t + 2.3, 0.4, 3); return true;
  }
  return coldEffect(k, type, t, n, i, far);
}
const at = (name: TineName, ...ms: number[]): Want[] => ms.map(m => [name, m] as const);
/** Sounds to have ready. */
export const PIPED_SOUNDS: readonly Want[] = [...COLD_SOUNDS, ...at('kalimba', 62, 66, 69, 74, 78, 81), ...at('pizz', 57, 74), ...at('harp', 50, 57, 62, 66, 69, 74, 78, 81, 86), ...at('glass', 78, 81, 86, 90, 93), ...at('wood', 45, 50, 54, 57, 66, 69, 74, 78), ...at('felt', ...SCALE), ...at('desk', 69, 74, 78, 81), ...at('bell', 62), ...at('bow', 50, 62)];
const land = (score: Land['score'], sounds: readonly Want[] = []): Land => ({ score, sounds, effect: (k, type, t, n, far, i) => pipedEffect(k, type, t, n, i, far) });
const EXTRA: Record<string, readonly Want[]> = { bombard: [...at('bow', 62, 65, 68), ...at('desk', 62, 63, 76)], windchest: at('marimba', 62, 66, 69, 74), lowrank: at('marimba', 62, 66, 69, 74) };
export const LANDS_SEVEN: Record<string, Land> = { ...Object.fromEntries(Object.entries({ ...PIPED_SCORES, bombard: BOMBARD_TUNE }).map(([id, s]) => [id, land(s, EXTRA[id] ?? [])])), organ: ORGAN };
