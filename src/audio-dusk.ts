/** World 8, "The Lampless Land": the music of its eleven places and of Father Douse, who put the lamps out. All original.
 * They share one tune, "Nobody Said Good Night" (`BROKEN`), a lullaby in three. Wherever it is heard it breaks off before its last two bars, and somebody waits. Only when he sleeps is it heard to its end, and then in major (`WHOLE`): by whoever stays in the dark house, and on the board after it.
 *   engines      "Out, Out, Out", a march in the time of the wheels
 *   barges       "Coal for Nobody", a slow swell, in six
 *   grasp        "Thumb", in five,
 *   grope        "Forefinger", in seven, and
 *   clutch       "The Other Three", in six: short nervous figures, each faster than the last
 *   balloons     "No Time to Look Down": it runs, and the ground is far
 *   ashes        "One Foot, the Other Foot", for walking where there are no lamps
 *   quicksoot    "Up to the Ankles": every line sinks
 *   halves       "Which Half?": one says it, and the glass says it upside down
 *   greatengine  the march again, with all its wheels
 *   darkhouse    "He Has Not Slept": a clock, and the lowest pipes of an organ
 *   douse        "Not Dark Enough", the lullaby at twice its pace, by somebody who cannot lie still
 * They are played by the band of World 5. Tunes are written in B minor and moved by `moved` together with the key of their effects (audio-eight.ts). */
import { band, fight } from './audio-airy';
import type { Hands, Pan, Score } from './audio-pieces';
import { line, spread, tune, type Note } from './audio-score';
import { H, late, on, rnd, root } from './audio-tall';

const SONG = `F#5:3 D5:1 B4:2 | E5:4 D5:2 | C#5:4 A#4:2 | B4:6 | F#5:3 G5:1 F#5:2 | G5:4 B5:2 | E5:3 F#5:1 G5:2 | F#5:6
  | B5:3 F#5:1 D5:2 | G5:4 E5:2 | D5:2 G5:2 B5:2 | E5:6 | F#5:3 D5:1 B4:2 | E5:4 G5:2`;
const SONG_CHORDS = 'Bm Em F#7 Bm Bm G Em F#7 Bm Em G Em Bm Em F#7';
/** The lullaby up to where it breaks off. */
export const BROKEN = `${SONG} | F#5:2 E5:1 -:3 | -:6`, BROKEN_CHORDS = `${SONG_CHORDS} F#7`;
/** Every note two steps up the same ladder: what was minor is major, and the home note stays where it is once `moved` has done its part. */
const GLAD: Record<string, string> = { 'A#': 'C#', A: 'C#', B: 'D', 'C#': 'E', D: 'F#', E: 'G', 'F#': 'A', G: 'B' }, GLAD_CHORDS: Record<string, string> = { Bm: 'D', Em: 'G', G: 'Bm', 'F#7': 'A7', D: 'D/F#', A: 'A7' };
export const glad = (s: string) => s.replace(/([A-G]#?)(\d):/g, (_, n: string, o: string) => `${GLAD[n]}${+o + (n[0] === 'A' || n === 'B' ? 1 : 0)}:`), gladChords = (s: string) => s.trim().split(/\s+/).map(c => GLAD_CHORDS[c]).join(' ');
/** And to its end, in major. */
export const WHOLE = glad(`${SONG} | F#5:2 E5:2 C#5:2 | B4:6`), WHOLE_CHORDS = gladChords(`${SONG_CHORDS} Bm`);
/** What the others remember of it: three bars, and one of waiting. */
const SIX = 'F#5:3 D5:1 B4:2 | E5:4 D5:2 | F#5:2 E5:1 -:3 | -:6', EIGHT = 'F#5:4 D5:2 B4:2 | E5:6 D5:2 | F#5:2 E5:2 -:4 | -:8', LEFT = 'Bm Em F#7 F#7';

/** A piece moved by `k` semitones, with its effects. `stops`: in its last bar everybody but a clock is silent. */
function moved(q: Score, k: number, stops = false): Score {
  const up = (b: Note[][]) => b.map(bar => bar.map(([a, m, l]) => [a, m + k, l] as const)), chords = q.dusk;
  return { ...q, key: k, melody: up(q.melody), counter: up(q.counter), dusk: q.dusk.map(c => ({ bass: c.bass + k, pcs: c.pcs.map(p => (p + k + 12) % 12) })),
    play(h, s, t, p) {
      if (stops && p.bar === q.bars - 1) { if (s % q.beat === 0) h.tine('perc', s % (2 * q.beat) ? 2 : 0, 'wood', s % (2 * q.beat) ? 57 : 62, t, 0.2, 0.3); return; }
      const to: Hands = { ...h, tine: (l, pan, n, m, at, v, len) => h.tine(l, pan, n, m + k, at, v, len), wind: (l, pan, n, m, at, len, v) => h.wind(l, pan, n, m + k, at, len, v) };
      q.play(to, s, t, { ...p, chord: chords[p.bar] });
    } };
}
const early = { pad: 0.7, pluck: 0.9, bass: 1, melody: 0.95, perc: 0.9 };
/** The wheels of an engine: a rod that goes round, and steam at the end of every fourth bar. */
const wheels = (v: number): Score['play'] => (h, s, t, { bar }) => { if (s % 4 === 0) h.air('perc', 1, 'soft', t, 0.06 * v, 0.4); if (s % 4 === 3) h.tine('perc', s === 3 ? 0 : 2, 'wood', s === 3 ? 45 : 42, t, 0.22 * v, 0.3); if (bar % 4 === 3 && s > 4) h.air('perc', 1, 'brush', t, 0.12 * v, 1.2 - 0.08 * s); };
const nervous = { room: 0.6, short: 0.55 };

export const DUSK_SCORES: Record<string, Score> = {
  engines: moved(band({ steps: 8, step: 0.232, beat: 2, key: 0, room: 0.8, short: 0.8, tune: `B4:3 B4:1 D5:2 B4:2 | F#5:3 E5:1 D5:4 | E5:3 E5:1 G5:2 E5:2 | C#5:4 A#4:2 -:2 | B4:3 B4:1 D5:2 F#5:2 | B5:3 A5:1 G5:4 | F#5:2 E5:2 C#5:2 A#4:2 | B4:4 -:4 | G5:3 F#5:1 G5:2 B5:2 | F#5:3 E5:1 D5:4 | E5:2 G5:2 F#5:2 E5:2 | F#5:6 -:2 | ${EIGHT}`, chords: `Bm Bm Em F#7 Bm G F#7 Bm G Bm Em F#7 ${LEFT}`, lead: ['clarinet', 'bow'], then: 'horn', pluck: ['bow', 47, '0.1.0.2.', '0.2.0.1.'], bass: 'r...f...', bow: true, perc: ['k...k.k.', '..b...b.'], under: 'horn', echo: ['box', 69], first: early, also: wheels(1) }), 1),
  barges: moved(band({ steps: 6, step: 0.262, beat: 3, key: 0, room: 1, tune: `B4:4 C#5:2 | D5:6 | E5:4 D5:2 | B4:6 | D5:4 E5:2 | F#5:6 | G5:3 E5:3 | C#5:6 | B5:4 A5:2 | F#5:6 | G5:4 E5:2 | B4:6 | ${SIX}`, chords: `Bm Bm Em Em D D Em F#7 Bm Bm Em G ${LEFT}`, lead: ['alto', 'felt'], then: 'strings', pluck: ['harp', 47, '012343', '013432'], bass: 'r.....', bow: true, perc: ['d.....', '...s..'], under: 'strings', echo: ['bell', 62], full: { pad: 1.1, pluck: 0.9, echo: 0.8, bass: 1, melody: 1, perc: 0.7, counter: 1, sparkle: 0.7 }, also(h, s, t, { bar }) { if (s === 0 && bar % 2 === 0) h.air('perc', bar % 4 ? 2 : 0, 'surf', t, 0.12, 0.7); } }), -4),
  grasp: moved(band({ ...nervous, steps: 5, step: 0.196, beat: 5, key: 0, tune: 'B4:1 -:1 D5:1 C#5:1 -:1 | B4:1 -:1 F#5:1 -:2 | E5:1 -:1 G5:1 F#5:1 -:1 | C#5:1 -:1 A#4:1 -:2 | B4:1 -:1 D5:1 F#5:1 -:1 | G5:1 -:1 B5:1 -:2 | F#5:1 E5:1 C#5:1 -:1 A#4:1 | B4:1 -:4', chords: 'Bm Bm Em F#7 Bm G F#7 Bm', lead: ['clarinet', 'pizz'], then: 'alto', pluck: ['pizz', 50, '0..1.', '0..2.'], bass: 'r..f.', perc: ['k..t.', '..c.t'], under: 'clarinet', echo: ['box', 74], first: early }), 0),
  grope: moved(band({ ...nervous, steps: 7, step: 0.166, beat: 7, key: 0, tune: 'B4:1 C#5:1 D5:1 -:1 B4:1 -:2 | F#5:1 E5:1 D5:1 -:1 F#5:1 -:2 | E5:1 F#5:1 G5:1 -:1 E5:1 -:2 | C#5:1 E5:1 A#4:1 -:1 C#5:1 -:2 | D5:1 E5:1 F#5:1 -:1 B5:1 -:2 | G5:1 F#5:1 D5:1 -:1 G5:1 -:2 | F#5:1 E5:1 C#5:1 -:1 A#4:1 -:2 | B4:1 -:6', chords: 'Bm Bm Em F#7 Bm G F#7 Bm', lead: ['clarinet', 'marimba'], then: 'whistle', pluck: ['pizz', 50, '0.1.2..', '0.2.1..'], bass: 'r..f.o.', perc: ['k..k.k.', '.t..t.t', '......d'], under: 'clarinet', echo: ['box', 74], first: early }), 1),
  clutch: moved(band({ ...nervous, steps: 6, step: 0.15, beat: 3, key: 0, tune: 'B4:1 F#5:1 B4:1 D5:1 -:2 | C#5:1 F#5:1 C#5:1 E5:1 -:2 | D5:1 B5:1 D5:1 F#5:1 -:2 | E5:1 B5:1 E5:1 G5:1 -:2 | F#5:1 E5:1 D5:1 B4:1 -:2 | G5:1 F#5:1 E5:1 B4:1 -:2 | C#5:1 E5:1 G5:1 F#5:1 -:1 A#4:1 | B4:1 -:5', chords: 'Bm F#7 Bm Em Bm Em F#7 Bm', lead: ['whistle', 'desk'], then: 'clarinet', pluck: ['pizz', 50, '0.12.1', '0.21.2'], bass: 'r..f..', perc: ['k.kK..', 't.tt.t', '..c..c'], under: 'horn', echo: ['box', 74], first: early }), 2),
  balloons: moved(band({ steps: 8, step: 0.142, beat: 2, key: 0, room: 0.7, tune: `B4:1 D5:1 F#5:1 B5:1 -:1 F#5:1 D5:2 | E5:1 G5:1 B5:1 G5:1 E5:4 | F#5:1 A5:1 D6:1 A5:1 F#5:2 A5:2 | C#6:2 A#5:2 F#5:4 | G5:1 B5:1 D6:1 B5:1 G5:2 D5:2 | F#5:1 A5:1 D5:1 F#5:1 A5:4 | G5:1 F#5:1 E5:1 C#5:1 E5:2 A#4:2 | B4:4 -:4 | D6:3 B5:1 F#5:4 | C#6:3 A5:1 E5:4 | B5:3 G5:1 D5:4 | A5:2 G5:2 F#5:4 | ${EIGHT}`, chords: `Bm Em D F#7 G D F#7 Bm Bm A G D ${LEFT}`, lead: ['whistle', 'harp'], then: 'strings', pluck: ['lute', 54, '0.12.12.', '0.21.21.'], bass: 'r.of.of.', perc: ['k..k..k.', '..b...b.', 'ssssssss'], under: 'strings', echo: ['harp', 74], first: early }), 3),
  ashes: moved(band({ steps: 8, step: 0.196, beat: 2, key: 0, room: 0.75, swing: 0.26, short: 0.8, tune: `B4:2 D5:1 E5:1 F#5:2 D5:2 | E5:2 D5:1 E5:1 B4:4 | D5:2 F#5:1 G5:1 A5:2 F#5:2 | E5:2 C#5:1 E5:1 F#5:4 | B5:2 A5:1 F#5:1 G5:2 E5:2 | F#5:2 E5:1 D5:1 B4:4 | G5:2 E5:1 C#5:1 E5:2 A#4:2 | B4:4 -:4 | A5:3 F#5:1 D5:4 | G5:3 E5:1 B4:4 | F#5:3 D5:1 B4:2 D5:2 | C#5:4 F#5:4 | D6:2 B5:1 A5:1 F#5:4 | B5:2 G5:1 F#5:1 D5:4 | E5:2 F#5:1 E5:1 C#5:2 A#4:2 | B4:4 -:4 | ${EIGHT}`, chords: `Bm Em D F#7 Em Bm F#7 Bm D Em Bm F#7 Bm G F#7 Bm ${LEFT}`, lead: ['clarinet', 'felt'], then: 'alto', pluck: ['felt', 50, '..1...2.', '..2..1..'], bass: 'r...f..o', perc: ['k...K...', '..b...b.', '.t...t..'], under: 'horn', echo: ['box', 74] }), 1),
  quicksoot: moved(band({ steps: 6, step: 0.206, beat: 3, key: 0, room: 1, tune: `B5:3 F#5:3 | A#5:3 E5:3 | A5:3 D5:3 | G5:3 -:3 | F#5:3 B4:3 | E5:3 G4:3 | E5:2 C#5:1 A#4:3 | B4:3 -:3 | D6:2 C#6:1 B5:3 | B5:2 A5:1 G5:3 | F#5:2 E5:1 D5:3 | C#5:6 | ${SIX}`, chords: `Bm F#7 D G Bm Em F#7 Bm Bm G Bm F#7 ${LEFT}`, lead: ['glassy', 'kalimba'], then: 'clarinet', pluck: ['marimba', 47, '4.3.1.', '5.2.0.'], bass: 'r...f.', perc: ['K.....', '...s.s', '....d.......'], under: 'rim', echo: ['glass', 69], also(h, s, t, { bar, chord }) { if (bar % 4 === 1 && s % 2 === 0) h.wind('counter', s ? 2 : 0, 'horn', spread(chord, 45, 4)[2 - s / 2], t, 0.38, 0.35); } }), -3),
  // Bars two by two: a phrase, and the same phrase upside down about its D, from the other side of the house.
  halves: moved(band({ steps: 6, step: 0.182, beat: 3, key: 0, room: 0.9, short: 0.85, tune: `D5:1 E5:1 F#5:1 B5:3 | D5:1 C#5:1 B4:1 F#4:3 | F#5:2 D5:1 G5:3 | C#5:2 D5:1 A#4:3 | B5:1 A5:1 G5:1 E5:3 | F#4:1 G4:1 A4:1 C#5:3 | D5:2 F#5:1 E5:3 | C#5:2 A#4:1 C#5:3 | G5:1 F#5:1 E5:1 G5:3 | A4:1 B4:1 C#5:1 A4:3 | B5:3 F#5:3 | F#4:3 B4:3 | ${SIX}`, chords: `Bm Bm G F#7 Em A Em F#7 Em A Bm Bm ${LEFT}`, lead: ['pipe', 'pizz'], then: 'whistle', pluck: ['harp', 50, '01.21.', '21.01.'], bass: 'r..f..', perc: ['k..K..', '..w..W', 't.t.t.'], under: 'clarinet', echo: ['glass', 74], also(h, s, t, { bar, chord }) { if (bar % 2 && bar < 12 && s % 3 === 0) h.tine('echo', 2, 'glass', spread(chord, 74, 3)[s ? 0 : 1], late(t), 0.2); } }), -2),
  greatengine: moved(band({ steps: 8, step: 0.246, beat: 2, key: 0, room: 0.95, tune: `B4:4 F#5:2 F#5:2 | G5:3 F#5:1 E5:4 | C#5:4 E5:2 G5:2 | F#5:6 -:2 | B4:4 F#5:2 B5:2 | A5:3 F#5:1 D5:4 | E5:2 G5:2 C#5:2 A#4:2 | B4:6 -:2 | D5:2 D5:1 D5:1 G5:4 | E5:2 E5:1 E5:1 B5:4 | F#5:2 F#5:1 F#5:1 D6:4 | C#6:4 A#5:4 | ${EIGHT}`, chords: `Bm Em F#7 Bm Bm D F#7 Bm G Em Bm F#7 ${LEFT}`, lead: ['horn', 'bow'], then: 'strings', pluck: ['bow', 47, '01.01.2.', '02.02.1.'], bass: 'r..rf..f', bow: true, perc: ['k..kk..k', '..w...W.', '....b...'], under: 'strings', echo: ['bell', 57], first: early, also: wheels(1.3) }), -4),
};

/** Father Douse himself. Six quick steps to a bar, and never a last one. */
export const DOUSE_TUNE: Score = moved(band({ steps: 6, step: 0.146, beat: 3, key: 0, room: 0.7, short: 0.75, levels: fight, moods: [{}], tune: `${SONG} | F#5:1 E5:1 C#5:1 A#4:1 -:2 | -:6 | B4:1 -:1 B4:1 F#5:3 | E5:1 -:1 E5:1 G5:3 | D5:1 -:1 D5:1 B5:3 | A#5:3 F#5:3 | G5:1 F#5:1 E5:1 B4:3 | D5:1 E5:1 F#5:1 B5:3 | G5:1 E5:1 C#5:1 A#4:3 | B4:3 -:3`, chords: `${BROKEN_CHORDS} Bm Em Bm F#7 Em Bm F#7 Bm`, lead: ['clarinet', 'bow'], then: 'horn', pluck: ['bow', 47, '0.12.1', '0.21.2'], bass: 'r..f.o', bow: true, perc: ['k..K.k', '..b..b', 'tttttt'], under: 'horn', echo: ['box', 74] }), -2);

// ------------------------------------------------------------------ the dark house
/** `Mood.cue` in the dark house: he sleeps. */
export const ASLEEP = 1;
const K = -2, low = `F#4:6 | G4:3 B4:3 | E4:6 | D4:6 | D4:6 | D4:6 | G4:3 B4:3 | A#4:6 | F#4:6 | B4:6 | G4:6 | G4:6 | D4:6 | B4:6 | A#4:6 | A#4:6`, lowGlad = `F#4:6 | G4:3 B4:3 | E4:6 | F#4:6 | F#4:6 | F#4:6 | G4:3 B4:3 | E4:6 | F#4:6 | B4:6 | D4:6 | G4:6 | F#4:6 | D4:6 | E4:6 | F#4:6`;
/** The lullaby as it is told in the dark, and as it is told at last, in the keys they are played in. */
export const DARK = { tune: tune(BROKEN, 6, K), under: tune(low, 6, K), chords: line(BROKEN_CHORDS, H, K) }, LIGHT = { tune: tune(WHOLE, 6, K), under: tune(lowGlad, 6, K), chords: line(WHOLE_CHORDS, H, K) };
const sleeps = (p: { dawn: number; cue?: number }) => p.dawn > 0.5 || p.cue === ASLEEP;
export const DARK_HOUSE: Score = {
  bars: 16, steps: 6, step: 0.3, beat: 2, key: K, trim: 1.1, melody: DARK.tune, counter: DARK.under, dusk: DARK.chords, dawn: LIGHT.chords, harmony: p => (sleeps(p) ? LIGHT : DARK).chords,
  mix: { pad: [0.5, 0.9], pluck: [0.5, 0.6], echo: [0.42, 0.8], bass: [0.6, 0], melody: [0.74, 0.2], perc: [0.5, 0.6], counter: [0.46, 0.5], sparkle: [0.36, 0.85] }, pad: { low: 45, count: 4, attack: 1, release: 1.5, level: 0.1 },
  live: { room: () => 1, moods: [{}, { progress: 1 }, { progress: 1, cue: ASLEEP }], slow: 0.8 },
  levels: p => (sleeps(p) ? on({ pad: 1, pluck: 1, echo: 0.9, bass: 0.9, melody: 1, perc: 0.35, counter: 0.9, sparkle: 0.9 }) : on({ pad: 0.8, pluck: 0.45 + 0.45 * p.progress, echo: 0.5, bass: 1, melody: 0.85 + 0.15 * p.progress, perc: 1, counter: 0.5 + 0.4 * p.progress, sparkle: 0.7 * p.progress })),
  play(h, s, t, p) {
    const { bar, chord: c, step } = p, bright = sleeps(p), song = bright ? LIGHT : DARK, r = root(c), v = rnd(0.94, 1.05);
    // The clock never stops. He has counted it often enough.
    if (s % 2 === 0) { h.air('perc', s % 4 ? 2 : 0, 'tick', t, 0.2 * v, s % 4 ? 0.7 : 0.9); h.tine('perc', s % 4 ? 2 : 0, 'wood', (bar * 3 + s / 2) % 2 ? 52 : 57, t, 0.2 * v, 0.3); }
    if (!bright && bar === 15) { if (s === 0) h.tine('perc', 1, 'bell', 45, t, 0.26); return; }
    if (s === 0) { h.tine('bass', 1, 'bass', r, t, 0.44, step * 5); if (!bright || bar % 2 === 0) h.wind('bass', 1, bright ? 'horn' : 'pipe', r < 36 ? r + 12 : r, t, step * 5.6, bright ? 0.3 : 0.5); }
    for (const [at, m, len] of song.tune[bar]) if (at === s) { const when = late(t), d = len * step * 0.95; h.tine('melody', 1, 'box', m + (bright ? 0 : 12), when, 0.3 * v); h.tine('melody', 1, 'felt', m, when, 0.34 * v); h.wind('melody', 1, bright ? 'strings' : 'pipe', bright ? m : m - 12, when, d, bright ? 0.6 : 0.5); if (bright) h.wind('melody', 0, 'alto', m, when, d, 0.4 * v); }
    for (const [at, m, len] of song.under[bar]) if (at === s) h.wind('counter', at ? 2 : 0, bright ? 'horn' : 'clarinet', m, t, len * step * 0.97, 0.6);
    if (bright ? s > 0 : s === 3 || s === 5) h.tine('pluck', (s % 3) as Pan, bright ? 'harp' : 'felt', spread(c, 52, 6)[bright ? s : s === 3 ? 1 : 2], late(t), 0.22 * v, step * 2);
    if (bar % 4 === 3 && s > 1) h.tine('echo', s % 2 ? 0 : 2, 'box', spread(c, 69, 5)[bright ? s - 2 : 5 - s], late(t), 0.14 * v); if ((s * 5 + bar * 3) % 13 === 0) h.tine('sparkle', s % 2 ? 0 : 2, 'glass', spread(c, 79, 3)[bar % 3], late(t), 0.17 * v);
  },
};
