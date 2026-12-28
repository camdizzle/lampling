/**
 * "The Snoring Downs": an original piece written for this game. G, a lazy swing, 48 bars of 4/4 counted in threes, two beats to a second.
 * All hills begin their breaths on whole seconds, so every breath starts on a strong beat, and the next strong beat after it is the best moment to jump. A 4 s breath is two bars, the deep one of 6 s three.
 *   A  (0-15)   the game's rising fifth that leans back a step, as a yawn: up a fifth, then drowsily down; a third lower each time
 *   B  (16-23)  hopping: long and short, up and over
 *   A  (24-31)
 *   C  (32-39)  the yawn at half the speed, nearly asleep
 *   A  (40-47)
 * The band follows where he is: calm, growing over the dell, almost nothing in the still valley, fullest over the mist, a held breath before the deep hill, then playful, then home.
 * The breath in the bass is made by the engine (`sigh`) from the hill he is nearest to. The level's own small sounds are at the end.
 */
import { chord, line, penta, spread, tune, type Chord } from './audio-score';
import { layerLevels, type Score } from './audio-pieces';
import type { Kit } from './audio-noon-fx';
import type { Want } from './audio-synth';

const rnd = (a: number, b: number) => a + Math.random() * (b - a), late = (t: number) => t + rnd(0, 0.009), clamp = (x: number) => Math.max(0, Math.min(1, x));

const HG: Record<string, Chord> = {
  C: chord('C2', 'C E G B'), Bm: chord('B1', 'B D F# A'), Am: chord('A1', 'A C E G'), Em: chord('E2', 'E G B D'), G: chord('G1', 'G B D E'), 'G/B': chord('B1', 'G B D A'), D: chord('D2', 'D F# A E'), D7: chord('D2', 'D F# A C'),
};
const Y1 = `E5:5 B5:4 A5:3 | F#5:6 D5:2 E5:4 | C5:5 G5:4 E5:3 | D5:9 -:3`, HOME = `E5:2 G5:1 B5:5 A5:4 | G5:6 D5:2 E5:4 | E5:3 F#5:2 A5:1 F#5:3 D5:3 | G5:9 -:3`;
const downsTune = tune(`${Y1} | E5:5 B5:4 D6:3 | A5:6 F#5:2 D5:4 | E5:3 G5:2 E5:1 C5:3 D5:2 E5:1 | A4:9 -:3
  | E5:5 B5:4 A5:3 | F#5:6 D5:2 E5:4 | C5:5 G5:4 A5:3 | B5:9 -:3 | ${HOME}
  | B4:2 E5:1 G5:3 F#5:2 E5:1 B5:3 | A5:2 F#5:1 D5:6 -:3 | C5:2 E5:1 G5:3 F#5:2 G5:1 A5:3 | G5:2 D5:1 B4:6 -:3
  | C5:2 E5:1 A5:3 G5:2 A5:1 C6:3 | B5:5 G5:1 E5:6 | C6:2 B5:1 A5:3 G5:2 E5:1 C5:3 | D5:2 F#5:1 A5:6 -:3
  | ${Y1} | ${HOME}
  | -:6 E5:6 | B5:12 | -:3 A5:6 F#5:3 | D5:12 | -:6 C5:6 | G5:12 | -:3 F#5:5 E5:4 | A4:6 D5:6
  | E5:5 B5:4 A5:3 | F#5:6 D5:2 E5:4 | C5:5 G5:4 A5:3 | B5:9 -:3 | ${HOME}`, 12);
const U1 = `G4:12 | F#4:12 | E4:12 | B3:6 D4:6`, U2 = `C4:6 E4:6 | D4:6 B3:6 | C4:6 F#4:6 | D4:12`;
const downsUnder = tune(`${U1} | G4:12 | F#4:6 A4:6 | G4:6 E4:6 | F#4:12 | G4:12 | F#4:12 | E4:12 | G4:6 E4:6 | ${U2}
  | G4:12 | F#4:12 | E4:12 | D4:12 | E4:12 | G4:12 | E4:12 | F#4:12 | ${U1} | ${U2}
  | E4:12 | G4:12 | D4:12 | B3:12 | E4:12 | C4:12 | C4:12 | F#4:12 | G4:12 | F#4:12 | E4:12 | G4:6 E4:6 | ${U2}`, 12);
/** A small hop after each off-beat: which chord note, on each third of a beat; -1 rests. */
const HOPS = [[-1, -1, -1, 2, -1, 4, -1, -1, -1, 3, -1, 1], [-1, -1, -1, 3, -1, 5, -1, -1, 2, 3, -1, 4], [-1, -1, 1, 2, -1, -1, -1, -1, 3, 4, -1, 2]], HOP_CALM = [0, -1, -1, -1, -1, 3, -1, -1, -1, 2, -1, -1];

/** Straight lines between points [x, value]. */
export const along = (p: readonly (readonly [number, number])[], x: number) => { if (x <= p[0][0]) return p[0][1]; for (let i = 1; i < p.length; i++) if (x < p[i][0]) return p[i - 1][1] + (p[i][1] - p[i - 1][1]) * (x - p[i - 1][0]) / (p[i][0] - p[i - 1][0]); return p[p.length - 1][1]; };
/** How far the band is ahead of the flowers, how much of it plays at all, and how lively the brushes are. */
const LIFT = [[70, 0], [108, 0.3], [122, 0.34], [162, 0.4], [174, 0.4], [190, 0.25], [214, 0.25], [222, 0.1]] as const, SOUNDS = [[106, 1], [111, 0.1], [119, 0.1], [123, 1], [160, 1], [165, 0.04], [171.5, 0.04], [174.5, 1]] as const, LIVELY = [[172, 1], [176, 0.35], [187, 0.35], [191, 1.15], [213, 1.15], [220, 0.4]] as const;

export const downs: Score = {
  bars: 48, steps: 12, step: 1 / 6, beat: 3, key: -7, trim: 1, land: true, melody: downsTune, counter: downsUnder,
  dusk: line('C Bm Am Em C Bm Am D  C Bm Am Em C G/B D7 Em  Em Bm C G/B Am Em Am D  C Bm Am Em C G/B D7 Em  C C Bm Bm Am Am D D  C Bm Am Em C G/B D7 G', HG),
  dawn: line('C G/B Am G C G/B Am D  C G/B Am Em C G/B D7 G  Em Bm C G/B Am G Am D  C G/B Am G C G/B D7 G  C C G/B G/B Am Am D D  C G/B Am Em C G/B D7 G', HG),
  mix: { pad: [0.5, 0.75], pluck: [0.56, 0.5], echo: [0.42, 0.25], bass: [0.44, 0], melody: [0.74, 0.15], perc: [0.62, 0.4], counter: [0.36, 0.3], sparkle: [0.34, 0.7] },
  pad: { low: 54, count: 4, attack: 0.6, release: 0.9, level: 0.105 },
  live: { room: () => 1, moods: [{}, { x: 200 }] },
  levels({ progress, dawn, x = 0 }) {
    const l = layerLevels(clamp(progress + along(LIFT, x) * clamp(progress * 3)), dawn), k = Math.max(dawn, along(SOUNDS, x));
    // Before the deep hill one chord is held; in the valley even that is faint.
    l.pad *= x > 140 ? 1 : 0.35 + 0.65 * k; for (const n of ['pluck', 'echo', 'bass', 'melody', 'perc', 'counter', 'sparkle'] as const) l[n] *= k; l.perc *= Math.max(dawn * 0.8, along(LIVELY, x)); return l;
  },
  play(h, s, t, { bar, pass, chord, bright, progress, step, on, x = 0 }) {
    const nod = bar >= 32 && bar < 40, hop = bar >= 16 && bar < 24, calm = progress < 0.1 && !bright, romp = x > 188 && x < 216, notes = spread(chord, 55, 6);
    const row = calm || nod ? HOP_CALM : HOPS[(bar + (bar >> 2) + pass) % 3];
    if (row[s] >= 0) {
      const v = (s % 3 ? 0.36 : 0.5) * rnd(0.88, 1.08), when = late(t); h.tine('pluck', s % 2 ? 0 : 2, 'felt', notes[row[s]], when, v, step * (s % 3 ? 1.6 : 2.4));
      if (s % 3 === 0 && !calm) h.tine('pluck', s % 2 ? 0 : 2, 'felt', notes[Math.max(0, row[s] - 2)], when, v * 0.6, step * 2);
      if (romp) h.tine('pluck', 1, 'marimba', notes[row[s]] + 12, when, v * 0.6);
    }
    if (on.echo > 0.02 && bar % 4 < 2) for (const [at, m, len] of downsTune[bar]) if (at === s) h.tine('echo', 1, 'bowl', m, late(t), len > 3 ? 0.5 : 0.36);
    if (on.bass > 0.01) {
      // On tiptoe: one, three, and now and then a small step up into the next bar.
      const low = chord.bass, up = low + (chord.pcs.indexOf((low + 7) % 12) >= 0 ? 7 : 8);
      if (s === 0) h.tine('bass', 1, 'bass', low, t, nod ? 0.44 : 0.6, step * (nod ? 11 : 4.6)); if (s === 6 && !nod) h.tine('bass', 1, 'bass', up, t, 0.46, step * 4);
      if (s === 11 && bar % 2 && !nod) h.tine('bass', 1, 'bass', up, t, 0.3, step * 0.9);
    }
    if (on.melody > 0.01) for (const [at, m, len] of downsTune[bar]) if (at === s) {
      const v = (s === 0 ? 0.62 : 0.54) * rnd(0.93, 1.05), when = t + rnd(0, 0.006), dur = len * step;
      h.tine('melody', 1, nod ? 'bowl' : 'felt', m, when, nod ? v : v * 1.12);
      // The second time it yawns: a soft horn that slides up into its notes.
      if (!hop && (nod || (bar >> 3) % 2 === (pass + 1) % 2)) h.wind('melody', 0, 'horn', m - 12, when, dur * 0.94, nod ? 0.7 : 0.9 * rnd(0.94, 1.05)); else if (hop) h.tine('melody', 2, 'marimba', m, when, v * 0.6); else if (len >= 4) h.tine('melody', 2, 'glass', m, when, v * 0.26);
      if (bright && len >= 4) h.tine('melody', 0, 'glass', m + 12, when + step, v * 0.14);
    }
    if (on.counter > 0.01) for (const [at, m, len] of downsUnder[bar]) if (at === s) h.wind('counter', 0, x > 172 && x < 190 || bright ? 'strings' : 'clarinet', m, t, len * step * 0.97, 0.8);
    if (on.perc > 0.01) {
      // Brushes: long, long-short, long, long-short.
      if ([0, 3, 5, 6, 9, 11].indexOf(s) >= 0) h.air('perc', 2, 'shaker', t + rnd(0, 0.007), (s % 3 ? 0.42 : 0.26) * rnd(0.85, 1.12) * (nod ? 0.5 : 1), rnd(0.86, 0.96));
      if (!nod) {
        if (s === 3 || s === 9) h.air('perc', 0, 'brush', t + 0.004, 0.5 * rnd(0.9, 1.1), rnd(0.82, 0.9));
        const hit = s === 0 ? [45, 0.5] : s === 6 ? [50, 0.28] : s === 11 ? [57, bar % 4 === 3 ? 0.34 : 0.2] : bar % 8 === 7 && s === 8 ? [54, 0.3] : null; if (hit) h.hit('perc', 1, hit[0], t + rnd(0, 0.005), hit[1] * rnd(0.9, 1.08));
      }
    }
    if (on.sparkle > 0.01 && !nod && (s * 5 + bar * 7) % 12 < 2) h.tine('sparkle', s % 2 ? 0 : 2, 'glass', spread(chord, 81, 4)[(s + bar) % 4], late(t), 0.28 * rnd(0.7, 1));
  },
};

/** Sounds to have ready before they are asked for. Already in the piece's key. */
export const DOWNS_SOUNDS: readonly Want[] = [['soft'], ['brush'], ['tick'], ...[-7, -6, -4, -3, -2, 0, 1, 2, 3, 4, 5].flatMap(n => [['felt', penta(n) - 7], ['kalimba', penta(n) - 7]] as const), ...[-7, -5, -3].map(n => ['pizz', penta(n) - 7] as const), ...[-4, -3, -1, 1].map(n => ['block', penta(n) - 7] as const)];

/** The level's own sounds, over or instead of the common ones: true if nothing else should sound. `far`: 0 where he stands, 1 as far off as a hill can be heard. */
export function downsEffect(k: Kit, type: string, t: number, row: number, far: number): boolean {
  const near = (1 - clamp(far)) ** 1.5;
  switch (type) {
    // Felt more than heard: weight shifting under a quilt.
    case 'inhale': k.whoosh(110, 260, 190, t, 1.7, 0.3 * near, 0.7); k.tone(47, 53, t, 0.9, 1.7, 0.09 * near, 'triangle', 260); return true;
    case 'exhale': k.whoosh(330, 240, 110, t + 0.05, 1.8, 0.24 * near, 0.6); return true;
    case 'thrown': {
      // A quilt pulled tight, and up he goes; the harder the throw, the further the run gets.
      const n = clamp(row); k.drum(45, t, 0.3 + 0.3 * n, 0.8, 0.4); k.air('brush', t, 0.16 + 0.2 * n, 0.55); k.whoosh(200, 900 + 1100 * n, 600, t, 0.35 + 0.35 * n, 0.2 + 0.32 * n, 0.7); k.tone(50, 57 + 5 * Math.round(n), t, 0.03, 0.3 + 0.25 * n, 0.1 + 0.1 * n, 'triangle', 1100);
      [-5, -3, -2, 0, 2].slice(0, 2 + Math.round(3 * n)).forEach((d, j) => { k.note('felt', penta(d), t + 0.03 + j * 0.062, 0.26 + 0.05 * j, 0.9); if (n > 0.7 && j > 2) k.note('glass', penta(d) + 12, t + 0.05 + j * 0.062, 0.14); }); return true;
    }
    case 'pegs': {
      // The line gives, and the pegs along it knock together.
      k.drum(57, t, 0.12, 0.9, 0.2); k.note('pizz', penta(-7), t, 0.34, 0.5); k.note('pizz', penta(-5), t + 0.012, 0.2, 0.5); k.whoosh(600, 1300, 500, t, 0.25, 0.12);
      let at = t + 0.02; [-1, -4, -3, 1, -3, -4].forEach((d, j) => { k.note('block', penta(d), at, 0.3 * 0.78 ** j, 0.4); if (j < 3) k.air('tick', at + 0.01, 0.12 * 0.7 ** j, 1.2); at += 0.045 + 0.017 * j + rnd(0, 0.012); }); return true;
    }
    case 'stir': // A Snuffer looks up: a tin hat lifted, and hm?
      k.air('tick', t, 0.2, 0.7); k.note('pizz', penta(-7), t + 0.02, 0.26, 0.4); k.note('pizz', penta(-5), t + 0.16, 0.3, 0.4); k.air('brush', t, 0.1, 1.1); return true;
    case 'stomp': // On top of the usual bounce: in a row, each a step further up.
      if (row > 1) { const d = 2 * Math.min(row, 5) - 1; k.note('felt', penta(d), t + 0.05, 0.36, 1); k.note('glass', penta(d), t + 0.05, 0.22, 1.2); k.note('glass', penta(d + 2), t + 0.13, 0.16); if (row > 2) k.note('glass', penta(d + 4), t + 0.21, 0.14); }
      return false;
  }
  return false;
}

/** For the engine: how loud the breath of a hill is, `gap` units from its edge. */
export const breathAt = (gap: number) => 1 - clamp((gap - 2) / 4);
