/**
 * "The Dusk Hauler" and "Hats Off": original pieces written for this game.
 *
 * The Dusk Hauler: a ship's song in the dark, G minor and B flat, 6/8, 32 bars of two seconds. A gust and the lull after it are 4 s, two bars: the harp of the rigging climbs while the wind blows and sinks while it hangs, and State.t keeps them together.
 *   A  (0-15)   the game's rising fifth that leans back a step, up again, and down a third: longing. Then a step lower, then reaching further
 *   B  (16-23)  over the rail, higher
 *   C  (24-27)  almost nothing: four long notes
 *   A  (28-31)
 * One tune, four harmonies: under three hanging sails G minor over open fifths; each sail that rolls up opens the next one, until the same notes stand in B flat, by morning light. It ends on B flat, which is at home in all of them.
 * On the foredeck, and after it is all over, only wind and rope are left.
 *
 * Hats Off: the closing scene, 6 bars at the step of the map's tune, 0.36 s, which is also how far apart the hats lift. The first of ten chimes is on the third bar's one. Every chime leaves a voice behind, and the ten together are the chord. Then the bass comes home, the last of the dusk rolls up, and the map's tune goes on from there.
 */
import { chord, line, penta, spread, tune, type Chord, type Note } from './audio-score';
import type { Levels, Mood, Score } from './audio-pieces';
import type { Kit } from './audio-noon-fx';
import type { Want } from './audio-synth';
import { TALLOW_SOUNDS, tallowEffect } from './audio-tallow';

const rnd = (a: number, b: number) => a + Math.random() * (b - a), late = (t: number) => t + rnd(0, 0.009);
const lines = (p: readonly (readonly [number, number])[], x: number) => { if (x <= p[0][0]) return p[0][1]; for (let i = 1; i < p.length; i++) if (x < p[i][0]) return p[i - 1][1] + (p[i][1] - p[i - 1][1]) * (x - p[i - 1][0]) / (p[i][0] - p[i - 1][0]); return p[p.length - 1][1]; };

const HD: Record<string, Chord> = {
  G5: chord('G1', 'G D'), Gm: chord('G1', 'G Bb D'), Gm7: chord('G1', 'G Bb D F'), Gsus: chord('G1', 'G C D F'), Dm7: chord('D2', 'D F A C'), D7: chord('D2', 'D F# A C'), Dsus: chord('D2', 'D G A C'), Cm: chord('C2', 'C Eb G'), 'Cm/Eb': chord('Eb2', 'C Eb G'), 'Dm/F': chord('F1', 'D F A C'), Cm7: chord('C2', 'C Eb G Bb'), Cm6: chord('C2', 'C Eb G A'),
  Eb: chord('Eb2', 'Eb G Bb D'), Eb6: chord('Eb2', 'Eb G Bb C'), Eb9: chord('Eb2', 'Eb G Bb F'), F: chord('F1', 'F A C G'), F7: chord('F1', 'F A C Eb'), 'F/A': chord('A1', 'F A C G'), Bb: chord('Bb1', 'Bb D F C'), 'Bb/D': chord('D2', 'Bb D F C'), 'Bb/F': chord('F1', 'Bb D F C'), 'Bb/Eb': chord('Eb2', 'Bb D F C'), Fsus: chord('F1', 'F Bb C G'), Bbo: chord('Bb1', 'Bb F'),
};
const haulTune = tune(`G4:4 D5:6 C5:2 | D5:4 Bb4:6 -:2 | F4:4 C5:6 Bb4:2 | C5:4 A4:6 -:2 | G4:4 Eb5:6 D5:2 | C5:4 D5:2 Bb4:6 | A4:4 C5:2 G4:6 | A4:9 -:3
  | G4:4 D5:6 C5:2 | D5:4 F5:6 Eb5:2 | D5:4 C5:2 F4:6 | A4:4 C5:6 -:2 | G4:4 Eb5:6 F5:2 | D5:4 F5:2 Bb4:6 | C5:4 F4:2 A4:6 | Bb4:10 -:2
  | F5:6 D5:4 Eb5:2 | F5:4 Bb5:8 | A5:4 G5:2 F5:6 | D5:9 -:3 | Eb5:6 C5:4 D5:2 | Eb5:4 G5:8 | F5:4 Eb5:2 D5:4 C5:2 | C5:9 -:3
  | -:4 D5:8 | G4:12 | -:4 C5:8 | F4:12
  | G4:4 D5:6 C5:2 | D5:4 Bb4:6 G4:2 | Eb5:4 D5:2 C5:4 A4:2 | Bb4:10 -:2`, 12);
/** By how many sails are up. */
export const SKIES: Chord[][] = [
  line(`G5 Gm Gsus Dm7 Cm Gm Cm6 D7  G5 Gm7 Dm7 Dm7 Cm/Eb Gm Dm7 Gm  Gm7 Gm7 Dm/F Gm Cm Cm Dm7 Dsus  G5 Gm Dm7 Dm7  G5 Gm Cm6 Gm`, HD),
  line(`Gm7 Gm7 Eb6 F Cm7 Gm7 Cm6 D7  Gm7 Gm7 Dm7 F Eb Gm7 F/A Gm7  Bb/D Gm7 Dm/F Gm7 Cm7 Eb F Dsus  Gm7 Eb F Dm7  Gm7 Eb Cm6 Gm7`, HD),
  line(`Eb Bb/D F/A F Eb Gm7 F/A F  Eb Bb/D Gm7 F/A Eb Gm7 F/A Eb  Bb Bb/D F/A Gm7 Cm7 Eb F F  Gm7 Eb F/A Bb/D  Eb Gm7 F7 Bb/D`, HD),
  line(`Bb Bb/D F/A F Eb Bb/D F/A F  Bb Bb/D Gm7 F/A Eb Bb/D F Bb  Bb Eb9 Dm/F Gm7 Cm7 Eb Bb/F F  Gm7 Eb F/A Bb/D  Bb Eb F7 Bb`, HD),
];
/** A middle voice, a bar to a note: the chord note nearest to the last one that neither rubs against the tune nor doubles it, nor walks beside it in fifths. */
const inner = (song: Chord[]): Note[][] => { let was = 60; return song.map((c, bar) => {
  const long = haulTune[bar].filter(n => n[2] >= 4).map(n => n[1]); const now = haulTune[bar][0], old = bar && haulTune[bar - 1][haulTune[bar - 1].length - 1]; let best = was, least = 1e9;
  for (let m = 53; m <= 67; m++) if (c.pcs.indexOf(m % 12) >= 0) { let cost = Math.abs(m - was) + (m === was ? 0.8 : 0) + Math.abs(m - 60) * 0.2; for (const l of long) cost += [1, 11].indexOf(Math.abs(l - m) % 12) >= 0 ? 20 : (l - m) % 12 === 0 ? 2.5 : 0; if (old && Math.sign(now[1] - old[1]) === Math.sign(m - was) && (now[1] - m) % 12 === (old[1] - was) % 12 && (now[1] - m) % 12 % 7 === 0) cost += 9; if (cost < least) { least = cost; best = m; } }
  was = best; return [[0, best, 12] as const];
}); };
export const MIDDLES = SKIES.map(inner);
const up = (p: Pick<Mood, 'sails'>) => Math.max(0, Math.min(3, p.sails ?? 0));
/** How much of the band plays, and how near he is to one of the four gusts. */
const FORE = [[177, 1], [185, 0]] as const, GUSTY = [[14, 0.45], [23, 1], [35, 1], [44, 0.45], [86, 0.45], [93, 1], [126, 1], [134, 0.45], [150, 0.5], [157, 1], [168, 1], [177, 0.6]] as const;
const SAILS: Levels[] = [
  { pad: 0.8, pluck: 0.72, echo: 0.85, bass: 0.62, melody: 0, perc: 0.7, counter: 0, sparkle: 0 },
  { pad: 0.88, pluck: 0.86, echo: 0, bass: 0.86, melody: 0.92, perc: 0.82, counter: 0.35, sparkle: 0 },
  { pad: 0.95, pluck: 0.95, echo: 0, bass: 0.95, melody: 0.97, perc: 0.92, counter: 0.85, sparkle: 0.3 },
  { pad: 1, pluck: 1, echo: 0, bass: 1, melody: 1, perc: 1, counter: 1, sparkle: 0.9 },
];
/** The rigging, in eighths: up with the wind, down without it. */
const CLIMB = [[0, 1, 2, 3, 4, 5], [0, 2, 1, 3, 4, 5]], SINK = [[4, 3, 1, 2, 0, -1], [3, 4, 2, 1, 2, -1]];

export const hauler: Score = {
  bars: 32, steps: 12, step: 1 / 6, beat: 6, key: -4, trim: 0.92, land: true, round: 4, melody: haulTune, counter: MIDDLES[3], dusk: SKIES[0], harmony: p => SKIES[up(p)],
  mix: { pad: [0.52, 0.75], pluck: [0.56, 0.45], echo: [0.5, 0.2], bass: [0.44, 0], melody: [0.8, 0.12], perc: [0.6, 0.5], counter: [0.42, 0.35], sparkle: [0.34, 0.75] },
  pad: { low: 50, count: 4, attack: 0.7, release: 1.1, level: 0.105 },
  live: { room: () => 1, moods: [0, 1, 2, 3].map(sails => ({ sails })) },
  levels(p) {
    const l = { ...SAILS[up(p)] }, k = p.dawn > 0 ? 0 : lines(FORE, p.x ?? 0); l.pad *= 0.4 + 0.6 * k; l.perc *= 0.45 + 0.55 * k; for (const n of ['pluck', 'echo', 'bass', 'melody', 'counter', 'sparkle'] as const) l[n] *= k; return l;
  },
  play(h, s, t, p) {
    const { bar, pass, chord, step, on, x = 0 } = p, n = up(p), gust = bar % 2 === 0, still = bar >= 24 && bar < 28, fore = lines(FORE, x) < 0.5 || p.dawn > 0, blow = lines(GUSTY, x);
    if (s % 2 === 0) {
      const e = s / 2, row = (gust ? CLIMB : SINK)[(bar >> 1) + pass & 1], notes = spread(chord, n > 1 ? 53 : 50, 6), i = !n && e % 2 || still && e % 3 ? -1 : row[e];
      if (i >= 0) { h.tine('pluck', i > 3 ? 2 : i > 1 ? 1 : 0, 'felt', notes[i], late(t), (e % 3 ? 0.4 : 0.54) * (gust ? 0.86 + 0.05 * e : 1.05 - 0.07 * e) * rnd(0.92, 1.06), step * 6); if (n > 1 && e % 3 === 0) h.tine('pluck', 2, 'zither', notes[i] + 12, late(t), 0.17 * rnd(0.9, 1.1)); }
    }
    // Under all three sails, only a scrap of the song, as if from the far end of the ship.
    if (on.echo > 0.02 && bar % 4 < 2) for (const [at, m, len] of haulTune[bar]) if (at === s) { h.tine('echo', 1, 'bowl', m, late(t), len > 3 ? 0.62 : 0.4); if (len > 3) h.tine('echo', 2, 'bowl', m, late(t) + step * 3, 0.18); }
    if (on.bass > 0.01) {
      const low = chord.bass < 30 ? chord.bass + 12 : chord.bass, fifth = low + (chord.pcs.indexOf((low + 7) % 12) >= 0 ? 7 : 12);
      if (s === 0) { h.tine('bass', 1, 'bass', low, t, 0.62, step * (n && !still ? 5.8 : 11.6)); h.tine('bass', 1, 'felt', low + 12, t, 0.24, step * 5); }
      if (s === 6 && n && !still) h.tine('bass', 1, 'bass', n > 1 && !gust ? low : fifth, t, 0.4, step * 4.6); if (s === 10 && n > 1 && !gust) h.tine('bass', 1, 'bass', low, t, 0.28, step * 1.8);
    }
    if (on.melody > 0.01) for (const [at, m, len] of haulTune[bar]) if (at === s) {
      const v = rnd(0.94, 1.05), when = t + rnd(0, 0.006), dur = len * step * 0.97, high = bar >= 16 && bar < 24;
      // One horn; then a reed with it; then the strings, and light on every long note.
      if (still) { h.wind('melody', 1, 'rim', m + (n > 2 ? 12 : 0), when, dur, 0.8 * v); h.tine('melody', 2, 'bowl', m, when, 0.34 * v); continue; }
      h.wind('melody', 1, 'horn', m - 12, when, dur, (n > 1 ? 0.88 : 1.12) * v); if (n > 1) h.wind('melody', 0, n > 2 ? 'strings' : 'clarinet', m, when, dur, (n > 2 ? 0.95 : 0.36) * (high ? 0.85 : 1) * v);
      h.tine('melody', 2, 'felt', m, when, 0.34 * v); if (n > 1 && len >= 6) h.tine('melody', 2, 'glass', m + (n > 2 && !high ? 12 : 0), when + step, 0.15 * v);
    }
    if (on.counter > 0.01) for (const [at, m, len] of MIDDLES[n][bar]) if (at === s) h.wind('counter', 0, n > 1 ? 'strings' : 'clarinet', m, t, len * step * 0.98, 0.8);
    if (on.perc > 0.01) {
      // The wind itself: 2.2 s of it on the one, and in the last second before it the pennants begin to shake.
      if (gust && s === 0) { h.air('perc', 0, 'surf', t, 0.72 * blow, 1.55); h.air('perc', 2, 'surf', t + 0.18, 0.44 * blow, 1.8); h.air('perc', 2, 'brush', t, 0.26 * blow, 0.62); }
      if (!gust && s >= 7) h.air('perc', s % 2 ? 2 : 0, 'brush', t + rnd(0, 0.02), (0.02 + 0.02 * (s - 6)) * blow, 1.5 + 0.06 * (s - 7));
      // Rope takes the strain, and gives it back.
      const pull = gust ? 5 : bar % 4 === 1 ? 2 : -1; if (s === pull && (bar * 5 + pass) % 3) for (let j = 0; j < 7; j++) h.air('perc', gust ? 0 : 2, 'tick', t + j * 0.05 + 0.009 * j * j, 0.17 * (1 - j * 0.09), (gust ? 0.34 : 0.46) + (gust ? 0.022 : -0.02) * j + rnd(0, 0.012));
      if (!fore) {
        const hit = s === 0 ? [38, gust ? 0.72 : 0.5] : n && s === 6 ? [45, 0.3] : n > 1 && s === 10 && !gust ? [50, 0.24] : null; if (hit && !(still && s)) h.hit('perc', 1, hit[0], t + rnd(0, 0.005), hit[1] * rnd(0.92, 1.06), 0.94);
        if (n && !still && (s === 4 || s === 10)) h.air('perc', 2, 'shaker', t + rnd(0, 0.007), 0.34 * rnd(0.85, 1.1), 0.84); if (n > 1 && s === 6 && !still) h.air('perc', 0, 'brush', t, 0.3 * rnd(0.9, 1.1), 0.8);
      }
    }
    if (on.sparkle > 0.01 && (s * 5 + bar * 7) % 12 < (n > 2 ? 2 : 1)) h.tine('sparkle', s % 2 ? 0 : 2, 'glass', spread(chord, 81, 4)[(s + bar) % 4], late(t), 0.3 * rnd(0.7, 1));
  },
};

// ---------------------------------------------------------------- the closing scene
/** One chime a hat, from the one nearest to him outwards: his own tune first, then up. The voice each one leaves behind. */
export const CHIMES = [70, 77, 75, 77, 74, 79, 82, 81, 84, 89] as const;
const VOICES = [46, 53, 58, 62, 65, 70, 72, 74, 77, 82] as const, FIRST = 16;
const hatsTune = tune(`-:2 Bb4:2 F5:4 | Eb5:2 F5:2 D5:4 | -:8 | -:4 D5:2 Eb5:1 F5:1 | G5:3 F5:3 D5:2 | C5:4 D5:1 Bb4:1 C5:2`, 8), hatsUnder = tune(`-:8 | -:4 Bb3:4 | -:8 | -:4 F4:4 | Eb4:4 F4:4 | Eb4:4 A3:4`, 8);
export const hats: Score = {
  bars: 6, steps: 8, step: 0.36, beat: 2, key: -4, trim: 1.05, land: true, round: 6 * 8 * 0.36, then: 'map', melody: hatsTune, counter: hatsUnder, dusk: line('Bbo Gm7 Bb/Eb Bb Eb F7', HD),
  mix: { pad: [0.5, 0.8], pluck: [0.56, 0.5], echo: [0.5, 0.6], bass: [0.5, 0], melody: [0.86, 0.2], perc: [0.5, 0.6], counter: [0.5, 0.45], sparkle: [0.36, 0.8] },
  pad: { low: 53, count: 4, attack: 1, release: 1.4, level: 0.1 },
  live: { room: () => 1, moods: [{}] }, levels: () => ({ pad: 0.9, pluck: 1, echo: 1, bass: 1, melody: 1, perc: 1, counter: 1, sparkle: 1 }),
  play(h, s, t, { bar, chord, step }) {
    const k = bar * 8 + s, n = k - FIRST;
    if (n >= 0 && n < CHIMES.length) {
      const side = n % 2 ? 2 : 0; h.tine('echo', side, 'bell', CHIMES[n], t, 0.42 + 0.01 * n); h.tine('echo', side, 'box', CHIMES[n], t + 0.004, 0.4); h.tine('echo', 1, 'glass', CHIMES[n] + 12, t + 0.05, 0.1); h.air('echo', side, 'brush', Math.max(t - 0.02, 0), 0.05, 1.5);
      // It goes on singing, very softly, until the harmony moves.
      h.wind('counter', side, n < 3 ? 'horn' : n < 7 ? 'strings' : 'rim', VOICES[n], t + 0.1, step * (32 - k) - 0.3, n < 3 ? 0.42 : n < 7 ? 0.4 : 0.34);
    }
    for (const [at, m, len] of hatsTune[bar]) if (at === s) {
      const dur = len * step * 0.98; if (bar < 2) { h.tine('melody', 1, 'felt', m, late(t), 0.62); h.tine('melody', 1, 'bowl', m, late(t), 0.3); } else { h.wind('melody', 0, 'strings', m, t, dur, 1); h.wind('melody', 1, 'horn', m - 12, t, dur, 0.85); h.tine('melody', 2, 'kalimba', m, late(t), 0.42); if (len > 2) h.tine('melody', 2, 'glass', m + 12, late(t) + step, 0.14); }
    }
    for (const [at, m, len] of hatsUnder[bar]) if (at === s) h.wind('counter', 0, bar < 2 ? 'horn' : 'strings', m, t, len * step * 0.98, bar < 2 ? 0.6 : 0.85);
    if (k === FIRST) { h.tine('bass', 1, 'bass', 39, t, 0.42, step * 7.6); h.wind('counter', 1, 'horn', 51, t, step * 7.6, 0.5); } // a step away from home, and waiting
    if (bar >= 3) {
      // The bass comes home as the dusk lets go; from here on the map's own hands are already playing.
      if (s === 0 || s === 5 && bar > 3) h.tine('bass', 1, 'bass', chord.bass < 33 ? chord.bass + 12 : chord.bass, t, s ? 0.32 : 0.6, step * (s ? 2.6 : 4.8)); if (s === 0 && bar === 3) { h.hit('perc', 1, 38, t, 0.5, 0.85); h.tine('bass', 1, 'bell', 46, t, 0.34); h.air('perc', 0, 'surf', t, 0.7, 0.8); h.air('perc', 2, 'surf', t + 0.5, 0.5, 0.72); }
      const i = [0, -1, 2, 3, -1, 4, 2, -1][s]; if (i >= 0 && k > 25) h.tine('pluck', s % 3 as 0 | 1 | 2, 'pluck', spread(chord, 57, 6)[i], late(t), (0.16 + 0.05 * (bar - 3)) * (s ? 1 : 1.4)); if (k > 26 && s % 2) h.tine('sparkle', s % 4 === 1 ? 0 : 2, 'glass', spread(chord, 81, 4)[(s + bar) % 4], late(t), 0.22 * rnd(0.8, 1)); if (bar > 3 && s % 4 === 2) h.air('perc', 2, 'shaker', t, 0.2, 0.95);
    }
  },
};

/** Sounds to have ready before they are asked for, already in the piece's key. */
export const HAULER_SOUNDS: readonly Want[] = [['soft'], ['brush'], ['tick'], ['drum', 38], ['drum', 45], ...[50, 57, 62, 66, 69, 74, 78].flatMap(m => [['kalimba', m - 4], ['bell', m + 8]] as const), ...[-2, 0, 2].flatMap(up => TALLOW_SOUNDS.map(w => (w.length === 2 && w[0] !== 'drum' ? [w[0], w[1] + up] as unknown as Want : w)))];

/** The ship's own sounds, and the captain's, wherever they are heard. `row`: for a yard, which sail, from 0. True if nothing else should sound. */
export function haulerEffect(k: Kit, type: string, t: number, row: number, far: number): boolean {
  if (type !== 'hoist') return tallowEffect(k, type, t, row, far);
  // The pawl of the capstan runs, 1.8 s; canvas rolls up after it, 3.4 s, with the small bells of the hem; and the yard is home on a chord that is wider each time.
  const n = Math.max(0, Math.min(2, row)), home = t + 1.8;
  for (let j = 0, at = 0; j < 17; j++) { k.air('tick', t + at, 0.3 * (0.75 + 0.25 * Math.sin(j * 1.7)), 0.5 + 0.014 * j); if (j % 4 === 0) k.note('block', 38 + j / 2, t + at, 0.2, 0.3); at += 0.135 - 0.004 * j + (j > 12 ? 0.02 * (j - 12) : 0); }
  k.tone(38, 50, t, 0.3, 1.9, 0.12, 'sawtooth', 340); k.whoosh(180, 620, 300, t + 0.1, 1.8, 0.36, 0.7); k.whoosh(260, 1500 + 500 * n, 700, t + 0.9, 1.05, 0.2, 0.6);
  for (let j = 0; j < 9; j++) { const at = t + 0.25 + j * 0.3; k.air('brush', at, 0.2 * 0.93 ** j, 0.52 + 0.03 * j); k.note('bell', penta(5 + [0, 2, 1, 3, 2, 4, 3, 5, 4][j]) + 12, at + 0.05, 0.05, 0.6); }
  k.drum(45, home, 0.46, 0.9); k.note('block', 45, home, 0.36, 0.6); k.air('brush', home, 0.3, 0.6);
  // In the key of the piece: B flat's fifth, then the sixth too, then all of it.
  ([[57, 62, 69, 74], [55, 62, 66, 71, 76], [50, 57, 62, 66, 69, 74, 78, 81]] as const)[n].forEach((m, j) => { k.tone(m, m, home + j * 0.05, 0.12, 1.5, 0.05, 'triangle', 1500); k.note('kalimba', m, home + j * 0.07, 0.32); k.note('glass', m + 12, home + 0.03 + j * 0.07, 0.12); });
  return true;
}
