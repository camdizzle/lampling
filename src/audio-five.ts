/** Everything World 5 has for the ears, in one register: its thirteen places, its two keepers and the sounds they share. The board's tune is in audio-line.ts. Notes of effects are written in D and moved to the key of the piece. */
import { VISITOR_SOUNDS, visitorEffect } from './audio-visitors';
import type { Ear } from './audio';
import { AIRY_SCORES, KEEPER_SCORES, WORN } from './audio-airy';
import { LINE } from './audio-line';
import type { Land } from './audio-land';
import type { Kit } from './audio-noon-fx';
import type { TineName, Want } from './audio-synth';

/** Cloth that is shaken out, once. */
const flap = (k: Kit, t: number, v: number, w = 1) => { k.whoosh(240 * w, 1500 * w, 300 * w, t, 0.26, 0.4 * v, 0.6); k.air('brush', t + 0.05, 0.24 * v, 0.8 * w); };
/** Two pieces of wood that meet. */
const clack = (k: Kit, t: number, v: number, m = 66) => { k.note('block', m, t, 0.4 * v, 0.3); k.note('wood', m - 12, t, 0.34 * v, 0.3); k.air('tick', t, 0.24 * v, 1.3); };
const run = (k: Kit, name: TineName, ms: readonly number[], t: number, gap: number, v: number, len = 1) => ms.forEach((m, j) => k.note(name, m, t + j * gap, v, len));
const heavy = (k: Kit, t: number, v: number) => { k.drum(38, t, 0.8 * v, 0.7, 0.7); k.drum(45, t + 0.01, 0.45 * v, 0.8, 0.4); k.note('bell', 50, t, 0.16 * v, 1); k.whoosh(420, 180, 80, t, 0.4, 0.42 * v, 0.7); };
const hiss = (k: Kit, t: number, len: number, v: number) => { k.whoosh(1800, 3400, 900, t, len, 0.34 * v, 0.7); k.air('brush', t, 0.16 * v, 2.2); };
/** What World 5 plays for an event that every one of its places may have. `far`: 0 near to 1. */
export function airyEffect(k: Kit, type: string, t: number, n: number, _i: number, far: number): boolean {
  const v = 1 - 0.75 * Math.min(1, far);
  switch (type) {
    // ---- who lives here
    case 'snap-aim': for (let j = 0; j < 4; j++) k.air('tick', t + j * 0.06, 0.2 * v, 0.8 + 0.15 * j); k.note('wood', 50, t, 0.16 * v, 0.3); return true;
    case 'snap': clack(k, t, v); k.whoosh(500, 1600, 500, t, 0.16, 0.24 * v, 0.9); clack(k, t + 0.16, 0.7 * v, 62); return true;
    case 'giddy': run(k, 'box', [74, 78, 81, 78, 74, 78], t, 0.09, 0.2, 0.5); clack(k, t, 0.8); return true;
    case 'toss': k.whoosh(300, 1100, 500, t, 0.22, 0.24 * v, 0.8); k.drop(69, t, 0.2 * v); return true;
    case 'soap-pop': k.note('glass', 86, t, 0.14 * v, 0.4); k.drop(81, t, 0.16 * v); k.air('brush', t, 0.1 * v, 2); return true;
    case 'flop': flap(k, t, 0.8 * v, 0.7); k.drum(45, t + 0.03, 0.2 * v, 0.9, 0.2); return true;
    case 'bumped': k.note('desk', 69, t, 0.24, 0.8); k.note('wood', 57, t, 0.4, 0.4); run(k, 'kalimba', [62, 69, 74], t + 0.04, 0.05, 0.26, 0.6); return true;
    case 'burr-drop': k.tone(74, 66, t, 0.02, 0.24, 0.13 * v, 'triangle', 1500); k.air('tick', t, 0.17 * v, 1.6); return true;
    case 'burr-out': k.air('shaker', t, 0.24 * v, 0.8); k.note('pizz', 57, t, 0.24 * v, 0.3); return true;
    case 'spit': k.whoosh(260, 900, 300, t, 0.4, 0.4 * v, 0.6); k.tone(50, 57, t, 0.02, 0.24, 0.1 * v, 'sawtooth', 700); return true;
    // ---- what the houses have in them
    case 'scald': hiss(k, t, 0.6, 0.8 * v); k.drop(57, t, 0.22 * v); return true;
    case 'reel': k.drum(38, t, 0.38 * v, 0.9, 0.4); k.whoosh(700, 260, 120, t, 0.3, 0.36 * v, 0.7); for (let j = 0; j < 3; j++) k.air('tick', t + 0.08 + j * 0.05, 0.14 * v, 0.7); return true;
    case 'reel-out': k.note('wood', 57 + 2 * Math.min(6, n), t, 0.44, 0.4); k.note('marimba', 69 + 2 * Math.min(6, n), t + 0.03, 0.34, 0.6); for (let j = 0; j < 5; j++) k.air('tick', t + 0.05 + j * 0.05, 0.13, 1.2 - 0.12 * j); return true;
    case 'press-shake': for (let j = 0; j < 6; j++) { k.air('tick', t + j * 0.05, 0.26 * v, 0.6); if (j % 2) k.note('wood', 54, t + j * 0.05, 0.2 * v, 0.2); } k.tone(33, 34, t, 0.05, 0.34, 0.12 * v, 'sawtooth', 240); return true;
    case 'press-down': heavy(k, t, v); hiss(k, t + 0.05, 0.4, 0.5 * v); return true;
    // ---- the thimble
    case 'thimble-on': k.hush(0.6, 0.7, t); k.note('desk', 74, t, 0.3, 1.4); run(k, 'box', [62, 66, 69, 74], t + 0.05, 0.06, 0.32); return true;
    case 'thimble-off': k.note('desk', 74, t, 0.34, 1); k.note('desk', 69, t + 0.12, 0.24, 0.8); k.note('desk', 62, t + 0.22, 0.16, 0.6); clack(k, t, 0.6, 62); return true;
    // ---- airers, suds, geese, the line
    case 'whirl': k.whoosh(200, 1300, 260, t, 0.62, 0.36 * v, 0.7); for (let j = 0; j < 5; j++) k.air('tick', t + j * 0.09, 0.14 * v, 0.7 + 0.1 * j); return true;
    case 'flung': flap(k, t, 1, 1.4); k.tone(62, 81, t, 0.02, 0.4, 0.1, 'triangle', 1600); return true;
    case 'suds-go': [81, 86, 78, 90].forEach((m, j) => k.drop(m, t + j * 0.05, 0.16 * v)); k.note('glass', 78, t, 0.1 * v, 0.6); return true;
    case 'suds-back': k.drop(69, t, 0.08 * v); return true;
    case 'honk': k.sing([[0, 62, 700, 1200, 0.9], [0.09, 57, 620, 1100, 0.9], [0.24, 55, 420, 900, 0]], t, 0.25, 0.46 * v); return true;
    case 'sweep': k.whoosh(160, 1400, 500, t, 1.6, 0.5, 0.5); run(k, 'harp', [62, 66, 69, 74, 78, 81], t + 0.1, 0.09, 0.24, 1.6); return true;
    case 'sweep-end': k.whoosh(1200, 260, 160, t, 1.2, 0.34, 0.5); run(k, 'glass', [81, 78, 74], t, 0.14, 0.14, 1.6); return true;
    // ---- Old Starch
    case 'starch-wake': k.hush(0.3, 1, t); for (let j = 0; j < 7; j++) k.air('brush', t + j * 0.07, 0.24, 0.6 + 0.08 * j); clack(k, t + 0.55, 1, 62); k.sing([[0, 50, 500, 900, 0], [0.12, 57, 620, 1050, 0.7], [0.4, 50, 420, 800, 0]], t + 0.5, 0.5, 0.26); return true;
    case 'starch-leap': flap(k, t, 1); k.tone(50, 66, t, 0.02, 0.3, 0.1, 'triangle', 900); return true;
    case 'starch-land': k.drum(45, t, 0.5, 0.9, 0.4); clack(k, t, 0.8, 57); return true;
    case 'starch-rush': for (let j = 0; j < 8; j++) { k.air(j % 2 ? 'tick' : 'brush', t + j * 0.07, 0.2, 1 + 0.06 * j); if (j % 2) k.note('block', 62 + j, t + j * 0.07, 0.24, 0.3); } return true;
    case 'starch-puff': k.whoosh(160, 700, 420, t, 0.7, 0.44, 0.6); k.tone(45, 57, t, 0.2, 0.7, 0.09, 'triangle', 700); return true;
    case 'starch-dive': k.whoosh(1500, 420, 160, t, 0.5, 0.54, 0.7); k.tone(74, 50, t, 0.02, 0.45, 0.14, 'triangle', 1500); return true;
    case 'starch-hit': k.hush(0.4, 0.6, t); clack(k, t, 1.2, 62); flap(k, t + 0.03, 1.2, 0.8); k.note('desk', 74 + 2 * n, t + 0.02, 0.36, 0.9); run(k, 'marimba', [74, 69, 66, 62], t + 0.08, 0.05, 0.28, 0.5); return true;
    case 'starch-done': k.hush(0.2, 2, t); k.whoosh(1100, 300, 120, t, 1.4, 0.4, 0.5); k.sing([[0, 57, 600, 1000, 0.7], [0.5, 50, 460, 850, 0.6], [1.3, 43, 340, 700, 0]], t, 0.7, 0.3); run(k, 'kalimba', [62, 66, 69, 74, 78, 81], t + 0.5, 0.1, 0.36, 1.6); return true;
    // ---- Mistress Flatly
    case 'flatly-wake': k.hush(0.2, 1.4, t); hiss(k, t, 1.1, 1.1); k.sing([[0, 62, 600, 1300, 0], [0.15, 66, 700, 1500, 0.7], [0.5, 62, 560, 1250, 0.6], [0.9, 57, 480, 1100, 0]], t + 0.3, 0.3, 0.3); heavy(k, t + 1, 0.8); return true;
    case 'flatly-aim': k.whoosh(900, 2600, 2000, t, 0.7, 0.3, 0.9); k.tone(62, 74, t, 0.4, 0.75, 0.1, 'sawtooth', 1300); return true;
    case 'flatly-steam': hiss(k, t, 0.5, 1.1); k.drum(45, t, 0.3, 1, 0.3); return true;
    case 'flatly-jump': flap(k, t, 1.1, 0.6); k.tone(43, 55, t, 0.03, 0.4, 0.12, 'triangle', 600); return true;
    case 'flatly-land': heavy(k, t, 1.1); for (let j = 0; j < 5; j++) k.air('tick', t + 0.06 + j * 0.06, 0.2 - 0.03 * j, 0.6); return true;
    case 'pressed': run(k, 'pizz', [57, 56, 55], t + 0.04, 0.07, 0.34, 0.3); return true;
    case 'flatly-hit': k.hush(0.3, 0.8, t); k.note('bell', 62, t, 0.3, 1.4); k.note('desk', 74 + 2 * n, t, 0.4, 1); flap(k, t, 1);
      // Twice she cries out and spins in her skirts, round and round; the third time she has something else to say (`flatly-done`).
      if (n < 3) { k.sing([[0, 69, 800, 1500, 0.9], [0.2, 62, 600, 1200, 0.6], [0.45, 57, 460, 1000, 0]], t + 0.02, 0.3, 0.32); for (let j = 0; j < 4; j++) k.whoosh(260, 1000, 300, t + 0.25 + j * 0.36, 0.34, 0.34, 0.7); } return true;
    case 'flatly-done': k.hush(0.1, 3.2, t); hiss(k, t, 1.8, 1); k.sing([[0, 66, 700, 1400, 0.8], [0.7, 62, 560, 1200, 0.7], [1.6, 50, 380, 900, 0]], t + 0.1, 0.5, 0.32); run(k, 'harp', [50, 57, 62, 66, 69, 74, 78, 81, 86], t + 1, 0.12, 0.34, 2.4); for (const m of [38, 50, 57, 62, 66, 69]) k.tone(m, m, t + 1.1, 0.5, 2.8, 0.07, 'triangle', 1200); return true;
  }
  return visitorEffect(k, type, t, n, far);
}
const at = (name: TineName, ...ms: number[]): Want[] => ms.map(m => [name, m] as const);
/** Sounds to have ready. */
export const AIRY_SOUNDS: readonly Want[] = [...VISITOR_SOUNDS, ['soft'], ['brush'], ['tick'], ['drop'], ['shaker'], ['drum', 38], ['drum', 45], ...at('block', 57, 62, 66, 69), ...at('wood', 45, 50, 54, 57), ...at('desk', 62, 69, 74, 78, 80), ...at('glass', 74, 78, 81, 86), ...at('harp', 62, 66, 69, 74, 78, 81), ...at('kalimba', 62, 66, 69, 74, 78, 81), ...at('box', 62, 69, 74, 78, 81), ...at('marimba', 62, 66, 69, 74, 81), ...at('pizz', 54, 57), ...at('bell', 50, 62)];
/** Only here, not in the worlds that borrow from this one. */
function ours(k: Kit, type: string, t: number, n: number): boolean {
  // On top of the usual bounce: in a row, each a peg further along the line.
  if (type === 'stomp' && n > 1) { const j = Math.min(n, 6) - 2; k.note('kalimba', LADDER[j], t + 0.05, 0.34, 1); k.note('glass', LADDER[j + 1], t + 0.12, 0.2, 1.2); if (n > 2) k.note('glass', LADDER[j + 2], t + 0.19, 0.15, 1.2); }
  // Upon somebody's thimble: it rings, and up he goes.
  if (type === 'spring') { k.drum(45, t, 0.34, 1, 0.3); k.note('desk', 74, t, 0.32, 0.9); k.tone(50, 69, t, 0.01, 0.3, 0.16, 'triangle', 1400); run(k, 'box', [69, 74, 78], t + 0.05, 0.05, 0.22, 0.6); return true; }
  return false;
}
const LADDER = [69, 74, 76, 78, 81, 86, 88];
const land = (score: Land['score'], sounds: readonly Want[] = [], ear?: () => Ear): Land => ({ score, sounds, effect: (k, type, t, n, far, i) => ours(k, type, t, n) || airyEffect(k, type, t, n, i, far), ...(ear ? { ear } : {}) });
/** Whether he is in the thimble. */
const worn = (): Ear => { let cue = -1; return (s, _t, _x, _y, to) => { const now = s.noon?.thimble?.on ? WORN : 0; if (now !== cue) to.cue(cue = now); }; };
const EXTRA: Record<string, readonly Want[]> = { pins: at('box', 62, 66, 69, 74), mangle: at('marimba', 62, 66, 69, 74), copper: at('marimba', 62, 66, 69, 74) };
export const LANDS_FIVE: Record<string, Land> = { ...Object.fromEntries(Object.entries({ ...AIRY_SCORES, ...KEEPER_SCORES }).map(([id, s]) => [id, land(s, EXTRA[id] ?? [], id === 'pins' ? worn : undefined)])), line: LINE };
