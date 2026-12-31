/** The common part of World 2's moving things (src/sim-noon.ts), tried with rules of its own on a level of its own: riding, landing, being gone, and doors. */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { addLevels, level, levels, useLevel, type LevelData, type Solid } from '../src/level';
import { clone, create, isGone, noonAt, step, type State } from '../src/sim';
import type { Rule } from '../src/sim-base';
import { FLOCK } from '../src/sim-flock';
import { newNoon } from '../src/sim-noon';
import { RUSH } from '../src/sim-rush';

const still = { x: 0, jump: false, dash: false }, right = { x: 1, jump: false, dash: false };
const ground = (x: number, w: number, top = 0): Solid => ({ kind: 'ground', x, y: top - 9, w, h: 9 });
const room = (solids: Solid[], more: Partial<LevelData> = {}): LevelData => ({ id: 'noon-trial', name: '', line: '', world: 2, dashFromStart: true, start: { x: 0, y: 0 }, floor: -30, solids, blooms: [], posts: [], motes: [], relics: [], drums: [], thorns: [], dash: null, goal: { x: -99, y: 0 }, spawns: [], signs: [], waters: [], bubbles: [], winds: [], ...more });
const play = (l: LevelData): State => { const at = levels.findIndex(x => x.id === l.id); if (at < 0) addLevels([l]); else levels[at] = l; useLevel(at < 0 ? levels.length - 1 : at); return create(); };
const run = (s: State, n: number, inp = still) => { const said: string[] = []; for (let i = 0; i < n; i++) { step(s, inp); said.push(...s.events.map(e => e.type)); } return said; };
/** Puts another rule in the place of one of the files' own, for one test. */
let put: (() => void)[] = [];
const as = (rule: Rule, mine: Partial<Rule>) => { const was = { ...rule }; for (const k of Object.keys(rule)) delete (rule as unknown as Record<string, unknown>)[k]; Object.assign(rule, { start() {}, step() {} }, mine); put.push(() => { for (const k of Object.keys(rule)) delete (rule as unknown as Record<string, unknown>)[k]; Object.assign(rule, was); }); };
beforeEach(() => { put = []; }); afterEach(() => { for (const f of put) f(); });
const sheep: Solid = { kind: 'flock', x: 0, y: -0.6, w: 2.8, h: 0.6 };

describe('what moves in World 2', () => {
  it('is null where there is nothing of it, and is there in the five new places', () => {
    for (const [i, l] of levels.entries()) { useLevel(i); const own = l.rush || l.scowl || l.sweep || l.world === 3 || l.solids.some(o => ['gazer', 'flock', 'bolt', 'hatch', 'star'].includes(o.kind)); expect(!!newNoon(), l.id).toBe(!!own); }
    for (const id of ['stare', 'sheep', 'folds', 'stones']) { useLevel(levels.findIndex(l => l.id === id)); expect(create().noon, id).not.toBeNull(); }
  });
  it('carries him far beyond its own place in the level data, over nothing at all', () => {
    // The trap: platforms used to be skipped when their place in the level data was more than 18 away from him.
    as(FLOCK, { step(s, i, dt) { s.noon!.x[i] += 5 * dt; } });
    const s = play(room([sheep], { start: { x: 1.4, y: 0 } })); s.ride = 0; run(s, 120 * 14);
    expect(level.solids[0].x).toBe(0); expect(s.noon!.x[0]).toBeCloseTo(70, 1); expect(s.x).toBeCloseTo(71.4, 1); expect(s.y).toBeCloseTo(0); expect(s.ride).toBe(0); expect(s.falls).toBe(0);
  });
  it('lets him land on one that has come from far away, and says so to its rule once', () => {
    let landed = 0; as(FLOCK, { step(s, i) { s.noon!.x[i] = 60; }, land() { landed++; } });
    const s = play(room([sheep], { start: { x: 61.4, y: 3 } })); run(s, 3); s.grounded = false; run(s, 120); expect([s.grounded, s.ride, landed]).toEqual([true, 0, 1]); run(s, 60); expect(landed).toBe(1);
  });
  it('picks him up when it rises faster than he does, and carries him over a hop as fast as a sheep\'s', () => {
    let v = 0; as(FLOCK, { step(s, i, dt) { v += dt; const d = (v * 5 - 5) / 1.7; s.noon!.y[i] = Math.abs(d) < 1 ? 2.4 * (1 - d * d) : 0; } });
    const s = play(room([sheep], { start: { x: 1.4, y: 0 } })); let least = 9, most = -9; for (let n = 0; n < 300; n++) { step(s, still); const gap = s.y - noonAt(s, 0)[1]; least = Math.min(least, gap); most = Math.max(most, gap); } expect(least).toBeGreaterThan(-0.05); expect(most).toBeLessThan(0.05); expect(s.ride).toBe(0);
    // From a jump: it meets him in the air on its way up.
    v = 0.6; const q = play(room([sheep], { start: { x: 1.4, y: 0 } })); q.grounded = false; q.y = 0.3; q.vy = 2; run(q, 40); expect(q.ride).toBe(0); expect(q.y).toBeCloseTo(noonAt(q, 0)[1], 1);
  });
  it('leaves him behind when it leaps back to its start, or is gone', () => {
    let far = 0; as(FLOCK, { step(s, i, dt) { far += 5 * dt; if (far > 10) far = 0; s.noon!.x[i] = far; }, gone: (s, i) => s.noon!.x[i] > 9.5 });
    const s = play(room([sheep], { start: { x: 1.4, y: 0 } })); run(s, 120 * 1.8); expect(s.x).toBeCloseTo(10.4, 1); expect(s.grounded).toBe(true); run(s, 30); expect(s.x).toBeLessThan(11.2); expect(s.y).toBeLessThan(-0.3); expect(isGone(s, 0)).toBe(false);
  });
  it('copies what a rule remembers, so that two futures do not share it', () => {
    as(FLOCK, { start(n) { n.flock = { walked: n.x.map(() => 0) }; }, step(s, i, dt) { s.noon!.flock!.walked[i] += dt; s.noon!.x[i] = s.noon!.flock!.walked[i]; } });
    const s = play(room([sheep], { start: { x: 1.4, y: 0 } })); run(s, 60); const q = clone(s); run(q, 60); expect(s.noon!.flock!.walked[0]).toBeCloseTo(0.5); expect(q.noon!.flock!.walked[0]).toBeCloseTo(1); expect(s.x).toBeCloseTo(1.9, 1); expect(q.x).toBeCloseTo(2.4, 1);
  });
});

describe('a door', () => {
  const door: Solid = { kind: 'hatch', x: 6, y: 0, w: 0.6, h: 3, held: 0 };
  const hall = () => play(room([ground(-5, 40), door], { spawns: [{ kind: 'shade', x: -4, y: 0, range: 3 }] }));
  it('is a wall on every side while it is shut, and not there while its shadow is held', () => {
    const s = hall(); run(s, 240, right); expect(s.x).toBeCloseTo(5.65); s.enemies[0].held = 1; expect(run(s, 1, right)).toContain('door'); expect(isGone(s, 1)).toBe(true); run(s, 120, right); expect(s.x).toBeGreaterThan(8);
    s.enemies[0].held = 0; expect(run(s, 1)).toContain('door'); expect(isGone(s, 1)).toBe(false); run(s, 240, { ...right, x: -1 }); expect(s.x).toBeCloseTo(6.95);
  });
  it('never closes where he is', () => {
    const s = hall(); s.enemies[0].held = 1; run(s, 1); for (const x of [5.3, 5.9, 6.3, 6.9, 7.3]) { s.x = x; s.enemies[0].held = 0; run(s, 120); expect(isGone(s, 1), `${x}`).toBe(true); expect(s.x).toBeCloseTo(x); } s.x = 9; run(s, 1); expect(isGone(s, 1)).toBe(false);
  });
});

describe('the long row', () => {
  const row = { x0: 5, x1: 30, behind: 8, speed: 6.5, slower: 1, least: 4.5, post: 0 };
  const start = () => play(room([ground(-5, 60)], { rush: row, posts: [{ x: 2, y: 0 }] }));
  it('sets him down at its post, bruised once, but not in gentle mode and not while he is safe', () => {
    as(RUSH, { touch: s => (s.x > 10 ? { from: 0, post: 0 } : null) });
    const s = start(); s.x = 12; const said = run(s, 1); expect(said).toEqual(expect.arrayContaining(['caught', 'respawn'])); expect([s.hp, s.x, s.post]).toEqual([2, 2, 0]);
    const g = start(); g.gentle = true; g.x = 12; run(g, 1); expect([g.hp, g.x]).toEqual([3, 2]); const f = start(); f.safe = 1; f.x = 12; run(f, 1); expect([f.hp, f.x]).toEqual([3, 2]);
    const l = start(); l.hp = 1; l.x = 12; run(l, 1); expect([l.hp, l.falls, l.x]).toEqual([3, 1, 2]);
  });
});

describe('a prickly squint', () => {
  const walk = (night: boolean) => { const s = play(room([ground(-20, 60)], { spawns: [{ kind: 'squint', x: 5, y: 0, range: 0.01, sharp: true }], blooms: [{ x: 5, y: 0 }] })); if (night) s.glow[0] = 1; return s; };
  it('hurts whoever lands on it by day, and is a squint like any other in a pool of night', () => {
    for (const night of [false, true]) { const s = walk(night); Object.assign(s, { x: 5, y: 3, vy: -1, grounded: false }); if (!night) s.blooms[0] = true; let said: string[] = []; level.blooms[0].x = night ? 5 : 40; said = run(s, 60); expect(said.includes('hurt'), `${night}`).toBe(!night); expect(said.includes('stomp'), `${night}`).toBe(night); }
  });
  it('does not mind a dash', () => { const s = walk(false); level.blooms[0].x = 40; s.x = 2.5; const said = run(s, 40, { x: 1, jump: false, dash: true }); expect(said).toContain('stomp'); expect(s.hp).toBe(3); });
});
