/**
 * "The Old Sorting House": an original piece written for this game. F sharp minor by lamplight, A major at dawn. 48 bars of 4/4 at 115 beats a minute, counted in sixteenths.
 * An office that kept its hours after everyone went home. One clerk's stamp never stops: ink on the off-beat, then the postmark. Every flower brings somebody back to a desk.
 *   A  (0-15)   the game's rising fifth that leans back a step, filed in small neat notes; each line waits for the counter bell to answer it
 *   B  (16-23)  the same fifth in long notes: what the letters would have said
 *   A  (24-31)
 *   C  (32-39)  one clerk alone at the window
 *   A  (40-47)
 * The band follows the rooms: thin at the long counter, music boxes in the birthday attic, rollers and plungers round the sorting machine, hardly a breath in the reading corner, everyone on the open floor.
 * The level's own small sounds, and what only its creatures' feet can tell, are at the end.
 */
import { chord, line, penta, spread, tune, type Chord } from './audio-score';
import { layerLevels, type Score } from './audio-pieces';
import { along, downsEffect } from './audio-downs';
import type { Kit } from './audio-noon-fx';
import type { Want } from './audio-synth';
import type { Ear } from './audio';
import { level } from './level';

const rnd = (a: number, b: number) => a + Math.random() * (b - a), late = (t: number) => t + rnd(0, 0.007), clamp = (x: number) => Math.max(0, Math.min(1, x));

const HS: Record<string, Chord> = {
  'F#m': chord('F#1', 'F# A C# E'), D: chord('D2', 'D F# A C#'), A: chord('A1', 'A C# E B'), A6: chord('A1', 'A C# E F#'), 'A/C#': chord('C#2', 'A C# E B'), E: chord('E2', 'E G# B F#'), 'E/G#': chord('G#1', 'E G# B D'),
  Bm: chord('B1', 'B D F# A'), 'C#m': chord('C#2', 'C# E G# B'), C7: chord('C#2', 'C# F G# B'), Es: chord('E2', 'E A B D'), Dm7: chord('D2', 'D F# A E'),
};
const A1 = `F#4:2 C#5:4 B4:2 -:2 C#5:2 G#4:2 A4:2 | B4:4 F#4:4 -:4 F#4:2 A4:2 | E5:4 C#5:2 D5:2 -:2 B4:2 C#5:4 | B4:6 -:10`;
const A2 = `F#4:2 C#5:4 B4:2 -:2 C#5:2 A4:2 C#5:2 | F#5:4 D5:4 -:4 E5:2 D5:2`;
const A3 = `E5:2 A5:4 F#5:2 D5:2 -:2 C#5:2 D5:2 | D5:4 B4:4 -:4 C#5:2 D5:2 | B4:4 C#5:2 G#4:2 -:2 A4:2 G#4:4 | F#4:8 -:8`;
export const sortingTune = tune(`${A1} | ${A2} | C#5:4 B4:2 D5:2 -:2 C#5:2 B4:4 | G#4:6 -:10
  | F#4:2 C#5:4 B4:2 -:2 C#5:2 G#4:2 A4:2 | B4:4 F#4:4 -:4 F#4:2 A4:2 | E5:4 C#5:2 D5:2 -:2 E5:2 F#5:4 | E5:6 -:4 D5:2 C#5:2 B4:2 | ${A3}
  | A4:4 F#5:8 E5:4 | G#4:4 B4:12 | C#5:4 G#5:8 F#5:4 | E5:4 C#5:12 | D5:4 A5:8 G#5:4 | G#5:4 E5:8 F#5:4 | F#5:6 E5:2 D5:4 C#5:4 | D5:4 E5:8 -:4
  | ${A1} | ${A2} | C#5:4 B4:2 D5:2 -:2 C#5:2 B4:4 | G#4:6 -:10
  | -:4 C#5:12 | -:4 F#5:8 E5:4 | E5:16 | -:16 | -:4 C#5:8 A4:4 | D5:12 -:4 | -:4 E5:8 C#5:4 | -:4 B4:4 G#4:8
  | ${A1} | ${A3}`, 16);
const U1 = `A4:8 E4:8 | F#4:16 | A4:8 E4:8 | G#4:16`, U2 = `A4:8 E4:8 | F#4:8 A4:8`;
const sortingUnder = tune(`${U1} | ${U2} | F#4:16 | E4:16
  | ${U1} | F#4:16 | D4:8 F#4:8 | B3:16 | C#4:16
  | F#4:16 | E4:8 F#4:8 | E4:16 | A4:8 G#4:8 | F#4:16 | B4:8 G#4:8 | F#4:8 D4:8 | A4:8 G#4:8
  | ${U1} | ${U2} | F#4:16 | E4:16
  | A4:16 | A4:16 | C#4:16 | G#4:16 | F#4:16 | F#4:16 | G#4:16 | B3:16
  | ${U1} | F#4:16 | D4:8 F#4:8 | B3:16 | C#4:16`, 16);
/** Pizzicato: which chord note, on each sixteenth; -1 rests. Neat as pigeonholes, and never quite the same shelf twice. */
const PIZZ = [[0, -1, 3, -1, 2, -1, 3, -1, 1, -1, 4, -1, 2, -1, 3, -1], [0, -1, 2, -1, 4, -1, 2, 3, 1, -1, 3, -1, 5, -1, 3, -1], [0, -1, 4, -1, 3, -1, 2, -1, 1, 2, 3, -1, 4, -1, 2, -1]], PIZZ_CALM = [0, -1, -1, -1, 3, -1, -1, -1, 1, -1, -1, -1, 2, -1, -1, -1];

/** How far the band is ahead of the flowers along the road; how much of it plays; how lively the desks are; how near the sorting machine is. */
const LIFT = [[20, 0.05], [40, 0.2], [62, 0.2], [88, 0.12], [156, 0.12], [162, 0.35], [174, 0.35], [190, 0.3], [198, 0.15]] as const, SOUNDS = [[86, 1], [91, 0.4], [99, 0.4], [106, 1], [129, 1], [134, 0.2], [151, 0.2], [157, 1]] as const, LIVELY = [[86, 1], [90, 0.5], [100, 0.5], [106, 1.1], [156, 1], [160, 1.25], [172, 1.25], [180, 1], [196, 1], [202, 0.6]] as const, MACHINE = [[97, 0], [106, 1], [127, 1], [135, 0]] as const;
/** Up under the roof with the birthday parcels. */
const inAttic = (x: number, y: number) => clamp((x - 74) / 2) * clamp((87 - x) / 1) * clamp((y - 5.6) / 0.8);

export const sorting: Score = {
  bars: 48, steps: 16, step: 0.13, beat: 4, key: -5, trim: 1, melody: sortingTune, counter: sortingUnder,
  dusk: line('F#m D A/C# E F#m D Bm C#m  F#m D A/C# E D Bm C7 F#m  D E C#m F#m D E Bm Es  F#m D A/C# E F#m D Bm C#m  F#m D A E/G# F#m Bm C#m C7  F#m D A/C# E D Bm C7 F#m', HS),
  dawn: line('A Dm7 A/C# E F#m D Bm E  A Dm7 A/C# E D Bm E/G# A6  D E C#m F#m D E Bm Es  A Dm7 A/C# E F#m D Bm E  A D A/C# E F#m Bm C#m E  A Dm7 A/C# E D Bm E/G# A6', HS),
  mix: { pad: [0.44, 0.75], pluck: [0.62, 0.45], echo: [0.56, 0.5], bass: [0.44, 0], melody: [0.7, 0.15], perc: [0.6, 0.45], counter: [0.36, 0.3], sparkle: [0.34, 0.7] },
  pad: { low: 54, count: 4, attack: 0.6, release: 0.9, level: 0.1 },
  live: { room: () => 1, slow: 0.4, moods: [{}, { x: 80, y: 7 }, { x: 118, y: 3 }, { x: 144, y: 10 }] },
  levels({ progress, dawn, x = 0, y = 0 }) {
    const l = layerLevels(clamp(progress + along(LIFT, x) * clamp(progress * 3)), dawn), up = inAttic(x, y), here = Math.max(dawn, along(SOUNDS, x));
    for (const n of ['bass', 'melody', 'perc', 'counter', 'sparkle'] as const) l[n] *= here; l.pluck *= 0.35 + 0.65 * here; l.pad *= 0.6 + 0.4 * here; l.perc *= along(LIVELY, x);
    // In the attic the office is heard through the floor.
    l.perc *= 1 - 0.85 * up; l.bass *= 1 - 0.6 * up; l.pluck *= 1 - 0.55 * up; l.melody *= 1 - up; l.counter *= 1 - 0.3 * up;
    l.echo = Math.max(l.echo * here, up, along(MACHINE, x) * (0.55 + 0.45 * progress) * (1 - dawn)); return l;
  },
  play(h, s, t, { bar, pass, chord, bright, progress, step, on, x = 0, y = 0 }) {
    const alone = bar >= 32 && bar < 40, song = bar >= 16 && bar < 24, calm = progress < 0.1 && !bright, notes = spread(chord, 54, 6), up = inAttic(x, y), still = x > 131 && x < 154 && !bright, works = along(MACHINE, x) * (bright ? 0 : 1);
    // The stamp that never stops: ink, then the postmark.
    if (s === 4 || s === 12) h.air('pluck', 0, 'tick', t, 0.2 * rnd(0.9, 1.1), 0.62);
    if (s === 6 || s === 14) { const v = (s === 6 ? 1 : 0.8) * rnd(0.92, 1.06); h.hit('pluck', 0, 57, t, 0.42 * v, 1.25); h.tine('pluck', 0, 'block', chord.bass + 24, t, 0.3 * v, 0.3); }
    const row = calm || alone || still ? PIZZ_CALM : PIZZ[(bar + (bar >> 2) + pass) % 3];
    if (row[s] >= 0) h.tine('pluck', s % 4 ? 2 : 1, 'pizz', notes[row[s]], late(t), (s === 0 ? 0.62 : s % 4 ? 0.42 : 0.5) * rnd(0.88, 1.08));
    // The counter bell answers every line. Later somebody on the other side has one too.
    if (bar % 4 === 3 && !up) { const top = spread(chord, 82, 3); if (s === 8) h.tine('pluck', 1, 'desk', top[0], late(t), 0.44); if (s === 11 && progress > 0.45) h.tine('pluck', 2, 'desk', top[1], late(t), 0.3); if (s === 13 && progress > 0.75) h.tine('pluck', 0, 'desk', top[2], late(t), 0.24); }
    if (on.echo > 0.02) {
      if (up > 0.5) for (const [at, m, len] of sortingTune[bar]) { if (at === s) { h.tine('echo', 1, 'box', m + 12, late(t), 0.56 * up); if (len >= 4) h.tine('echo', 2, 'glass', m + 12, late(t), 0.2 * up); } }
      else if (on.melody < 0.5 && !still && bar % 4 < 2) for (const [at, m, len] of sortingTune[bar]) if (at === s) h.tine('echo', 1, 'felt', m, late(t), len > 2 ? 0.44 : 0.34);
      if (works > 0.05) {
        // Rollers, a plunger, and paper sliding through; it goes past from right to left as he does.
        const from = x < 112 ? 2 : x < 122 ? 1 : 0, v = works * rnd(0.9, 1.08); if (s % 4 === 0) h.tine('echo', from, 'block', chord.bass + (s % 8 ? 31 : 24) - (s % 8 && chord.pcs.indexOf((chord.bass + 7) % 12) < 0 ? 7 : 0), t, 0.32 * v, 0.4);
        if (s % 4 === 2) h.air('echo', from, 'tick', t, 0.26 * v, 0.5); if (s % 8 === 5) h.air('echo', from, 'brush', t, 0.3 * v, 1.7); if (s === 7 || s === 15) h.hit('echo', from, 50, t, 0.3 * v, 0.84); if (s === 10 && bar % 2) h.tine('echo', from, 'desk', spread(chord, 76, 2)[1], t, 0.16 * v, 0.5);
      }
    }
    if (on.bass > 0.01) {
      const low = chord.bass < 33 ? chord.bass + 12 : chord.bass, fifth = low + (chord.pcs.indexOf((low + 7) % 12) >= 0 ? 7 : 12), soft = alone || still;
      if (s === 0) { h.tine('bass', 1, 'bass', low, t, soft ? 0.44 : 0.6, step * (soft ? 15 : 6)); if (!soft) h.tine('bass', 1, 'pizz', low + 12, t, 0.34); }
      if (s === 8 && !soft) { h.tine('bass', 1, 'bass', fifth, t, 0.46, step * 5); h.tine('bass', 1, 'pizz', fifth + 12, t, 0.24); } if (s === 14 && bar % 2 && !soft) h.tine('bass', 1, 'bass', low, t, 0.3, step * 1.8);
    }
    if (on.melody > 0.01) for (const [at, m, len] of sortingTune[bar]) if (at === s) {
      const v = rnd(0.94, 1.05), when = t + rnd(0, 0.005), dur = len * step;
      // A clarinet that keeps its cuffs clean; strings pick at the same notes below, and join in when the letters speak.
      h.wind('melody', 1, 'clarinet', m, when, dur * (len <= 2 ? 0.62 : len >= 8 ? 0.95 : 0.8), (song ? 0.86 : alone ? 0.84 : 0.94) * v);
      if (!song && !alone) h.tine('melody', 2, 'pizz', m - 12, when, 0.44 * v); if (song) h.wind('melody', 2, 'strings', m, when, dur, 0.5 * v); if (alone) h.tine('melody', 0, 'felt', m, when, 0.34 * v);
      if (len >= 4 && !alone) h.tine('melody', 0, 'box', m + 12, when, 0.13 * v); if (bright && len >= 4) h.tine('melody', 0, 'glass', m, when, 0.22 * v);
    }
    if (on.counter > 0.01) for (const [at, m, len] of sortingUnder[bar]) if (at === s) h.wind('counter', 0, 'strings', m, t, len * step * 0.96, 0.9);
    if (on.perc > 0.01 && !alone) {
      // Desk after desk is taken up again: sleeves on paper, a second stamp, a drawer.
      if (s % 2) h.air('perc', 2, 'shaker', t + rnd(0, 0.005), (s % 4 === 3 ? 0.36 : 0.22) * rnd(0.85, 1.12), rnd(1, 1.12)); if (s === 0) h.hit('perc', 1, 45, t, 0.52 * rnd(0.92, 1.06)); if (s === 10 && !song) h.hit('perc', 1, 45, t, 0.28 * rnd(0.9, 1.1));
      if (progress > 0.4 && (s === 11 || s === 12 && bar % 2 === 0)) { h.hit('perc', 2, 57, t, (s === 12 ? 0.32 : 0.22) * rnd(0.9, 1.08), 1.5); h.tine('perc', 2, 'block', chord.bass + 36, t, s === 12 ? 0.2 : 0.13, 0.3); }
      if (bar % 4 === 1 || bright && bar % 4 === 3) { if (s === 8) h.air('perc', 0, 'brush', t, 0.44, 0.52); if (s === 13) { h.hit('perc', 0, 50, t, 0.36, 1.15); h.air('perc', 0, 'tick', t, 0.16, 0.45); } }
    }
    // Letters stirring.
    if (on.sparkle > 0.01 && !still && (s * 5 + bar * 7) % 16 < 3) h.tine('sparkle', s % 2 ? 0 : 2, s % 3 ? 'glass' : 'box', spread(chord, 81, 4)[(s + bar) % 4], late(t), 0.28 * rnd(0.7, 1));
  },
};

/** Sounds to have ready before they are asked for, already in the piece's key. */
export const SORTING_SOUNDS: readonly Want[] = [['soft'], ['brush'], ['tick'], ['drum', 57], ['drum', 38], ...[-5, -3, -1, 0, 2, 4].map(n => ['pizz', penta(n) - 5] as const), ...[-10, -8, -5, -3, -2, 0].map(n => ['desk', penta(n) - 5] as const), ...[-5, 0].map(n => ['kalimba', penta(n) - 5] as const), ['block', 42], ['block', 54]];

let bale = 0, baleAt = -9;
/** The level's own sounds, over or instead of the common ones: true if nothing else should sound. `far`: 0 where he stands, 1 as far off as anything can be heard. */
export function sortingEffect(k: Kit, type: string, t: number, row: number, far: number): boolean {
  switch (type) {
    case 'burst': {
      // The string snaps, and everybody's letters are out at once. Three in a row climb.
      bale = t >= baleAt && t - baleAt < 0.5 ? Math.min(4, bale + 1) : 0; baleAt = t; const d = [-5, -3, 0, 2, 4][bale];
      k.drum(45, t, 0.4, 1, 0.3); k.note('pizz', penta(d), t, 0.56, 0.6); k.note('pizz', penta(d) + 12, t + 0.008, 0.26, 0.5); k.air('tick', t, 0.3, 1.5); k.whoosh(700, 3200, 900, t, 0.5, 0.3, 0.6);
      for (let j = 0, at = t + 0.02; j < 9; j++) { k.air('brush', at, 0.3 * 0.84 ** j, rnd(1.5, 2.3)); at += 0.028 + 0.011 * j + rnd(0, 0.012); }
      k.note('kalimba', penta(d + 2), t + 0.1, 0.15, 0.9); return true;
    }
    case 'bloom': // Over the flower's own: letters lift and settle.
      k.whoosh(900, 2600, 1200, t + 0.15, 1.3, 0.1, 0.6); for (let j = 0; j < 7; j++) k.air('brush', t + 0.25 + j * 0.13 + rnd(0, 0.05), 0.085 * (1 - j * 0.1), rnd(1.7, 2.5)); return false;
    case 'stir': return downsEffect(k, 'stir', t, 0, far);
  }
  return stamperEffect(k, type, t, row, far);
}
/** The Stamper, wherever one walks. */
export function stamperEffect(k: Kit, type: string, t: number, row: number, far: number): boolean {
  switch (type) {
    case 'tread': { // Brass on two feet, left and right: heel, and the little plate under it.
      const v = (1 - clamp(far * 1.7)) ** 1.6, m = row % 2 ? 54 : 50; if (v < 0.02) return true; k.tone(m + 7, m, t, 0.005, 0.11, 0.2 * v, 'triangle', 900); k.note('desk', m + 12, t, 0.2 * v, 0.13); k.note('desk', m + 24, t + 0.012, 0.07 * v, 0.1); k.whoosh(1700, 1300, 700, t, 0.07, 0.16 * v, 0.9); return true;
    }
    case 'cock': // It has noticed him: the spring is wound a turn.
      for (let j = 0; j < 4; j++) k.note('desk', penta(-5 + j), t + j * 0.05, 0.1 + 0.02 * j, 0.14); k.tone(50, 57, t, 0.02, 0.26, 0.1, 'triangle', 900); return true;
    case 'spring': {
      // A wound coil lets go: down into it, then up the whole way with him, and it goes on trembling below.
      k.drum(50, t, 0.7, 1, 0.5); k.tone(45, 69, t, 0.01, 0.36, 0.24, 'triangle', 1500); k.whoosh(300, 1700, 900, t, 0.34, 0.24);
      [-5, -3, 0, 2, 4].forEach((d, j) => k.note(j < 2 ? 'pizz' : 'kalimba', penta(d), t + j * 0.045, 0.4 - j * 0.03, 1)); for (let j = 0; j < 7; j++) k.note('desk', penta(-5), t + 0.05 + j * 0.052, 0.16 * 0.74 ** j, 0.07); return true;
    }
    case 'topple': // Over it goes: a pot lid settling on a counter.
      k.drum(38, t, 0.62, 1.1, 0.5); k.drum(57, t + 0.02, 0.3, 1.3, 0.3); k.whoosh(900, 1300, 400, t, 0.24, 0.24); k.note('desk', penta(-5), t, 0.4, 1.1); k.note('desk', penta(-2), t + 0.015, 0.24, 0.8);
      for (let j = 0, at = t + 0.2; j < 6; j++) { k.note('desk', penta(j % 2 ? -2 : -3), at, 0.2 * 0.78 ** j, 0.12); k.air('tick', at, 0.13 * 0.78 ** j, 0.55); at += 0.13 * 0.78 ** j; } return true;
    case 'upright': // Rocking, and on its feet again.
      k.note('desk', penta(-3), t, 0.13, 0.2); k.tone(45, 50, t, 0.03, 0.24, 0.14, 'triangle', 700); k.drum(45, t + 0.14, 0.32, 1.1, 0.3); k.note('desk', penta(-5), t + 0.15, 0.22, 0.7); return true;
  }
  return false;
}

/** Listens to the feet of every Stamper: a step for so much ground covered, the same as its feet are drawn by. */
export function sortingEar(): Ear {
  const STRIDE = Math.PI / 6.4, feet = new Map<number, { x: number; gone: number; n: number }>();
  return (s, _t, x, _y, to) => level.spawns.forEach((sp, i) => {
    if (sp.kind !== 'stamper') return; const e = s.enemies[i], f = feet.get(i) ?? { x: e.x, gone: 0, n: 0 }, d = Math.abs(e.x - f.x); feet.set(i, f); f.x = e.x; if (d > 1 || e.down || !e.alive || Math.abs(e.y - s.y) > 4) return;
    f.gone += d; if (f.gone >= STRIDE) { f.gone %= STRIDE; f.n++; if (Math.abs(e.x - x) < 14) to.sound('tread', f.n, e.x); }
  });
}
