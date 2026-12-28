/**
 * "Lamplight Orchard": an original piece written for this game. 48 bars of 4/4 at 96 bpm (two minutes a pass).
 *   A  (0-15)  a rising fifth that leans back a step, answered a step lower. B minor, wistful.
 *   B  (16-31) longer lines that climb over G and A. Hopeful.
 *   C  (32-39) a breath: sparse high notes over held chords.
 *   A" (40-47) the opening idea again, leading home.
 * At dawn the same tunes sit on D major harmony instead.
 */
export const BPM = 96;
export const STEP = 60 / BPM / 2;
export const STEPS = 8;
export const BAR = STEP * STEPS;
export const BARS = 48;

/** [start step, midi note, length in steps] */
export type Note = readonly [number, number, number];
export interface Chord { bass: number; pcs: readonly number[] }

const PITCH: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
export function midi(n: string): number {
  const mark = n[1] === '#' ? 1 : n[1] === 'b' ? -1 : 0;
  return PITCH[n[0]] + mark + (Number(n.slice(mark ? 2 : 1)) + 1) * 12;
}
const pcs = (s: string) => s.split(' ').map(n => midi(n + '4') % 12);
export const chord = (bass: string, tones: string): Chord => ({ bass: midi(bass), pcs: pcs(tones) });
const H: Record<string, Chord> = {
  Bm: chord('B1', 'B D F# C#'), G: chord('G1', 'G B D F#'), 'D/F#': chord('F#1', 'D F# A E'), A: chord('A1', 'A C# E B'),
  Em: chord('E2', 'E G B D'), 'F#m': chord('F#1', 'F# A C# E'), D: chord('D2', 'D F# A E'), Asus: chord('A1', 'A D E B'),
  'A/C#': chord('C#2', 'A C# E B'), G9: chord('G1', 'G B D A'), 'G/B': chord('B1', 'G B D A'),
};
/** Chord names, a bar each, looked up in `book`; `up` transposes. */
export const line = (s: string, book: Record<string, Chord> = H, up = 0) => s.trim().split(/\s+/).map(k => {
  const c = book[k]; if (!c) throw new Error(`chord ${k}`);
  return up ? { bass: c.bass + up, pcs: c.pcs.map(p => (p + up + 12) % 12) } : c;
});

const B_DUSK = 'G A Bm D  G A D D/F#  Em F#m G D  Em A/C# G A';
const B_DAWN = 'G9 A D/F# D  G9 A D D/F#  Em A/C# G9 D  Em A/C# G9 A';
export const DUSK: Chord[] = line(`Bm G D/F# A  Bm G Em F#m  Bm G D/F# A  Bm G Em A ${B_DUSK} G G Bm Bm Em G Asus A  Bm G D/F# A Bm G Em Asus`);
export const DAWN: Chord[] = line(`D G9 D/F# A  D G9 Em A  D G9 D/F# A  D G/B Em A ${B_DAWN} G9 G9 D/F# D Em G9 Asus A  D G9 D/F# A D G9 Asus D`);

/** Bars split by '|'; each note is name:length, '-:n' rests. */
export function tune(s: string, steps = STEPS, up = 0): Note[][] {
  return s.split('|').map(bar => {
    let at = 0; const out: Note[] = [];
    for (const tok of bar.trim().split(/\s+/)) {
      const [n, l] = tok.split(':'), len = Number(l);
      if (n !== '-') out.push([at, midi(n) + up, len]);
      at += len;
    }
    if (at !== steps) throw new Error(`bar of ${at}: ${bar}`);
    return out;
  });
}
const A1 = `B4:3 F#5:2 E5:3 | D5:3 E5:1 A4:4 | A4:3 E5:2 D5:3 | C#5:3 D5:1 E5:4
  | B4:3 F#5:2 A5:3 | G5:2 F#5:2 D5:4 | E5:3 G5:1 F#5:2 E5:2 | C#5:6 -:2`;
const A2 = `B4:3 F#5:2 E5:3 | D5:3 E5:1 A4:2 B4:2 | A4:3 E5:2 D5:3 | C#5:3 D5:1 E5:4
  | B4:3 F#5:2 A5:3 | B5:3 A5:1 F#5:4 | G5:2 F#5:2 E5:2 D5:2 | E5:6 -:2`;
const B = `D5:2 G5:4 A5:2 | A5:4 E5:2 F#5:2 | F#5:3 D5:5 | -:2 A4:2 D5:2 E5:2
  | D5:2 G5:4 B5:2 | A5:3 C#6:3 B5:2 | A5:6 -:2 | -:2 F#5:2 E5:2 D5:2
  | E5:3 G5:3 B5:2 | A5:3 F#5:3 C#5:2 | D5:3 G5:3 A5:2 | F#5:6 -:2
  | E5:3 G5:3 B5:2 | C#6:3 A5:3 E5:2 | B5:4 A5:2 G5:2 | E5:4 A5:4`;
const C = `-:2 F#5:6 | -:2 A5:6 | -:2 B5:2 F#5:4 | -:8 | -:2 G5:4 E5:2 | D5:8 | -:2 E5:2 A5:4 | A5:4 E5:4`;
const A3 = `B4:3 F#5:2 E5:3 | D5:3 E5:1 A4:4 | A4:3 E5:2 D5:3 | C#5:3 D5:1 E5:4
  | B4:3 F#5:2 A5:3 | B5:3 A5:1 F#5:4 | G5:2 E5:2 D5:4 | E5:3 D5:5`;
export const MELODY = tune([A1, A2, B, C, A3].join('|'));

const CA = `F#4:8 | B3:4 D4:4 | F#4:4 D4:4 | E4:8 | D4:4 F#4:4 | B3:4 D4:4 | G3:4 B3:4 | A3:8`;
const CB = `B3:4 D4:4 | C#4:4 E4:4 | D4:4 F#4:4 | F#4:8 | G4:4 D4:4 | E4:4 C#4:4 | D4:8 | A3:8
  | B3:4 E4:4 | C#4:4 A3:4 | B3:4 D4:4 | A3:8 | G4:8 | E4:8 | D4:4 B3:4 | C#4:4 E4:4`;
const CC = `D4:8 | B3:8 | D4:8 | F#4:8 | E4:8 | B3:4 D4:4 | E4:8 | C#4:4 E4:4`;
export const COUNTER = tune([CA, CA, CB, CC, CA].join('|'));

/** Pluck patterns: indexes into the chord spread upwards; -1 rests. 3+3+2 accents keep it moving. */
export const PLUCKS: readonly (readonly number[])[] = [
  [0, 2, 4, 1, 3, 5, 2, 4], [0, 3, 2, 5, 3, 1, 4, 2], [0, 2, 3, 1, 4, 2, 5, 3], [0, 4, 2, 1, 5, 3, 2, -1],
];
export const PLUCKS_CALM: readonly number[] = [0, -1, 2, 4, -1, 3, -1, 1];

/** D major pentatonic sits well over every chord here, so effects drawn from it always fit. */
export const PENTA = [0, 2, 4, 7, 9];
/** Degree n of D major pentatonic, counted from D5. */
export const penta = (n: number) => 74 + 12 * Math.floor(n / 5) + PENTA[((n % 5) + 5) % 5];
export const spread = (c: Chord, from: number, count: number) => {
  const out: number[] = [];
  for (let m = from; out.length < count; m++) if (c.pcs.indexOf(m % 12) >= 0) out.push(m);
  return out;
};
