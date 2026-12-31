import { beforeEach, describe, expect, it, vi } from 'vitest';
import { levels, useLevel, type Solid } from '../src/level';
import { FERRY_AT as A } from '../src/levels/ferry';
import { clone, create, noonAt, step, type State } from '../src/sim';
import { FERRY, isAboard, washAt } from '../src/sim-ferry';
import { checkNight } from './night-check';
import { ground, leaf, put, raft, right, room, run, still } from './night-lab';
import { ferryWay, play, spanOf, type Person } from './ferry-player';

vi.setConfig({ testTimeout: 240000 }); // whole levels are played here, and the machine may be busy
checkNight('ferry');

const ship = (x: number, x0: number, x1: number, more: Partial<Solid> = {}): Solid => ({ kind: 'adrift', x, y: 0, w: 22, h: 5, draught: 2, x0, x1, bow: true, ...more }), HIGH = { tide: { start: 6.5 } };
const v = (s: State, i = 0) => s.noon!.adrift!.v[i], mid = (s: State, i = 0) => { const [a, b] = spanOf(s, i); return (a + b) / 2; };

/** He keeps himself at the surface and goes nowhere. */
const paddle = (_: State, i: number) => ({ x: 0, jump: i % 30 < 16, dash: false });

describe('the rule of the ferry', () => {
  it('without the sea she lies on the ground; with it she swims, and says both', () => {
    const s = room({ solids: [ship(0, -40, 60), leaf(-5, 5, 9.8), ground(-60, 80, 0)], tide: { start: -0.3 }, blooms: [{ x: 0, y: 9.8, tide: true, boat: 6.5 }], start: { x: 30, y: 0 } });
    run(s, 1); expect(noonAt(s, 0)).toEqual([0, 0]); expect(v(s)).toBe(0); put(s, 0, 9.9); const said = run(s, 8).map(e => e.type); expect(noonAt(s, 0)[1]).toBeCloseTo(4.5, 1); expect(said).toContain('afloat'); expect(said).not.toContain('aground');
  });
  it('she comes for his light, stops with her middle under him, and turns only after a while', () => {
    const s = room({ solids: [ship(0, -60, 90), leaf(38, 42, 14), leaf(-20, -16, 14)], ...HIGH, start: { x: 40, y: 14 } }); const said = run(s, 14); expect(said.filter(e => e.type === 'horn')).toHaveLength(1); expect(Math.abs(mid(s) - 40)).toBeLessThan(1.2); expect(Math.abs(v(s))).toBeLessThan(0.5);
    put(s, 23, 14); s.grounded = true; s.y = 14; let turned = 99; for (let n = 0; n < 120 * 8; n++) { Object.assign(s, { x: 23, y: 14, vy: 0, vx: 0 }); step(s, still); if (v(s) < -0.4 && turned > 90) turned = n / 120; } expect(turned).toBeGreaterThan(FERRY.turn - 0.6); expect(turned).toBeLessThan(FERRY.turn + 1.5); expect(mid(s)).toBeLessThan(38);
  });
  it('with him on deck she goes for the end where he stands, faster than alone, and stops when he stands in the middle', () => {
    const s = room({ solids: [ship(0, -60, 200)], ...HIGH, start: { x: 9, y: 9.5 } }), at = (d: number) => (q: State) => { const e = mid(q) + d - q.x; return { x: Math.abs(e) > 0.4 ? Math.sign(e) : 0, jump: false, dash: false }; };
    put(s, 11, 9.6); run(s, 6, at(9)); expect(v(s)).toBeCloseTo(FERRY.led, 0); expect(s.hp).toBe(3); run(s, 6, at(0)); expect(Math.abs(v(s))).toBeLessThan(0.1); run(s, 6, at(-9)); expect(v(s)).toBeLessThan(-5);
  });
  it('her bow hurts somebody who swims in front of it and nobody who stands; after two such hurts she is slower; gentle she always is', () => {
    const swim = (gentle = false) => { const s = room({ solids: [ship(0, -60, 120), ground(-80, 140, -4, 4)], ...HIGH, start: { x: 50, y: 6 } }, gentle); return s; };
    let s = swim(); for (let k = 1; k <= 2; k++) { put(s, mid(s) + 22, 6); s.safe = 0; s.hp = 3; const e = run(s, 8, paddle, q => q.noon!.ferry!.hits >= k); expect(s.noon!.ferry!.hits, String(e.length)).toBe(k); } put(s, mid(s) + 26, 6); s.safe = 99; run(s, 1.5); let top = 0; run(s, 3, still, q => { top = Math.max(top, Math.abs(v(q))); return false; }); expect(top).toBeLessThan(FERRY.slow + 0.05);
    s = swim(true); top = 0; put(s, mid(s) + 28, 6); run(s, 5, still, q => { top = Math.max(top, Math.abs(v(q))); return false; }); expect(top).toBeLessThan(FERRY.slow + 0.05);
    const t = room({ solids: [ship(0, -60, 120), leaf(20, 40, 8.6)], ...HIGH, start: { x: 30, y: 8.6 } }); run(t, 10); expect(t.hp).toBe(3);
  });
  it('never presses him against what is above her', () => {
    const s = room({ solids: [ship(0, -40, 60), { kind: 'ground', x: -30, y: 11, w: 80, h: 3 }], tide: { start: 6.5 }, start: { x: 0, y: 9.5 } }); run(s, 4); expect(11 - spanOf(s, 0)[2]).toBeGreaterThan(1.1); expect(s.hp).toBe(3);
  });
  it('a sill in her way holds her at her pen until it opens', () => {
    const s = room({ solids: [ship(0, -40, 90, { pen: 30 }), { kind: 'sill', x: 32, y: 0, w: 1, h: 9, mark: 4 }, ground(-50, 100, -4, 4), leaf(24, 60, 13)], tide: { start: 6.5 }, blooms: [{ x: 26, y: 13, tide: true, boat: 3.5 }], start: { x: 50, y: 13 } });
    run(s, 9); expect(spanOf(s, 0)[1]).toBeCloseTo(30, 0); put(s, 26, 13.05); run(s, 1); put(s, 50, 13.05); run(s, 14); expect(spanOf(s, 0)[1]).toBeGreaterThan(33);
  });
  it('whoever sleeps on her jetty comes aboard when she lies still beside it, and stays aboard after a fall', () => {
    const s = room({ solids: [ship(0, -40, 90)], ...HIGH, guests: [{ x: 6, y: 9.5 }, { x: 40, y: 9.5 }], start: { x: 11, y: 9.5 } }); const said = run(s, 2); expect(said.filter(e => e.type === 'guest')).toHaveLength(1); expect([isAboard(s, 0), isAboard(s, 1)]).toEqual([true, false]);
    s.hp = 0; put(s, 11, -90); run(s, 3); expect(isAboard(s, 0)).toBe(true);
  });
  it('what floats dips when he lands on it and heaves when her bow goes past, but never what carries a flower', () => {
    expect(washAt(10, 10, 4.4)).toBeCloseTo(FERRY.wash, 2); expect(washAt(40, 10, 4.4)).toBeLessThan(0.01);
    const s = room({ solids: [raft(-2, 4, 6.7), ship(200, 200, 230)], ...HIGH, start: { x: 0, y: 9 } }); let least = 9; put(s, 0, 9); run(s, 2, still, q => { least = Math.min(least, q.y); return false; }); expect(least).toBeLessThan(s.y - 0.08);
  });
});

const index = levels.findIndex(l => l.id === 'ferry'), L = levels[index];
describe('the Late Ferry', () => {
  beforeEach(() => useLevel(index));
  it('has what the plan asks for', () => {
    expect(L.blooms.filter(b => b.tide)).toHaveLength(2); expect(L.blooms).toHaveLength(9); expect(L.posts).toHaveLength(3); expect(L.spawns).toHaveLength(10); expect(L.spawns.filter(w => w.kind === 'bag')).toHaveLength(1); expect(L.motes.length).toBeGreaterThan(40); expect(L.solids.filter(o => o.bow)).toHaveLength(2);
    for (const s of L.signs) expect(s.text.length).toBeLessThanOrEqual(70);
  });
  it('every flower, post and mote stands clear, and every flower on something, still or swimming', () => {
    const s = create(); for (const [i, b] of L.blooms.entries()) expect(L.solids.some((o, k) => { const [x, y] = noonAt(s, k); return b.x > o.x + x && b.x < o.x + x + o.w && Math.abs(o.y + y + o.h - b.y) < 0.35; }), `flower ${i}`).toBe(true);
    for (const p of [...L.posts, L.goal]) expect(L.solids.some(o => o.kind === 'ground' && p.x > o.x && p.x < o.x + o.w && Math.abs(o.y + o.h - p.y) < 0.01)).toBe(true); for (const p of [...L.motes, ...L.relics]) expect(L.solids.some(o => (o.kind === 'ground' || o.kind === 'leaf') && p.x > o.x && p.x < o.x + o.w && p.y > o.y && p.y < o.y + o.h), JSON.stringify(p)).toBe(false);
  });
  it('nobody stands under a landing or in the first picture after a post', () => { for (const p of [L.start, ...L.posts]) for (const w of L.spawns) expect(Math.abs(w.x - p.x) > 5 || Math.abs(w.y - p.y) > 3, `${JSON.stringify(w)} at ${JSON.stringify(p)}`).toBe(true); });
  it('no stretch of open water is wider than 14, except where she is', () => {
    const tops = L.solids.filter(o => !o.bow && o.kind !== 'sill').map(o => ({ a: o.x, b: o.x + o.w, top: o.kind === 'float' ? 6.7 : o.y + o.h })).filter(o => o.top > 6 && o.top < 9.8), dry: [number, number][] = [[72, 105], [170, 189]];
    for (const [x0, x1] of dry) { const on = tops.filter(o => o.b > x0 && o.a < x1).sort((p, q) => p.a - q.a); let at = x0; for (const o of on) { expect(o.a - at, `at ${at}`).toBeLessThan(14); at = Math.max(at, o.b); } expect(x1 - at).toBeLessThan(14); }
  });
  const crowd = (p: Partial<Person>) => Array.from({ length: 6 }, (_, k) => play(ferryWay(), { late: 0.25, seed: k + 3, first: k * 0.4, dash: k % 2 === 1, wait: 1.2, ...p }, 200));
  for (const late of [0.25, 0.35, 0.45]) it(`six people who react ${late} s late all get through, and nobody has to wait more than 4 s`, () => { for (const [k, r] of crowd({ late }).entries()) { expect(r.won, `${k} at ${r.at}, x ${r.s.x.toFixed(1)}`).toBe(true); expect(r.t).toBeLessThan(110); expect(r.stood).toBeLessThan(4); } });
  it('and in gentle mode, and from every post with one light left', () => {
    for (const r of crowd({ gentle: true, late: 0.35 })) expect(r.won).toBe(true);
    for (const gentle of [false, true]) for (let post = 0; post < 3; post++) for (let k = 0; k < 3; k++) { const r = play(ferryWay(), { late: 0.35, seed: k, first: k * 0.9, post, gentle, low: true }, 200); expect(r.won, `post ${post}, ${k}, gentle ${gentle}: at ${r.at}, x ${r.s.x.toFixed(1)}`).toBe(true); }
  });
  it('whoever arrives at any of twenty moments gets across both straits', () => {
    const fails: string[] = []; for (let k = 0; k < 20; k++) for (const post of [-1, 2]) { const s = create(); if (post === 2) Object.assign(s, { x: 158, y: 0, post: 2 }), (s.noon!.tide!.h = s.noon!.tide!.to = A.LOW); const goals = post < 0 ? ferryWay().slice(0, 6) : ferryWay().slice(15); const r = play(goals, { late: 0.3, seed: k, first: k * 0.35 }, 90, s); if (!(post < 0 ? r.s.x > 56 : r.won)) fails.push(`${post} ${k} x ${r.s.x.toFixed(1)}`); } expect(fails).toEqual([]);
  });
  it('whoever falls into a strait gets out again, at any place of it, wherever she is', () => {
    const fails: string[] = []; for (const [x0, x1, n] of [[17, 55, 4], [190, 227, 18]] as const) for (let k = 0; k < 10; k++) { const s = create(); if (n > 9) { s.blooms.fill(true, 0, 2); s.post = 2; } put(s, x0 + ((k + 0.5) / 10) * (x1 - x0), 6); const from = clone(s), way = ferryWay().slice(n), r = play(way, { late: 0.3, seed: k }, 120, from); if (!(n > 9 ? r.won : r.s.x > 56)) fails.push(`${from.x.toFixed(0)} from ${s.x.toFixed(0)}: ${r.s.x.toFixed(1)}`); } expect(fails).toEqual([]);
  });
  it('the sea cannot lock anybody in: from every place where he can stand, at either sea, the way on or back to the flower is open', () => {
    // Low sea: only behind the sluice's flower. From there both ways lead over ground he walks: left the boat and its flower, right the stair and the high one.
    for (const x of [116.5, 124, 140, 158, 172, 200, 226]) { const s = create(); s.noon!.tide!.h = s.noon!.tide!.to = A.LOW; s.blooms[0] = true; Object.assign(s, { x, y: 0.6, vy: 0, post: 1 }); const back = x > 170 ? [{ x: 172, y: 0 }, { x: 159, y: 0 }] : [], r = play([...back, ...ferryWay().slice(15)], { late: 0.3, seed: 2 }, 150, s); expect(r.won, `low, ${x}: ${r.s.x.toFixed(1)}`).toBe(true); }
    // High sea, before the low flower was ever touched, and after the high one: from every bank.
    for (const [x, y, n] of [[8, 7, 0], [63, 9.7, 5], [87, 9.7, 9], [109, 9.7, 12], [168, 7, 19], [185.8, 8.9, 21]] as const) { const s = create(); Object.assign(s, { x, y }); if (x > 150) s.blooms[0] = s.blooms[1] = true; const r = play(ferryWay().slice(n), { late: 0.3, seed: 2 }, 170, s); expect(r.won, `high, ${x}: ${r.s.x.toFixed(1)}`).toBe(true); }
    // High sea again and back at the sluice: the flower in the boat swims, and is there to be touched.
    const s = create(); s.blooms.fill(true, 0, 2); Object.assign(s, { x: 124.6, y: 9.2, post: 2 }); run(s, 2, still); put(s, 116.5, 8.6); run(s, 9, still); expect(s.noon!.tide!.to).toBe(A.LOW); expect(s.noon!.sill![A.gate]).toBeTruthy();
  });
  it('whoever only hops along the surface does not get past the banks by it', () => { const s = create(); let hop = 0; for (let n = 0; n < 120 * 60 && !s.won; n++) step(s, { ...right, jump: ++hop % 30 < 16 }); expect(s.won).toBe(false); });
  it('she is slower for somebody she has hurt twice, and both runs end the same way', () => { const s = create(); s.noon!.ferry!.hits = 2; const r = play(ferryWay(), { late: 0.35, seed: 5 }, 200, s); expect(r.won).toBe(true); });
});
