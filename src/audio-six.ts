/** Everything World 6 has for the ears, in one register: its fourteen places, the boy on the ball and the sounds they share. What it has in common with World 5 (scalds, reels, presses, arms, Old Starch) is heard as it is there. The board's tune is in audio-frost.ts. Notes of effects are written in D and moved to the key of the piece. */
import { COLD_SCORES, PIP } from './audio-cold';
import { AIRY_SOUNDS, airyEffect } from './audio-five';
import { FROST } from './audio-frost';
import type { Land } from './audio-land';
import type { Kit } from './audio-noon-fx';
import type { TineName, Want } from './audio-synth';

/** Snow that is trodden on, or that bursts. */
const crunch = (k: Kit, t: number, v: number, w = 1) => { for (let j = 0; j < 4; j++) k.air(j % 2 ? 'shaker' : 'soft', t + j * 0.028, 0.3 * v, (0.7 + 0.16 * j) * w); };
const run = (k: Kit, name: TineName, ms: readonly number[], t: number, gap: number, v: number, len = 1) => ms.forEach((m, j) => k.note(name, m, t + j * gap, v, len));
/** Ice that gives way: a crack, and small bits of it. */
const crack = (k: Kit, t: number, v: number) => { k.air('tick', t, 0.42 * v, 0.7); k.tone(78, 50, t, 0.004, 0.22, 0.09 * v, 'triangle', 2200); [86, 90, 81, 93].forEach((m, j) => k.note('glass', m, t + 0.03 + j * 0.035, 0.12 * v, 0.4)); };
/** What World 6 plays for an event that every one of its places may have. `far`: 0 near to 1. */
export function coldEffect(k: Kit, type: string, t: number, n: number, i: number, far: number): boolean {
  const v = 1 - 0.75 * Math.min(1, far);
  switch (type) {
    case 'melt': crack(k, t, v); k.whoosh(1600, 3000, 1200, t, 0.4, 0.2 * v, 0.7); [74, 69, 66].forEach((m, j) => k.drop(m, t + 0.12 + j * 0.09, 0.2 * v)); return true;
    // ---- moles, bowlers, seals
    case 'lift': crunch(k, t, 0.8 * v, 0.8); k.tone(57, 69, t, 0.04, 0.4, 0.1 * v, 'triangle', 1100); k.note('pizz', 62, t, 0.26 * v, 0.3); k.note('pizz', 69, t + 0.14, 0.3 * v, 0.3); return true;
    case 'heave': k.whoosh(260, 900, 380, t, 0.26, 0.34 * v, 0.7); k.note('pizz', 50, t, 0.3 * v, 0.4); return true;
    case 'snow-pop': crunch(k, t, 1.1 * v); k.drum(45, t, 0.2 * v, 1, 0.2); return true;
    case 'bowl': k.note('wood', 54, t, 0.32 * v, 0.4); for (let j = 0; j < 5; j++) k.air('soft', t + 0.05 + j * 0.09, (0.24 - 0.03 * j) * v, 0.6); return true;
    // ---- the shy ones: a breath in, a breath held
    case 'shy-off': k.whoosh(500, 1300, 900, t, 0.5, 0.26 * v, 1.4); k.tone(74, 81, t, 0.05, 0.5, 0.08 * v, 'triangle', 1800); return true;
    case 'shy-stop': k.note('glass', 78, t, 0.1 * v, 0.5); k.tone(81, 74, t, 0.02, 0.2, 0.05 * v, 'triangle', 1600); return true;
    // ---- slabs of ice, and engines
    case 'slab-shake': for (let j = 0; j < 6; j++) k.air('tick', t + j * 0.05, (0.26 + 0.03 * j) * v, 0.7 + 0.06 * j); k.tone(38, 40, t, 0.05, 0.32, 0.11 * v, 'sawtooth', 260); k.tone(62, 69, t, 0.02, 0.3, 0.09 * v, 'triangle', 1600); k.note('glass', 86, t, 0.16 * v, 0.3); k.note('glass', 86, t + 0.15, 0.2 * v, 0.3); return true;
    case 'slab-off': k.whoosh(300, 1700, 1300, t, 0.6, 0.4 * v, 0.7); return true;
    case 'slab-hit': k.drum(38, t, 0.7 * v, 0.7, 0.6); crack(k, t, 0.8 * v); return true;
    case 'jet-soon': k.whoosh(1400, 500, 220, t, 0.42, 0.2 * v, 0.8); for (let j = 0; j < 3; j++) k.air('tick', t + j * 0.13, (0.16 + 0.05 * j) * v, 0.8 + 0.12 * j); return true;
    case 'bowl-soon': k.note('wood', 54, t, 0.18 * v, 0.3); k.tone(45, 52, t + 0.06, 0.05, 0.45, 0.08 * v, 'triangle', 900); return true;
    case 'jet': k.whoosh(200, 1500, 500, t, 0.7, 0.34 * v, 0.5); k.tone(38, 45, t, 0.03, 0.5, 0.1 * v, 'sawtooth', 420); return true;
    // ---- Pip Rime
    case 'pip-wake': k.hush(0.3, 1, t); k.sing([[0, 74, 800, 1700, 0], [0.1, 78, 860, 1800, 0.7], [0.28, 74, 800, 1700, 0.5], [0.42, 81, 900, 1900, 0.7], [0.7, 74, 760, 1600, 0]], t + 0.1, 0.4, 0.24); run(k, 'box', [74, 78, 81, 86], t + 0.7, 0.07, 0.3); return true;
    case 'pip-call': k.whoosh(500, 1900, 1500, t, 0.34, 0.12, 1.6); k.tone(81, 88, t, 0.03, 0.36, 0.08, 'triangle', 2600); return true;
    case 'pip-ball': crunch(k, t, 1.2, 0.7); k.drum(45, t, 0.4, 0.9, 0.4); return true;
    case 'pip-hop': crunch(k, t, 0.8); k.note('kalimba', 69, t, 0.3, 0.6); k.note('kalimba', 74, t + 0.05, 0.26, 0.6); return true;
    case 'pip-hit': k.hush(0.4, 0.6, t); crunch(k, t, 1.4, 0.8); k.note('desk', 74 + 2 * n, t + 0.02, 0.36, 0.9); k.sing([[0, 81, 900, 1900, 0.8], [0.12, 74, 760, 1600, 0.6], [0.3, 69, 640, 1400, 0]], t + 0.04, 0.3, 0.26); run(k, 'box', [81, 78, 74, 69], t + 0.1, 0.05, 0.3, 0.6); return true;
    case 'pip-up': k.note('pizz', 62, t, 0.3, 0.4); k.note('pizz', 69, t + 0.09, 0.3, 0.4); crunch(k, t, 0.6); return true;
    case 'pip-done': k.hush(0.1, 3, t); crunch(k, t, 1.4, 0.6); k.sing([[0, 78, 820, 1700, 0.7], [0.4, 74, 740, 1500, 0.6], [1.0, 66, 600, 1300, 0]], t + 0.1, 0.5, 0.26); for (let j = 0; j < 4; j++) k.note('bell', j % 2 ? 69 : 74, t + 1.0 + j * 0.16, 0.22, 1.2); run(k, 'harp', [50, 57, 62, 66, 69, 74, 78, 81, 86], t + 1.5, 0.12, 0.34, 2.4); for (const m of [38, 50, 57, 62, 66, 69]) k.tone(m, m, t + 1.6, 0.5, 2.8, 0.07, 'triangle', 1200); return true;
  }
  return airyEffect(k, type, t, n, i, far);
}
const at = (name: TineName, ...ms: number[]): Want[] => ms.map(m => [name, m] as const);
/** Sounds to have ready. */
export const COLD_SOUNDS: readonly Want[] = [...AIRY_SOUNDS, ...at('glass', 90, 93), ...at('pizz', 50, 62, 69), ...at('bell', 69, 74), ...at('harp', 50, 57, 86)];
const land = (score: Land['score'], sounds: readonly Want[] = []): Land => ({ score, sounds, effect: (k, type, t, n, far, i) => coldEffect(k, type, t, n, i, far) });
const EXTRA: Record<string, readonly Want[]> = { pip: at('box', 69, 74, 78, 81, 86), cellar: at('marimba', 62, 66, 69, 74), breath: at('marimba', 62, 66, 69, 74), works: at('marimba', 62, 66, 69, 74) };
export const LANDS_SIX: Record<string, Land> = { ...Object.fromEntries(Object.entries({ ...COLD_SCORES, pip: PIP }).map(([id, s]) => [id, land(s, EXTRA[id] ?? [])])), frost: FROST };
