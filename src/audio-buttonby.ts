/**
 * "Eight Hands": an original piece written for this game, for one piano and somebody who has never had a partner. D major, 8 bars of four, unhurried, a little like getting up from a very deep chair.
 * At first there is only the lowest hand: a note, a rest, a note. Every handshake gives the piano one more hand: the tenor, the off-beat, the tune, its echo, the little runs on top; with the sixth they all play, and strings join because they cannot help it.
 * When he sits down (`buttonby-done`) the level's own piece takes over, and the humming in it is his. docs/world3/plan.md 8.2.
 * How many hands play comes from the state (`buttonbyEar`); a measuring tool says it as `cue` 10 to 16.
 */
import type { Ear } from './audio';
import type { Land } from './audio-land';
import type { Kit } from './audio-noon-fx';
import type { Levels, Score } from './audio-pieces';
import { chord, line, spread, tune, type Chord } from './audio-score';
import type { Want } from './audio-synth';

const rnd = (a: number, b: number) => a + Math.random() * (b - a), late = (t: number) => t + rnd(0, 0.008), S = 8;
const H: Record<string, Chord> = { D: chord('D2', 'D F# A'), Bm: chord('B1', 'B D F#'), G: chord('G1', 'G B D'), A7: chord('A1', 'A C# E G'), Em: chord('E2', 'E G B'), 'D/F#': chord('F#1', 'D F# A'), 'F#7': chord('F#1', 'F# A# C# E') };
const TUNE = tune(`A4:2 D5:1 E5:1 F#5:3 E5:1 | D5:2 B4:2 F#4:4 | G4:2 B4:1 D5:1 G5:3 F#5:1 | E5:4 C#5:2 A4:2 | F#5:2 A5:1 G5:1 F#5:2 D5:2 | C#5:2 E5:2 A#4:4 | B4:2 D5:1 E5:1 G5:2 E5:2 | C#5:2 E5:2 A4:4`, S);
const TENOR = tune(`F#3:4 A3:4 | B3:4 D4:4 | B3:4 G3:4 | G3:4 E3:4 | A3:4 F#3:4 | E3:4 C#4:4 | B3:4 G3:4 | G3:4 E3:4`, S), CHORDS = line('D Bm G A7 D/F# F#7 Em A7', H);
const now = { got: 0 }, got = (p: { cue?: number }) => (p.cue! >= 10 && p.cue! < 20 ? p.cue! - 10 : now.got);
const score: Score = {
  bars: 8, steps: S, step: 0.27, beat: 2, key: 0, trim: 1.06, melody: TUNE, counter: TENOR, dusk: CHORDS, pace: p => 1.14 - 0.03 * got(p),
  mix: { pad: [0.46, 0.8], pluck: [0.56, 0.4], echo: [0.46, 0.6], bass: [0.62, 0.1], melody: [0.78, 0.35], perc: [0.44, 0.5], counter: [0.58, 0.4], sparkle: [0.4, 0.75] },
  pad: { low: 52, count: 3, attack: 0.9, release: 1.2, level: 0.075 }, live: { room: () => 0.85, moods: [10, 11, 12, 13, 14, 15, 16].map(cue => ({ cue })) },
  levels(p): Levels { const n = got(p), a = (k: number) => (n >= k ? 1 : 0); return { pad: 0.3 + 0.08 * n, bass: 1, counter: a(1), pluck: a(2), melody: a(3), echo: a(4), sparkle: a(5), perc: 0.5 + 0.06 * n }; },
  play(h, s, t, p) {
    const { bar, chord: c, step, on } = p, n = got(p), low = c.bass < 30 ? c.bass + 12 : c.bass, row = spread(c, 57, 5);
    if (s === 0 || s === 4) { const m = s ? (c.pcs.includes((low + 7) % 12) ? low + 7 : low + 12) : low; h.tine('bass', 1, 'felt', m, late(t), s ? 0.4 : 0.56); h.tine('bass', 1, 'bass', m, t, s ? 0.26 : 0.42, step * 3); }
    // He taps the time with a cuff.
    if (s % 4 === 2) h.air('perc', 0, 'brush', late(t), 0.13, 0.5); if (n > 3 && s % 2) h.air('perc', 2, 'brush', late(t), 0.07, 1);
    if (on.counter > 0.01) for (const [at, m] of TENOR[bar]) if (at === s) h.tine('counter', 0, 'felt', m, late(t), 0.44);
    if (on.pluck > 0.01 && (s === 2 || s === 6)) for (const j of [0, 1]) h.tine('pluck', 0, 'felt', row[j + (s === 6 ? 1 : 0)], late(t) + j * 0.01, 0.27);
    if (on.melody > 0.01) for (const [at, m, len] of TUNE[bar]) if (at === s) { const v = rnd(0.92, 1.05); h.tine('melody', 2, 'felt', m, late(t), 0.58 * v); if (len > 1) h.tine('melody', 2, 'felt', m + 12, late(t), 0.18 * v); if (n > 5) h.wind('melody', 1, 'clarinet', m - 12, t, step * len * 0.9, 0.3); }
    if (on.echo > 0.01) for (const [at, m] of TUNE[bar]) if ((at + 2) % S === s && c.pcs.includes(m % 12)) h.tine('echo', 0, 'box', m + 12, late(t), 0.28);
    if (on.sparkle > 0.01 && bar % 2 && s > 3) h.tine('sparkle', 2, 'felt', spread(c, 74, 5)[s - 4], late(t), 0.24); if (n > 5 && s === 0) h.wind('sparkle', bar % 2 ? 0 : 2, 'strings', row[2], t, step * 7.6, 0.34);
  },
};
/** His voice: very low, wrapped in four collars. */
const says = (k: Kit, t: number, row: [at: number, from: number, to: number, len: number][], v = 1) => { for (const [at, a, b, len] of row) { k.tone(a, b, t + at, 0.06, len, 0.2 * v, 'triangle', 520); k.tone(a + 12, b + 12, t + at, 0.06, len * 0.85, 0.05 * v, 'triangle', 900); } };
function effect(k: Kit, type: string, t: number, n: number): boolean {
  switch (type) {
    case 'buttonby-seen': // Hm? He has not looked up for a long time.
      k.whoosh(160, 420, 200, t, 1.5, 0.24, 0.6); says(k, t + 0.35, [[0, 45, 52, 0.55]]); k.air('brush', t + 0.1, 0.2, 0.45); [50, 57].forEach((m, j) => k.note('felt', m, t + 1 + j * 0.2, 0.26, 2)); k.note('desk', 81, t + 1.3, 0.06, 0.4); return true;
    case 'hand-shaken': { // Up and down, twice, as one does. Every hand he already has back adds its note.
      const row = [62, 66, 69, 74, 78, 81]; k.hush(0.6, 1.1, t); for (const at of [0, 0.17]) { k.whoosh(420, 240, 140, t + at, 0.12, 0.5, 0.7); k.note('felt', 50, t + at, 0.28, 0.6); } for (let j = 0; j < Math.min(6, Math.max(1, n)); j++) { k.note('kalimba', row[j], t + 0.3 + j * 0.075, 0.25, 1.4); k.note('glass', row[j] + (j < 3 ? 12 : 0), t + 0.32 + j * 0.075, 0.1, 1.2); } says(k, t + 0.55, n >= 6 ? [[0, 50, 57, 0.3], [0.32, 57, 54, 0.5]] : [[0, 47 + n, 52 + n, 0.34]], 0.8); return true;
    }
    case 'buttonby-done': // He sits down. A ticket, torn off. And the first bar of what he has been humming all along.
      k.hush(0.35, 2.8, t); k.whoosh(420, 200, 110, t, 1, 0.34, 0.6); k.drum(38, t + 0.1, 0.4, 0.7, 0.5); says(k, t + 0.3, [[0, 55, 43, 1]], 0.9); for (let j = 0; j < 7; j++) k.air('tick', t + 1.15 + j * 0.035, 0.13, 1 + j * 0.05); [62, 71, 73, 74, 73, 71].forEach((m, j) => { k.note('felt', m, t + 1.5 + [0, 0.3, 0.6, 0.9, 1.2, 1.8][j], 0.34, 2); if (j > 2) k.note('glass', m + 12, t + 1.5 + [0, 0, 0, 0.9, 1.2, 1.8][j], 0.08, 1.4); }); return true;
  }
  return false;
}
export const buttonbyEar = (): Ear => { now.got = 0; return s => { now.got = s.noon?.hands?.got ?? 0; }; };
const run = (name: 'felt' | 'box' | 'kalimba' | 'glass', a: number, b: number): Want[] => Array.from({ length: Math.floor((b - a) / 3) + 1 }, (_, i) => [name, a + i * 3] as const);
export const BUTTONBY: Land = { score, effect, sounds: [['soft'], ['brush'], ['tick'], ['drum', 38], ['bass', 31], ['bass', 38], ['bass', 45], ['desk', 81], ...run('felt', 30, 90), ...run('box', 78, 93), ...run('kalimba', 62, 81), ...run('glass', 74, 90)] };
