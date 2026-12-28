/**
 * "Captain Tallow": an original piece written for this game. A gavotte for a great lamp that would rather not be one: his bell on the one, a grave tune in the middle, and his knees underneath.
 *   A (0-7)   the ship's song turned to major and very pleased with itself: up a fifth, back a step; each time a step higher, then down the stairs
 *   B (8-15)  the hop comes out into the open
 * A bar lasts exactly as long as one throw of his hat and the wait after it (`TALLOW`), so in every round the tempo is his own: 131 beats a minute, then 141, then 153, each a whole tone higher. While the hat is in the air there is no tune, only a run upwards; the engine counts it back from the moment the bell lands, so the slam is always the one of a bar and the tune begins under it.
 * C, D, E, and when he stops, F, which leads home to the ship's B flat. His own sounds are at the end.
 */
import { chord, line, penta, spread, tune, type Chord } from './audio-score';
import type { Score } from './audio-pieces';
import type { Kit } from './audio-noon-fx';
import type { Want } from './audio-synth';
import { TALLOW } from './sim-tallow';

const rnd = (a: number, b: number) => a + Math.random() * (b - a), late = (t: number) => t + rnd(0, 0.007), round = (heat: number) => Math.max(0, Math.min(2, heat));
/** From his throw until the bell stands on the deck, and until the next throw could come. */
export const fuse = (heat: number) => TALLOW.aim[round(heat)] + TALLOW.hold[round(heat)] + TALLOW.fall;
export const cycle = (heat: number) => fuse(heat) + TALLOW.lift;
const STEPS = 8, LIFTS = [0, 2, 4, 5], lift = (heat: number) => LIFTS[Math.max(0, Math.min(3, heat))];

const HT: Record<string, Chord> = {
  C: chord('C2', 'C E G'), 'C/E': chord('E2', 'C E G'), C7: chord('E2', 'C E G Bb'), Dm: chord('D2', 'D F A'), 'Dm/F': chord('F1', 'D F A'), F: chord('F1', 'F A C'), G: chord('G1', 'G B D'), G7: chord('G1', 'G B D F'), Bb: chord('Bb1', 'Bb D F'),
};
const grave = tune(`C5:2 G5:4 F5:2 | G5:2 E5:4 -:2 | D5:2 A5:4 G5:2 | A5:2 F5:4 -:2 | E5:2 C6:4 Bb5:2 | A5:2 G5:2 F5:2 E5:2 | D5:1 E5:1 F5:2 D5:2 B4:2 | C5:4 -:4
  | E5:1 G5:1 -:1 E5:1 G5:2 -:2 | F5:1 A5:1 -:1 F5:1 A5:2 -:2 | G5:1 Bb5:1 -:1 G5:1 Bb5:2 A5:2 | G5:4 -:4 | C6:2 A5:4 G5:2 | F5:2 D5:4 -:2 | E5:2 D5:2 G4:2 B4:2 | C5:6 -:2`, STEPS);
const under = tune(`E4:8 | G4:4 C4:4 | F4:8 | D4:8 | G4:8 | C4:8 | B3:4 G4:4 | E4:8 | C4:8 | C4:8 | E4:8 | D4:8 | F4:8 | A3:4 D4:4 | B3:4 F4:4 | E4:8`, STEPS);
const SONG = `C C/E Dm Dm/F C7 F G7 C  C F C7 G F Dm G7 C`, ROUNDS = LIFTS.map(up => line(SONG, HT, up)), RISE = LIFTS.map(up => line('G7', HT, up)[0]);

export const tallow: Score = {
  bars: 16, steps: STEPS, step: cycle(0) / STEPS, beat: 2, key: -2, trim: 0.98, melody: grave, counter: under, dusk: ROUNDS[0], harmony: p => ROUNDS[Math.max(0, Math.min(3, p.heat))], lift,
  pace: ({ heat }) => (heat > 2 ? 1.75 : cycle(heat) / cycle(0)),
  mix: { pad: [0.42, 0.75], pluck: [0.7, 0.5], echo: [0.5, 0.5], bass: [0.46, 0], melody: [0.76, 0.2], perc: [0.56, 0.4], counter: [0.4, 0.35], sparkle: [0.36, 0.7] },
  pad: { low: 50, count: 3, attack: 0.3, release: 0.4, level: 0.1 },
  live: { room: () => 1, moods: [0, 1, 2, 3].flatMap(heat => (['go', 'lit', 'up', 'wait'] as const).map(act => ({ heat, act }))) },
  levels: ({ heat, act }) => (heat > 2 ? { pad: 1, pluck: 0.6, echo: 0, bass: 0.7, melody: 0.9, perc: 0.3, counter: 0.8, sparkle: 0.5 } : { pad: act === 'wait' ? 0.6 : 0.85, pluck: 0.9 + 0.05 * heat, echo: 0, bass: 1, melody: 1, perc: 0.85 + 0.1 * heat, counter: act === 'lit' ? 0.4 : 0.7 + 0.1 * heat, sparkle: act === 'lit' ? 1 : 0.45 * heat }),
  play(h, s, t, { bar, chord, heat, step, act = 'go' }) {
    const up = lift(heat), notes = spread(chord, 57, 5), low = chord.bass < 33 ? chord.bass + 12 : chord.bass, fifth = low + (chord.pcs.indexOf((low + 7) % 12) >= 0 ? 7 : 12);
    if (heat > 2) { // He stops, and walks. The same tune, with nothing under its feet to hurry it.
      if (s === 0) { h.tine('bass', 1, 'bass', low, t, 0.5, step * 7.6); if (bar % 2 === 0) h.tine('bass', 1, 'bell', low + 12, t, 0.26); } if (s % 2) h.tine('pluck', s % 4 === 1 ? 0 : 2, 'felt', notes[(s >> 1) + 1], late(t), 0.32);
      for (const [at, m, len] of grave[bar]) if (at === s) { h.wind('melody', 1, 'horn', m + up - 12, t, len * step * 0.96, 1); h.tine('melody', 2, 'bowl', m + up, t, 0.4); } for (const [at, m, len] of under[bar]) if (at === s) h.wind('counter', 0, 'strings', m + up, t, len * step * 0.98, 0.8); return;
    }
    if (act === 'up') { // The hat is up there. Everything runs up after it on tiptoe, and the last step before the slam is missing.
      if (s === 7) { h.air('perc', 1, 'tick', t, 0.3, 0.8); return; }
      const m = spread(RISE[heat], 55 + 3 * heat, 9)[s]; h.tine('pluck', s % 2 ? 2 : 0, 'pizz', m, t, 0.4 + 0.05 * s); h.tine('pluck', s % 2 ? 0 : 2, 'pizz', m + 12, t + step / 2, 0.24 + 0.04 * s); if (heat) h.tine('pluck', 1, 'marimba', m + 12, t, 0.2 + 0.03 * s); for (let j = 0; j < 2; j++) h.air('perc', 2, 'shaker', t + j * step / 2, 0.12 + 0.045 * s, 1.1 + 0.03 * s); h.hit('perc', 1, 57, t, 0.1 + 0.04 * s, 0.9 + 0.05 * s); return;
    }
    // Bell on the one, foot on the three.
    if (s === 0) { h.tine('bass', 1, 'bass', low, t, 0.64, step * 3); h.tine('bass', 1, 'bell', low + 12, t, act === 'lit' ? 0.2 : 0.42); h.hit('perc', 1, 38, t, 0.74 * rnd(0.94, 1.05)); } if (s === 4) { h.tine('bass', 1, 'bass', fifth, t, 0.5, step * 2.4); h.hit('perc', 1, 45, t, 0.36 * rnd(0.9, 1.08)); }
    if (act === 'wait') { if (s === 3 || s === 6) h.tine('pluck', s === 3 ? 0 : 2, 'pizz', notes[s === 3 ? 1 : 3], late(t), 0.42); if (s % 2) h.air('perc', 0, 'tick', t, 0.16, 0.6); return; }
    // The knees: a hop off every beat, and a stumble at the end of the bar. The shorter he is, the more of them there are.
    if (s % 2) { const i = [1, 2, 1, 3][s >> 1]; h.tine('pluck', s % 4 === 1 ? 0 : 2, 'pizz', notes[i], late(t), 0.52 * rnd(0.9, 1.08)); h.tine('pluck', s % 4 === 1 ? 0 : 2, heat ? 'marimba' : 'pizz', notes[i + 1], late(t), 0.36 * rnd(0.9, 1.08)); if (heat > 1 || s === 7 && bar % 2) h.tine('pluck', 1, 'block', notes[i] + 12, t + step / 2, 0.24); }
    if (act === 'lit') for (const j of [0, 0.5]) h.tine('pluck', j ? 2 : 0, 'marimba', spread(chord, 69, 6)[[0, 2, 1, 3, 2, 4, 3, 1][s] ^ (j ? 1 : 0)], t + j * step, 0.34 * rnd(0.85, 1.05));
    for (const [at, m0, len] of grave[bar]) if (at === s) {
      const m = m0 + up, v = rnd(0.95, 1.05), when = t + rnd(0, 0.005), dur = len * step * (len === 1 ? 0.7 : 0.88);
      if (act === 'lit') { h.tine('melody', 1, 'kalimba', m + 12, when, 0.44 * v); h.tine('melody', 2, 'box', m, when, 0.4 * v); h.wind('melody', 0, 'whistle', m, when, dur, 0.5 * v); }
      // His voice: low and grave, then a pipe, then hardly more than a whistle.
      else if (!heat) { h.wind('melody', 1, 'clarinet', m - 12, when, dur, 1.1 * v); h.wind('melody', 0, 'horn', m - 24, when, dur, 0.8 * v); h.tine('melody', 2, 'pizz', m - 12, when, 0.34 * v); }
      else if (heat === 1) { h.wind('melody', 1, 'pipe', m - 12, when, dur, 1.15 * v); h.wind('melody', 0, 'clarinet', m, when, dur, 0.55 * v); h.tine('melody', 2, 'pizz', m, when, 0.34 * v); }
      else { h.wind('melody', 1, 'whistle', m, when, dur, 0.9 * v); h.wind('melody', 0, 'pipe', m - 12, when, dur, 0.7 * v); h.tine('melody', 2, 'box', m, when, 0.42 * v); }
    }
    for (const [at, m, len] of under[bar]) if (at === s) h.wind('counter', 0, heat ? 'strings' : 'clarinet', m + up - (heat ? 0 : 12), t, len * step * 0.95, 0.7);
    if (s % 2) h.air('perc', 2, 'shaker', t + rnd(0, 0.005), (0.3 + 0.06 * heat) * rnd(0.85, 1.12), 1 + 0.06 * heat); if (s === 2 || s === 6) h.air('perc', 0, 'brush', t, 0.36 * rnd(0.9, 1.1), 0.95 + 0.08 * heat); if (act === 'lit' && s % 2 === 0) h.hit('perc', 0, 54, t, 0.24, 1.2);
    if ((s * 5 + bar * 3) % 8 < (act === 'lit' ? 3 : 1)) h.tine('sparkle', s % 2 ? 0 : 2, 'glass', spread(chord, 81, 3)[(s + bar) % 3], late(t), 0.28 * rnd(0.7, 1));
  },
};

/** Sounds to have ready before they are asked for, as the effects write them. */
export const TALLOW_SOUNDS: readonly Want[] = [['soft'], ['brush'], ['tick'], ['drop'], ['drum', 38], ['drum', 45], ['drum', 50], ...[38, 45, 50, 57, 62, 69, 81, 86].map(m => ['bell', m] as const), ...[45, 50, 57, 62].map(m => ['pizz', m] as const), ...[62, 66, 69, 74, 78, 81].flatMap(m => [['kalimba', m], ['glass', m + 12], ['box', m]] as const), ['block', 50], ['block', 62], ['block', 69]];
let drips = 0, sets = 0;
/** The great bell, struck: `v` how hard. */
const toll = (k: Kit, m: number, t: number, v: number) => { k.note('bell', m, t, 0.95 * v); k.note('bell', m + 12, t, 0.42 * v); k.note('bell', m + 19, t + 0.006, 0.3 * v); k.note('bell', m + 24, t, 0.26 * v, 2.2); k.note('box', m + 31, t, 0.2 * v, 0.9); k.note('box', m + 36, t + 0.004, 0.16 * v, 0.6); k.air('tick', t, 0.3 * v, 0.9); };

/** Captain Tallow's own sounds, in the key of his round. `n`: how often he has been lit. True if nothing else should sound. */
export function tallowEffect(k: Kit, type: string, t: number, n: number, _far: number): boolean {
  switch (type) {
    case 'boss-wake': // Something under the bell clears its throat. Hm? Hm!
      k.hush(0.45, 1.2, t); toll(k, 38, t, 0.8); k.drum(38, t, 0.5, 0.8); for (let j = 0; j < 6; j++) k.air('tick', t + 0.25 + j * 0.06 + 0.012 * j * j, 0.2 - 0.02 * j, 0.36 + 0.03 * j);
      k.sing([[0, 45, 330, 850, 0], [0.09, 47, 420, 950, 0.7], [0.2, 45, 340, 850, 0]], t + 0.35, 0.35, 0.5); k.sing([[0, 45, 330, 850, 0], [0.1, 50, 460, 1000, 1], [0.34, 57, 560, 1100, 0.9], [0.5, 56, 380, 900, 0]], t + 0.75, 0.35, 0.6); [57, 62].forEach((m, j) => k.note('pizz', m, t + 1.1 + j * 0.13, 0.4, 0.4)); return true;
    case 'boss-aim': // The tell, always the same: a cork, and up it goes, ringing.
      k.hush(0.62, 0.45, t); k.tone(50, 74, t, 0.012, 0.42, 0.27, 'triangle', 2600); k.note('pizz', 50, t, 0.6, 0.4); k.drum(57, t, 0.4, 1.3, 0.16); k.whoosh(420, 2100, 3000, t, 0.5, 0.36, 0.8); [69, 74, 81].forEach((m, j) => k.note('bell', m, t + 0.05 + j * 0.085, 0.34 - 0.05 * j, 1)); return true;
    case 'boss-swoop': // It comes down much quicker than it went.
      k.whoosh(2600, 1100, 240, t, 0.17, 0.62, 0.8); k.tone(74, 45, t, 0.02, 0.15, 0.2, 'triangle', 1800); return true;
    case 'boss-land': // The deck takes it. This is the one of the bar.
      toll(k, 38, t, 1); k.drum(38, t, 0.95, 0.8); k.drum(45, t + 0.01, 0.5, 0.85); k.air('brush', t, 0.36, 0.5); k.whoosh(300, 700, 160, t, 0.5, 0.36, 0.6); for (let j = 0; j < 4; j++) k.note('block', j % 2 ? 57 : 50, t + 0.09 + j * 0.062, 0.24 * 0.7 ** j, 0.25); return true;
    case 'boss-hit': // A match, and he has caught. Twice he is beside himself; the third time he only breathes out.
      k.hush(n > 2 ? 0.2 : 0.36, n > 2 ? 1.2 : 0.55, t); for (let j = 0; j < 4; j++) k.air('brush', t + j * 0.022, 0.17, 1.7 - 0.12 * j); k.whoosh(300, 2400, 900, t + 0.03, 0.6, 0.4, 0.6); k.drum(45, t + 0.04, 0.5, 0.8);
      if (n > 2) k.sing([[0, 57, 420, 950, 0], [0.3, 62, 640, 1150, 0.8], [0.9, 61, 560, 1050, 0.6], [1.7, 57, 380, 850, 0]], t + 0.12, 0.7, 0.42); else k.sing([[0, 57, 340, 800, 0], [0.07, 62, 380, 820, 0.9], [0.17, 60, 360, 800, 0.35], [0.24, 66, 400, 860, 1], [0.42, 74, 430, 900, 0.9], [0.55, 69, 360, 800, 0]], t + 0.05, 0.25, 0.55);
      for (const m of [50, 57, 66]) k.tone(m, m, t + 0.04, 0.06, n > 2 ? 2.4 : 1.1, 0.1, 'triangle', 1500); (n > 2 ? [62, 69, 74, 78, 81, 86] : [62, 66, 69, 74, 78]).forEach((m, j) => { const at = t + 0.05 + j * (n > 2 ? 0.12 : 0.05); k.note('kalimba', m, at, 0.36); k.note('glass', m + 12, at + 0.01, 0.16); }); return true;
    case 'drip': { // Hot: it hisses. Keep away.
      const m = penta(drips++ % 2 ? -1 : -3); k.drop(m - 12, t, 0.62); k.drop(m, t + 0.075, 0.3); k.note('bowl', m - 12, t, 0.26, 0.6); k.whoosh(3000, 4600, 2400, t + 0.05, 0.75, 0.34, 0.9); return true;
    }
    case 'set': { // Two knocks on a new step: it will bear him.
      const m = sets++ % 2 ? 66 : 62; k.note('block', m, t, 0.42, 0.5); k.note('block', m + (m === 62 ? 7 : 8), t + 0.11, 0.46, 0.6); k.note('box', m + 12, t + 0.11, 0.2, 0.9); k.air('tick', t, 0.14, 0.7); return true;
    }
    case 'hat': // Pop. And on it goes, a little crooked.
      k.note('pizz', 45, t, 0.6, 0.3); k.tone(45, 64, t, 0.01, 0.13, 0.26, 'triangle', 1600); k.drum(57, t, 0.4, 1.5, 0.12); k.note('bell', 50, t + 0.02, 0.34, 0.9); for (let j = 0; j < 4; j++) k.note('bell', j % 2 ? 80 : 81, t + 0.12 + j * 0.07, 0.11 * 0.8 ** j, 0.3);
      k.sing([[0, 47, 330, 850, 0], [0.07, 50, 430, 950, 0.8], [0.2, 45, 330, 820, 0]], t + 0.3, 0.4, 0.42); return true;
    case 'boss-calm': // He bows. The bell stands on the deck without him, and hums.
      k.hush(0.35, 1.4, t); k.note('bell', 50, t, 0.3); k.note('bell', 57, t + 0.02, 0.14); k.sing([[0, 57, 330, 850, 0], [0.4, 59, 420, 950, 0.7], [0.9, 57, 400, 900, 0.7], [1.7, 50, 320, 780, 0]], t + 0.1, 0.6, 0.3);
      for (const m of [45, 52, 57, 62]) k.tone(m, m, t + 0.05, 0.35, 1.6, 0.055, 'triangle', 1000); return true;
    case 'win': // The usual fanfare is his too, with his own bell to begin it.
      toll(k, 50, t, 0.6); toll(k, 50, t + 2.52, 0.4); return false;
  }
  return false;
}
