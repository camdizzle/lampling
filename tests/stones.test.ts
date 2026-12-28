import { beforeEach, describe, expect, it, vi } from 'vitest';
import { STONES } from '../src/audio-stones';
import { levels, useLevel } from '../src/level';
import { DT, create, noonAt, step, type GameEvent, type State } from '../src/sim';
import { STARS, along, heapOf, heapSince, letting, starLit } from '../src/sim-star';
import { inPool } from '../src/sim-base';
import { checkLevel } from './check';
import { play } from './stones-player';

vi.setConfig({ testTimeout: 60000 }); // whole levels are played here, and the machine may be busy
checkLevel('stones');
const at = levels.findIndex(l => l.id === 'stones'), L = levels[at], still = { x: 0, jump: false, dash: false }, right = { x: 1, jump: false, dash: false };
const alone = (x: number, y: number): State => { const s = create(); s.enemies.forEach(e => { e.alive = false; }); return Object.assign(s, { x, y }); };
const top = (s: State, i: number): [number, number] => { const o = L.solids[i], [x, y] = noonAt(s, i); return [o.x + o.w / 2 + x, o.y + o.h + y]; };
/** Sets him down on stone `i` and lets him stand there for a moment. */
const touch = (s: State, i: number, all: GameEvent[] = []) => { const [x, y] = top(s, i); Object.assign(s, { x, y: y + 0.05, vx: 0, vy: 0, grounded: false, ride: -1 }); for (let n = 0; n < 12; n++) { step(s, still); all.push(...s.events); } return all; };
beforeEach(() => useLevel(at));

describe('the first prickly one', () => {
  it('is met by day, with its point up, whoever comes along and however slowly', () => {
    for (const speed of [1, 0.7, 0.4]) for (const stop of [0, 52, 56, 59]) for (const secs of [0, 2]) {
      const s = create(); Object.assign(s, { x: 39.5, y: 6.5, post: 0 }); const k = L.spawns.findIndex(p => p.sharp); s.enemies.forEach((e, i) => { if (i < k) e.alive = false; }); let w = secs, met = false;
      for (let n = 0; n < 1500 && !met; n++) { let x = speed; if (stop && s.x > stop && w > 0) { w -= DT; x = 0; } step(s, { x, jump: false, dash: false }); const e = s.enemies[k]; if (Math.abs(e.x - s.x) < 1.2) { met = true; expect(inPool(s, e.x, e.y), `speed ${speed}, ${secs} s at ${stop}`).toBe(false); } }
      expect(met).toBe(true);
    }
  });
});
describe('stones that remember', () => {
  it('are three heaps: four, six and nine', () => { expect(L.heaps!.length).toBe(3); expect([0, 1, 2].map(g => heapOf(g).length)).toEqual([4, 6, 9]); });
  it('light one by one in any order, tell which, and rise all together when the last is lit', () => {
    for (const order of [[0, 1, 2, 3], [3, 1, 0, 2]]) {
      const s = alone(22, 0), h = heapOf(0), all: GameEvent[] = []; order.forEach((k, n) => { expect(heapSince(s, 0)).toBe(0); touch(s, h[k], all); expect(starLit(s, h[k])).toBe(true); expect(all.filter(e => e.type === 'stone').length).toBe(n + 1); });
      expect(all.filter(e => e.type === 'stone').map(e => e.n)).toEqual([1, 2, 3, 4]); expect(all.filter(e => e.type === 'heap-up').map(e => e.i)).toEqual([0]);
      for (let n = 0; n < 120 * STARS.rise + 4; n++) step(s, still); for (const i of h) { const o = L.solids[i], [x, y] = noonAt(s, i); expect(x).toBeCloseTo(o.mx!, 5); expect(y).toBeCloseTo(o.my!, 5); }
      // Whoever stands on the last one is carried up with it.
      expect(s.ride).toBe(h[order[3]]); expect(s.y).toBeCloseTo(top(s, h[order[3]])[1], 1);
    }
  });
  it('the first heap stays up for good, also after a fall', () => { const s = alone(22, 0); heapOf(0).forEach(i => touch(s, i)); for (let n = 0; n < 120 * 60; n++) step(s, still); expect(heapSince(s, 0)).toBeGreaterThan(59); Object.assign(s, { x: 138, y: 0, ride: -1, grounded: false }); for (let n = 0; n < 360; n++) step(s, still); expect(s.hp).toBe(2); expect(heapSince(s, 0)).toBeGreaterThan(59); });
  it('nothing is forgotten by a fall or a hit half way', () => { const s = alone(75, 6); heapOf(1).slice(0, 3).forEach(i => touch(s, i)); s.hp = 2; Object.assign(s, { x: 138, y: 0, ride: -1, grounded: false }); for (let n = 0; n < 360; n++) step(s, still); expect(s.hp).toBe(1); expect(heapOf(1).filter(i => starLit(s, i)).length).toBe(3); });
  it('boat and snail travel their whole way with him on board, warn him, and set him down where it is safe', () => {
    for (const g of [1, 2]) for (const seat of heapOf(g)) {
      const s = alone(90, 6), h = L.heaps![g]; heapOf(g).filter(i => i !== seat).forEach(i => touch(s, i)); touch(s, seat); expect(heapSince(s, g)).toBeGreaterThan(0); const x0 = top(s, seat)[0] - noonAt(s, seat)[0]; let least = 9, warned = 0;
      for (let n = 0; n < 120 * (STARS.rise + h.secs! + 0.2); n++) { step(s, still); least = Math.min(least, s.ride === seat ? 1 : 0); } expect(least).toBe(1); expect(s.x - x0).toBeCloseTo(L.solids[seat].mx! + h.dx!, 1);
      for (let n = 0; n < 120 * 9; n++) { step(s, still); if (letting(s, g) > 0) warned += DT; } expect(warned).toBeGreaterThan(0.9); expect(heapSince(s, g)).toBe(0); expect(heapOf(g).some(i => starLit(s, i))).toBe(false); expect(noonAt(s, seat)).toEqual([0, 0]); expect(s.hp, `heap ${g}, seat ${seat}`).toBe(3); expect(s.falls).toBe(0); expect(s.grounded).toBe(true);
    }
  });
  it('set off and arrive softly', () => { let was = 0, v = 0, jerk = 0; for (let t = 0; t <= 7; t += DT) { const k = along(t, 7) * 24, u = (k - was) / DT; if (t > 0) jerk = Math.max(jerk, Math.abs(u - v)); was = k; v = u; expect(u).toBeLessThan(4.2); } expect(jerk).toBeLessThan(0.1); expect(along(0, 7)).toBe(0); expect(along(7, 7)).toBe(1); });
  it('close into one back of 26 that he can run along from tail to horns', () => { const s = alone(160, 0), h = heapOf(2); h.forEach(i => touch(s, i)); touch(s, h[0]); for (let n = 0; n < 120 * 2; n++) step(s, still); const ends = h.map(i => top(s, i)); for (let k = 1; k < 9; k++) expect(ends[k][0] - ends[k - 1][0]).toBeCloseTo(2.9, 1); expect(ends[8][0] - ends[0][0] + 2.9).toBeCloseTo(26.1, 1); });
  it('the whole state is known to the search player', () => { const s = alone(22, 0), k0 = JSON.stringify(s.noon!.star); touch(s, heapOf(0)[0]); expect(JSON.stringify(s.noon!.star)).not.toBe(k0); });
});

describe('the way', () => {
  it('holding right alone does not finish', () => { const s = create(); for (let n = 0; n < 120 * 90; n++) step(s, right); expect(s.won).toBe(false); expect(s.x).toBeLessThan(37); });
  it('nobody gets up the ledge without the spoon', () => {
    // Every jump there is, from every place under it and from every stone, with and without a dash.
    let high = 0; for (const from of [-1, ...heapOf(0)]) for (let x = 0; x < 6; x++) for (const dash of [-1, 12, 24, 36, 48, 60]) for (const late of [0, 20, 60]) { const s = alone(30 + x, -1.6); if (from >= 0) { const [a, b] = top(s, from); Object.assign(s, { x: a - 1.2 + x * 0.45, y: b }); s.noon!.star!.lit[from] = true; } for (let n = 0; n < 8; n++) step(s, still); for (let n = 0; n < 200; n++) { step(s, { x: n > late ? 1 : 0, jump: n < 60, dash: n === dash }); if (heapSince(s, 0)) break; if (s.grounded && s.x > 36) high = Math.max(high, s.y); } }
    expect(high).toBeLessThan(6);
  });
  it('somebody who only jumps along sees the spoon rise', () => { let rose = 0; for (let seed = 1; seed < 12; seed++) { const r = play({ late: 0.35, walks: true, look: 0.4, slips: 0.15, seed, limit: 40 }); if (r.rose[0] !== null && r.rose[0]! < 25) rose++; } expect(rose).toBe(11); });
  it('from the ledge the bell can be reached without boat and snail', () => { const r = play({ late: 0.25, seed: 3 }); expect(r.s.won).toBe(true); expect(r.rose[1]).toBeNull(); expect(r.rose[2]).toBeNull(); });
  for (const [name, k] of Object.entries({ 'late by 0.25 s': { late: 0.25, look: 0.3 }, 'late by 0.35 s': { late: 0.35, look: 0.5 }, 'late by 0.25 s, never dashes': { late: 0.25, look: 0.3, walks: true }, 'late by 0.35 s, never dashes': { late: 0.35, look: 0.6, walks: true } })) it(`six of six who are ${name} finish, by the plain way and with every heap`, () => {
    const secs: number[] = []; for (let i = 0; i < 6; i++) { const r = play({ ...k, wants: i % 2 ? [1, 2] : [], seed: 11 + i * 31, slips: 0.05 }); expect(r.s.won, `${i}: ${r.far}`).toBe(true); if (i % 2) { expect(r.rose[1]).not.toBeNull(); expect(r.rose[2]).not.toBeNull(); } secs.push(r.secs); } expect(Math.max(...secs)).toBeLessThan(180); expect(Math.min(...secs)).toBeGreaterThan(24);
  }, 60000);
  it('waiting five seconds at every flower costs nothing', () => { const r = play({ late: 0.25, look: 0.2, rests: 5, wants: [1, 2], seed: 5 }); expect(r.s.won).toBe(true); expect(r.s.woke.every(Boolean)).toBe(true); });
  it('goes on from every post, hurt or not, in both modes', () => { for (const gentle of [false, true]) for (const post of [0, 1, 2]) for (const hurt of [false, true]) for (const walks of [false, true]) { const r = play({ late: 0.3, look: 0.4, post, hurt, gentle, walks, seed: 17 + post }); expect(r.s.won, `${gentle} ${post} ${hurt} ${walks}: ${r.far}`).toBe(true); } }, 60000);
});

describe('who and what is there', () => {
  it('five squints, five peeps, three that hold their points up, one drifter', () => { const n = (f: (w: (typeof L.spawns)[number]) => boolean) => L.spawns.filter(f).length; expect([n(w => w.kind === 'squint' && !w.sharp), n(w => w.kind === 'peep'), n(w => !!w.sharp), n(w => w.kind === 'drifter')]).toEqual([5, 5, 3, 1]); });
  it('five flowers, three posts, three flames and about 75 motes, all in open air at every moment', () => {
    expect([L.blooms.length, L.posts.length, L.relics.length]).toEqual([5, 3, 3]); expect(L.motes.length).toBeGreaterThan(66); expect(L.motes.length).toBeLessThan(84); const s = create(); for (const i of L.solids.keys()) if (L.solids[i].kind === 'star') for (const m of [...L.relics, ...L.motes]) { const o = L.solids[i]; expect(m.x > o.x && m.x < o.x + o.w && m.y > o.y - 0.1 && m.y < o.y + o.h, `${m.x},${m.y} in ${i}`).toBe(false); void s; }
  });
  it('the ground under the prickly ones is dry of posts and flowers', () => { for (const w of L.spawns.filter(q => q.sharp)) for (const p of [...L.blooms, ...L.posts]) expect(Math.abs(p.x - w.x)).toBeGreaterThan(L.pool! + 1); });
  it('words are short', () => { for (const q of L.signs!) { expect(q.text.length).toBeLessThan(61); expect(q.text).not.toMatch(/[\u2013\u2014]/); } });
  it('the piece has as many bars in every part, and its score answers to flowers and heaps', () => {
    const c = STONES.score, m = { bar: 0, pass: 0, progress: 0, dawn: 0, heat: 0, side: 0, slow: 0 }; expect([c.dusk.length, c.melody.length, c.counter.length]).toEqual([24, 24, 24]);
    const sum = (cue: number) => Object.values(c.levels({ ...m, cue })).reduce((a, b) => a + b, 0); for (let n = 1; n < 5; n++) expect(sum(n)).toBeGreaterThan(sum(n - 1)); expect(c.levels({ ...m, cue: 5 }).melody).toBe(0); for (const up of [1, 2, 3]) expect(c.levels({ ...m, cue: up * 10 + 2 }).melody).toBe(1);
  });
});
