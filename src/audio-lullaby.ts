/** The lullaby of World 3, for every piece that wants it: in 3/4, sixteen bars of six steps, written in D. **Its first note is missing.** It begins on its second beat in every piece of this world, and is heard whole only once, at the very end, when Nana Fathom has blown it on her horn. So nobody asks for `lullaby(true)` but the shell's piece and the board's after K.
 * The ferry's horn has its second and third note (`HORN`); the first is `FIRST`. */
import { chord, line, tune, type Chord, type Note } from './audio-score';

export const LULLABY_STEPS = 6, LULLABY_BARS = 16;
/** MIDI notes, before a piece moves them to its own key. */
export const FIRST = 69, HORN = [74, 78] as const;
const TUNE = `A4:2 D5:2 F#5:2 | E5:4 D5:2 | B4:2 E5:2 G5:2 | F#5:6 | D5:2 F#5:2 A5:2 | G5:3 F#5:1 E5:2 | C#5:2 E5:2 B4:2 | D5:6
  | B5:4 A5:2 | F#5:4 D5:2 | G5:2 F#5:2 E5:2 | E5:4 C#5:2 | B4:2 D5:2 G5:2 | F#5:4 E5:2 | E5:2 D5:2 C#5:2 | D5:6`;
/** What is left of it under water: only its low half. */
const LOW = `D3:6 | B3:4 A3:2 | G3:6 | A3:6 | F#3:6 | G3:4 B3:2 | A3:4 G3:2 | F#3:6 | G3:6 | A3:6 | B3:4 G3:2 | A3:6 | G3:6 | A3:6 | A3:4 G3:2 | F#3:6`;
const H: Record<string, Chord> = { D: chord('D2', 'D F# A'), 'D/F#': chord('F#1', 'D F# A'), Em: chord('E2', 'E G B D'), G: chord('G1', 'G B D'), A7: chord('A1', 'A C# E G') };
/** The tune, moved up by `up`. `whole`: with its first note. */
export function lullaby(whole = false, up = 0): Note[][] { const t = tune(TUNE, LULLABY_STEPS, up); return whole ? t : t.map((b, i) => (i ? b : b.slice(1))); }
export const lullabyLow = (up = 0) => tune(LOW, LULLABY_STEPS, up);
export const lullabyChords = (up = 0): Chord[] => line('D D Em D/F# D Em A7 D G D Em A7 G D/F# A7 D', H, up);
