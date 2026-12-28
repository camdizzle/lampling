/** World 3's sea (src/sim-tide.ts and its places in src/sim.ts), in rooms of their own. docs/world3/plan.md 6.2. */
import { describe, expect, it } from 'vitest';
import { TIDE, clone, isBud, isGone, isOpenAt, lightOf, liftOf, sillOpen, step, type State } from '../src/sim';
import { call, send } from '../src/sim-tide';
import { solve } from '../tools/bot';
import { ground, leaf, left, level, put, raft, right, room, run, sea, still } from './night-lab';

const flower = (x: number, y: number, more = {}) => ({ x, y, tide: true as const, ...more });
/** Two flowers, one at the street and one on a storey, and the sea between them. */
const street = () => room({ solids: [ground(-20, 60, 0), leaf(8, 14, 8)], tide: { start: -6 }, blooms: [flower(10, 8), flower(20, 0), { x: 30, y: 0 }] });

describe('the sea', () => {
  it('comes to the feet of the flower he touched, shyly, and puts only the other tide flowers to sleep', () => {
    const s = street(); expect(sea(s).h).toBe(-6); put(s, 30, 0); run(s, 0.1); expect(s.glow[2]).toBeGreaterThan(0);
    put(s, 10, 8.1); const said = run(s, 0.2); expect(said.find(e => e.type === 'tide')).toMatchObject({ i: 0, n: 8 - TIDE.under }); expect(s.glow[2]).toBeGreaterThan(0);
    let fastest = 0, slowEnd = 9; const t0 = s.t; while (sea(s).h !== sea(s).to) { step(s, still); fastest = Math.max(fastest, sea(s).v); if (sea(s).to - sea(s).h < 0.05) slowEnd = Math.min(slowEnd, sea(s).v || 9); }
    expect(fastest).toBeCloseTo(TIDE.up, 1); expect(slowEnd).toBeLessThan(1); expect(s.t - t0).toBeGreaterThan(4); expect(s.t - t0).toBeLessThan(5.2);
    put(s, 20, 0.1); run(s, 0.1); expect(s.glow[0]).toBe(0); expect(s.glow[2]).toBeGreaterThan(0); expect(sea(s).to).toBeCloseTo(-TIDE.under);
  });
  it('rests on each step while it rises, and goes down without stopping', () => {
    const s = room({ solids: [ground(-20, 60, 0), leaf(-3, 3, 9)], start: { x: 0, y: 9 }, tide: { start: -6, steps: [0.6, 3.6, 6.2] }, blooms: [flower(0, 9)] });
    const said = run(s, 10, still, q => sea(q).by === 0 && sea(q).h === sea(q).to); expect(said.filter(e => e.type === 'tide-step').map(e => e.n)).toEqual([0.6, 3.6, 6.2]); expect(s.t).toBeGreaterThan(6.4); expect(s.t).toBeLessThan(8);
    put(s, 30, 5); send(s, -1); expect(run(s, 6).filter(e => e.type === 'tide-step')).toEqual([]); expect(sea(s).h).toBe(-6);
  });
  it('asks for no breath, and hurts nobody', () => {
    const s = room({ solids: [ground(-20, 60, 0)], tide: { start: 9 } }); put(s, 5, 2); const said = run(s, 30); expect(s.hp).toBe(3); expect(said.some(e => e.type === 'gasp')).toBe(false); expect(s.wet).toBe(true);
    const c = room({ solids: [ground(-20, 60, 0)], waters: [{ x: -10, y: 0, w: 40, h: 9 }], calm: true }); put(c, 5, 1); run(c, 30); expect(c.hp).toBe(3);
  });
  it('sets him down softly when it goes', () => { const s = street(); put(s, 10, 8.1); run(s, 6); put(s, 40, 7); send(s, -1); const said = run(s, 6); expect(s.grounded).toBe(true); expect(s.y).toBeCloseTo(0); expect(said.some(e => e.type === 'land')).toBe(false); });
  it('is remembered by the lamp post', () => {
    const s = room({ solids: [ground(-20, 60, 0), leaf(8, 14, 8)], tide: { start: -6 }, blooms: [flower(10, 8), flower(20, 0)], posts: [{ x: 30, y: 0 }], floor: -30 });
    put(s, 10, 8.1); run(s, 6); put(s, 30, 1); run(s, 0.2); expect(s.post).toBe(0); put(s, 20, 0.2); run(s, 4); expect(sea(s).h).toBeCloseTo(-TIDE.under);
    s.y = -40; step(s, still); expect(sea(s).by).toBe(0); expect(sea(s).h).toBeCloseTo(8 - TIDE.under); expect(s.glow).toEqual([1, 0]);
  });
  it('stays away for a while when somebody sends it away while he stands at the flower', () => {
    const s = street(); put(s, 10, 8.1); run(s, 6); expect(sea(s).by).toBe(0); send(s, -1, 2.5); run(s, 1, still); s.x = 10; expect(isBud(s, 0)).toBe(true); expect(sea(s).by).toBe(-1);
    put(s, 10, 8.1); run(s, 2.4); expect(sea(s).by).toBe(0);
  });
});

describe('walls in the sea', () => {
  /** A wall `up` above the sea; he swims before it. Whether any way of pressing the buttons gets him on to it. */
  const climbs = (up: number, how: 'still' | 'rising') => {
    const s = room({ start: { x: 12, y: 0 }, solids: [ground(0, 56, 0), ground(56, 72, 6.7 + up)], tide: { start: how === 'still' ? 6.7 : 1.7 }, blooms: [flower(-90, 7)] }); put(s, 50, how === 'still' ? 6 : 1);
    if (how === 'rising') { sea(s).by = 0; sea(s).to = 6.7; }
    return !!solve(s, { name: '', x: 60, y: 6.7 + up, done: q => q.grounded && q.x > 56 && q.y > 6.6 + up }, 110, 110);
  };
  for (const how of ['still', 'rising'] as const) {
    it(`2.6 above a ${how} sea is reached`, () => expect(climbs(2.6, how)).toBe(true), 480000);
    it(`2.8 above a ${how} sea is not`, () => expect(climbs(2.8, how)).toBe(false), 480000);
  }
});

describe('in at the door, out at the chimney', () => {
  /** A house 6 long with its stove at the foot of a chimney 2.4 wide; the sea is 9 deep. */
  const house = (vy = 13) => room({ solids: [ground(-30, 60, 0), { kind: 'ground', x: 8, y: 3, w: 6, h: 8 }, { kind: 'ground', x: 16.4, y: 0, w: 1, h: 11 }], start: { x: 2, y: 0 }, tide: { start: 9 }, blooms: [{ x: 15.2, y: 0 }], winds: [{ x: 7, y: 0, w: 7.5, h: 3, vx: 6 * Math.sign(vy), sea: true, wake: 0 }, { x: 14, y: 0, w: 2.4, h: 9.6, vy, sea: true, wake: 0 }] });
  const lit = (s: State) => { s.glow[0] = 1; return s; };
  it('carries him out with his hands off, and up to a ledge at 3.0', () => {
    const s = lit(house()); put(s, 7.5, 0.2); let top = 0; const said = run(s, 6, still, q => { top = Math.max(top, q.y); return top > 11 && q.y < top - 0.3; });
    expect(s.t).toBeLessThan(4); expect(top - 9).toBeGreaterThan(3.2); expect(top - 9).toBeLessThan(3.7); expect(said.filter(e => e.type === 'chimney').length).toBe(1);
  });
  it('carries him out also against his will, and not while it is cold', () => {
    for (let k = 0; k < 20; k++) { const s = lit(house()); put(s, 15.2, 0.5 + k * 0.3); run(s, 5, left, q => q.y > 9.5); expect(s.y, String(k)).toBeGreaterThan(9.5); }
    const s = house(); put(s, 15.9, 8.4); let top = 0; run(s, 6, (_q, i) => ({ x: 1, jump: i % 40 < 30, dash: false }), q => { top = Math.max(top, q.y); return false; }); expect(top - 9).toBeLessThan(2);
  });
  it('breathes in as well: down, and he can always leave', () => { const s = lit(house(-6)); put(s, 15.2, 8.4); run(s, 4, still, q => q.y < 0.3); expect(s.y).toBeLessThan(0.3); run(s, 6, left, q => q.x < 7); expect(s.x).toBeLessThan(7); });
  it('takes hold only in the sea, and a gust along the floor only of feet', () => {
    const dry = room({ solids: [ground(-30, 60, 0)], tide: { start: -6 }, winds: [{ x: -9, y: 0, w: 30, h: 5, vx: 6, vy: 13, sea: true }] }); run(dry, 1); expect(dry.x).toBe(0); expect(dry.y).toBe(0);
    const road = () => room({ solids: [ground(-30, 60, 0)], winds: [{ x: -9, y: 0, w: 40, h: 5, vx: 4, ground: true }] }); const a = road(); run(a, 1); expect(a.x).toBeGreaterThan(1); const b = road(); put(b, 0, 4.5); run(b, 0.3); expect(b.x).toBe(0);
  });
});

describe('what the sea lifts', () => {
  it('a float: from its resting place to just under a ceiling, with room for him', () => {
    const s = room({ solids: [ground(-20, 60, 0), raft(0, 4, 0.5), ground(-1, 5, 9, 1), leaf(20, 24, 12)], start: { x: 2, y: 0.5 }, tide: { start: -6 }, blooms: [flower(22, 12)] });
    expect(s.noon!.y[1]).toBe(0); call(s, 0); run(s, 8); expect(s.ride).toBe(1); expect(s.y).toBeCloseTo(0.5 + s.noon!.y[1]); expect(s.y + 1.05).toBeLessThanOrEqual(8); expect(s.y).toBeGreaterThan(6.8); expect(s.hp).toBe(3);
  });
  it('a flower in a boat: he touches it at the surface and rides down with the sea, still aboard', () => {
    const s = room({ solids: [ground(-20, 60, 0), raft(10, 4, 4, 26)], tide: { start: 23.7 }, blooms: [flower(12, 24.05, { boat: 15.7, rides: 1 })] });
    expect(liftOf(s, level.blooms[0])).toBeCloseTo(0, 1); put(s, 12, 24.2); run(s, 4); expect(sea(s).h).toBeCloseTo(15.7); expect(s.ride).toBe(1); expect(s.y).toBeCloseTo(16.05); expect(level.blooms[0].y + liftOf(s, level.blooms[0])).toBeCloseTo(16.05);
  });
  it('a bud waits until her bow is near', () => {
    const s = room({ solids: [ground(-20, 90, 0), { kind: 'adrift', bow: true, x: 20, y: 0.2, w: 22, h: 5, x0: 20, x1: 80 }], tide: { start: 3 }, blooms: [flower(60, 0, { needs: 1 })] });
    put(s, 60, 0.2); run(s, 0.5); expect(isBud(s, 0)).toBe(true); expect(sea(s).by).toBe(-1); s.noon!.x[1] = 11; run(s, 0.1); expect(isBud(s, 0)).toBe(false); expect(sea(s).by).toBe(0);
  });
});

describe('front doors', () => {
  it('open and shut by the sea alone, and the light under them tells the truth', () => {
    expect(isOpenAt(-0.3, { y: 0, dry: true })).toBe(true); expect(isOpenAt(0.2, { y: 0, dry: true })).toBe(false);
    expect(isOpenAt(4.7, { y: 5 })).toBe(true); expect(isOpenAt(9.7, { y: 5 })).toBe(false); expect(isOpenAt(-0.3, { y: 5 })).toBe(false); expect(isOpenAt(3.9, { y: 0, mark: 4.4 })).toBe(true); expect(isOpenAt(7.7, { y: 0, mark: 4.4 })).toBe(false);
    expect(lightOf({ y: 5 }, 4.7)).toBe('honey'); expect(lightOf({ y: 5 }, 9.7)).toBe('rose'); expect(lightOf({ y: 5, leads: 'sea' }, -0.3)).toBe('rose'); expect(lightOf({ y: 5, leads: 'cupboard' }, 4.7)).toBe('dark');
  });
  it('never shut on him, are a wall on every side while shut, and say so', () => {
    const s = room({ solids: [ground(-20, 60, 0), { kind: 'sill', x: 10, y: 0, w: 0.4, h: 3, dry: true }, leaf(30, 34, 5)], tide: { start: -0.3 }, blooms: [flower(32, 5)] });
    expect(sillOpen(s, 1)).toBe(true); put(s, 10.2, 0); s.grounded = true; call(s, 0); const said = run(s, 3); expect(sillOpen(s, 1)).toBe(true); expect(said.some(e => e.type === 'door')).toBe(false);
    expect(run(s, 1.5, right).find(e => e.type === 'door')).toMatchObject({ i: 1, n: 0 }); expect(isGone(s, 1)).toBe(false); run(s, 3, left); expect(s.x).toBeGreaterThan(10.4);
    const c = clone(s); run(c, 1, left); expect(c.x).toBeCloseTo(10.75, 1);
  });
});
