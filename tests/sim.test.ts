import { beforeEach, describe, expect, it } from 'vitest';
import { level, levels, useLevel } from '../src/level';
import { HERO, HILL, ROAM, carry, create, hillPhase, hillRise, hillThrow, step, type GameEvent, type Input, type State } from '../src/sim';
import type { LevelData, Solid, Spawn } from '../src/level';
import { solve } from '../tools/bot';

const run = (s: State, n: number, i: Partial<Input> = {}) => { const seen: string[] = []; for (let k = 0; k < n; k++) { step(s, { x: 0, jump: false, dash: false, ...i }); seen.push(...s.events.map(e => e.type)); } return seen; };
const put = (x: number, y: number) => Object.assign(create(), { x, y });
const peak = (hold: number) => { const s = create(); let m = 0; for (let k = 0; k < 120; k++) { step(s, { x: 0, jump: k < hold, dash: false }); m = Math.max(m, s.y); } return m; };

beforeEach(() => useLevel(0));

describe('movement', () => {
  it('jumps higher when the button is held', () => { expect(peak(60)).toBeGreaterThan(3); expect(peak(60)).toBeLessThan(4); expect(peak(6)).toBeLessThan(2); });
  it('still jumps just after leaving a ledge', () => { const s = put(29.9, 0); let n = 0; while (s.grounded && n++ < 60) step(s, { x: 1, jump: false, dash: false }); expect(run(s, 6, { x: 1, jump: true })).toContain('jump'); });
  it('dashes only once the Ember Dash is found', () => { const s = create(); expect(run(s, 5, { dash: true })).not.toContain('dash'); s.hasDash = true; run(s, 2); expect(run(s, 5, { dash: true })).toContain('dash'); });
});
describe('rules', () => {
  it('a fall costs a flame and returns to the last post', () => { const s = put(31.5, -1); run(s, 200); expect(s.hp).toBe(2); expect(s.x).toBe(level.start.x); });
  it('landing on a snuffer defeats it', () => { const s = put(55, 4); s.enemies[1].x = 55; s.enemies[1].vx = 0; expect(run(s, 60)).toContain('stomp'); expect(s.hp).toBe(3); });
  it('brambles stop a runner and yield to a dash', () => {
    const s = put(117.5, 5); s.hasDash = true; run(s, 60, { x: 1 }); expect(s.x).toBeLessThan(119); run(s, 1); expect(run(s, 20, { x: 1, dash: true })).toContain('burst');
  });
  it('crumbling shelves give way and grow back', () => { const s = put(139, 5.5); run(s, 100); expect(s.y).toBeLessThan(5); const i = level.solids.findIndex(o => o.kind === 'crumble'); run(s, 400); expect(s.crumble[i]).toBe(0); });
});

describe('new mechanics', () => {
  const lab = (o: Partial<typeof level>) => { const i = levels.length; levels.push({ ...levels.find(l => l.id === 'glasshouse')!, solids: [{ kind: 'ground', x: -30, y: -5, w: 60, h: 5 }], goal: { x: 28, y: 0 }, blooms: [], ...o }); useLevel(i); levels.pop(); };
  it('water: strokes lift, sinking is slow, and air runs out', () => {
    lab({ waters: [{ x: -20, y: 0, w: 40, h: 12 }] }); const s = put(0, 0); expect(run(s, 4, { jump: true })).toContain('stroke'); run(s, 20); expect(s.y).toBeGreaterThan(0.7);
    const seen = run(s, 1300); expect(seen).toContain('gasp'); expect(seen).toContain('hurt');
  });
  it('wind lifts a hero off the ground', () => { lab({ winds: [{ x: -3, y: 0, w: 6, h: 9, vy: 9 }] }); const s = put(0, 0); run(s, 100); expect(s.y).toBeGreaterThan(5); });
  it('gears carry their rider', () => {
    lab({ solids: [{ kind: 'gear', x: -1, y: 2, w: 2, h: 0.35, mx: 3, my: 3, period: 8, phase: 0.75 }] }); const s = put(0, -0.6); s.grounded = false; run(s, 20); const x = s.x; expect(s.ride).toBe(0); run(s, 120); expect(s.x).toBeGreaterThan(x + 1); expect(s.grounded).toBe(true);
  });
  it('shutters open under your feet', () => { lab({ solids: [{ kind: 'shutter', x: -2, y: 2, w: 4, h: 0.3, period: 2, on: 0.5 }] }); const s = put(0, 2.3); run(s, 60); expect(s.y).toBeCloseTo(2.3); run(s, 90); expect(s.y).toBeLessThan(2); });
});

/** A bare world 2 level: floor from -40 to 60 unless told otherwise. */
const floor = (x0: number, x1: number, top = 0, h = 3, o: Partial<Solid> = {}): Solid => ({ kind: 'ground', x: x0, y: top - h, w: x1 - x0, h, ...o });
const stage = (o: Partial<LevelData>) => {
  const none = { blooms: [], posts: [], motes: [], relics: [], drums: [], thorns: [], signs: [], waters: [], bubbles: [], winds: [], spawns: [], gates: undefined, boss: undefined, dash: null };
  const i = levels.length; levels.push({ ...levels.find(l => l.id === 'reef')!, ...none, id: 'lab', solids: [floor(-40, 60)], start: { x: -10, y: 0 }, goal: { x: 50, y: 0 }, floor: -12, ...o }); useLevel(i); levels.pop();
};
const walker = (x: number, y = 0, o: Partial<Spawn> = {}): Spawn => ({ kind: 'squint', x, y, range: 0, roams: true, ...o });
const all = (s: State, n: number, i: Partial<Input> = {}) => { const out: GameEvent[] = []; for (let k = 0; k < n; k++) { step(s, { x: 0, jump: false, dash: false, ...i }); out.push(...s.events); } return out; };

describe('sleepwalkers', () => {
  it('doze until the hero is near and roughly level', () => {
    stage({ spawns: [walker(10)] }); const s = put(-1.5, 0); expect(all(s, 240).some(e => e.type === 'stir')).toBe(false); expect(s.enemies[0]).toMatchObject({ x: 10, y: 0, roam: 0 });
    s.x = -0.5; expect(all(s, 1)).toContainEqual(expect.objectContaining({ type: 'stir', i: 0 })); expect(s.enemies[0].vx).toBe(-1);
    stage({ solids: [floor(-40, 60), floor(-3, 3, 3)], spawns: [walker(10)] }); const h = put(1, 3); all(h, 240); expect(h.enemies[0].roam).toBe(0);
  });
  it.each([['squint', 2.8], ['peep', 3.4]] as const)('%s starts up for 0.4 s, then walks to his side at %f, slower than he runs', (kind, v) => {
    stage({ spawns: [walker(10, 0, { kind })] }); const s = put(1, 0); all(s, Math.floor(ROAM.start * 120) - 1); expect(s.enemies[0].x).toBe(10);
    all(s, 121); expect(10 - s.enemies[0].x).toBeGreaterThan(v * 0.97); expect(10 - s.enemies[0].x).toBeLessThan(v * 1.03);
  });
  it('walk on past him instead of turning after him', () => { stage({ spawns: [walker(4)] }); const s = put(0, 0); all(s, 60); Object.assign(s, { x: 9 }); all(s, 360); expect(s.enemies[0].vx).toBe(-1); expect(s.enemies[0].x).toBeLessThan(-3); });
  it('turn at ledges, walls, pools and thorns', () => {
    const range = (o: Partial<LevelData>, x = 0) => { stage(o); const s = put(x, 0); s.enemies[0].roam = 1; let lo = 99, hi = -99, y = 0; for (let n = 0; n < 2400; n++) { s.x = x; s.y = 8; s.vy = 0; s.safe = 1; step(s, { x: 0, jump: false, dash: false }); lo = Math.min(lo, s.enemies[0].x); hi = Math.max(hi, s.enemies[0].x); y = Math.min(y, s.enemies[0].y); } expect(y).toBe(0); return [lo, hi]; };
    const inside = ([lo, hi]: number[], a: number, b: number) => { expect(lo).toBeGreaterThan(a); expect(lo).toBeLessThan(a + 0.5); expect(hi).toBeLessThan(b); expect(hi).toBeGreaterThan(b - 0.5); };
    inside(range({ solids: [floor(-6, 7)], spawns: [walker(2)] }), -6, 7);
    inside(range({ solids: [floor(-40, 60), floor(-5, -4, 2, 2), { kind: 'bramble', x: 5, y: 0, w: 1, h: 3 }], spawns: [walker(2)] }), -4, 5);
    inside(range({ solids: [floor(-40, -3), floor(2, 9), floor(14, 60)], gates: [{ x: -3, w: 5 }, { x: 9, w: 5 }], spawns: [walker(5)] }), 2, 9);
    inside(range({ thorns: [{ x: -5, y: 0, w: 1, h: 0.5 }, { x: 6, y: 0, w: 1, h: 0.5 }], spawns: [walker(2)] }), -4, 6);
    // What a flower opens, and what crumbles, is no floor to it; a wall that is only there by night is no wall.
    inside(range({ solids: [floor(-6, 7), { kind: 'leaf', x: 7, y: -0.3, w: 5, h: 0.3, wake: 0 }, { kind: 'crumble', x: -10, y: -0.5, w: 4, h: 0.5 }, floor(0, 1, 3, 3, { side: 1 })], blooms: [{ x: 30, y: 0 }], spawns: [walker(2)] }), -6, 7);
  });
  it('take low steps up and down, and stand still where there is no room', () => {
    stage({ solids: [floor(-40, 60), floor(-3, 3, 0.2, 1), floor(-2, 2, 0.4, 1)], spawns: [walker(8)] }); const s = put(-2.9, 0.4); s.safe = 9; s.enemies[0].roam = 1; let top = 0; for (let n = 0; n < 600; n++) { step(s, { x: 0, jump: false, dash: false }); top = Math.max(top, s.enemies[0].y); } expect(top).toBeCloseTo(0.4); expect(s.enemies[0].x).toBeLessThan(-5); expect(s.enemies[0].y).toBe(0);
    stage({ solids: [floor(-40, 60), floor(5, 5.6, 2, 2)], spawns: [walker(5.3, 2)] }); const t = put(0, 0); t.enemies[0].roam = 1; all(t, 300); expect(t.enemies[0]).toMatchObject({ x: 5.3, y: 2, vx: -1 });
  });
  it("'drops' floats down to a lower floor and walks on, but never into a pool or the void", () => {
    stage({ solids: [floor(-9, 4), floor(4, 14, 5, 8)], spawns: [walker(8, 5, { roams: 'drops' })] }); const s = put(-1, 0); let y = 5; expect(all(s, 1).map(e => e.type)).toContain('stir'); s.safe = 99;
    for (let n = 0; n < 520; n++) { step(s, { x: 0, jump: false, dash: false }); const e = s.enemies[0]; expect(y - e.y).toBeLessThanOrEqual(ROAM.fall / 120 + 1e-9); y = e.y; } expect(y).toBe(0); expect(s.enemies[0].x).toBeLessThan(2);
    for (let n = 0; n < 2400; n++) { step(s, { x: 0, jump: false, dash: false }); expect(s.enemies[0].y).toBe(0); expect(s.enemies[0].x).toBeGreaterThan(-9); }
  });
  it('one put to sleep in the air still comes down', () => { stage({ solids: [floor(-9, 4), floor(4, 14, 5, 8)], blooms: [{ x: -5, y: 0 }], spawns: [walker(5, 5, { roams: 'drops', wake: 0 })] }); const s = put(0, 0); s.safe = 0; while (s.enemies[0].y > 4) all(s, 1); s.x = -5; all(s, 1); expect(s.enemies[0].alive).toBe(false); const x = s.enemies[0].x; all(s, 240); expect(s.enemies[0]).toMatchObject({ x, y: 0 }); });
  it('fall asleep with their flower, dozing or walking, and stay so', () => {
    stage({ blooms: [{ x: 0, y: 0 }], spawns: [walker(5, 0, { wake: 0 }), walker(30, 0, { wake: 0 })] }); const s = put(-4, 0); all(s, 120); expect(s.enemies[0].x).toBeLessThan(4.9); s.x = 0; const e = all(s, 1); expect(e.filter(k => k.type === 'stomp').map(k => k.n)).toEqual([undefined, undefined]);
    const x = s.enemies[0].x; all(s, 240); expect(s.enemies.map(k => k.alive)).toEqual([false, false]); expect(s.enemies[0].x).toBe(x);
  });
  it('go home when he comes back to a post, and leave him alone at first', () => {
    stage({ start: { x: 0, y: 0 }, spawns: [walker(8), walker(-6)] }); const s = put(0, 0); s.enemies[1].alive = false; all(s, 150); expect(s.enemies[0].x).toBeLessThan(6); s.y = -20; s.x = 59.9; all(s, 1); expect(s.x).toBe(0);
    expect(s.enemies[0]).toMatchObject({ x: 8, roam: 0 }); expect(s.enemies[1].alive).toBe(false); all(s, 170); expect(s.enemies[0].roam).toBe(0); all(s, 20); expect(s.enemies[0].roam).toBeGreaterThan(0);
  });
  it('go home when he is far away, never in sight', () => {
    stage({ spawns: [walker(8)] }); const s = put(0, 0); all(s, 240); const x = s.enemies[0].x; s.x = 25; all(s, 1); expect(Math.abs(s.enemies[0].x - x)).toBeLessThan(0.1); s.x = 34; all(s, 1); expect(s.enemies[0]).toMatchObject({ x: 8, roam: 0 });
  });
  it('gentle mode carries him on, and they start again', () => { stage({ posts: [{ x: 4, y: 0 }], spawns: [walker(14)] }); const s = put(4.5, 0); s.gentle = true; s.post = -1; s.enemies[0].roam = 2; s.enemies[0].x = 9; carry(s); expect(s.enemies[0]).toMatchObject({ x: 14, roam: 0 }); });
  it('the test player gets past three of them unhurt', () => {
    stage({ solids: [floor(-40, 14), floor(17, 60)], spawns: [walker(8), walker(12, 0, { kind: 'peep' }), walker(26)], start: { x: 0, y: 0 } });
    const r = solve(create(), { name: 'over there', x: 34, y: 0, done: s => s.grounded && s.x > 34 }, 200, 200); expect(r).not.toBeNull(); expect(r!.state.hp).toBe(3); expect(r!.state.enemies.filter(e => e.roam > 0).length).toBe(3);
  }, 60000);
});

describe('bounces in a row', () => {
  /** Drops the hero on creature after creature, `rest` steps on the ground between them. */
  const hop = (s: State) => { for (const [i, e] of s.enemies.entries()) if (e.alive) { Object.assign(s, { x: e.x, y: e.y + 1.5, vy: -1, vx: 0, grounded: false, dashT: 0 }); return all(s, 40).filter(k => k.type === 'stomp' && k.i === i); } return []; };
  const four = () => stage({ spawns: [0, 6, 12, 18, 24].map(x => ({ kind: 'drifter', x, y: 6, range: 0 })) });
  it('are counted from one', () => { four(); const s = put(0, 9); expect([hop(s), hop(s), hop(s), hop(s)].map(e => e.map(k => k.n))).toEqual([[1], [2], [3], [4]]); });
  it('landing ends the row, and so does being hurt', () => { four(); const s = put(0, 9); hop(s); expect(s.chain).toBe(1); all(s, 240); expect(s.grounded).toBe(true); expect(s.chain).toBe(0); expect(hop(s)[0].n).toBe(1); Object.assign(s, { x: 12, y: s.enemies[2].y - 0.5, vy: 0, safe: 0 }); expect(all(s, 2).map(e => e.type)).toContain('hurt'); expect(s.chain).toBe(0); });
  it('a dash through one is not counted and does not end the row', () => { four(); const s = put(0, 9); s.hasDash = true; hop(s); Object.assign(s, { x: 4.6, y: 6, vx: 0, vy: 0, face: 1, canDash: true, dashCool: 0 }); const e = all(s, 12, { dash: true, x: 1 }).filter(k => k.type === 'stomp'); expect(e).toHaveLength(1); expect(e[0].n).toBeUndefined(); expect(hop(s)[0].n).toBe(2); });
  it('two creatures in one place: the bounce off one is not hurt by the other', () => { stage({ spawns: [walker(5), walker(5.3)] }); const s = put(5.1, 2.5); s.grounded = false; const e = all(s, 60).map(k => k.type); expect(e).toContain('stomp'); expect(s.hp).toBe(3); });
});

describe('hills that breathe', () => {
  /** A hill from -6 to 6 with firm ground at both ends, as in world 1. */
  const back: Solid = { kind: 'hill', x: -6, y: -9, w: 12, h: 9, my: 2, period: 4, phase: 0 };
  const down = (o: Partial<LevelData> = {}, h: Partial<Solid> = {}) => { stage({ solids: [floor(-40, -6), { ...back, ...h }, floor(6, 60)], world: undefined, floor: -30, ...o }); return level.solids.find(k => k.kind === 'hill')!; };
  const top = (o: Solid, t: number) => o.y + o.h + hillRise(o, t);
  const on = (t: number, x = 0) => { const i = level.solids.findIndex(k => k.kind === 'hill'); return Object.assign(create(), { t, x, y: top(level.solids[i], t), ride: i, hill: i }); };
  /** Highest point above the hill's lowest of a jump at time t. */
  const leap = (t: number) => { const s = on(t); all(s, 1); let m = 0; const e: GameEvent[] = []; for (let n = 0; n < 170; n++) { step(s, { x: 0, jump: n < 70, dash: false }); e.push(...s.events); m = Math.max(m, s.y); if (n > 20 && s.grounded) break; } return { m, thrown: e.find(k => k.type === 'thrown') }; };
  it('rise, sink and pause without a jolt', () => {
    const o = down(); let v = 0; for (let t = 0; t < 8; t += 1 / 120) { const a = (hillRise(o, t + 1 / 120) - hillRise(o, t)) * 120; expect(Math.abs(a - v), `${t}`).toBeLessThan(0.12); v = a; expect(hillRise(o, t)).toBeGreaterThanOrEqual(0); expect(hillRise(o, t)).toBeLessThanOrEqual(2); }
    expect(hillRise(o, 4 * HILL.in)).toBeCloseTo(2); expect(hillRise(o, 3.9)).toBe(0); expect(hillPhase(o, 5)).toBeCloseTo(0.25);
  });
  it('carry whoever stands, walks or dashes on them, exactly on their backs and unhurt', () => {
    for (const x of [0, 1, -1]) for (let t = 0; t < 4; t += 0.25) { const o = down(), s = on(t); s.hasDash = true; for (let n = 0; n < 600; n++) { step(s, { x: x && (Math.floor(n / 40) % 2 ? x : -x), jump: false, dash: x !== 0 && n % 90 < 5 }); s.x = Math.max(-5, Math.min(5, s.x)); expect(s.y).toBeCloseTo(top(o, s.t), 9); expect(s.grounded).toBe(true); expect(s.events.some(e => e.type === 'land' || e.type === 'thrown')).toBe(false); } expect(s.hp).toBe(3); }
  });
  it('take along a hero who has only his toes on them', () => { down(); const s = Object.assign(create(), { x: -6.3, y: 0 }); all(s, 200); expect(s.y).toBeGreaterThan(1.8); expect(s.x).toBe(-6.3); });
  it('throw a jumper who leaves while they rise, and only then', () => {
    down(); const plain = leap(3.8); expect(plain.thrown).toBeUndefined(); expect(plain.m).toBeLessThan(3.5); const big = leap(1); expect(big.thrown).toMatchObject({ i: 1, n: 1 }); expect(big.m).toBeGreaterThan(6.4); expect(big.m).toBeLessThan(6.9);
    let good = 0, any = 0, most = 0; for (let t = 0; t < 4; t += 0.05) { const r = leap(t); if (r.m > 5.7) good += 0.05; if (r.thrown) any += 0.05; else most = Math.max(most, r.m); } expect(good).toBeGreaterThan(1.4); expect(any).toBeGreaterThan(1.8); expect(most).toBeLessThan(5.5);
  });
  it('still throw just after he has run off the edge, and nobody who has stepped onto firm ground', () => {
    down({ solids: [{ ...back }] }); const s = on(0.7, 5.9); let n = 0; while (s.grounded && n++ < 90) step(s, { x: 1, jump: false, dash: false }); expect(all(s, 6, { x: 1, jump: true }).map(e => e.type)).toContain('thrown');
    down(); const q = Object.assign(create(), { t: 0.9, x: 7, y: 0 }); all(q, 2); expect(all(q, 3, { jump: true }).map(e => e.type)).toEqual(['jump']);
  });
  it('are walls at the side, but lift whoever just misses the top', () => {
    down({ solids: [{ ...back, my: 0 }] }); const at = (y: number) => { const s = Object.assign(create(), { x: -6.6, y, vx: 6, vy: -2, grounded: false }); all(s, 60, { x: 1 }); return s; };
    expect(at(-0.6).y).toBeCloseTo(0, 5); expect(at(-0.6).x).toBeGreaterThan(-6); expect(at(-1.6).y).toBeLessThan(-3); expect(at(-1.6).x).toBeLessThan(-6.3);
    const s = Object.assign(create(), { x: -6.6, y: -0.6, vx: 6, vy: -2, grounded: false }); let y = s.y; for (let n = 0; n < 40; n++) { step(s, { x: 1, jump: false, dash: false }); expect(Math.abs(s.y - y)).toBeLessThan(0.1); y = s.y; }
  });
  it('stop a jump at a ceiling, however hard they throw', () => { down({ solids: [floor(-40, 60, -8), { ...back }, floor(-6, 6, 7, 1)] }); for (let t = 0; t < 4; t += 0.2) { const s = on(t); all(s, 1); for (let n = 0; n < 200; n++) { step(s, { x: 0, jump: n < 80, dash: false }); expect(s.y + HERO.h).toBeLessThanOrEqual(6 + 1e-9); expect(s.x).toBe(0); } expect(s.hp).toBe(3); } });
  it('carry their flowers, posts, walkers and sleepers', () => {
    const o = down({ blooms: [{ x: -4, y: 0 }], posts: [{ x: 4, y: 0 }], spawns: [walker(2, 0, { kind: 'snuffer' }), { kind: 'snuffer', x: -1, y: 0, range: 1 }], start: { x: -30, y: 0 } });
    const s = put(-30, 0); for (let n = 0; n < 480; n++) { step(s, { x: 0, jump: false, dash: false }); expect(s.enemies[0].y).toBeCloseTo(top(o, s.t), 9); } s.x = -20; s.safe = 99; for (let n = 0; n < 240; n++) { step(s, { x: 0, jump: false, dash: false }); s.x = -20; expect(s.enemies[1].y).toBeCloseTo(top(o, s.t), 9); }
    s.enemies[0].roam = 1; for (let n = 0; n < 2000; n++) { step(s, { x: 0, jump: false, dash: false }); s.x = -20; const e = s.enemies[0]; expect(e.y).toBeCloseTo(Math.abs(e.x) < 6.2 && e.y > 0.001 ? top(o, s.t) : 0, 1); }
    const q = Object.assign(create(), { t: 1.8, x: 4, y: 2 }); q.enemies.forEach(e => { e.alive = false; }); all(q, 1); expect(q.post).toBe(0); expect(q.blooms[0]).toBe(false); q.x = -4; all(q, 1); expect(q.blooms[0]).toBe(true);
    Object.assign(q, { x: 0, y: -31, t: 5 }); all(q, 1); expect(q.x).toBe(4); expect(q.y).toBeCloseTo(top(o, q.t), 9); all(q, 300); expect(q.y).toBeCloseTo(top(o, q.t), 9); expect(q.grounded).toBe(true);
  });
  it('say when they breathe in and out, but only near the hero', () => { down(); const s = put(-10, 0); expect(all(s, 960).filter(e => /hale/.test(e.type)).map(e => [e.type, e.i])).toEqual([['exhale', 1], ['inhale', 1], ['exhale', 1], ['inhale', 1]]); Object.assign(s, { x: -30 }); expect(all(s, 960).some(e => /hale/.test(e.type))).toBe(false); });
  it('the throw fades in and out', () => { const o = down(); expect(hillThrow(o, 0.18)).toBeCloseTo(0.5, 1); expect(hillThrow(o, 1)).toBe(1); expect(hillThrow(o, 4 * HILL.in + 0.05)).toBeGreaterThan(0.1); expect(hillThrow(o, 2.2)).toBe(0); });
});
