/**
 * "Nobody Home, Try Next Door": an original piece written for this game. A tiptoe march for a music box, a bassoon and door hinges, D minor and F, 32 bars of 1.28 s.
 *   A  (0-15)   the game's rising fifth that leans back a step, on tiptoe; twice, and the second time it nearly gets caught
 *   B  (16-23)  F major: somebody has opened, there is light in the hall
 *   C  (24-31)  sorry, wrong door. Knock knock, one step higher, and one step higher again
 * Behind every honey door that leads on, the whole piece starts a step higher: D, E, F, G, A.
 * The box is there from the start, with a clock in the hall. Each two flowers that are awake bring a part: the bassoon, plucked strings, a second box in the next room, strings, and glass at the very end.
 * Every front door has a pitch of its own, and its hinge slides up to it.
 */
import type { Ear } from './audio';
import type { Land } from './audio-land';
import type { Kit } from './audio-noon-fx';
import type { Levels, Mood, Score } from './audio-pieces';
import { chord, line, spread, tune, type Chord } from './audio-score';
import type { TineName } from './audio-synth';
import { level } from './level';
import { WEND, wendEar } from './audio-wend';
import { CUPBOARD2, HALL1, HALL2 } from './levels/doors';

const rnd = (a: number, b: number) => a + Math.random() * (b - a), late = (t: number) => t + rnd(0, 0.006);
const H: Record<string, Chord> = {
  Dm: chord('D2', 'D F A'), 'Dm/F': chord('F1', 'D F A'), Gm: chord('G1', 'G Bb D'), A7: chord('A1', 'A C# E G'), C: chord('C2', 'C E G'), F: chord('F1', 'F A C'), 'F/A': chord('A1', 'F A C'), Bb: chord('Bb1', 'Bb D F'), C7: chord('C2', 'C E G Bb'), Dm7: chord('D2', 'D F A C'), Gm7: chord('G1', 'G Bb D F'), F6: chord('F1', 'F A C D'),
};
const TUNE = tune(`D5:2 A5:3 G5:1 F5:2 | E5:2 F5:2 D5:4 | Bb4:2 D5:2 G5:3 F5:1 | E5:4 C#5:2 -:2 | D5:2 A5:3 G5:1 F5:2 | E5:2 G5:2 C6:4 | Bb5:2 A5:1 G5:1 E5:2 C#5:2 | D5:4 -:4
  | D5:2 A5:3 G5:1 F5:2 | E5:2 F5:2 D5:4 | Bb4:2 D5:2 G5:3 Bb5:1 | A5:4 F5:2 -:2 | G5:2 Bb5:2 D6:2 Bb5:2 | A5:2 C6:2 F5:4 | G5:2 E5:2 A5:2 C#5:2 | D5:4 -:4
  | C5:2 F5:2 A5:3 G5:1 | F5:4 C5:4 | D5:2 F5:2 Bb5:3 A5:1 | G5:6 -:2 | A5:2 C6:2 F6:3 E6:1 | D6:2 C6:2 A5:4 | Bb5:2 G5:2 E5:2 C5:2 | F5:6 -:2
  | D5:1 D5:1 -:2 A5:2 -:2 | E5:1 E5:1 -:2 Bb5:2 -:2 | F5:1 F5:1 -:2 C6:2 -:2 | G5:2 A5:2 E5:2 C#5:2 | D6:4 A5:4 | Bb5:2 A5:2 G5:2 F5:2 | E5:2 G5:2 A5:2 C#5:2 | D5:4 -:4`, 8);
/** The bassoon: it walks behind, and at the ends of lines it says something. */
const LOW = tune(`D3:3 -:1 F3:2 E3:2 | D3:4 A2:4 | G2:3 -:1 Bb2:2 D3:2 | C#3:4 A2:2 A3:2 | D3:3 -:1 F3:4 | E3:4 G3:4 | C#3:4 E3:4 | D3:2 A3:1 G3:1 F3:2 D3:2
  | D3:3 -:1 F3:2 E3:2 | D3:4 A2:4 | G2:3 -:1 Bb2:2 D3:2 | C3:4 A2:4 | Bb2:4 D3:4 | A2:4 F3:4 | E3:4 C#3:4 | D3:2 F3:1 E3:1 D3:2 A2:2
  | F3:4 A3:4 | A3:2 G3:2 F3:4 | Bb2:4 D3:4 | E3:2 F3:2 G3:4 | C3:4 F3:4 | D3:4 F3:4 | E3:4 G3:4 | F3:2 C3:2 F3:4
  | D3:2 -:2 F3:1 F3:1 -:2 | E3:2 -:2 G3:1 G3:1 -:2 | A3:2 -:2 F3:1 F3:1 -:2 | E3:4 C#3:4 | D3:4 F3:4 | G3:4 D3:4 | C#3:4 A2:4 | D3:2 A2:2 D3:4`, 8);
const DUSK = line('Dm Dm Gm A7 Dm C A7 Dm  Dm Dm/F Gm F Gm F/A A7 Dm  F F/A Bb C F Dm7 C7 F  Dm C7 F A7 Dm Gm A7 Dm', H), DAWN = line('Dm7 Dm7 Gm7 A7 Dm7 C A7 Dm7  Dm7 Dm/F Gm7 F Gm7 F/A A7 Dm7  F6 F/A Bb C F6 Dm7 C7 F6  Dm7 C7 F A7 Dm7 Gm7 A7 F6', H);
/** How far up everything has gone behind so many honey doors, in semitones. */
const STEPS = [0, 2, 3, 5, 7], lift = new Map<Chord, number>(), UP = STEPS.map((up, i) => DUSK.map(c => { const q: Chord = { bass: c.bass + up, pcs: c.pcs.map(p => (p + up) % 12) }; lift.set(q, STEPS[i]); return q; })), UPDAWN = DAWN.map(c => { const q: Chord = { bass: c.bass + 3, pcs: c.pcs.map(p => (p + 3) % 12) }; lift.set(q, 3); return q; });
const flowers = (p: Mood) => (p.dawn > 0 ? 14 : (p.cue ?? 0) % 100), behind = (p: Mood) => Math.min(4, Math.floor((p.cue ?? 0) / 100)), part = (n: number, a: number) => Math.max(0, Math.min(1, (n - a + 1) / 2));
const score: Score = {
  bars: 32, steps: 8, step: 0.16, beat: 2, key: 0, trim: 1.06, melody: TUNE, counter: LOW, dusk: DUSK, dawn: DAWN,
  mix: { pad: [0.46, 0.8], pluck: [0.54, 0.6], echo: [0.4, 0.9], bass: [0.44, 0], melody: [0.74, 0.14], perc: [0.56, 0.7], counter: [0.5, 0.25], sparkle: [0.32, 0.8] },
  pad: { low: 53, count: 3, attack: 0.6, release: 1, level: 0.075 }, live: { room: () => 0.75, slow: 1.4, moods: [0, 2, 105, 207, 309, 412].map(cue => ({ cue })) },
  harmony: p => (p.dawn > 0 ? UPDAWN : UP[behind(p)]),
  levels(p): Levels { const n = flowers(p); return { pad: 0.3 + 0.05 * Math.min(n, 10), pluck: 0.35 + 0.6 * part(n, 3), echo: part(n, 5), bass: 0.62 + 0.03 * Math.min(n, 10), melody: 0.92, perc: 0.75 + 0.02 * n, counter: 0.96 * part(n, 1), sparkle: Math.max(p.dawn, 0.9 * part(n, 9)) }; },
  play(h, s, t, p) {
    const { bar, chord: c, step, on, pass } = p, up = lift.get(c) ?? 0, n = flowers(p), open = bar >= 16 && bar < 24, knock = bar >= 24 && bar < 27, low = c.bass < 31 ? c.bass + 12 : c.bass, fifth = c.pcs.includes((low + 7) % 12) ? low + 7 : low + 12;
    if (on.bass > 0.01) { if (s === 0) h.tine('bass', 1, 'bass', low, t, 0.52, step * 2.6); if (s === 4) h.tine('bass', 1, 'bass', fifth > 45 ? fifth - 12 : fifth, t, 0.4, step * 2.2); if (open && s === 7) h.tine('bass', 1, 'bass', low, t, 0.24, step); }
    if (on.pluck > 0.01) { const row = spread(c, 55, 5); if (s === 2 || s === 6) for (const j of [0, 1]) h.tine('pluck', j ? 2 : 0, 'pizz', row[j + (s === 6 ? 1 : 0)], late(t) + j * 0.007, 0.4 * rnd(0.9, 1.08)); if (n > 6 && s % 2) h.tine('pluck', s % 4 === 1 ? 0 : 2, 'pizz', row[[1, 3, 2, 4][s >> 1]] + 12, late(t), 0.17); if (open) h.tine('pluck', s % 2 ? 2 : 0, 'harp', row[[0, 2, 4, 2, 3, 1, 4, 2][s]] + (s > 3 ? 12 : 0), late(t), 0.17 * rnd(0.85, 1.1)); }
    if (on.melody > 0.01) for (const [at, m, len] of TUNE[bar]) if (at === s) { const v = rnd(0.94, 1.05) * (s ? 0.9 : 1), when = late(t); h.tine('melody', 1, 'box', m + up, when, 0.62 * v); h.tine('melody', 2, 'box', m + up + 12, when + 0.004, 0.13 * v); if (len > 2) h.tine('melody', 0, 'box', m + up + (c.pcs.includes((m + up + 5) % 12) ? -7 : -12), when + 0.012, 0.16 * v); if (n > 8 && open) h.wind('melody', 1, 'alto', m + up, when, len * step * 0.95, 0.4 * v); }
    // In the next room somebody winds up the same box, and is always half a bar late.
    if (on.echo > 0.02) { const b = s >= 4 ? bar : (bar + 31) % 32, q = (s + 4) % 8; for (const [at, m, len] of TUNE[b]) if (at === q && len > 1 && c.pcs.includes((m + up) % 12)) h.tine('echo', bar % 2 ? 0 : 2, 'box', m + up + 12, late(t) + 0.012, 0.3); }
    if (on.counter > 0.01) for (const [at, m, len] of LOW[bar]) if (at === s) { const short = len < 3; h.wind('counter', 1, 'clarinet', m + up, t, step * len * (short ? 0.55 : 0.8), short ? 0.95 : 0.82); h.tine('counter', 1, 'felt', m + up, t, short ? 0.3 : 0.22); }
    if (on.pad > 0.4 && s === 0 && n > 6) h.wind('counter', bar % 2 ? 0 : 2, 'strings', spread(c, 58, 3)[bar % 3], t, step * 7.4, 0.32);
    if (on.perc > 0.01) {
      // A clock in the hall; feet on tiles; a hinge at the end of every line; and in the last part the knocking.
      if (s % 4 === 0) h.tine('perc', s ? 2 : 0, 'block', s ? 66 : 71, t, 0.15); if (n > 1 && (s === 2 || s === 6)) h.air('perc', s === 2 ? 0 : 2, 'brush', late(t), 0.2, 1.1); if (n > 4 && s % 2) h.air('perc', 1, 'shaker', late(t), 0.13 * rnd(0.8, 1.1), 1.05);
      if (knock && s < 2) { h.tine('perc', 1, 'wood', 50 + up, t, 0.5); h.hit('perc', 1, 50, t, 0.26, 1.2); } if (bar % 4 === 3 && s === 5) h.wind('perc', bar % 8 === 3 ? 0 : 2, 'horn', 62 + up + (bar % 8 === 3 ? 0 : 5), t, step * 1.6, 0.13); if (open && s === 4) h.air('perc', 1, 'brush', t, 0.3, 0.55);
    }
    if (on.sparkle > 0.01 && (s * 3 + bar * 5 + pass) % 8 < 2) h.tine('sparkle', s % 2 ? 0 : 2, 'glass', spread(c, 79, 4)[(s + bar) % 4], late(t), 0.24 * rnd(0.7, 1));
  },
};

/** The doors in the order he meets them, and the note each one ends on, in D. */
const PITCH = [62, 57, 69, 74, 50, 64, 78, 59, 71, 66];
const order: number[] = []; let of: unknown = null;
const which = (i: number) => { if (of !== level.solids) { of = level.solids; order.length = 0; level.solids.forEach((o, j) => o.kind === 'sill' && order.push(j)); } return Math.max(0, order.indexOf(i)) % PITCH.length; };
function effect(k: Kit, type: string, t: number, n: number, far: number, i: number): boolean {
  const v = 1 - 0.7 * far, m = type === 'door' ? PITCH[which(i)] : 62;
  switch (type) {
    case 'door': // Opens: the hinge slides up to the note of this door, and there the box says who it is. Shuts: down, and wood on wood.
      if (n) { k.air('tick', t, 0.2 * v, 0.7); k.tone(m - 5, m - 3, t + 0.02, 0.05, 0.24, 0.05 * v, 'sawtooth', 900); k.tone(m - 3, m, t + 0.24, 0.05, 0.34, 0.06 * v, 'sawtooth', 1100); k.note('box', m + 12, t + 0.5, 0.42 * v, 1.6); k.note('box', m + 19, t + 0.6, 0.2 * v, 1.4); k.whoosh(300, 900, 500, t, 0.5, 0.1 * v, 0.7); }
      else { k.tone(m, m - 4, t, 0.04, 0.26, 0.05 * v, 'sawtooth', 800); k.drum(43, t + 0.22, 0.36 * v, 0.95, 0.35); k.note('wood', 45, t + 0.22, 0.34 * v, 0.6); k.air('tick', t + 0.3, 0.16 * v, 0.6); } return true;
    case 'touch': // Somebody behind a door lifts the flap for letters, and lets it fall again.
      if (n) { k.air('tick', t, 0.12 * v, 1.3); k.note('desk', 81, t + 0.02, 0.05 * v, 0.3); } else { k.air('tick', t, 0.16 * v, 0.9); k.air('tick', t + 0.07, 0.08 * v, 0.95); } return true;
    case 'murmur': // A wrong door, and the long way round: "ah. No."
      k.note('felt', 66, t, 0.3, 0.8); k.tone(54, 53, t, 0.05, 0.3, 0.12, 'triangle', 700); k.tone(50, 45, t + 0.32, 0.06, 0.6, 0.13, 'triangle', 600); k.note('felt', 57, t + 0.34, 0.26, 1.2); return true;
    case 'puff': // A hat box, on a head.
      if (n) { k.drum(50, t, 0.3, 1.3, 0.2); k.whoosh(320, 900, 260, t, 0.32, 0.46, 0.7); k.note('pizz', 74, t + 0.02, 0.34); k.note('pizz', 69, t + 0.14, 0.26); } else { k.note('pizz', 62, t, 0.3); k.whoosh(300, 760, 240, t + 0.3, 0.32, 0.4, 0.7); k.note('wood', 50, t + 0.3, 0.2, 0.4); } return true;
    case 'patter': // Very many feet, very well shod, going away.
      for (let j = 0; j < 26; j++) k.air('tick', t + j * 0.062 + rnd(0, 0.012), (0.13 - 0.004 * j) * v, 0.75 + 0.25 * (j % 3)); k.whoosh(260, 700, 300, t, 1.6, 0.16 * v, 0.6); k.tone(45, 57, t + 1.2, 0.1, 0.34, 0.06 * v, 'sawtooth', 700); k.drum(40, t + 1.7, 0.3 * v, 0.9, 0.5); return true;
    case 'raft': k.drum(45, t, 0.24 * v, 0.9, 0.3); k.note('wood', 50, t, 0.24 * v, 0.6); k.drop(69, t + 0.05, 0.1 * v); return true;
  }
  return false;
}
/** Which floor of the piece he is on: how many honey doors lie behind him. */
export const doorsBehind = (x: number, y: number) => (x > 166 ? 4 : x > 151.9 && x < 170 ? 3 : x > 96.9 && y > 9 || x > 107 ? 2 : x > 36.9 && y > 3.8 && x < 96.9 || x > 71 ? 1 : 0);
function ear(): Ear {
  let at = 0, wrong = false, boxed = false, hat = -9, peep = -1, tail = false; const PEEP = [39.4, 45.2, 51, 55.6, 100.2];
  return (s, t, x, y, to) => {
    const now = doorsBehind(x, y); if (now > at || x < 14 || Math.abs(now - at) > 1) at = now; to.cue(s.blooms.filter(Boolean).length + 100 * at);
    const out = x > HALL1.x1 + 1.2 && x < 43.6 && y < 2.4 || x > HALL2.x1 + 4.4 && x < 106 && y < 7; if (out && !wrong) to.sound('murmur', 0); wrong = out || wrong && s.wet && y < -1;
    const c = level.solids[CUPBOARD2], inside = x > c.x + 0.9 && x < c.x + 3.8 && y < 3; if (inside && !boxed) to.sound('puff', 1); if (!inside && boxed) hat = t; boxed = inside; if (hat > 0 && t - hat > 1.15) { hat = -9; to.sound('puff', 0); }
    const p = y > 3.5 ? PEEP.findIndex((q, j) => Math.abs(q - x) < 5.5 && Math.abs(q - x) > 1.1 && Math.abs(y - (j > 3 ? 10 : 5)) < 3) : -1; if (p !== peep) to.sound('touch', p >= 0 ? 1 : 0); peep = p;
    if (x > 201 && x < 214 && !tail) { tail = true; to.sound('patter', 0, 211); } if (x < 190) tail = false;
  };
}
const NOTES: [TineName, number, number][] = [['box', 58, 100], ['pizz', 55, 88], ['harp', 55, 92], ['felt', 43, 66], ['bass', 31, 50], ['block', 66, 71], ['wood', 45, 57], ['glass', 79, 96], ['desk', 81, 81]];
/** Mr. Wend lives at the end of this place: his sounds and what is heard of his feet belong to it. */
const heard = (): Ear => { const house = ear(), wend = wendEar(); return (...q) => { house(...q); wend(...q); }; };
export const DOORS: Land = { score, effect: (k, type, t, n, far, i) => effect(k, type, t, n, far, i) || WEND.effect!(k, type, t, n, far, i), ear: heard, sounds: [...WEND.sounds, ['soft'], ['brush'], ['tick'], ['shaker'], ['drum', 43], ['drum', 50], ['drum', 40], ['drum', 45], ...NOTES.flatMap(([n, a, b]) => Array.from({ length: Math.floor((b - a) / 3) + 1 }, (_, i) => [n, a + i * 3] as const))] };
