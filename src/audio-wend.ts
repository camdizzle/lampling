/**
 * "Is Somebody There?": an original piece written for this game. Mr. Wend's tune is followed by itself. A music box runs ahead, and a bassoon comes after it with the very same notes, a whole bar late: whoever hears it would swear that somebody is behind him.
 *   A (0-7)   D major, the tune looks over its shoulder at the end of every phrase
 *   B (8-15)  B minor and home again, up the stairs
 * Every meeting halves the distance: a bar, half a bar, one beat. After the third they play together, and it was one tune all along. It is a round, so every distance is in tune: a chord lasts two bars, and the second bar of each pair answers the first.
 * When he bows, everything stops, and is polite. Played from the first light under a door until `wend-done`. docs/world3/plan.md 8.1.
 * His state comes with the events. What has none, the bells over the mats, the feet at both ends of him and his keys, comes from `wendEar`, which audio-doors.ts lets listen as well.
 */
import type { Ear } from './audio';
import type { Land } from './audio-land';
import type { Kit } from './audio-noon-fx';
import type { Levels, Score } from './audio-pieces';
import { chord, line, spread, tune, type Chord } from './audio-score';
import type { Want } from './audio-synth';
import { level } from './level';
import { placeOf, wide } from './sim-wend';

const STEPS = 8, rnd = (a: number, b: number) => a + Math.random() * (b - a), late = (t: number) => t + rnd(0, 0.005);
const H: Record<string, Chord> = { D: chord('D2', 'D F# A'), Em: chord('E2', 'E G B'), A7: chord('A1', 'A C# E G'), Bm: chord('B1', 'B D F#'), G: chord('G1', 'G B D'), 'D/F#': chord('F#1', 'D F# A') };
const TUNE = tune(`A4:1 F#4:1 A4:1 D5:1 F#5:2 D5:2 | A4:2 D5:1 F#5:1 A5:2 F#5:2 | G4:1 B4:1 E5:1 G5:1 B4:2 E5:2 | G5:1 E5:1 B4:1 G4:1 E5:2 -:2
  | C#5:1 E5:1 A4:1 C#5:1 G5:2 E5:2 | A4:1 C#5:1 E5:1 G5:1 E5:2 C#5:2 | D5:1 A4:1 F#4:1 A4:1 D5:2 F#5:2 | A5:2 F#5:2 D5:2 -:2
  | B4:1 D5:1 F#5:1 D5:1 B4:2 F#5:2 | D5:1 F#5:1 B5:1 F#5:1 D5:2 B4:2 | G4:1 B4:1 D5:1 G5:1 B5:2 G5:2 | D5:1 G5:1 B5:1 D5:1 G5:2 B4:2
  | E5:1 C#5:1 A4:1 C#5:1 E5:2 G5:2 | C#5:1 E5:1 G5:1 E5:1 A5:2 C#5:2 | D5:1 F#5:1 A5:1 F#5:1 D5:2 A4:2 | F#5:2 A4:2 D5:2 -:2`, STEPS);
const CHORDS = line('D D Em Em A7 A7 D D Bm Bm G G A7 A7 D D', H);
/** How far behind him it is, in steps. */
const GAP = [8, 4, 2, 0], PACE = [1, 0.93, 0.86, 1.2];
type Act = 'go' | 'bow' | 'look';
/** What the last events said. A measuring tool can say it instead, as `cue` 10 to 13 and 20. */
const now: { round: number; act: Act } = { round: 0, act: 'go' }, state = (p: { cue?: number }) => (p.cue! >= 20 ? { round: 0, act: 'bow' as Act } : p.cue! >= 10 ? { round: p.cue! % 10, act: 'go' as Act } : now);
const on = (l: Partial<Levels>): Levels => ({ pad: 0, pluck: 0, echo: 0, bass: 0, melody: 0, perc: 0, counter: 0, sparkle: 0, ...l });
const score: Score = {
  bars: 16, steps: STEPS, step: 0.235, beat: 2, key: 0, trim: 1.05, melody: TUNE, counter: TUNE.map(b => b.map(([a, m, l]) => [a, m - 24, l] as [number, number, number])), dusk: CHORDS, pace: p => { const { round, act } = state(p); return PACE[round] * (act === 'go' ? 1 : 1.25); },
  mix: { pad: [0.4, 0.8], pluck: [0.56, 0.45], echo: [0.4, 0.4], bass: [0.46, 0], melody: [0.74, 0.35], perc: [0.5, 0.4], counter: [0.6, 0.3], sparkle: [0.36, 0.7] },
  pad: { low: 54, count: 3, attack: 0.5, release: 0.8, level: 0.08 }, live: { room: () => 0.8, moods: [10, 11, 12, 13, 20].map(cue => ({ cue })) },
  levels: p => { const { round, act } = state(p); return act === 'go' ? on({ pad: 0.45, pluck: 0.85, bass: 0.9, melody: 1, counter: 1, perc: 0.75 + 0.08 * round, sparkle: 0.3 + 0.15 * round }) : on({ pad: 1, melody: act === 'look' ? 0.5 : 0, counter: act === 'look' ? 0.8 : 0, sparkle: 0.5, perc: 0.2 }); },
  play(h, s, t, { bar, chord: c, step, cue }) {
    const { round, act } = state({ cue }), notes = spread(c, 54, 5);
    if (act !== 'go') { if (s === 0) h.tine('sparkle', 1, 'harp', notes[bar % 3] + 12, t, 0.3); if (s % 4 === 0) h.air('perc', s ? 2 : 0, 'tick', t, 0.2, s ? 0.6 : 0.75); }
    // Feet: two in front, and further back two more that do not quite keep step.
    if (act === 'go') {
      if (s % 2 === 0) { h.tine('bass', 1, 'bass', s % 4 ? c.bass + 12 : c.bass < 31 ? c.bass + 12 : c.bass, t, s % 4 ? 0.34 : 0.56, step * 1.7); h.air('perc', 0, 'brush', t, 0.13, s % 4 ? 0.62 : 0.5); }
      h.air('perc', 2, 'tick', t + step * 0.5, 0.12 * rnd(0.8, 1.1), s % 2 ? 0.62 : 0.55); if (s === 3 || s === 7) { h.tine('pluck', 0, 'pizz', notes[1] + 12, late(t), 0.34); h.tine('pluck', 2, 'pizz', notes[2] + 12, late(t), 0.3); } if (s === 6 && bar % 2) h.tine('pluck', 1, 'wood', notes[0] + 12, t, 0.34);
      // His keys.
      if ((s * 3 + bar) % 8 === 2) h.tine('sparkle', 2, 'desk', 93 - 7 * (bar % 2), late(t), 0.12);
    }
    const lead = act === 'go' ? 1 : 0.6; for (const [at, m, len] of TUNE[bar]) if (at === s) { h.tine('melody', 0, 'box', m + 12, late(t), 0.5 * lead); h.tine('melody', 0, 'kalimba', m, t, 0.36 * lead); void len; }
    // The other one: the same notes, late.
    const gap = GAP[act === 'look' ? 3 : round], q = (bar * STEPS + s - gap + 16 * STEPS) % (16 * STEPS), b = Math.floor(q / STEPS), e = q % STEPS; for (const [at, m, len] of TUNE[b]) if (at === e) { h.wind('counter', 2, 'clarinet', m - (gap ? 24 : 12), t, len * step * (len > 1 ? 0.9 : 0.62), 0.95); h.tine('counter', 2, 'pizz', m - 24, t, 0.24); }
  },
};

/** Each of the four doors has its own bell, and he hears which it was: left and right below, left and right above. */
const BELL = [69, 74, 78, 81];
const sounds: Want[] = [['soft'], ['brush'], ['tick'], ['drum', 38], ['drum', 45], ...BELL.flatMap(m => [['desk', m], ['desk', m + 12], ['glass', m], ['box', m], ['kalimba', m]] as const), ...[86, 88, 90, 93].map(m => ['desk', m] as const), ...[50, 57, 62, 66].flatMap(m => [['pizz', m], ['harp', m], ['kalimba', m]] as const), ...[69, 74, 78, 81, 86].map(m => ['harp', m] as const), ['wood', 50], ['wood', 57], ['bell', 57], ['bell', 62], ['marimba', 66], ['marimba', 74]];
/** A door that has been waiting to say something. */
const hinge = (k: Kit, t: number, up: boolean, v: number) => { const a = up ? 52 : 59, b = up ? 60 : 50; k.tone(a, b, t, 0.03, 0.34, 0.15 * v, 'sawtooth', 900); k.tone(a + 7.1, b + 7.3, t + 0.05, 0.04, 0.26, 0.05 * v, 'sawtooth', 1500); k.whoosh(420, 900, 300, t, 0.4, 0.13 * v, 1.2); };
const keys = (k: Kit, t: number, v: number, n = 4) => { for (let j = 0; j < n; j++) k.note('desk', [93, 88, 90, 86][j % 4], t + j * 0.055 + rnd(0, 0.02), 0.1 * v * 0.86 ** j, 0.35); };
/** His voice: an old one, through a moustache. */
const says = (k: Kit, t: number, row: [at: number, from: number, to: number, len: number][], v = 1) => { for (const [at, a, b, len] of row) { k.tone(a, b, t + at, 0.03, len, 0.17 * v, 'triangle', 900); k.tone(a + 12, b + 12, t + at, 0.03, len * 0.8, 0.045 * v, 'sine', 1500); k.air('brush', t + at, 0.045 * v, 0.6); } };
/** A foot, or a whole newt, put down softly. The noise `soft` hisses, so this is made of darker air and a little drum. */
const pat = (k: Kit, t: number, v: number, rate = 1) => { k.whoosh(620 * rate, 340 * rate, 160, t, 0.10, 2.2 * v, 0.7); k.drum(45, t, 0.9 * v, 0.7 + 0.4 * rate, 0.14); };

function effect(k: Kit, type: string, t: number, n: number, far: number, i: number): boolean {
  const v = 1 - 0.45 * far;
  switch (type) {
    case 'wend-light': // Behind that door somebody puts his lamp down.
      now.act = 'go'; k.note('box', BELL[i & 3] + 12, t, 0.3 * v, 1.1); k.note('kalimba', BELL[i & 3], t + 0.1, 0.36 * v, 0.9); k.note('glass', BELL[i & 3], t + 0.1, 0.16 * v, 1.6); k.whoosh(300, 1100, 700, t, 0.8, 0.1 * v, 0.7); for (let j = 0; j < 4; j++) pat(k, t + 0.36 + j * 0.15, (0.05 + 0.022 * j) * v, 0.8 + 0.06 * (j % 2)); return true;
    case 'wend-pass': // Here he is.
      hinge(k, t, true, v); keys(k, t + 0.04, v, 5); pat(k, t, 0.16 * v, 0.6); k.whoosh(260, 900, 420, t, 0.4, 0.22 * v, 0.7); return true;
    case 'wend-meets': // All feet stop. Oh! ... Good evening. And from the far end of him: good evening.
      now.round = Math.max(1, Math.min(3, n)); now.act = 'bow'; k.hush(0.3, 1.6, t); for (let j = 0; j < 3; j++) k.air('brush', t + j * 0.05, 0.16 - 0.04 * j, 0.8 - 0.1 * j); keys(k, t + 0.02, 1.1, 6); says(k, t + 0.1, [[0, 57, 66, 0.26]]); k.note('pizz', 62, t, 0.4, 0.4);
      { const row = [[62, 66, 69, 74], [62, 69, 74, 78], [66, 74, 78, 81]][now.round - 1]; row.forEach((m, j) => k.note('harp', m, t + 0.5 + j * 0.07, 0.34, 1.6)); says(k, t + 0.52, [[0, 62, 61, 0.2], [0.24, 57, 54, 0.34]], 0.9); row.slice(1).forEach((m, j) => k.note('glass', m, t + 0.94 + j * 0.08, 0.16, 1.4)); k.note('desk', 86, t + 1.0, 0.12, 0.6); pat(k, t + 0.98, 0.08, 0.9); } return true;
    case 'wend-looks': // He follows himself with his eyes, along the whole of the house and back.
      now.act = 'look'; now.round = 3; k.hush(0.45, 2.6, t); [81, 78, 74, 69, 66, 62, 57, 50].forEach((m, j) => { k.note('harp', m, t + 0.05 + j * 0.2, 0.3, 2); if (j % 2) k.note('glass', m + 12 > 81 ? m : m + 12, t + 0.08 + j * 0.2, 0.1, 1.6); }); says(k, t + 1.85, [[0, 54, 62, 0.5]], 1.1); [62, 66, 69, 74, 78].forEach((m, j) => k.note('harp', m, t + 2.05 + j * 0.06, 0.34, 2.4)); return true;
    case 'wend-done': // He sits down, for the first time in his life. The lullaby starts, as always, at its second note.
      now.act = 'look'; k.hush(0.35, 2.4, t); pat(k, t, 0.3, 0.45); pat(k, t + 0.16, 0.2, 0.5); k.whoosh(500, 260, 120, t, 0.7, 0.3, 0.6); says(k, t + 0.2, [[0, 64, 50, 0.9]], 0.8); keys(k, t + 0.1, 0.8, 4); k.whoosh(500, 1600, 700, t + 0.1, 0.5, 0.18, 0.8); k.note('bell', 62, t + 0.75, 0.3, 3); [74, 78, 76, 74].forEach((m, j) => k.note(j === 2 ? 'harp' : 'harp', m, t + 1 + [0, 0.32, 0.64, 1.28][j], 0.32, 1.8)); return true;
    case 'spring': // On to his nightcap: soft, and he says so.
      k.note('pizz', 50, t, 0.5, 0.3); k.tone(50, 71, t, 0.01, 0.22, 0.2, 'triangle', 1800); pat(k, t, 0.2, 0.6); says(k, t + 0.04, [[0, 62, 69, 0.14]], 0.9); k.note('marimba', 74, t + 0.06, 0.22, 0.4); keys(k, t + 0.05, 0.8, 3); return true;
    case 'wend-ring': // The bell over mat `n`. One that does not count, because he is still going in there, is only a clack: 10 more.
      if (n >= 10) { k.note('wood', 50, t, 0.3, 0.3); k.note('desk', BELL[n % 10 & 3], t, 0.12, 0.16); return true; } for (let j = 0; j < 5; j++) k.note('desk', BELL[n & 3] + (j % 2 ? 12 : 0), t + j * 0.07, 0.34 * 0.8 ** j, 0.9); k.air('tick', t, 0.16, 0.7); return true;
    case 'wend-foot': // n 0: his bare hands on tiles. 1: slippers, far behind.
      if (n) { k.air('brush', t, 0.035 * v, 0.5); pat(k, t + 0.015, 0.10 * v, 0.7); } else { pat(k, t, 0.08 * v, 1.3); k.air('tick', t, 0.02 * v, 0.5); } return true;
    case 'wend-keys': keys(k, t, 0.55 * v, 2); return true;
    case 'wend-sleeps': // He breathes, and the bell over him breathes along.
      k.whoosh(180, 420, 200, t, 1.3, 0.12, 0.6); k.whoosh(420, 260, 130, t + 1.5, 1.4, 0.10, 0.6); k.tone(50, 48, t + 1.5, 0.3, 0.9, 0.03, 'triangle', 300); return true;
  }
  return false;
}
/** Hears what he does without an event: which bell is rung, where his feet are (both pairs, each from its own side), his keys, his sleep. */
export const wendEar = (): Ear => {
  let on = -1, front = 0, back = 0.5, jingle = 0, was = -1, sleep = 0; Object.assign(now, { round: 0, act: 'go' });
  return (s, _t, x, y, to) => {
    const w = s.noon?.wend; if (!w) return; const a = level.wend!, say = (kind: string, n: number, at: number) => to.sound(kind as never, n, at);
    if (w.on !== on) { on = w.on; if (on >= 0 && w.mode !== 'calm') { const l = w.legs[w.legs.length - 1]; say('wend-ring', on + (w.mode === 'go' && l && on === l.y * 2 + (l.dir > 0 ? 1 : 0) ? 10 : 0), on & 1 ? a.x1 : a.x0); } }
    if (w.mode === 'sleep') { if (now.round || was > 0) Object.assign(now, { round: 0, act: 'go' }); was = 0; return; } if (was !== w.got) { was = w.got; now.round = w.got; }
    const gone = w.legs.length ? w.d + (w.legs.length - 1) * (wide() + 10) : 0, foot = (b: number, last: number, first: boolean) => { const beat = Math.floor((gone - b) / 0.85); if (beat !== last && w.v > 0.5) { const p = placeOf(w, b); if (p && Math.abs(p.x - x) < 13 && Math.abs(p.y - y) < 7) say('wend-foot', first ? 0 : 1, p.x); } return beat; };
    front = foot(1.9, front, true); back = foot(w.long - 2.7, back, false); const j = Math.floor(gone / 2.6); if (j !== jingle) { jingle = j; const p = placeOf(w, 0); if (p && w.v > 0.5 && Math.abs(p.x - x) < 9) say('wend-keys', 0, p.x); }
    if (w.mode === 'calm' && w.t > 3) { const q = Math.floor((w.t - 3) / 4.2); if (q !== sleep - 1) { sleep = q + 1; say('wend-sleeps', 0, a.x0 + 6); } }
  };
};
export const WEND: Land = { score, sounds, effect };
