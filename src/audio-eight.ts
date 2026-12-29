/** Everything World 8 has for the ears, in one register: its eleven places, Father Douse and the sounds they share. What it has in common with the worlds before it (pipes, reeds, presses, arms, Old Starch) is heard as it is there. The board's tune is in audio-lampless.ts. Notes of effects are written in D and moved to the key of the piece. */
import type { Ear } from './audio';
import { ASLEEP, DARK_HOUSE, DOUSE_TUNE, DUSK_SCORES } from './audio-dusk';
import type { Land } from './audio-land';
import { LAMPLESS } from './audio-lampless';
import type { Kit } from './audio-noon-fx';
import { PIPED_SOUNDS, pipedEffect } from './audio-seven';
import type { TineName, Want } from './audio-synth';

const run = (k: Kit, name: TineName, ms: readonly number[], t: number, gap: number, v: number, len = 1) => ms.forEach((m, j) => k.note(name, m, t + j * gap, v, len));
/** Soot: soft, dull and everywhere. */
const soot = (k: Kit, t: number, v: number, w = 1) => { k.whoosh(420 * w, 260 * w, 120 * w, t, 0.34, 0.34 * v, 0.6); k.whoosh(200 * w, 420 * w, 90, t + 0.05, 0.26, 0.3 * v, 0.5); k.drum(45, t, 0.22 * v, 0.7, 0.2); k.air('soft', t, 0.07 * v, 0.4 * w); };
/** Old boards that give. */
const crack = (k: Kit, t: number, v: number, n = 4) => { for (let j = 0; j < n; j++) { k.air('tick', t + j * 0.045 + 0.01 * (j % 2), 0.3 * v, 0.5 + 0.08 * j); k.note('wood', 57 - 3 * j, t + j * 0.045, 0.26 * v, 0.2); } };
/** What World 8 plays for an event that every one of its places may have. `far`: 0 near to 1. */
export function duskEffect(k: Kit, type: string, t: number, n: number, i: number, far: number): boolean {
  const v = 1 - 0.75 * Math.min(1, far);
  switch (type) {
    // ---- a stone face: stone rubs on stone, a breath goes in; then the dark goes out in one long beam
    case 'glare-aim': k.whoosh(260, 1100, 1500, t, 0.6, 0.24 * v, 1.1); k.tone(38, 45, t, 0.3, 0.6, 0.12 * v, 'triangle', 420); for (let j = 0; j < 3; j++) k.air('tick', t + j * 0.11, 0.16 * v, 0.5); return true;
    case 'glare': k.tone(62, 38, t, 0.02, 0.7, 0.13 * v, 'sawtooth', 620); k.tone(69, 45, t, 0.02, 0.6, 0.09 * v, 'triangle', 900); k.whoosh(1300, 500, 160, t, 0.7, 0.34 * v, 0.8); return true;
    // ---- a flame that takes one step while nobody looks
    case 'hotfoot-step': k.note('pizz', i % 2 ? 62 : 66, t, 0.2 * v, 0.2); k.air('brush', t, 0.13 * v, 2); return true;
    // ---- rockets
    case 'rocket-off': k.drum(45, t, 0.3 * v, 1, 0.25); k.whoosh(260, 2200, 1500, t, 0.8, 0.32 * v, 0.7); k.tone(50, 69, t, 0.04, 0.6, 0.08 * v, 'sawtooth', 900); return true;
    case 'rocket-pop': k.drum(38, t, 0.5 * v, 1, 0.4); k.whoosh(1400, 500, 150, t, 0.45, 0.42 * v, 0.6); k.note('wood', 50, t, 0.3 * v, 0.3); for (let j = 0; j < 4; j++) k.air('tick', t + 0.08 + j * 0.06, (0.17 - 0.03 * j) * v, 1.3); return true;
    // ---- what leaps out of the embers, or out of the dark water
    case 'leap': k.tone(50, 69, t, 0.02, 0.32, 0.13 * v, 'triangle', 1300); k.whoosh(400, 1700, 700, t, 0.3, 0.26 * v, 0.8); k.note('kalimba', 74, t + 0.05, 0.16 * v, 0.4); return true;
    case 'leap-back': k.tone(66, 45, t, 0.02, 0.26, 0.1 * v, 'triangle', 900); k.drop(57, t + 0.12, 0.24 * v); k.whoosh(500, 260, 120, t + 0.12, 0.2, 0.2 * v, 0.6); return true;
    // ---- the black sun: it is awake and hums; it falls out of the sky; it has lost him
    case 'scowl-wake': k.hush(0.5, 0.8, t); for (const m of [38, 44, 50]) k.tone(m, m - 1, t, 0.4, 1.4, 0.1, 'sawtooth', 380); k.sing([[0, 45, 420, 900, 0], [0.25, 50, 520, 1050, 0.7], [0.7, 44, 400, 850, 0.5], [1.2, 40, 340, 700, 0]], t, 0.5, 0.3); k.note('bell', 50, t, 0.3, 2); return true;
    case 'scowl-dive': k.tone(74, 43, t, 0.05, 0.9, 0.12 * v, 'sawtooth', 850); k.whoosh(1700, 600, 200, t, 0.9, 0.4 * v, 0.7); return true;
    case 'scowl-end': k.sing([[0, 50, 480, 1000, 0.6], [0.4, 45, 400, 850, 0.4], [1, 38, 320, 700, 0]], t, 0.6, 0.24); run(k, 'kalimba', [62, 66, 69, 74], t + 0.4, 0.1, 0.26, 1); return true;
    // ---- soft soot
    case 'soot-in': soot(k, t, 1); k.tone(57, 45, t, 0.03, 0.34, 0.12, 'triangle', 600); return true;
    case 'soot-out': soot(k, t, 0.7, 1.6); k.tone(45, 62, t, 0.02, 0.2, 0.13, 'triangle', 1000); k.note('pizz', 62, t + 0.05, 0.24, 0.3); return true;
    // ---- Father Douse: keys, a cough, and a very heavy man in slippers
    case 'douse-wake': k.hush(0.25, 1.4, t); for (let j = 0; j < 5; j++) k.note('desk', j % 2 ? 81 : 78, t + j * 0.07, 0.16, 0.3); k.sing([[0, 43, 420, 900, 0], [0.15, 47, 500, 1000, 0.8], [0.35, 45, 440, 900, 0.3], [0.55, 50, 540, 1100, 0.8], [1.1, 38, 340, 750, 0]], t + 0.4, 0.5, 0.34); k.note('bell', 50, t + 0.9, 0.34, 2.4); return true;
    case 'douse-jump': k.whoosh(200, 800, 420, t, 0.4, 0.34, 0.6); k.tone(38, 50, t, 0.03, 0.4, 0.14, 'triangle', 500); for (let j = 0; j < 3; j++) k.note('desk', 78, t + j * 0.05, 0.08, 0.2); return true;
    case 'douse-land': k.drum(33, t, 0.9, 0.8, 0.8); k.drum(38, t + 0.01, 0.5, 0.7, 0.5); k.tone(36, 28, t, 0.01, 0.45, 0.16, 'sawtooth', 220); soot(k, t + 0.03, 0.8); return true;
    case 'douse-aim': k.whoosh(300, 1500, 1900, t, 0.5, 0.26, 1.2); k.tone(45, 52, t, 0.2, 0.5, 0.08, 'triangle', 700); return true;
    // He blows, as one blows at a candle.
    case 'douse-puff': k.whoosh(1900, 700, 240, t, 0.5, 0.42, 0.8); k.tone(57, 45, t, 0.02, 0.34, 0.1, 'triangle', 700); return true;
    case 'puff-pop': k.whoosh(700, 300, 140, t, 0.25, 0.22 * v, 0.7); k.drop(57, t, 0.18 * v); return true;
    case 'douse-crack': crack(k, t, v); k.tone(45, 43, t, 0.02, 0.3, 0.08 * v, 'sawtooth', 300); return true;
    case 'douse-break': crack(k, t, 1.2 * v, 6); k.drum(38, t, 0.6 * v, 1, 0.5); k.whoosh(900, 360, 120, t, 0.6, 0.38 * v, 0.6); return true;
    case 'douse-fall': k.hush(0.3, 1, t); k.tone(57, 33, t, 0.03, 0.9, 0.16, 'triangle', 800); k.whoosh(1200, 360, 120, t, 1, 0.42, 0.6); k.sing([[0, 57, 640, 1200, 0.8], [0.3, 52, 540, 1050, 0.6], [0.8, 43, 380, 800, 0]], t + 0.02, 0.3, 0.34); k.note('desk', 74 + 2 * (n % 4), t + 0.04, 0.34, 1); return true;
    // The bed takes him. Springs, one long breath, and the first notes of what nobody had sung to him.
    case 'douse-done': k.hush(0.04, 4.2, t); k.drum(33, t, 0.7, 0.8, 0.9); run(k, 'pizz', [50, 57, 54, 57], t + 0.06, 0.11, 0.3, 0.3); k.whoosh(260, 700, 260, t + 0.7, 1.9, 0.26, 0.6); k.sing([[0, 50, 460, 900, 0], [0.5, 52, 500, 950, 0.5], [1.7, 38, 320, 700, 0]], t + 0.7, 0.7, 0.26); [81, 78, 74, 79, 78, 76, 73, 74].forEach((m, j) => { const at = t + 2.2 + [0, 0.45, 0.6, 0.9, 1.5, 1.8, 2.25, 2.7][j]; k.note('box', m, at, 0.3, 1.8); if (j > 6) for (const q of [50, 57, 62, 66]) k.tone(q, q, at, 0.4, 2, 0.06, 'triangle', 1200); }); return true;
  }
  return pipedEffect(k, type, t, n, i, far);
}
const at = (name: TineName, ...ms: number[]): Want[] => ms.map(m => [name, m] as const);
/** Sounds to have ready. */
export const DUSK_SOUNDS: readonly Want[] = [...PIPED_SOUNDS, ['drum', 33], ...at('pizz', 50, 54, 57, 62, 66), ...at('wood', 42, 45, 48, 50, 51, 54, 57), ...at('kalimba', 62, 66, 69, 74), ...at('desk', 74, 76, 78, 80, 81), ...at('box', 73, 74, 76, 78, 79, 81), ...at('bell', 50)];
const land = (score: Land['score'], ear?: () => Ear): Land => ({ score, sounds: DUSK_SOUNDS.map(w => (w.length > 1 && w[0] !== 'drum' ? [w[0], (w[1] as number) + score.key] as unknown as Want : w)), effect: (k, type, t, n, far, i) => duskEffect(k, type, t, n, i, far), ...(ear ? { ear } : {}) });
/** Whether Father Douse is in his bed. */
const abed = (): Ear => { let cue = -1; return (s, _t, _x, _y, to) => { const now = s.noon?.douse?.mode === 'done' ? ASLEEP : 0; if (now !== cue) to.cue(cue = now); }; };
export const LANDS_EIGHT: Record<string, Land> = { ...Object.fromEntries(Object.entries(DUSK_SCORES).map(([id, s]) => [id, land(s)])), darkhouse: land(DARK_HOUSE, abed), douse: land(DOUSE_TUNE), dusk: LAMPLESS };
