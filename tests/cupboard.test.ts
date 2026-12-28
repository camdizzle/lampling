/** What moves in World 3 and is shared by its places: spoons, umbrellas, harbour lamps, cups, sleeves, bolsters. docs/world3/plan.md 6.5. */
import { describe, expect, it } from 'vitest';
import { ground, late, leaf, put, right, room, run, still } from './night-lab';
import { solve } from '../tools/bot';
import { clone, create, step, type Input, type State } from '../src/sim';
import type { Spawn } from '../src/level';
import { BROLLY, SPOON, brollyAt, brollyShut, brollyTime, lampAt, spoonAt, spoonTime } from '../src/sim-cupboard';
import { RATTLE } from '../src/sim-rattle';
import { CUFF, cuffHome } from '../src/sim-cuff';

/** The rules of a level are looked up once for each list of platforms, so every room needs its own. */
const rnd = (seed: number) => { let a = seed * 7919 + 17; return () => { a = (a * 1103515245 + 12345) & 0x7fffffff; return a / 0x7fffffff; }; };
const away: Spawn = { kind: 'bolster', x: 150, y: 0, range: 1 };

describe('spoon', () => {
  const sp: Spawn = { kind: 'spoon', x: 6, y: 0, range: 2 };
  it('leaps once in 3.4 s, 3.4 high, 1.15 s in the air, and the ring comes 0.6 s before', () => {
    const s = room({ solids: [ground(-60, 200, 0)], spawns: [sp] }); let top = 0, up = 0; s.x = -8; const said: { type: string; t: number; x: number }[] = [];
    for (let i = 0; i < 1224; i++) { step(s, still); said.push(...s.events.filter(e => e.type === 'plip' || e.type === 'spoon').map(e => ({ type: e.type, t: s.t, x: e.x }))); if (s.enemies[0].y > -SPOON.deep) { up++; top = Math.max(top, s.enemies[0].y); } }
    // The first leap was under way when he came: no ring, no leap.
    expect(said.map(e => e.type)).toEqual(['plip', 'spoon', 'plip', 'spoon', 'plip', 'spoon'].slice(0, said.length)); expect(said.length).toBeGreaterThanOrEqual(4);
    expect(said[1].t - said[0].t).toBeCloseTo(0.6, 1); expect(said[1].x).toBe(said[0].x); expect(top).toBeCloseTo(3.4, 1); expect(up / 120 / Math.floor(said.length / 2)).toBeCloseTo(1.15, 0);
  });
  it('comes back the way it went, and two with one phase leap together', () => { const a = spoonAt(sp, 0.001), b = spoonAt(sp, 1.149), c = spoonAt(sp, 3.401); expect(a[0]).toBeCloseTo(4, 1); expect(b[0]).toBeCloseTo(8, 1); expect(c[0]).toBeCloseTo(8, 1); expect(spoonTime({ ...sp, x: 9 }, 5)).toEqual(spoonTime(sp, 5)); });
  it('stays down while the sea is not at its height', () => { const s = room({ solids: [ground(-60, 60, -9)], start: { x: 0, y: -9 }, tide: { start: -5 }, spawns: [sp] }), said = run(s, 11); expect(said.some(e => e.type === 'spoon')).toBe(false); s.noon!.tide!.h = s.noon!.tide!.to = 0; expect(run(s, 11).filter(e => e.type === 'spoon').length).toBeGreaterThan(1); });
  it('leaps from a pane until the sea covers it', () => { const s = room({ solids: [ground(-60, 200, 0)], waters: [{ x: 2, y: 0, w: 8, h: 0.35 }], tide: { start: -3 }, spawns: [{ ...sp, y: 0.35 }] }); s.x = -10; expect(run(s, 11).some(e => e.type === 'spoon')).toBe(true); s.noon!.tide!.h = s.noon!.tide!.to = 6; run(s, 4); expect(run(s, 8).some(e => e.type === 'spoon')).toBe(false); });
  it('can be landed on and dashed through, and hurts from the side', () => {
    const at = (dx: number, dy: number, more: Partial<State>) => { const s = room({ solids: [ground(-60, 200, 0)], spawns: [{ ...sp, phase: 0 }] }); s.x = -10; while (s.enemies[0].y < 2.6) step(s, still); const e = s.enemies[0]; put(s, e.x + dx, e.y + dy); Object.assign(s, more); step(s, still); return s; };
    const a = at(0, 0.6, { vy: -5 }); expect([a.enemies[0].alive, a.hp]).toEqual([false, 3]); expect(a.vy).toBeGreaterThan(9); const b = at(-0.5, -0.3, { dashT: 0.1 }); expect([b.enemies[0].alive, b.hp]).toEqual([false, 3]); expect(at(-0.6, -0.4, {}).hp).toBe(2);
  });
});

describe('umbrella', () => {
  const sp: Spawn = { kind: 'brolly', x: 0, y: 5, range: 2, phase: 0 };
  it('goes up shut and comes down open, without a jump anywhere', () => { let last = brollyAt(sp, 0, 0)[1], lo = 9, hi = 0; for (let t = 0; t < 10; t += 1 / 120) { const [, y] = brollyAt(sp, t, 0), k = brollyTime(sp, t, 0); expect(Math.abs(y - last)).toBeLessThan(0.04); if (k > 0.1 && k < 0.3) expect(y).toBeGreaterThan(last); if (k > 0.5 && k < 0.95) expect([y < last, brollyShut(k)]).toEqual([true, 0]); last = y; lo = Math.min(lo, y); hi = Math.max(hi, y); } expect([lo, hi].map(v => Math.round(v * 10) / 10)).toEqual([3, 7]); });
  it('shut it lets him pass where open it would bruise him', () => { const pass = (k: number) => { const s = room({ solids: [ground(-60, 200, 0)], tide: { start: 20 }, spawns: [{ ...sp, phase: k }] }); put(s, 0.6, brollyAt({ ...sp, phase: k }, 0, 0)[1] - 0.5); step(s, still); return s.hp; }; expect([pass(0.2), pass(0.7)]).toEqual([3, 2]); expect(BROLLY.slim).toBeLessThan(BROLLY.wide); });
  it('under water nobody lands on it, above it he does', () => { for (const [h, hp, alive] of [[20, 2, true], [-3, 3, false]] as const) { const s = room({ solids: [ground(-60, 200, 0)], tide: { start: h }, spawns: [{ ...sp, phase: 0.6 }] }); const y = brollyAt({ ...sp, phase: 0.6 }, 0, 0)[1]; put(s, 0, y + 0.6); s.vy = -3; step(s, still); expect([s.hp, s.enemies[0].alive]).toEqual([hp, alive]); } });
});

describe('harbour lamp', () => {
  const sp: Spawn = { kind: 'swing', x: 5, y: 5, range: 0, cord: 4, swing: 0.7 };
  it('swings by the time alone and bruises whoever walks into it', () => { const s = room({ solids: [ground(-60, 200, 0)], spawns: [sp] }); s.x = 5; let hp = 3; for (let i = 0; i < 600 && hp === 3; i++) { step(s, still); hp = s.hp; } expect(hp).toBe(2); const [x, y] = lampAt(sp, s); expect(Math.hypot(x - 5, y - 5)).toBeCloseTo(4); });
  it('tied to a quay it sleeps until that lurches, and hurts nobody', () => { const s = room({ solids: [ground(-60, 200, 0), { kind: 'tow', x: 60, y: -1, w: 8, h: 1 }], spawns: [{ ...sp, hangs: 1 }] }); s.x = 5; run(s, 5); expect(s.hp).toBe(3); s.noon!.tow!.jerk[1] = 1.2; /* it flies back through the plumb line */ const t = clone(s); step(t, still); expect(t.hp).toBe(2); });
  it('a landing puts it out', () => { const s = room({ solids: [ground(-60, 200, 0)], spawns: [{ ...sp, swing: 0 }] }); put(s, 5, 1.6); s.vy = -4; for (let i = 0; i < 20 && s.enemies[0].alive; i++) step(s, still); expect([s.enemies[0].alive, s.hp]).toEqual([false, 3]); expect(s.vy).toBeGreaterThan(9); });
});

describe('cups', () => {
  const cup = (x: number, more: Partial<Spawn> = {}): Spawn => ({ kind: 'cup', x, y: 0, range: 1.5, ...more });
  const drop = (s: State, x: number) => { put(s, x, 1.2); run(s, 0.6, still, q => q.grounded); };
  it('0.2 s after he lands all within 5 hop, 2.75 high, for a second', () => {
    const s = room({ solids: [ground(-60, 200, 0)], spawns: [cup(4), cup(-3.4), cup(14)] }); drop(s, 0); const t0 = s.t, y: number[][] = []; const said = run(s, 1.5, q => { y.push(q.enemies.map(e => e.y)); return still; });
    const c = said.find(e => e.type === 'clink')!; expect(c.n).toBe(2); expect(c.t - t0).toBeCloseTo(0.2, 1); expect(Math.max(...y.map(q => q[0]))).toBeCloseTo(2.75, 1); expect(Math.max(...y.map(q => q[2]))).toBe(0); expect(y.filter(q => q[1] > 0).length / 120).toBeCloseTo(1, 1);
  });
  it('a sleepwalking one hops too, asleep or on its way', () => { for (const [x, gap] of [[4.4, 0], [4.4, 0.7]] as const) { const s = room({ solids: [ground(-60, 200, 0)], spawns: [cup(x, { roams: true })] }); s.x = 0; run(s, gap); drop(s, s.enemies[0].x - 4.4); let top = 0; run(s, 2, q => { top = Math.max(top, q.enemies[0].y); return still; }); expect(top, `${gap}`).toBeGreaterThan(2.2); expect(s.enemies[0].y).toBe(0); } });
  it('knocked over, it is up again after 4 s once he is 6 away, and not before', () => {
    const s = room({ solids: [ground(-60, 200, 0)], spawns: [cup(0)] }); s.x = -3; put(s, s.enemies[0].x, 1.4); s.vy = -3; run(s, 0.5, still, q => !q.enemies[0].alive); expect([s.enemies[0].alive, s.hp]).toEqual([false, 3]); put(s, 1, 0); run(s, 6); expect(s.enemies[0].alive).toBe(false); put(s, 9, 0); run(s, 0.1); expect(s.enemies[0].alive).toBe(true);
  });
  it('put to sleep by its flower it stays down', () => { const s = room({ solids: [ground(-60, 200, 0)], blooms: [{ x: 30, y: 0 }], spawns: [cup(0, { wake: 0 })] }); s.x = 30; run(s, 8); expect(s.enemies[0].alive).toBe(false); });
  it('a hollow hill of china calls every cup in the street, and booms', () => { const s = room({ solids: [ground(-60, 200, 0), { ...leaf(-2, 2, 2), see: 40 }], spawns: [cup(30), cup(-25), cup(60)] }); put(s, 0, 4); const said = run(s, 1); expect(said.filter(e => e.type === 'boom').map(e => e.i)).toEqual([1]); expect(said.find(e => e.type === 'clink')!.n).toBe(2); });
  it.each([4.2, 5.2, 6])('off a hopping one he gets up on an awning at %s', top => { const s = room({ solids: [ground(-60, 200, 0), leaf(18, 24, top)], spawns: [14, 16, 18, 20].map(x => cup(x, { range: 3 })) }); s.x = 8; expect(solve(s, { name: '', x: 20, y: top, done: q => q.grounded && q.y > top - 0.1 }, 160, 120)).not.toBeNull(); }, 240000);
  it('jumped at from 1.4 to 3.6 before it he is safe nearly always', () => {
    let bad = 0, n = 0; for (let d = 1.4; d < 3.65; d += 0.2) { let hurt = 0; for (let k = 0; k < 20; k++) { const s = room({ solids: [ground(-60, 200, 0)], spawns: [cup(20, { range: 3 })] }), r = rnd(k); s.x = 6; run(s, r() * 5); let hold = 0; for (let i = 0; i < 900 && s.x < 30 && s.hp === 3; i++) { const e = s.enemies[0], gap = e.x - s.x; if (s.grounded && e.alive && gap > 0 && gap < d && hold <= 0) hold = 36; step(s, { x: 1, jump: hold-- > 0, dash: false }); } if (s.hp < 3) hurt++; } n++; if (hurt > 6) bad++; } expect(bad / n).toBeLessThanOrEqual(0.25);
  }, 60000);
});

describe('sleeves', () => {
  const sl = (more: Partial<Spawn> = {}): Spawn => ({ kind: 'sleeve', x: 0, y: 0, range: 6, ...more }), hall = (spawns: Spawn[], more = {}, gentle = false) => room({ solids: [ground(-40, 60, 0), ground(-40, 60, 34, 20)], tide: { start: 9 }, spawns, ...more }, gentle);
  const hang = (s: State, x: number, y: number) => () => { Object.assign(s, { x, y, vx: 0, vy: 0, grounded: false }); return still; };
  it('reaches, stretches out, trembles for 1.6 s, goes home and rests', () => { const s = hall([sl()]), said = run(s, 4.8, hang(s, 7, 2)).filter(e => e.type !== 'splash'); expect(said.map(e => e.type).slice(0, 3)).toEqual(['sleeve', 'tremble-hand', 'tremble-hand'].slice(0, said.length)); expect(s.hp).toBe(3); const c = s.noon!.cuff![0]; expect(Math.hypot(c.x, c.y)).toBeLessThan(6 * CUFF.stretch + 0.1); });
  it('touched while it trembles it is a handshake, for good', () => { const s = hall([sl()]); run(s, 6, hang(s, 7, 2), q => q.noon!.cuff![0].still > 0); const c = s.noon!.cuff![0], said = run(s, 0.2, hang(s, c.x + 0.8, c.y - 0.5)); expect(said.some(e => e.type === 'warm' && e.i === 0)).toBe(true); expect([s.hp, c.warm]).toEqual([3, true]); run(s, 5, hang(s, 2, 1)); expect(s.hp).toBe(3); });
  it('touched while it reaches it pinches, and gives up for a while', () => { const s = hall([sl()]); run(s, 3, hang(s, 2.4, 1.2), q => q.hp < 3); expect(s.hp).toBe(2); expect(s.noon!.cuff![0].rest).toBeCloseTo(CUFF.sulk, 1); });
  it('in gentle mode, and after three pinches, it only pushes', () => { const g = hall([sl()], {}, true); run(g, 9, hang(g, 2.4, 1.2)); expect([g.hp, g.falls]).toEqual([3, 0]); const s = hall([sl()]); run(s, 40, hang(s, 2.4, 1.2)); expect(s.falls).toBe(1); expect(s.hp).toBe(3); });
  it('out of the sea it is only a coat, and beside a flower that is awake it is warm', () => { const dry = hall([sl()], { tide: { start: -3 } }); run(dry, 4, hang(dry, 2, 0.5)); expect(dry.noon!.cuff![0].on).toBe(false); expect(dry.hp).toBe(3); const s = hall([sl()], { blooms: [{ x: 5, y: 0 }] }); s.glow[0] = 1; s.blooms[0] = true; run(s, 4, hang(s, 2, 0.5)); expect(s.hp).toBe(3); });
  it('from the ceiling it goes by the same rule', () => { const s = hall([sl({ down: true, y: 13 })], { tide: { start: 40 } }); run(s, 4, hang(s, 4, 7), q => q.noon!.cuff![0].still > 0); expect(s.noon!.cuff![0].still).toBeGreaterThan(0); });
  it("a child's trembles from the first, never pinches, and opens the door that waits for it", () => {
    const s = hall([sl({ range: 2 })], { solids: [ground(-40, 60, 0), { kind: 'hatch', x: 3, y: 0, w: 0.6, h: 12, held: 0 }] }); s.x = -12; run(s, 2); expect(s.noon!.cuff![0].still).toBe(1); const past = clone(s); for (let i = 0; i < 1; i++) step(past, still);
    const [x, y] = cuffHome(sl({ range: 2 })); put(s, x - 1.4, y - 0.4); const said = run(s, 1, right); expect(said.map(e => e.type)).toContain('warm'); run(s, 0.3); expect(said.concat(run(s, 1, right)).some(e => e.type === 'door' && e.n === 1)).toBe(true); expect(s.hp).toBe(3);
  });
  /** Somebody who keeps his distance until it trembles, then goes to it; `lag` seconds late. */
  it.each([0.25, 0.35, 0.45])('somebody %s s late shakes two that face each other, nearly unhurt', lag => {
    let done = 0, hurt = 0; for (let k = 0; k < 16; k++) { const s = hall([sl({ x: 0 }), sl({ x: 9, y: 14, down: true })], { tide: { start: 40 }, solids: [ground(-40, 60, 0), ground(-40, 60, 34, 20)] }), see = late<{ x: number; y: number; still: number; warm: boolean; rest: number }[]>(lag); put(s, -9 - k * 0.13, 3); let i = 0;
      for (; i < 120 * 40 && s.noon!.cuff!.some(c => !c.warm); i++) { const v = see(s.noon!.cuff!.map(c => ({ ...c }))), at = v.findIndex(c => !c.warm), c = v[at] ?? v[0], root = at === 1 ? [9, 14] : [0, 0]; let x = root[0] - 5.8, y = root[1] ? 9.6 : 3; const near = v.find(q => !q.warm && !q.rest && !q.still && Math.hypot(q.x - s.x, q.y - s.y - 0.5) < 1.9); if (c.still > 0) { x = c.x; y = c.y - 0.5; } else if (near) { x = s.x + (Math.sign(s.x - near.x) || 1) * 3; y = s.y + (near.y < s.y + 0.5 ? 2 : -2); } const hp = s.hp; step(s, { x: Math.abs(x - s.x) > 0.2 ? Math.sign(x - s.x) : 0, jump: s.y < y && i % 30 < 15, dash: false } as Input); if (s.hp < hp) hurt++; if (s.hp < 2) s.hp = 3; } if (s.noon!.cuff!.every(c => c.warm)) done++; }
    expect(done).toBe(16); expect(hurt / 16).toBeLessThanOrEqual(0.7);
  }, 60000);
});

it('a copy of a state goes on exactly as the state does', () => {
  const s = room({ solids: [ground(-60, 200, 0)], tide: { start: 5 }, spawns: [{ kind: 'spoon', x: 6, y: 5, range: 1 }, { kind: 'brolly', x: 9, y: 4, range: 1 }, { kind: 'cup', x: 12, y: 0, range: 2 }, { kind: 'cup', x: 3, y: 0, range: 2, roams: true }, { kind: 'sleeve', x: 14, y: 0, range: 5 }, { kind: 'swing', x: 18, y: 8, range: 0 }, away] }); run(s, 1.3, right); const t = clone(s); run(s, 4, { x: 1, jump: true, dash: false }); run(t, 4, { x: 1, jump: true, dash: false }); s.events = t.events = []; expect(t).toEqual(s); expect(create().enemies.length).toBe(7);
});
