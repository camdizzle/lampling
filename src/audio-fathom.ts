/** Music and sounds of `fathom`, the harbour that is being pulled along: "One Step", 32 bars in three over a slow and very heavy step, which is hers, far ahead.
 *   A  (0-15)   the lullaby of this world, still without its first note
 *   B  (16-31)  what one has heard on the way here, four bars of each: the ferry's foxtrot, the town's answer, the scale from the stairs, which gets to the top now, and a way home
 * In the beginning there are only the step, a horn and the ropes. Every flower brings back players from one of the places: a harp, the clarinet of the town, the strings, the glasses, at last all of them. While the hook carries him the step is left out and everything floats. On her foot nobody plays any more: one hears her go, and breathe.
 * Its events: `rope` `lurch` `hook`; `great` (the church bell, by the jerk of its quay), `creak` (a lamp comes back on its rope: one hears it before one is under it), `murmur` (the silver road). */
import type { Ear } from './audio';
import type { Land } from './audio-land';
import { lullaby, lullabyChords, lullabyLow } from './audio-lullaby';
import type { Mood, Score } from './audio-pieces';
import { chord, line, spread, tune, type Chord } from './audio-score';
import { level } from './level';
import { F } from './levels/fathom';
import { TOW, swingAt } from './sim-tow';

/** `Mood.cue`: how many flowers are awake (0 to 6), and 10 while the hook carries him, 20 on her foot. */
const LIFT = 10, FOOT = 20, flowers = (p: Mood) => (p.dawn > 0.5 ? 6 : (p.cue ?? 0) % 10), where = (p: Mood) => (p.dawn > 0.5 ? 0 : (p.cue ?? 0) - ((p.cue ?? 0) % 10));
const rnd = (a: number, b: number) => a + Math.random() * (b - a), late = (t: number) => t + rnd(0, 0.011);
const H: Record<string, Chord> = { D: chord('D2', 'D F# A'), 'D/F#': chord('F#1', 'D F# A'), Bm: chord('B1', 'B D F#'), 'F#m': chord('F#1', 'F# A C#'), G: chord('G1', 'G B D'), Em: chord('E2', 'E G B D'), A7: chord('A1', 'A C# E G') };
const HOME = tune(`F#5:3 E5:1 D5:2 | B4:3 C#5:1 D5:2 | G5:3 F#5:1 E5:2 | C#5:4 A4:2 | -:2 F#4:2 B4:2 | C#5:4 A4:2 | B4:2 D5:2 G5:2 | F#5:6
  | D4:1 E4:1 G4:1 A4:1 B4:1 D5:1 | C#5:3 D5:1 E5:2 | A4:1 B4:1 D5:1 E5:1 F#5:2 | D5:3 E5:1 G5:2 | B5:4 G5:2 | C#5:2 E5:2 A4:2 | G5:3 F#5:1 E5:2 | D5:6`, 6);
const HOME_LOW = tune('A3:6 | F#3:6 | G3:4 B3:2 | A3:4 G3:2 | F#3:6 | A3:4 C#4:2 | D4:4 B3:2 | A3:6 | G3:6 | A3:6 | A3:4 F#3:2 | B3:6 | G3:4 B3:2 | C#4:6 | A3:4 G3:2 | F#3:6', 6);
const SONG = [...lullaby(false), ...HOME], LOW = [...lullabyLow(), ...HOME_LOW], CHORDS = [...lullabyChords(), ...line('D Bm Em A7 Bm F#m G D G A7 D/F# G Em A7 A7 D', H)];
const deep = (m: number) => { while (m < 33) m += 12; while (m > 45) m -= 12; return m; };

const score: Score = {
  bars: 32, steps: 6, step: 0.262, beat: 2, key: 0, trim: 1.06, melody: SONG, counter: LOW, dusk: CHORDS,
  mix: { pad: [0.5, 0.9], pluck: [0.54, 0.55], echo: [0.46, 0.7], bass: [0.6, 0], melody: [0.8, 0.18], perc: [0.6, 0.4], counter: [0.46, 0.45], sparkle: [0.34, 0.85] },
  pad: { low: 50, count: 4, attack: 0.8, release: 1.3, level: 0.1 },
  live: { slow: 0.7, room: p => (where(p) === FOOT ? 1 : where(p) === LIFT ? 0.95 : 0.6), moods: [...[0, 1, 2, 3, 4, 5, 6].map(cue => ({ cue })), { cue: LIFT + 5 }, { cue: FOOT + 6 }] },
  levels(p) {
    const n = flowers(p), w = where(p); if (w === FOOT) return { pad: 0.5, pluck: 0, echo: 0, bass: 0.34, melody: 0, perc: 0.55, counter: 0, sparkle: 0 };
    if (w === LIFT) return { pad: 0.95, pluck: 0.75, echo: 0.5, bass: 0.22, melody: 0.9, perc: 0, counter: 0.7, sparkle: 0.8 };
    return { bass: 0.92, perc: 0.8 + 0.03 * n, pad: 0.5 + 0.06 * n, melody: 0.62 + 0.065 * n, echo: n >= 1 ? 0.75 : 0, pluck: n >= 2 ? 0.8 : 0, counter: n >= 3 ? 0.62 + 0.06 * n : 0.3, sparkle: n >= 4 ? 0.75 : 0 };
  },
  play(h, s, t, p) {
    const { bar, chord: c, step, on } = p, n = flowers(p), w = where(p), root = deep(c.bass), notes = spread(c, 54, 6), home = bar > 15, v = (a: number) => a * rnd(0.93, 1.06);
    // Her step: once in every bar something enormous is put down, and in every second one it is lifted again.
    if (s === 0 && on.perc > 0.02) { h.hit('perc', 1, 33, t, bar % 2 ? 0.62 : 0.8, 0.72); h.air('perc', bar % 2 ? 0 : 2, 'surf', t + 0.05, 0.16, 0.6); } if (s === 4 && bar % 2 === 0 && on.perc > 0.02) h.air('perc', 1, 'brush', t, 0.12, 0.42); if (w === FOOT) { if (s === 0) h.tine('bass', 1, 'bass', root, t, 0.4, step * 5.6); return; }
    // Timber that is pulled: two knocks behind the step, and the brush of the ropes.
    if (n > 1 && (s === 2 || s === 4)) h.hit('perc', s === 2 ? 0 : 2, 45, t, 0.16 * rnd(0.8, 1.1), 1.2); if (n > 2 && s % 2 === 1) h.air('perc', 1, 'shaker', t, 0.07 * rnd(0.8, 1.2), 1.2); if (n > 4 && (s === 2 || s === 4)) h.air('perc', 2, 'brush', t, 0.14, 1.1);
    if (s === 0) h.tine('bass', 1, 'bass', root, t, v(0.66), step * 3.6); if (s === 4) h.tine('bass', 1, n > 2 ? 'pizz' : 'bass', deep(root + (c.pcs.includes((root + 7) % 12) ? 7 : 3)), t, v(0.42), step * 1.7); if (n > 4 && s === 3 && bar % 2) h.tine('bass', 1, 'pizz', root + 12, t, 0.3, step);
    // The tune. A horn begins it alone; then it gets the pipe, the clarinet, the strings.
    for (const [at, m, len] of SONG[bar]) { if (at !== s) continue; const d = len * step * 0.95, a = v(len > 2 ? 0.8 : 0.68), pair = home ? (bar >> 2) % 4 : -1;
      if (w === LIFT) { h.wind('melody', 1, 'alto', m, t, d, a * 0.8); h.tine('melody', 2, 'box', m + 12, late(t), a * 0.3); continue; }
      h.wind('melody', 0, n < 2 || pair === 1 ? 'horn' : pair === 0 ? 'clarinet' : 'pipe', m, t, d, a); if (n >= 3) h.wind('melody', 2, 'clarinet', m - 12, t, d, a * 0.5); if (n >= 5) h.wind('melody', 1, 'strings', m, t, d, a * 0.62); if (n >= 4 && len > 1) h.tine('melody', 2, 'box', m + 12, late(t), a * 0.24); }
    // Somebody answers from the next quay: the ferry's horn, two notes.
    if (on.echo > 0.02 && bar % 4 === 3 && (s === 2 || s === 4)) h.wind('echo', s === 2 ? 0 : 2, 'horn', notes[s === 2 ? 1 : 2], t, step * (s === 2 ? 1.6 : 2.4), 0.5); if (on.echo > 0.02 && n > 3 && bar % 8 === 7 && s === 0) h.tine('echo', 1, 'bell', notes[0] + 12, t, 0.2);
    // The harp goes up and down like what floats.
    if (on.pluck > 0.01) { const i = [0, 2, 3, 4, 3, 2][s]; if (n > 1 && (n > 3 || s !== 0 && s !== 3 || w === LIFT)) h.tine('pluck', (s % 3) as 0 | 1 | 2, w === LIFT || !(bar % 2) || n < 5 ? 'harp' : 'felt', notes[i], late(t), v(s ? 0.27 : 0.36)); }
    for (const [at, m, len] of LOW[bar]) if (at === s && on.counter > 0.02) { h.wind('counter', at ? 2 : 0, n >= 3 ? 'strings' : 'alto', m, t, len * step * 0.98, 0.72); if (n >= 5) h.wind('counter', 1, 'horn', m, t, len * step * 0.9, 0.36); }
    if (on.sparkle > 0.01 && (s * 5 + bar * 7) % (n > 5 ? 8 : 12) === 0) h.tine('sparkle', s % 2 ? 0 : 2, 'glass', spread(c, 78, 5)[(s + bar) % 5], late(t), 0.24 * rnd(0.7, 1));
  },
};

/** What has no event of its own: how many flowers are awake and where he is, the lamps on their ropes, the church bell, the road. */
function harbourEar(): Ear {
  const lamps = level.spawns.flatMap((p, i) => (p.kind === 'swing' ? [{ p, i, x: 0, v: 0 }] : [])), church = F.rows[2][0].i, hook = level.solids.findIndex(o => o.kind === 'tow' && o.my !== undefined); let now = -1, hum = 0, toll = -1, last = 0;
  return (s, t, x, y, to) => {
    if (t < last) { hum = t; toll = -1; } last = t; const w = s.won ? 0 : x > F.foot ? FOOT : s.ride === hook || (y > 9 && x < F.rows[2][0].x) ? LIFT : 0, cue = Math.min(6, s.blooms.slice(0, 6).filter(Boolean).length) + w; if (cue !== now) to.cue(now = cue); const q = s.noon?.tow; if (!q) return;
    for (const l of lamps) { if (Math.abs(l.p.x - x) > 14 || !s.enemies[l.i]?.alive) continue; const lx = swingAt(l.p, s)[0], v = lx - l.x, j = l.p.hangs === undefined ? 0 : q.jerk[l.p.hangs]; if (j > 0 && j < TOW.swings && v * l.v < 0) to.sound('creak', Math.round(j), lx); l.v = v || l.v; l.x = lx; }
    const j = q.jerk[church]; for (const [k, at] of [0.05, 1.25, 2.45, 3.65].entries()) if (j >= at && toll < k) { toll = k; to.sound('great', k, F.rows[2][0].x + 8); } if (j < 0) toll = -1;
    if (s.grounded && x > 1 && x < F.road && y > 2.9 && t > hum) { hum = t + 0.55; to.sound('murmur', Math.floor(x), x); }
  };
}
export const FATHOM: Land = {
  score, ear: harbourEar,
  sounds: [...[62, 66, 69, 74, 78].flatMap(m => [['harp', m], ['wood', m]] as const), ['bell', 50], ['bell', 57], ['wood', 50], ['wood', 57], ['drum', 33], ['drum', 38], ['bowl', 74], ['bowl', 81], ['drop'], ['surf'], ['soft'], ['brush'], ['tick']],
  effect(k, type, t, n, far, i) {
    const by = 1 - 0.7 * far;
    switch (type) {
      case 'rope': // It is pulled out of the water, creaks, and stands: a deep string.
        k.air('drop', t, 0.2 * by, 1.2); k.tone(44, 57, t, 0.03, 0.24, 0.16 * by, 'sawtooth', 520); for (let j = 0; j < 4; j++) k.air('tick', t + 0.03 + j * 0.045, (0.12 + j * 0.02) * by, 0.55 + j * 0.06); k.note('harp', 50, t + 0.24, 0.5 * by, 1.5); k.note('harp', 57, t + 0.25, 0.3 * by, 1.4); k.note('wood', 62, t + 0.24, 0.22 * by); return true;
      case 'lurch': { // A whole quay sets out, on the next beat of the music if there is one near.
        const g = k.grid(t), at = g - t < 0.14 ? g : t; k.drum(33, at, 0.62 * by, 0.8, 0.5); k.drum(38, at + 0.02, 0.3 * by, 0.9, 0.3); k.air('surf', t + 0.03, 0.3 * by, 0.9); k.whoosh(200, 520, 170, t, 0.8, 0.24 * by, 0.6); k.tone(40, 45, t + 0.05, 0.1, 0.42, 0.10 * by, 'sawtooth', 300); k.note('wood', 50 + (i % 2) * 7, at + 0.03, 0.34 * by, 0.7); for (let j = 0; j < 3; j++) k.note('wood', [66, 62, 69][(i + j) % 3], at + 0.1 + j * 0.07, (0.12 - j * 0.03) * by, 0.4); return true; }
      case 'hook': [62, 69, 74].forEach((m, j) => k.note('harp', m, t + j * 0.08, 0.32 * by)); k.air('tick', t, 0.24 * by, 0.7); k.note('bell', 57, t, 0.14 * by, 1); return true;
      case 'great': k.note('bell', n % 2 ? 57 : 50, t, [0.42, 0.34, 0.24, 0.15][n & 3] * by, 3); k.air('soft', t, 0.08 * by, 0.6); return true;
      case 'creak': { const v = 0.12 * by * Math.max(0.3, 1 - n / 7); k.tone(66 + (n % 3), 61, t, 0.04, 0.17, v * 0.55, 'sawtooth', 900); k.air('tick', t + 0.04, v, 0.6); k.whoosh(300, 700, 280, t + 0.05, 0.45, v * 1.1, 0.7); return true; }
      case 'murmur': { const m = [74, 78, 81, 78][n & 3]; k.tone(m - 12, m - 12, t, 0.22, 0.6, 0.035 * by, 'sine', 1600); k.note('bowl', n % 2 ? 74 : 81, t, 0.07 * by, 1.4); return true; }
    }
    return false;
  },
};
