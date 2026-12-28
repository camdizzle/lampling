import { beforeEach, describe, expect, it, vi } from 'vitest';
import { level, levels, useLevel, type Spawn } from '../src/level';
import { DT, clone, create, step, type State } from '../src/sim';
import { inPool } from '../src/sim-base';
import { SHADE, heldFor, reachOf, rootOf, windOf } from '../src/sim-shade';
import { checkLevel } from './check';
import { lawn, pass, walk, type Habit } from './toes-player';

vi.setConfig({ testTimeout: 60000 }); // whole levels are played here, and the machine may be busy

checkLevel('toes');

const index = levels.findIndex(l => l.id === 'toes'), L = levels[index], NONE = { x: 0, jump: false, dash: false };
const them = L.spawns.map((sp, i) => ({ sp, i })).filter(o => o.sp.kind === 'shade'), gates = L.solids.filter(o => o.kind === 'hatch');
const one = (range: number, more: Partial<Spawn> = {}): Spawn => ({ kind: 'shade', x: 24, y: 0, range, ...more });
const run = (s: State, secs: number, x = 0, see: (s: State) => void = () => {}) => { for (let n = 0; n < secs / DT; n++) { step(s, { ...NONE, x }); see(s); } return s; };
/** How many of twenty people who set off at different moments are hurt, or never get past. */
const fails = (spawns: Spawn[], how: Habit, late: number) => Array.from({ length: 20 }, (_, k) => pass(lawn(spawns, [], { start: { x: 2 - k * 0.37, y: 0 } }), how, late)).filter(r => r.hurt || !r.there).length;

describe('the rule of the short shadows', () => {
  it('crouches, springs, holds, creeps home and rests, in that order and as long as it says', () => {
    const s = lawn([one(6)], [], { start: { x: 18, y: 0 } }), seen: [string, number][] = []; run(s, 3.2, 0, q => { for (const e of q.events) if (['crouch', 'lunge'].includes(e.type)) seen.push([e.type, q.t]); });
    expect(seen.map(e => e[0]).slice(0, 2)).toEqual(['crouch', 'lunge']); expect(seen[1][1] - seen[0][1]).toBeCloseTo(SHADE.wind, 1); expect(windOf(one(8))).toBe(SHADE.slowWind);
  });
  it('gets no further than its reach, and hurts only up to its height', () => {
    let s = lawn([one(6)], [], { start: { x: 17.5, y: 0 } }); run(s, 4); expect(s.hp).toBe(3); s = lawn([one(6)], [], { start: { x: 18.4, y: 0 } }); run(s, 2); expect(s.hp).toBe(2);
    s = lawn([one(6)], [{ kind: 'ground', x: 18, y: 0, w: 2, h: 1 }], { start: { x: 19, y: 1 } }); run(s, 4); expect(s.hp).toBe(3);
  });
  it('holds still while he stands on its toes, and for a while after', () => {
    const s = lawn([one(6)], [], { start: { x: 24, y: 0 } }); run(s, 1.5); expect(s.hp).toBe(3); expect(heldFor(s, 0)).toBeCloseTo(SHADE.least + SHADE.more, 1);
    const t = lawn([one(6)], [], { start: { x: 24, y: 0 } }); run(t, 0.02); expect(heldFor(t, 0)).toBeLessThan(SHADE.least + 0.1); expect(heldFor(t, 0)).toBeGreaterThan(SHADE.least - 0.1);
  });
  it('is not there in a pool of night, and cannot reach into one', () => {
    const s = lawn([one(6)], [], { start: { x: 14, y: 0 }, blooms: [{ x: 14, y: 0 }], pool: 8 }); run(s, 2); expect(s.enemies[0].dark).toBeFalsy(); expect(reachOf(s, L.spawns[1] && level.spawns[0], 24, -1)).toBeCloseTo(24 - 14 - Math.sqrt(64 - 0.16) + 0, 1); expect(s.hp).toBe(3);
    const t = lawn([one(6)], [], { start: { x: 20, y: 0 }, blooms: [{ x: 20, y: 0 }], pool: 8 }); run(t, 3); expect(t.enemies[0].dark).toBe(true); expect(t.hp).toBe(3);
  });
  it('a cart stands still while its shadow is out or held', () => {
    const s = lawn([one(6, { cart: [4, 8] })], [], { start: { x: 24, y: 0 } }); run(s, 0.3); const x = rootOf(level.spawns[0], s.enemies[0]); run(s, 1); expect(Math.abs(rootOf(level.spawns[0], s.enemies[0]) - x)).toBeLessThan(0.02);
  });
  for (const r of [5, 6, 8, 9]) it(`one with a reach of ${r}: whoever runs is caught; whoever steps back or treads on it gets by, up to 0.35 s late`, () => {
    for (const late of [0.15, 0.25, 0.35]) { expect(fails([one(r)], 'runs', late), `runs, ${late}`).toBe(20); expect(fails([one(r)], 'steps back', late), `steps back, ${late}`).toBe(0); expect(fails([one(r)], 'treads', late), `treads, ${late}`).toBe(0); }
  });
  it('and so with two that overlap, and with a cart', () => {
    for (const w of [[one(6), one(6, { x: 34.5 })], [one(6, { cart: [4, 8] })]]) for (const late of [0.25, 0.35]) { expect(fails(w, 'runs', late)).toBe(20); expect(fails(w, 'treads', late)).toBe(0); }
  });
});

describe('the garden', () => {
  beforeEach(() => useLevel(index));
  it('has what the board asks for', () => {
    expect(them.length).toBe(9); expect(L.blooms.length).toBe(5); expect(L.posts.length).toBe(3); expect(L.relics.length).toBe(3); expect(L.goal.x).toBeGreaterThan(230); expect(L.goal.x).toBeLessThan(260);
    for (const s of L.signs) { expect(s.text).not.toMatch(/[\u2013\u2014]/); expect(s.text.length).toBeLessThanOrEqual(70); expect(s.text).not.toMatch(/lead|leash|tag/i); }
  });
  it('every bush stands in the picture of an upright phone when its shadow crouches', () => { for (const { sp } of them) expect(Math.min(sp.range + SHADE.see, SHADE.far)).toBeLessThanOrEqual(8); });
  it('no shadow with a gate can be put out for good, and none stands under a landing or at a post', () => {
    for (const g of gates) { const sp = L.spawns[g.held!]; for (const b of L.blooms) expect(Math.hypot(b.x - sp.x, b.y - sp.y), `flower ${b.x}`).toBeGreaterThan(L.pool! + 0.5); }
    for (const { sp } of them) for (const p of L.posts) { const r = sp.range + (sp.cart?.[0] ?? 0); if (Math.abs(p.y - sp.y) < 1) expect(Math.abs(p.x - sp.x), `post ${p.x}`).toBeGreaterThan(r + 1); }
  });
  it('the one under the bridge cannot touch him up there, and a flower puts it out', () => {
    const s = create(); let sprang = 0; for (let n = 0; n < 120 * 14; n++) { step(s, { ...NONE, x: s.x < 7 ? 1 : 0 }); sprang += s.events.filter(e => e.type === 'lunge').length; } expect(s.hp).toBe(3); expect(sprang).toBeGreaterThan(1);
    run(s, 1.4, 1); for (let n = 0; n < 60 && !s.blooms[0]; n++) run(s, 0.1, 1); run(s, 1.5); expect(s.blooms[0]).toBe(true); expect(s.enemies[them[0].i].dark).toBe(true); expect(inPool(s, L.spawns[them[0].i].x, 0)).toBe(true);
  });
  it('the far gates stay shut for whoever only runs', () => {
    const a = walk({ late: 0.2, dash: false, stand: 0, gate: 0, blind: true }, 60), b = walk({ late: 0.2, dash: true, stand: 0, gate: 0, blind: true }, 60); expect(a.won).toBe(false); expect(a.far).toBeLessThan(gates[1].x); expect(b.won).toBe(false); expect(b.far).toBeLessThan(gates[2].x);
  }, 60000);
  for (const late of [0.25, 0.35]) for (const dash of [true, false]) for (const wait of [0, 5]) it(`six people, ${late} s late, ${dash ? 'some dashing' : 'without a dash'}, who wait ${wait} s at every flower, all reach the bell`, () => {
    for (const seed of [1, 2, 3, 4, 5, 6]) { const r = walk({ late, dash, stand: 0.2, gate: 0.25, seed, wait }, 160); expect(r.won, `person ${seed}`).toBe(true); expect(r.t - wait * 5).toBeLessThan(180); }
  }, 60000);
  for (const post of [0, 1, 2]) it(`from post ${post + 1}, whole or with one light left, gentle or not, the bell can be reached`, () => {
    for (const gentle of [false, true]) for (const low of [false, true]) for (const seed of [1, 2]) expect(walk({ late: 0.3, dash: false, stand: 0.2, gate: 0.25, seed, post, gentle, low }, 160).won, `${gentle} ${low}`).toBe(true);
  }, 60000);
  it('he may stand and wait at the start, at every post and at every flower', () => {
    for (const p of [L.start, ...L.posts, ...L.blooms]) { const s = create(); Object.assign(s, { x: p.x, y: p.y, safe: 0 }); run(s, 12); expect(s.hp, `at ${p.x}`).toBe(3); expect(s.falls).toBe(0); }
  });
  it('gives the same garden twice', () => { const a = create(); run(a, 9, 1); const b = clone(a); run(a, 5, 1); run(b, 5, 1); expect(b).toEqual(a); });
});
