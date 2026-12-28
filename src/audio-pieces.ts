/**
 * The pieces, all original and written for this game, and how each is played.
 * One small idea runs through them: a rising fifth that leans back a step, then steps down to rest.
 *   orchard     B minor / D major, 4/4      kalimba, plucked strings, hand drums (notes in audio-score.ts)
 *   glasshouse  C minor / E flat, slow 6/8  wet glass, marimba, drops
 *   harbor      E mixolydian / major, 6/8   whistle, reed pipe, lute, light hand percussion
 *   nest        A minor / C major, 4/4      clock ticks, music box, pizzicato, low clarinet
 *   boss        D minor, quick 3/4          Mother Hush's lullaby over short strings and drums; speeds up
 *   hush        C major, slow 3/4           the lullaby at rest, once, when she is warmed; leads back to the nest
 *   downs       G, a lazy swing             felt, soft horn, brushes; breathes with the hills (audio-downs.ts)
 *   sorting     F sharp minor / A, 4/4      a clerk's stamp, pizzicato, clarinet, counter bells; follows the rooms (audio-sorting.ts)
 *   fall        D flat, slow 4/4            a harp that falls for ever in time with the leaves, wooden flute, strings, wind (audio-fall.ts)
 *   hauler      G minor to B flat, 6/8      horn, felt and rope; every sail that rolls up opens the harmony; blows with the gusts (audio-hauler.ts)
 *   tallow      C, D, E, F, a gavotte       a great bell, a grave voice, nervous knees; his bell always lands on the one (audio-tallow.ts)
 *   hats        B flat, once                ten chimes for ten hats; leads into the map (audio-hauler.ts)
 *   map         B flat, 4/4                 kalimba, soft pipe, plucked strings; every lit place adds a part (audio-map.ts)
 * World 2's pieces are in audio-noon.ts.
 */
import { BAR, BARS, COUNTER, DAWN, DUSK, MELODY, PLUCKS, PLUCKS_CALM, STEP, STEPS, chord, line, spread, tune, type Chord, type Note } from './audio-score';
import { mapParts, playParts } from './audio-map';
import { DROP, type NoiseName, type TineName, type WindName } from './audio-synth';

export const LAYERS = ['pad', 'pluck', 'echo', 'bass', 'melody', 'perc', 'counter', 'sparkle'] as const;
export type LayerName = typeof LAYERS[number];
export type Levels = Record<LayerName, number>;
export type Pan = 0 | 1 | 2;

/** What an arrangement can do. Pan 0 is left, 1 centre, 2 right, as wide as the layer's spread. */
export interface Hands {
  tine(l: LayerName, pan: Pan, name: TineName, m: number, t: number, level: number, len?: number): void;
  hit(l: LayerName, pan: Pan, m: number, t: number, level: number, rate?: number): void;
  air(l: LayerName, pan: Pan, kind: NoiseName, t: number, level: number, rate?: number): void;
  wind(l: LayerName, pan: Pan, kind: WindName, m: number, t: number, len: number, level?: number): void;
  /** The orchard's own reed. */ reed(m: number, t: number, len: number): void;
}
/** What a piece may answer to. World 2: `progress` is how deep in night the hero stands, `side` which side of the mirror he is on, `slow` how many bars a flower's calm still lasts (it goes on counting below 0). */
export interface Mood { bar: number; pass: number; progress: number; dawn: number; heat: number; side: number; slow: number;
  /** The Snoring Downs, the Sorting House and the Falling Wood: where he stands. */ x?: number; y?: number; /** The board: the stops that are lit, and the one he is at. */ places?: readonly string[]; spot?: string;
  /** The Dusk Hauler: sails rolled up, 0 to 3. */ sails?: number; /** Captain Tallow: before the first throw, the hat in the air, on his feet, alight. */ act?: 'wait' | 'up' | 'go' | 'lit';
  /** A number that the place's own ear hands on, 0 until it does (`cue` in audio.ts): how many have turned, how many sleep, whatever its score wants to follow. */ cue?: number }
/** Where the music is. */
export interface Place extends Mood { chord: Chord; bright: boolean; step: number; on: Levels }
export interface Score {
  bars: number; steps: number; /** seconds */ step: number; /** steps in a beat, for joining another piece */ beat: number;
  dusk: Chord[]; /** Brighter harmony under the same tunes. */ dawn?: Chord[]; melody: Note[][]; counter: Note[][];
  /** Semitones from the effects' home, D major or B minor. */ key: number;
  trim: number; mix: Record<LayerName, [level: number, spread: number]>;
  pad: { low: number; count: number; attack: number; release: number; level: number };
  levels(p: Mood): Levels;
  /** Step length as a share of `step`, for a piece that hurries. */ pace?(p: Mood): number;
  /** World 2: layers follow the mood within a second instead of waiting for a bar line, and the echo opens as night falls (1 is world 1's). `moods`: every state it can be in, so that all its sounds are made in good time. */
  live?: { room(p: Mood): number; moods: Partial<Mood>[]; /** seconds it takes to follow, if not that quick */ slow?: number };
  /** Harmony that turns on more than dawn, chosen at each bar line. */ harmony?(p: Mood): Chord[];
  /** One chord instead of the harmony, for as long as this gives one. Asked at each bar line. */ held?(p: Mood): Chord | null; /** The bar it goes on from when that is over. */ home?: number;
  /** Keeps time with the hills, or the leaves: bar and beat are read from the level's clock. Its bars must fill whole stretches of `round` seconds, 12 unless it says so. */ land?: boolean; round?: number;
  /** Semitones to add to `key` when its captain has been lit so often. */ lift?(heat: number): number;
  /** Plays once and hands over. */ then?: string;
  play(h: Hands, s: number, t: number, p: Place): void;
}

const ease = (a: number, b: number, x: number) => { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
const rnd = (a: number, b: number) => a + Math.random() * (b - a);
const late = (t: number) => t + rnd(0, 0.009);

export function layerLevels(progress: number, dawn: number): Levels {
  const p = Math.max(progress, dawn), melody = ease(0.12, 0.38, p);
  return {
    pad: 0.8 + 0.2 * p, pluck: 0.85 + 0.15 * p, echo: 0.75 * (1 - melody), bass: ease(0.03, 0.2, p), melody,
    perc: ease(0.3, 0.6, p), counter: ease(0.52, 0.85, p), sparkle: 0.35 * ease(0.75, 1, p) + 0.65 * dawn,
  };
}
const byMood: Score['levels'] = p => layerLevels(p.progress, p.dawn);
const steady = (l: Levels): Score['levels'] => () => l;
const nearBass = (c: Chord, floor = 33) => c.bass < floor ? c.bass + 12 : c.bass;
const fifthOf = (c: Chord, low: number) => low + (c.pcs.indexOf((low + 7) % 12) >= 0 ? 7 : 12);

// ---------------------------------------------------------------- orchard
const orchard: Score = {
  bars: BARS, steps: STEPS, step: STEP, beat: 2, dusk: DUSK, dawn: DAWN, melody: MELODY, counter: COUNTER, key: 0, trim: 1,
  mix: { pad: [0.5, 0.75], pluck: [0.52, 0.45], echo: [0.4, 0.2], bass: [0.42, 0], melody: [0.72, 0.12], perc: [0.62, 0.35], counter: [0.36, 0.25], sparkle: [0.36, 0.7] },
  pad: { low: 54, count: 4, attack: 0.75, release: 1.1, level: 0.105 }, levels: byMood,
  play(h, s, t, { bar, pass, chord, bright, progress, on }) {
    const breath = bar >= 32 && bar < 40, accent = s === 0 || s === 3 || s === 6;
    // Pluck: always there, calmer when the orchard sleeps.
    const calm = progress < 0.1 && !bright, row = calm || breath ? PLUCKS_CALM : PLUCKS[(bar * 3 + (bar >> 2) + pass) % PLUCKS.length];
    if (row[s] >= 0) h.tine('pluck', s % 3 as Pan, 'pluck', spread(chord, 61, 6)[row[s]], late(t), (accent ? 0.5 : 0.32) * rnd(0.85, 1.1));
    // Echo: scraps of the tune before the tune itself arrives.
    if (on.echo > 0.02 && bar % 4 < 2) for (const [at, m, len] of MELODY[bar]) if (at === s) h.tine('echo', 1, 'kalimba', m, late(t), len > 2 ? 0.5 : 0.36);
    if (on.bass > 0) {
      const low = nearBass(chord), v = breath ? 0.4 : 0.58;
      if (s === 0) h.tine('bass', 1, 'bass', low, t, v, breath ? BAR * 0.95 : STEP * 2.9);
      if (s === 3 && !breath) h.tine('bass', 1, 'bass', low, t, v * 0.7, STEP * 2.8);
      if (s === 6 && !breath) h.tine('bass', 1, 'bass', bar % 2 ? low : fifthOf(chord, low), t, v * 0.62, STEP * 1.8);
    }
    if (on.melody > 0) for (const [at, m, len] of MELODY[bar]) if (at === s) {
      const v = (s === 0 ? 0.62 : 0.52) * rnd(0.93, 1.05), glassy = breath || (pass % 2 === 1 && bar < 8), when = t + rnd(0, 0.006);
      h.tine('melody', 1, glassy ? 'glass' : 'kalimba', m, when, glassy ? v * 0.85 : v);
      if (!glassy && len >= 3) h.tine('melody', 2, 'glass', m, when, v * 0.3);
      if (bright && bar >= 16 && bar < 32) h.tine('melody', 0, 'pluck', m - 12, when, v * 0.45);
    }
    if (on.counter > 0) for (const [at, m, len] of COUNTER[bar]) if (at === s) h.reed(m, t, len * STEP);
    if (on.perc > 0) {
      const end = bar % 8 === 7;
      h.air('perc', 2, 'shaker', t + rnd(0, 0.008), (s % 2 ? 0.46 : 0.27) * rnd(0.8, 1.15) * (breath ? 0.6 : 1), rnd(0.94, 1.06));
      if (!breath) {
        if (s === 2 || s === 6) h.air('perc', 0, 'brush', t + 0.004, (s === 6 ? 0.6 : 0.5) * rnd(0.9, 1.1), rnd(0.96, 1.04));
        const hit = s === 0 ? [45, 0.62] : s === 3 ? [45, 0.34] : s === 5 && bar % 2 ? [50, 0.26] : end && s === 6 ? [50, 0.34] : end && s === 7 ? [54, 0.36] : null;
        if (hit) h.hit('perc', 1, hit[0], t + rnd(0, 0.005), hit[1] * rnd(0.9, 1.08));
      }
    }
    if (on.sparkle > 0 && !breath && (s * 5 + bar * 3) % 8 < 3) h.tine('sparkle', s % 2 ? 0 : 2, 'glass', spread(chord, 81, 4)[(s + bar) % 4], late(t), 0.3 * rnd(0.7, 1));
  },
};

// ---------------------------------------------------------------- glasshouse: 40 bars of slow 6/8, counted in sixteenths
const HG: Record<string, Chord> = {
  Cm: chord('C2', 'C Eb G D'), Ab: chord('Ab1', 'Ab C Eb G'), 'Eb/G': chord('G1', 'Eb G Bb F'), Bb: chord('Bb1', 'Bb D F G'), Fm: chord('F1', 'F Ab C Eb'),
  Gm: chord('G1', 'G Bb D F'), Eb: chord('Eb2', 'Eb G Bb D'), Bsus: chord('Bb1', 'Bb Eb F D'), Eb6: chord('Eb2', 'Eb G Bb C'), Bb7: chord('Bb1', 'Bb D F Ab'),
};
const GA = `C5:6 G5:4 F5:2 | Eb5:6 C5:6 | Bb4:6 F5:4 Eb5:2 | D5:12 | C5:6 G5:4 Bb5:2 | C6:4 Bb5:2 G5:6`;
const glassMelody = tune(`${GA} | Ab5:4 G5:2 F5:4 Eb5:2 | D5:9 -:3
  | C5:6 G5:4 F5:2 | Eb5:6 Ab5:6 | G5:6 F5:4 D5:2 | F5:12 | C5:6 G5:4 Bb5:2 | Eb6:6 C6:6 | Bb5:4 Ab5:2 G5:4 F5:2 | G5:9 -:3
  | Eb5:4 F5:2 G5:6 | F5:4 G5:2 Bb5:6 | D6:6 Bb5:6 | G5:12 | Ab5:4 Bb5:2 C6:6 | D6:4 C6:2 Bb5:6 | G5:4 Bb5:2 F5:6 | -:4 Eb5:8
  | -:6 C6:6 | -:6 Ab5:6 | -:6 G5:6 | -:12 | -:6 Eb6:6 | C6:6 G5:6 | F5:12 | D5:6 F5:6
  | ${GA} | Ab5:4 F5:2 D5:4 Bb4:2 | C5:12`, 12);
const GCA = `Eb4:12 | C4:12 | Bb3:12 | D4:12 | Eb4:6 D4:6 | C4:12 | Ab3:6 C4:6 | Bb3:12`;
const glassCounter = tune(`${GCA} | ${GCA} | C4:12 | D4:12 | D4:6 F4:6 | Eb4:12 | C4:6 Eb4:6 | F4:12 | G4:12 | Eb4:12
  | C4:12 | Ab3:12 | G3:12 | Bb3:12 | C4:12 | Eb4:12 | D4:12 | D4:6 F4:6 | ${GCA.replace('Ab3:6 C4:6 | Bb3:12', 'D4:12 | G4:12')}`, 12);
const ROLLS = [[0, -1, 2, -1, 4, -1, 5, -1, 4, -1, 2, -1], [0, -1, 3, -1, 2, -1, 4, -1, 3, -1, 5, -1], [0, -1, 2, -1, 3, -1, 5, 4, 3, -1, 2, -1], [1, -1, 3, -1, 4, -1, 2, -1, 5, -1, 3, 4]];
const ROLL_CALM = [0, -1, -1, -1, 2, -1, 4, -1, -1, -1, 3, -1];
const glasshouse: Score = {
  bars: 40, steps: 12, step: 0.18, beat: 6, key: 1, trim: 0.94, melody: glassMelody, counter: glassCounter,
  dusk: line('Cm Ab Eb/G Bb Cm Ab Fm Gm  Cm Ab Eb/G Bb Cm Ab Fm Gm  Ab Bb Gm Cm Ab Bb Eb Eb/G  Fm Fm Cm Cm Ab Ab Gm Bsus  Cm Ab Eb/G Bb Cm Ab Bb7 Cm', HG),
  dawn: line('Eb6 Ab Eb/G Bb Eb6 Ab Fm Bb  Eb6 Ab Eb/G Bb Eb6 Ab Fm Bb  Ab Bb Eb/G Cm Ab Bb Eb Eb  Ab Fm Eb/G Eb Ab Ab Bb Bsus  Eb6 Ab Eb/G Bb Eb6 Ab Bb7 Eb6', HG),
  mix: { pad: [0.5, 0.8], pluck: [0.6, 0.5], echo: [0.5, 0.5], bass: [0.46, 0], melody: [0.62, 0.3], perc: [0.5, 0.45], counter: [0.42, 0.3], sparkle: [0.34, 0.8] },
  pad: { low: 55, count: 4, attack: 0.9, release: 1.3, level: 0.1 }, levels: byMood,
  play(h, s, t, { bar, pass, chord, bright, progress, step, on }) {
    const breath = bar >= 24 && bar < 32, calm = progress < 0.1 && !bright;
    // Marimba in slow waves, louder at the crest.
    const row = calm || breath ? ROLL_CALM : ROLLS[(bar + (bar >> 2) + pass) % ROLLS.length];
    if (row[s] >= 0) h.tine('pluck', (s >> 1) % 3 as Pan, 'marimba', spread(chord, 55, 6)[row[s]], late(t), (0.34 + 0.16 * Math.sin(Math.PI * (s + 1) / 12) + (s === 0 ? 0.1 : 0)) * rnd(0.88, 1.08));
    if (on.echo > 0.02 && bar % 4 < 2) for (const [at, m, len] of glassMelody[bar]) if (at === s) {
      h.tine('echo', 0, 'bowl', m, late(t), len > 4 ? 0.52 : 0.38); if (len > 4) h.tine('echo', 2, 'bowl', m, late(t) + step * 3, 0.2);
    }
    if (on.bass > 0) {
      const low = nearBass(chord);
      if (s === 0) h.tine('bass', 1, 'bass', low, t, 0.56, step * (breath ? 11.5 : 7));
      if (s === 6 && !breath) h.tine('bass', 1, 'bass', bar % 2 ? fifthOf(chord, low) : low, t, 0.32, step * 5.6);
    }
    if (on.melody > 0) for (const [at, m, len] of glassMelody[bar]) if (at === s) {
      const v = (s === 0 ? 0.62 : 0.54) * rnd(0.93, 1.05), when = t + rnd(0, 0.008);
      h.tine('melody', 1, 'bowl', m, when, v);
      h.tine('melody', 0, breath ? 'glass' : 'marimba', bar >= 16 && bar < 24 ? m - 12 : m, when, v * (breath ? 0.3 : 0.5));
      // The tune, once more, from the far side of the pool.
      if (len >= 6) h.tine('melody', 2, 'glass', m, when + step * 3, v * 0.26);
    }
    if (on.counter > 0) for (const [at, m, len] of glassCounter[bar]) if (at === s) h.wind('counter', 0, 'rim', m, t, len * step);
    if (on.perc > 0) {
      if (s === 0 || s === 6 || s === 10) h.air('perc', 2, 'shaker', t + rnd(0, 0.01), (s === 10 ? 0.42 : 0.26) * rnd(0.8, 1.1), rnd(0.8, 0.95));
      if (s === 6 && !breath) h.air('perc', 0, 'brush', t, 0.34 * rnd(0.9, 1.1), rnd(0.75, 0.85));
      if (s === 0) h.hit('perc', 1, 45, t, (breath ? 0.3 : 0.5) * rnd(0.9, 1.05));
      if (s === 8 && bar % 2 && !breath) h.hit('perc', 1, 50, t, 0.24 * rnd(0.9, 1.1));
      if (s === (bar * 5) % 12 || (breath && s === (bar * 7 + 4) % 12)) h.air('perc', s % 2 ? 0 : 2, 'drop', t, 0.24 * rnd(0.8, 1.1), 2 ** ((spread(chord, 79, 4)[bar % 4] - DROP) / 12));
    }
    if (on.sparkle > 0 && !breath && (s * 7 + bar * 5) % 12 < 3) h.tine('sparkle', s % 2 ? 0 : 2, 'glass', spread(chord, 82, 4)[(s + bar) % 4], late(t), 0.3 * rnd(0.7, 1));
  },
};

// ---------------------------------------------------------------- harbor: 48 bars of lilting 6/8. Written in D, sounding in E.
const HH: Record<string, Chord> = {
  D: chord('D2', 'D F# A E'), C: chord('C2', 'C E G B'), G: chord('G1', 'G B D F#'), G6: chord('G1', 'G B D E'), 'D/F#': chord('F#1', 'D F# A E'), Bm: chord('B1', 'B D F# A'),
  Em: chord('E2', 'E G B D'), Asus: chord('A1', 'A D E G'), A: chord('A1', 'A C# E B'), 'G/B': chord('B1', 'G B D A'),
};
const UP = 2;
const harborMelody = tune(`D5:2 A5:3 G5:1 | F#5:2 G5:1 B4:3 | A4:2 E5:1 D5:3 | E5:5 -:1 | D5:2 A5:3 B5:1 | B5:2 A5:1 F#5:3 | G5:2 F#5:1 E5:2 D5:1 | E5:4 A4:2
  | D5:2 A5:3 G5:1 | F#5:2 G5:1 B4:3 | A4:2 E5:1 F#5:3 | E5:5 -:1 | D5:2 A5:3 B5:1 | D6:3 B5:2 A5:1 | B5:2 A5:1 G5:2 E5:1 | D5:4 -:2
  | B5:5 A5:1 | A5:3 F#5:3 | G5:5 F#5:1 | E5:3 -:1 D5:1 E5:1 | B5:4 D6:2 | A5:3 F#5:2 E5:1 | E5:2 G5:1 B5:3 | A5:6
  | B5:5 A5:1 | A5:3 D6:3 | E6:3 D6:2 B5:1 | F#5:3 A5:3 | G5:2 A5:1 B5:3 | A5:2 F#5:1 D5:3 | E5:2 G5:1 F#5:1 E5:2 | E5:4 -:2
  | -:3 D5:3 | B4:6 | -:3 F#5:3 | A4:6 | -:3 G5:3 | E5:3 B4:3 | -:2 E5:1 G5:3 | A5:6
  | D5:2 A5:3 G5:1 | F#5:2 G5:1 B4:3 | A4:2 E5:1 D5:3 | E5:5 -:1 | D5:2 A5:3 B5:1 | D6:3 B5:2 A5:1 | G5:2 E5:1 F#5:1 E5:2 | D5:6`, 6, UP);
const HCA = `F#4:6 | D4:6 | D4:3 F#4:3 | E4:6 | F#4:6 | D4:6 | G4:3 E4:3 | E4:6`, HCB = `D4:6 | D4:6 | B3:6 | B3:6 | D4:6 | F#4:6 | E4:6 | E4:6`;
const harborCounter = tune(`${HCA} | ${HCA} | ${HCB} | ${HCB} | B3:6 | D4:6 | A3:6 | D4:6 | B3:6 | G3:6 | E4:6 | E4:6 | ${HCA}`, 6, UP);
const STRUMS = [[0, -1, 3, 2, -1, 4], [0, -1, 2, 4, 3, 2], [0, 2, 3, 1, 4, 3], [0, -1, 4, 2, 3, 5]], STRUM_CALM = [0, -1, 2, 4, -1, 3];
const harbor: Score = {
  bars: 48, steps: 6, step: 0.222, beat: 3, key: UP, trim: 1, melody: harborMelody, counter: harborCounter,
  dusk: line('D G D/F# C Bm G Em Asus  D G D/F# C Bm G Em D  G D/F# Em Bm G D/F# C Asus  G D/F# Em Bm G D/F# Em Asus  G G D/F# D/F# Em Em C Asus  D G D/F# C Bm G Asus D', HH, UP),
  dawn: line('D G D/F# A D G Em A  D G D/F# A D G Em D  G D/F# Em A G D/F# G A  G D/F# Em D G D/F# Em A  G G/B D/F# D Em Em G A  D G D/F# A D G Asus D', HH, UP),
  mix: { pad: [0.46, 0.75], pluck: [0.6, 0.5], echo: [0.42, 0.25], bass: [0.46, 0], melody: [0.62, 0.15], perc: [0.56, 0.4], counter: [0.34, 0.35], sparkle: [0.34, 0.7] },
  pad: { low: 56, count: 3, attack: 0.45, release: 0.7, level: 0.12 }, levels: byMood,
  play(h, s, t, { bar, pass, chord, bright, progress, step, on }) {
    const breath = bar >= 32 && bar < 40, calm = progress < 0.1 && !bright, notes = spread(chord, 57, 6);
    const row = calm || breath ? STRUM_CALM : STRUMS[(bar + (bar >> 2) + pass) % STRUMS.length];
    if (row[s] >= 0) h.tine('pluck', s % 3 as Pan, 'lute', notes[row[s]], late(t), (s === 0 ? 0.5 : s === 3 ? 0.42 : 0.3) * rnd(0.85, 1.1));
    // A light strum lifts the second half of every other bar.
    if (!calm && !breath && s === 3 && bar % 2) for (let k = 0; k < 3; k++) h.tine('pluck', 2, 'lute', notes[3 + k], t + 0.012 + k * 0.014, 0.17 * rnd(0.85, 1.1), step * 2.4);
    if (on.echo > 0.02 && bar % 4 < 2) for (const [at, m, len] of harborMelody[bar]) if (at === s) h.tine('echo', 1, 'kalimba', m, late(t), len > 2 ? 0.52 : 0.4);
    if (on.bass > 0) {
      const low = nearBass(chord);
      if (s === 0) h.tine('bass', 1, 'bass', low, t, breath ? 0.44 : 0.6, step * (breath ? 5.6 : 2.6));
      if (s === 3 && !breath) h.tine('bass', 1, 'bass', fifthOf(chord, low), t, 0.42, step * 1.8);
      if (s === 5 && !breath && bar % 2) h.tine('bass', 1, 'bass', low, t, 0.34, step * 0.9);
    }
    if (on.melody > 0) for (const [at, m, len] of harborMelody[bar]) if (at === s) {
      const v = rnd(0.92, 1.05), pipe = breath || (pass % 2 === 1 && bar < 8), when = t + rnd(0, 0.006);
      h.wind('melody', 1, pipe ? 'pipe' : 'whistle', pipe ? m - 12 : m, when, len * step * (len === 1 ? 0.8 : 0.95), v * (pipe ? 0.9 : 1));
      h.tine('melody', 0, 'lute', m - 12, when, 0.26 * v);
    }
    if (on.counter > 0) for (const [at, m, len] of harborCounter[bar]) if (at === s) h.wind('counter', 0, 'pipe', m, t, len * step);
    if (on.perc > 0) {
      const end = bar % 8 === 7;
      if (s !== 1 && s !== 4) h.air('perc', 2, 'shaker', t + rnd(0, 0.007), (s % 3 === 2 ? 0.46 : 0.28) * rnd(0.8, 1.15) * (breath ? 0.6 : 1), rnd(1, 1.12));
      if (!breath) {
        if (s === 3) h.air('perc', 0, 'brush', t + 0.004, 0.5 * rnd(0.9, 1.1), rnd(1.05, 1.15));
        const hit = s === 0 ? [50, 0.56] : s === 2 && bar % 2 ? [54, 0.24] : s === 3 ? [54, 0.3] : s === 5 ? [57, end ? 0.4 : 0.26] : end && s === 4 ? [54, 0.32] : null;
        if (hit) h.hit('perc', 1, hit[0], t + rnd(0, 0.005), hit[1] * rnd(0.9, 1.08));
      }
    }
    if (on.sparkle > 0 && !breath && (s * 5 + bar) % 6 < 2) h.tine('sparkle', s % 2 ? 0 : 2, 'glass', spread(chord, 81, 4)[(s + bar) % 4], late(t), 0.28 * rnd(0.7, 1));
  },
};

// ---------------------------------------------------------------- nest: 40 bars of 4/4 at a clock's two ticks a second
const HN: Record<string, Chord> = {
  Am: chord('A1', 'A C E G'), Dm: chord('D2', 'D F A C'), 'Dm/F': chord('F1', 'D F A E'), F: chord('F1', 'F A C E'), E7: chord('E2', 'E G# B D'), Bh: chord('B1', 'B D F A'),
  Em: chord('E2', 'E G B D'), G: chord('G1', 'G B D E'), G7: chord('G1', 'G B D F'), C: chord('C2', 'C E G A'), 'C/E': chord('E2', 'C E G D'), CM: chord('C2', 'C E G D'),
};
const NA = `A4:2 E5:2 -:1 D5:1 C5:2 | E5:4 -:2 C5:1 D5:1 | D5:2 A5:2 -:1 F5:1 D5:2 | E5:2 B4:4 -:2 | A4:2 E5:2 -:1 D5:1 E5:2 | A5:3 E5:1 C5:4`;
const nestMelody = tune(`${NA} | D5:2 F5:2 -:1 E5:1 D5:2 | B4:5 -:3
  | A4:2 E5:2 -:1 D5:1 C5:2 | E5:4 -:2 E5:1 F5:1 | D5:2 A5:2 -:1 A5:1 F5:2 | E5:2 D5:2 B4:4 | A4:2 E5:2 -:1 D5:1 E5:2 | C6:3 A5:1 F5:4 | E5:2 D5:1 E5:1 B4:4 | A4:6 -:2
  | C5:3 G5:5 | F5:3 E5:5 | D5:3 E5:2 C5:3 | G4:6 -:2 | C5:3 G5:5 | A5:3 G5:5 | F5:3 E5:2 D5:3 | C5:6 -:2
  | -:4 A5:2 F5:2 | E5:4 -:4 | -:4 A5:2 D6:2 | C6:4 -:4 | -:4 D5:2 F5:2 | E5:2 D5:2 B4:4 | -:2 A4:2 C5:2 E5:2 | D5:2 B4:6
  | ${NA} | E5:2 D5:2 B4:2 E5:2 | A4:6 -:2`, 8);
const nestCounter = tune(`C4:8 | A3:8 | A3:4 D4:4 | B3:8 | C4:8 | A3:8 | D4:4 F4:4 | D4:8 | C4:8 | A3:8 | A3:4 D4:4 | B3:8 | C4:8 | A3:8 | D4:4 B3:4 | C4:8
  | E4:8 | A3:4 C4:4 | F4:4 D4:4 | B3:8 | E4:8 | C4:8 | D4:4 B3:4 | C4:8 | D4:8 | C4:8 | F4:8 | E4:8 | D4:8 | B3:8 | A3:8 | B3:8
  | C4:8 | A3:8 | A3:4 D4:4 | B3:8 | C4:8 | A3:8 | D4:4 B3:4 | C4:8`, 8);
const PIZZ = [[0, -1, 2, 3, -1, 2, 4, -1], [0, -1, 3, -1, 2, 1, -1, 3], [0, 2, -1, 3, -1, 4, 2, -1], [0, -1, 2, 4, -1, 3, -1, 1]], PIZZ_CALM = [0, -1, -1, 3, -1, -1, 2, -1];
const nest: Score = {
  bars: 40, steps: 8, step: 0.25, beat: 2, key: -2, trim: 1, melody: nestMelody, counter: nestCounter,
  dusk: line('Am Am Dm/F E7 Am F Bh E7  Am Am Dm/F E7 Am F E7 Am  Am F Dm Em Am F G7 Am  Dm/F Am Dm/F Am Bh E7 F E7  Am Am Dm/F E7 Am F E7 Am', HN),
  dawn: line('C C F G C F Dm G7  C C F G C F G7 C  CM F Dm G CM F G7 CM  F C/E F C Dm G7 F G  C C F G C F G7 C', HN),
  mix: { pad: [0.42, 0.7], pluck: [0.66, 0.4], echo: [0.48, 0.2], bass: [0.4, 0], melody: [0.66, 0.15], perc: [0.6, 0.45], counter: [0.42, 0.3], sparkle: [0.32, 0.7] },
  pad: { low: 52, count: 4, attack: 0.7, release: 0.9, level: 0.1 }, levels: byMood,
  play(h, s, t, { bar, pass, chord, bright, progress, step, on }) {
    const works = bar >= 24 && bar < 32, song = bar >= 16 && bar < 24, calm = progress < 0.1 && !bright;
    // The clock never stops, though it hesitates to wind itself every eighth bar.
    h.air('pluck', s % 2 ? 2 : 0, 'tick', t, (s === 0 ? 0.42 : s % 2 ? 0.2 : 0.3) * rnd(0.92, 1.06), s % 2 ? 0.74 : 1);
    if (bar % 8 === 7 && s >= 5) h.air('pluck', 1, 'tick', t + step / 2, 0.2, 1.1 + 0.06 * s);
    const row = calm ? PIZZ_CALM : PIZZ[(bar + (bar >> 2) + pass) % PIZZ.length];
    if (row[s] >= 0) h.tine('pluck', s % 3 as Pan, 'pizz', spread(chord, 55, 6)[row[s]], late(t), (s === 0 ? 0.62 : 0.46) * rnd(0.85, 1.1));
    if (on.echo > 0.02 && bar % 4 < 2) for (const [at, m, len] of nestMelody[bar]) if (at === s) h.tine('echo', 1, 'box', m, late(t), len > 2 ? 0.52 : 0.38);
    if (on.bass > 0) {
      // Low clarinet on tiptoe.
      const low = chord.bass < 38 ? chord.bass + 12 : chord.bass;
      if (s === 0) { h.wind('bass', 1, 'clarinet', low, t, step * (song ? 5.5 : 1.7)); h.tine('bass', 1, 'bass', low, t, 0.34, step * 2.5); }
      if (s === 3 && !song) h.wind('bass', 1, 'clarinet', fifthOf(chord, low), t, step * 0.8, 0.7);
      if (s === 4 && !song) h.wind('bass', 1, 'clarinet', works ? low + 12 : low, t, step * 1.5, 0.85);
      if (s === 7 && bar % 2) h.wind('bass', 1, 'clarinet', low + 12, t, step * 0.7, 0.6);
    }
    if (on.melody > 0) for (const [at, m, len] of nestMelody[bar]) if (at === s) {
      const v = (s === 0 ? 0.64 : 0.54) * rnd(0.93, 1.05), when = t + rnd(0, 0.004);
      h.tine('melody', 1, 'box', m, when, v);
      if (song) h.tine('melody', 2, 'box', m + 12, when + 0.01, v * 0.34); else if (len <= 2) h.tine('melody', 0, 'pizz', m - 12, when, v * 0.6);
      if (bright && len >= 3) h.tine('melody', 2, 'glass', m, when, v * 0.3);
    }
    if (on.counter > 0) for (const [at, m, len] of nestCounter[bar]) if (at === s) h.wind('counter', 0, song || bright ? 'strings' : 'clarinet', m, t, len * step * 0.96, 0.8);
    if (on.perc > 0) {
      if (s % 2 || works) h.air('perc', 2, 'shaker', t + rnd(0, 0.006), 0.34 * rnd(0.8, 1.15), rnd(1.05, 1.2));
      if (s === 2 || s === 6) h.air('perc', 0, 'brush', t, 0.4 * rnd(0.9, 1.1), rnd(1.1, 1.2));
      if (s === 0 || (s === 5 && !song)) h.hit('perc', 1, 45, t, (s ? 0.3 : 0.58) * rnd(0.9, 1.08));
      if ((s === 3 && bar % 2) || (works && s === 6)) h.hit('perc', 1, 57, t, 0.26 * rnd(0.9, 1.1), 1.5);
    }
    if (on.sparkle > 0 && (s * 5 + bar * 3) % 8 < 2) h.tine('sparkle', s % 2 ? 0 : 2, 'box', spread(chord, 81, 4)[(s + bar) % 4], late(t), 0.3 * rnd(0.7, 1));
  },
};

// ---------------------------------------------------------------- boss: 40 quick bars of 3/4
const HB: Record<string, Chord> = {
  Dm: chord('D2', 'D F A'), Bb: chord('Bb1', 'Bb D F A'), Gm: chord('G1', 'G Bb D'), A: chord('A1', 'A C# E'), A7: chord('A1', 'A C# E G'), F: chord('F1', 'F A C'), C: chord('C2', 'C E G'),
  Am: chord('A1', 'A C E'), 'Eb/G': chord('G1', 'Eb G Bb'), 'Dm/F': chord('F1', 'D F A'), Eo: chord('G1', 'E G Bb D'),
};
const L1 = `D5:2 A5:4 | G5:2 F5:4 | E5:2 F5:2 D5:2 | A4:6 | D5:2 A5:4 | Bb5:2 A5:4 | G5:3 F5:1 E5:2 | D5:6`;
const L1C = `F4:6 | D4:6 | D4:6 | C#4:6 | F4:6 | D4:6 | E4:3 C#4:3 | D4:6`;
const bossMelody = tune(`${L1} | ${L1} | F5:2 C6:4 | Bb5:2 A5:4 | G5:2 A5:2 F5:2 | C5:6 | F5:2 C6:4 | D6:2 C6:2 A5:2 | Bb5:2 G5:2 E5:2 | D5:6
  | F5:2 D6:4 | E5:2 C6:4 | E5:2 A5:2 C6:2 | D6:4 A5:2 | Bb5:2 G5:4 | G5:2 Bb5:4 | A5:2 G5:2 E5:2 | C#5:4 E5:2 | ${L1}`, 6);
const bossCounter = tune(`${L1C} | ${L1C} | A4:6 | F4:6 | D4:6 | E4:6 | A4:6 | F4:6 | E4:6 | F4:6 | D4:6 | E4:6 | C4:6 | F4:6 | D4:6 | Eb4:6 | E4:6 | C#4:6 | ${L1C}`, 6);
const BOWS = [[0, 1, 2, 1, 2, 1], [0, 2, 1, 0, 2, 1], [0, 1, 3, 1, 2, 1], [0, 2, 3, 0, 3, 2]];
const boss: Score = {
  bars: 40, steps: 6, step: 0.2, beat: 2, key: 3, trim: 0.95, melody: bossMelody, counter: bossCounter,
  dusk: line(`Dm Bb Gm A Dm Bb A7 Dm  Dm Bb Gm A Dm Bb A7 Dm  F Bb Dm/F C F Dm Eo Dm  Bb C Am Dm Gm Eb/G A7 A7  Dm Bb Gm A Dm Bb A7 Dm`, HB),
  mix: { pad: [0.46, 0.75], pluck: [0.6, 0.5], echo: [0.4, 0.2], bass: [0.37, 0], melody: [0.68, 0.2], perc: [0.52, 0.35], counter: [0.42, 0.35], sparkle: [0.3, 0.7] },
  pad: { low: 50, count: 3, attack: 0.35, release: 0.55, level: 0.12 },
  // It gathers through the first sixteen bars, or at once when she has been touched.
  levels({ bar, pass, heat }) {
    const k = heat || pass ? 1 : bar < 8 ? 0 : bar < 16 ? 0.6 : 1;
    return { pad: 0.9, pluck: 0.9 + 0.1 * k, echo: 0, bass: 0.9 + 0.1 * k, melody: 1, perc: 0.7 + 0.3 * k, counter: k, sparkle: heat ? 0.5 + 0.25 * heat : 0.4 * k };
  },
  pace: ({ bar, pass, heat }) => 1 / (1 + 0.05 * Math.min(1, pass + bar / 40) + 0.06 * Math.min(3, heat)),
  play(h, s, t, { bar, pass, chord, heat, step, on }) {
    const part = bar >> 3, end = bar % 8 === 7, bare = part === 0 && !pass && !heat;
    const row = BOWS[(bar + (bar >> 2)) % 4], notes = spread(chord, 50, 5), hemi = bar % 4 === 3;
    h.tine('pluck', s % 2 ? 2 : 0, 'bow', notes[row[s]], t + rnd(0, 0.004), (s === 0 ? 0.66 : (hemi ? s === 3 : s % 2 === 0) ? 0.52 : 0.36) * rnd(0.9, 1.08));
    const low = nearBass(chord);
    if (s === 0) h.tine('bass', 1, 'bass', low, t, 0.62, step * (hemi ? 2.8 : 3.8));
    if (s === (hemi ? 3 : 4)) h.tine('bass', 1, 'bass', bar % 2 ? fifthOf(chord, low) : low, t, 0.44, step * 1.8);
    if (s === 0 && !bare) h.wind('bass', 1, 'clarinet', low, t, step * 5.4, 0.55);
    for (const [at, m, len] of bossMelody[bar]) if (at === s) {
      const v = rnd(0.94, 1.05), when = t + rnd(0, 0.005), dur = len * step;
      // Her lullaby: a lone music box, then strings, then everyone.
      if (part !== 1) h.tine('melody', 1, 'box', m, when, (bare ? 0.6 : 0.42) * v);
      if (bare) h.wind('melody', 1, 'clarinet', m - 12, when, dur * 0.96, 0.4 * v); else h.wind('melody', 1, 'strings', m - (part === 2 ? 0 : 12), when, dur, 1.15 * v);
      if (part >= 3) h.wind('melody', 2, 'strings', m, when, dur, 0.55 * v);
      if (part === 4) h.tine('melody', 0, 'kalimba', m, when, 0.34 * v);
    }
    if (on.counter > 0) for (const [at, m, len] of bossCounter[bar]) if (at === s) h.wind('counter', 0, part % 2 ? 'pipe' : 'strings', m, t, len * step, part % 2 ? 0.7 : 1);
    const hit = s === 0 ? [38, 0.8] : s === (hemi ? 3 : 4) ? [38, 0.44] : end && s === 5 ? [45, 0.5] : end && s === 3 ? [45, 0.4] : null;
    if (hit) h.hit('perc', 1, hit[0], t, hit[1] * rnd(0.92, 1.06));
    if (!bare) {
      h.air('perc', 2, 'shaker', t + rnd(0, 0.006), (s % 2 ? 0.4 : 0.22) * rnd(0.85, 1.1), rnd(0.9, 1));
      if (s === 2 || s === 4) h.air('perc', 0, 'brush', t, 0.36 * rnd(0.9, 1.1), rnd(0.8, 0.9));
      if (heat && s % 2) h.hit('perc', 0, 50, t, 0.2 * heat * rnd(0.8, 1.1));
    }
    if (on.sparkle > 0 && (s * 5 + bar) % 6 < 2) h.tine('sparkle', s % 2 ? 0 : 2, 'glass', spread(chord, 81, 3)[(s + bar) % 3], late(t), 0.26 * rnd(0.7, 1));
  },
};

// ---------------------------------------------------------------- hush: eight slow bars of the lullaby in C, once
const hushMelody = tune(`C5:2 G5:4 | F5:2 E5:4 | D5:2 E5:2 C5:2 | G4:6 | C5:2 G5:4 | A5:2 G5:4 | F5:3 E5:1 D5:2 | C5:6`, 6);
const hushCounter = tune(`E4:6 | C4:6 | C4:6 | B3:6 | E4:6 | F4:6 | D4:3 B3:3 | C4:6`, 6);
const hush: Score = {
  bars: 8, steps: 6, step: 0.32, beat: 2, key: -2, trim: 1, melody: hushMelody, counter: hushCounter, dusk: line('CM F Am G CM F G7 CM', HN), then: 'nest',
  mix: { pad: [0.6, 0.8], pluck: [0.5, 0.5], echo: [0.4, 0.2], bass: [0.4, 0], melody: [0.8, 0.2], perc: [0.4, 0.4], counter: [0.42, 0.35], sparkle: [0.3, 0.7] },
  pad: { low: 52, count: 4, attack: 0.6, release: 1.2, level: 0.12 },
  levels: steady({ pad: 1, pluck: 0.9, echo: 0, bass: 0.9, melody: 1, perc: 0, counter: 0.9, sparkle: 0.5 }),
  play(h, s, t, { bar, chord, step }) {
    const notes = spread(chord, 55, 6), low = nearBass(chord);
    if (s) h.tine('pluck', s % 3 as Pan, 'pluck', notes[[0, 1, 2, 3, 4, 3][s]], late(t), 0.3 * rnd(0.85, 1.1)); else h.tine('bass', 1, 'bass', low, t, 0.5, step * 5.8);
    for (const [at, m, len] of hushMelody[bar]) if (at === s) {
      const v = rnd(0.94, 1.05); h.tine('melody', 1, 'box', m, late(t), 0.6 * v); h.tine('melody', 0, 'bowl', m, late(t), 0.34 * v); if (len >= 4) h.tine('melody', 2, 'glass', m + 12, late(t) + step, 0.12 * v);
    }
    for (const [at, m, len] of hushCounter[bar]) if (at === s) h.wind('counter', 0, 'strings', m, t, len * step);
    // The clock takes heart again.
    if (bar >= 6 && s % 2 === 0) h.air('pluck', s % 4 ? 2 : 0, 'tick', t, 0.07 + 0.05 * (bar - 6), s % 4 ? 0.74 : 1);
    if (s === 3 && bar % 2) h.tine('sparkle', 2, 'glass', spread(chord, 81, 3)[bar % 3], late(t), 0.26);
  },
};

// ---------------------------------------------------------------- map: 16 unhurried bars
const HM: Record<string, Chord> = {
  Bb: chord('Bb1', 'Bb D F C'), 'Eb/G': chord('G1', 'Eb G Bb D'), Gm: chord('G1', 'G Bb D F'), F: chord('F1', 'F A C G'), 'Bb/D': chord('D2', 'Bb D F C'), Eb: chord('Eb2', 'Eb G Bb D'),
  Cm: chord('C2', 'C Eb G Bb'), Fsus: chord('F1', 'F Bb C Eb'), Dm: chord('D2', 'D F A C'),
};
const mapMelody = tune(`Bb4:3 F5:3 Eb5:2 | D5:4 Eb5:1 C5:3 | G4:3 D5:3 C5:2 | C5:3 A4:5 | Bb4:3 F5:3 G5:2 | Bb5:3 G5:5 | F5:2 Eb5:2 D5:2 C5:2 | C5:6 -:2
  | D5:3 G5:3 A5:2 | A5:3 F5:5 | G5:3 Bb5:3 A5:2 | F5:6 -:2 | Eb5:3 G5:3 F5:2 | Eb5:3 D5:1 C5:4 | G4:3 Bb4:3 C5:2 | Bb4:6 -:2`, 8);
const mapCounter = tune(`D4:8 | Bb3:8 | D4:8 | C4:8 | F4:8 | G4:8 | Eb4:8 | C4:8 | Bb3:8 | A3:8 | Bb3:8 | D4:8 | Eb4:8 | C4:8 | Bb3:8 | D4:8`, 8);
const PICKS = [[0, -1, 2, 3, -1, 4, 2, -1], [0, -1, 3, 2, -1, 4, -1, 3], [0, 2, -1, 3, 4, -1, 3, -1]];
const map: Score = {
  bars: 16, steps: 8, step: 0.36, beat: 2, key: -4, trim: 1.13, melody: mapMelody, counter: mapCounter, dusk: line('Bb Eb/G Gm F Bb/D Eb Cm Fsus Gm Dm Eb Bb/D Cm Fsus Eb Bb', HM),
  mix: { pad: [0.5, 0.75], pluck: [0.52, 0.45], echo: [0.4, 0.6], bass: [0.44, 0], melody: [0.7, 0.15], perc: [0.5, 0.35], counter: [0.32, 0.3], sparkle: [0.32, 0.7] },
  pad: { low: 53, count: 4, attack: 0.9, release: 1.3, level: 0.105 },
  levels: p => ({ pad: 1, pluck: 1, echo: mapParts(p), bass: 0.85, melody: 1, perc: 0.5, counter: p.pass ? 0.9 : 0.6, sparkle: 0.4 }),
  play(h, s, t, p) {
    const { bar, pass, chord, step } = p;
    const row = PICKS[(bar + pass) % 3], low = nearBass(chord);
    if (row[s] >= 0) h.tine('pluck', s % 3 as Pan, 'pluck', spread(chord, 57, 6)[row[s]], late(t), (s === 0 ? 0.48 : 0.34) * rnd(0.85, 1.1));
    if (s === 0) h.tine('bass', 1, 'bass', low, t, 0.54, step * 4.6);
    if (s === 5) h.tine('bass', 1, 'bass', bar % 2 ? low : fifthOf(chord, low), t, 0.34, step * 2.6);
    for (const [at, m, len] of mapMelody[bar]) if (at === s) {
      const v = (s === 0 ? 0.6 : 0.52) * rnd(0.93, 1.05), glassy = pass % 2 === 1 && bar < 8, when = late(t);
      h.tine('melody', 1, glassy ? 'glass' : 'kalimba', m, when, v); if (len >= 3 && !glassy) h.tine('melody', 2, 'glass', m, when, v * 0.28);
    }
    for (const [at, m, len] of mapCounter[bar]) if (at === s) h.wind('counter', 0, 'pipe', m, t, len * step);
    if (s % 4 === 2) h.air('perc', 2, 'shaker', t, 0.34 * rnd(0.8, 1.1), rnd(0.9, 1));
    if (s === 0) h.hit('perc', 1, 45, t, 0.42 * rnd(0.9, 1.05));
    if ((s * 5 + bar * 3) % 8 < 1) h.tine('sparkle', s % 2 ? 0 : 2, 'glass', spread(chord, 81, 4)[(s + bar) % 4], late(t), 0.26 * rnd(0.7, 1));
    if (mapParts(p)) playParts(h, s, t, p, mapMelody[bar]);
  },
};

export const SCORES: Record<string, Score> = { orchard, glasshouse, harbor, nest, boss, hush, map };
