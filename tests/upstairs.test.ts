import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { levels, useLevel } from '../src/level';
import { UP } from '../src/levels/upstairs';
import { clone, create, step, type State } from '../src/sim';
import { AUNT, PIN, lies, pillowY, wallBy } from '../src/sim-aunt';
import { checkLevel } from './check';
import { checkNight } from './night-check';
import { ground, put, right, room, run, still } from './night-lab';
import { play, type Person } from './upstairs-player';

vi.setConfig({ testTimeout: 240000 }); // whole levels are played here, and the machine may be busy
checkNight('upstairs'); checkLevel('upstairs');

const den = (more: object = {}, gentle = false) => { const s = room({ solids: [ground(-40, 40, 0), ground(40, 44, 9)], start: { x: 0, y: 0 }, aunt: { x0: -40, x1: 60 }, ...more }, gentle); s.noon!.aunt!.asked = true; run(s, 0.3); s.noon!.aunt!.t = 0; s.noon!.aunt!.p = []; return s; };
const pillows = (s: State) => s.noon!.aunt!.p, stamp = (s: State) => { put(s, s.x, s.y + 1.2); const e = run(s, 1.2, still, q => q.events.some(v => v.type === 'land')); return e; };
const lay = (s: State, x: number, y = 0) => { const p = { x, y, vx: 0, t: 99, kept: false }; pillows(s).push(p); return p; };

describe('Aunt Wakeful', () => {
  it('throws at a landing, where it was; it hangs in sight, falls, and then lies there', () => {
    const s = den(); run(s, 1.3); stamp(s); expect(pillows(s)).toHaveLength(1); const p = pillows(s)[0], x = s.x; expect(Math.abs(p.x - x)).toBeLessThan(0.1); expect(pillowY(s, p)).toBeCloseTo(AUNT.from, 0);
    put(s, x - 4, 0); s.noon!.aunt!.t = 0; const e = run(s, 1.5); expect(e.filter(q => q.type === 'pillow').map(q => q.n)).toEqual([0, 1]); expect(lies(s, p)).toBe(true); expect(s.hp).toBe(3);
  });
  it('never two within 1.2 s, and when it is quiet one every six', () => {
    const s = den(), t: number[] = []; for (let n = 0; n < 120 * 20; n++) { step(s, { x: n % 960 < 480 ? 1 : -1, jump: n % 60 < 20, dash: false }); s.hp = 3; for (const e of s.events) if (e.type === 'aim') t.push(n / 120); } expect(t.length).toBeGreaterThan(6); t.slice(1).forEach((v, i) => expect(v - t[i]).toBeGreaterThan(AUNT.soon - 0.02));
    const q = den(); let many = 0; for (let n = 0; n < 120 * 20; n++) { step(q, still); many += q.events.filter(e => e.type === 'aim').length; } expect(many).toBeGreaterThanOrEqual(3); expect(many).toBeLessThanOrEqual(4);
  });
  it('does not hear a dash, nor feet on a pillow', () => {
    const s = den(); run(s, 2); let e = run(s, 1, (_, n) => ({ x: 1, jump: false, dash: n === 2 })); expect(e.some(q => q.type === 'aim')).toBe(false);
    lay(s, s.x); put(s, s.x, 4); e = run(s, 1.5); expect(e.some(q => q.type === 'puff')).toBe(true); expect(e.some(q => q.type === 'aim')).toBe(false); expect(s.y).toBeCloseTo(AUNT.high, 1); expect(s.grounded).toBe(true);
  });
  it('a pillow is a floor from above; from the side he walks through it, and a dash slides it on until a wall stops it', () => {
    const s = den(), p = lay(s, 4); run(s, 1, right); expect(s.x).toBeGreaterThan(5); expect(p.x).toBe(4);
    put(s, 1.6, 0); const e = run(s, 1.2, (_, n) => ({ x: n < 3 ? 1 : 0, jump: false, dash: n === 2 })); expect(e.some(q => q.type === 'push')).toBe(true); expect(p.x).toBeGreaterThan(6.5); expect(p.x).toBeLessThan(9);
    p.x = 36; put(s, 33.6, 0); run(s, 1.2, (_, n) => ({ x: n < 3 ? 1 : 0, jump: false, dash: n === 2 })); expect(p.x).toBeCloseTo(40 - AUNT.wide / 2, 1);
  });
  it('from one he gets up a wall of 4.0 to 4.6, from the ground he does not', () => {
    for (const h of [4, 4.2, 4.4, 4.6]) { const go = (on: boolean) => { const s = room({ solids: [ground(-20, 6, 0), ground(6, 20, h)], start: { x: 4, y: 0 }, aunt: { x0: -40, x1: -30 } }); if (on) lay(s, 6 - AUNT.wide / 2); put(s, 4.6, on ? 1.7 : 0); run(s, 0.3); run(s, 1.4, (_, n) => ({ x: 1, jump: n < 50, dash: false })); return s.y; }; expect(go(true), `${h}`).toBeCloseTo(h, 1); expect(go(false), `${h}`).toBeLessThan(h - 0.3); }
  });
  it('four at most lie about', () => { const s = den(); for (let n = 0; n < 120 * 40; n++) { step(s, { x: Math.sin(n / 300), jump: n % 70 < 20, dash: false }); s.hp = 3; expect(pillows(s).length).toBeLessThanOrEqual(AUNT.most); } });
  it('whoever it falls on is bruised once; whoever steps aside is not; gentle mode gives him longer', () => {
    const s = den(); run(s, 1.4); stamp(s); run(s, 2); expect(s.hp).toBe(2);
    const time = (gentle: boolean) => { const q = den({}, gentle); run(q, 1.4); stamp(q); let n = 0; while (!lies(q, pillows(q)[0]) && n < 600) { step(q, { x: 1, jump: false, dash: false }); n++; } expect(q.hp).toBe(q.gentle ? q.hp : 3); return n / 120; }; expect(time(true) - time(false)).toBeCloseTo(AUNT.slow - AUNT.aim, 1);
  });
  it('is quiet near a post, and while he is in the sea', () => {
    const s = den({ posts: [{ x: 0, y: 0 }] }); let e = run(s, 14, (_, n) => ({ x: 0, jump: n % 90 < 20, dash: false })); expect(e.some(q => q.type === 'aim')).toBe(false);
    const w = den({ waters: [{ x: -30, y: -1, w: 60, h: 9 }], calm: true }); e = run(w, 14, (_, n) => ({ x: 0, jump: n % 90 < 20, dash: false })); expect(e.some(q => q.type === 'aim')).toBe(false);
  });
  it('drops pincushions ahead of him between two places: slow enough to see, never two at once too many, and only a dash or a pillow puts one out', () => {
    const pinned = (gentle = false) => den({ pillows: { lie: [], pins: [-10, 40, 3] } }, gentle), pins = (s: State) => s.noon!.aunt!.pins;
    const s = pinned(); let n = 0; while (!pins(s).length && n++ < 120 * 6) step(s, still); expect(n).toBeLessThan(120 * 6); expect(pins(s)[0].x - s.x).toBeGreaterThan(3); let fall = 0; while (pins(s)[0].vy < 0 && fall < 600) { step(s, still); fall++; } expect(fall / 120).toBeGreaterThan(0.7);
    const near = (over: (q: State) => void) => { const q = pinned(); let k = 0; while ((!pins(q).length || pins(q)[0].vy < 0) && k++ < 1500) step(q, still); q.hp = 3; q.safe = 0; q.noon!.aunt!.p = []; const p = pins(q)[0]; q.x = p.x - 0.2; q.y = p.y; over(q); step(q, still); return q; };
    expect(near(() => {}).hp).toBe(2); expect(near(q => { q.y += 0.6; q.vy = -5; q.grounded = false; }).hp).toBe(2); const d = near(q => { q.dashT = 0.1; q.dashDir = 1; }); expect(d.hp).toBe(3); expect(pins(d)[0].out).toBeGreaterThan(0);
    for (let k = 0; k < 120 * 30; k++) { step(s, still); s.hp = 3; expect(pins(s).filter(p => !p.out).length).toBeLessThanOrEqual(PIN.most); }
  });
  it('who stands at a wall for twenty seconds gets one beside it', () => {
    const s = room({ solids: [ground(-20, 6, 0), ground(6, 20, 4.6)], start: { x: 0, y: 0 }, aunt: { x0: -40, x1: 40 } }); s.noon!.aunt!.asked = true; let at = 0; for (let n = 0; n < 120 * 26 && !at; n++) { step(s, still); s.hp = 3; s.noon!.aunt!.p = pillows(s).filter(p => Math.abs(p.x - 4.8) < 0.1); if (pillows(s).some(p => Math.abs(p.x - 4.8) < 0.1)) at = Math.max(at, n / 120); } expect(at).toBeGreaterThan(18); expect(at).toBeLessThan(23);
  });
});

const index = levels.findIndex(l => l.id === 'upstairs'), L = levels[index];
describe('The Sea Upstairs', () => {
  beforeEach(() => useLevel(index));
  it('has what the plan asks for', () => {
    expect(L.posts).toHaveLength(4); expect(L.blooms).toHaveLength(8); expect(L.relics).toHaveLength(3); expect(L.spawns.map(w => w.kind).sort()).toEqual([...Array(4).fill('bolster'), 'cup']); expect(L.pillows!.pins![1]).toBeGreaterThan(L.pillows!.pins![0] + 50); for (const s of L.signs) expect(s.text.length).toBeLessThanOrEqual(70);
  });
  it('nobody stands in his way right after a post', () => { for (const p of [L.start, ...L.posts]) for (const w of L.spawns) expect(Math.abs(w.x - p.x) - (w.range ?? 0) > 2 || Math.abs(w.y - p.y) > 2, `${JSON.stringify(w)} at ${JSON.stringify(p)}`).toBe(true); });
  /** The six walls that need her. */
  const walls = () => L.solids.filter(o => o.kind === 'ground').map(o => { const top = o.y + o.h, before = L.solids.find(q => q.kind === 'ground' && Math.abs(q.x + q.w - o.x) < 0.01); return { x: o.x, floor: before ? before.y + before.h : -99, top }; }).filter(w => w.top - w.floor > 3.4 && w.top - w.floor < 5.4);
  it('six walls are too high for him, each lower than from a pillow', () => { const all = walls(); expect(all.map(w => w.x)).toEqual([39, 88, 128, 138, 148, 198]); for (const w of all) { expect(w.top - w.floor).toBeGreaterThanOrEqual(4); expect(w.top - w.floor).toBeLessThanOrEqual(4.61); } });
  it('24 of 24 get over each of them, at each pace, and nobody waits longer than 25 s', () => {
    const fails: string[] = []; for (const w of walls()) for (const late of [0.25, 0.35, 0.45]) for (let k = 0; k < 8; k++) for (const dash of [true, false]) {
      const s = create(); Object.assign(s, { x: w.x - 6 + (k / 8) * 5, y: w.floor, post: L.posts.filter(p => p.x < w.x).length - 1 }); s.noon!.aunt!.asked = true; s.enemies.forEach(e => { e.alive = false; }); const r = play({ late, seed: k + 20, dash }, 30, s, q => q.grounded && q.y > w.top - 0.05); if (!(r.s.y > w.top - 0.05) || r.s.t > 25) fails.push(`${w.x} late ${late} ${k} dash ${dash}: x ${r.s.x.toFixed(1)} y ${r.s.y.toFixed(1)} t ${r.s.t.toFixed(1)}`);
    } expect(fails).toEqual([]);
  });
  const crowd = (p: Partial<Person>, n = 6) => Array.from({ length: n }, (_, k) => play({ late: 0.25, seed: k + 3, dash: k % 2 === 1, ...p }, 260)), told: string[] = [];
  const all = (p: Partial<Person>, secs: number, n = 6) => { const r = crowd(p, n); told.push(`${JSON.stringify(p)}: ${r.map(q => `${q.t.toFixed(0)}s/${q.hurt}`).join(' ')}, held ${Math.max(...r.map(q => q.held)).toFixed(0)}`); r.forEach((q, k) => { expect(q.won, `${JSON.stringify(p)} ${k}: x ${q.s.x.toFixed(1)}, y ${q.s.y.toFixed(1)}`).toBe(true); expect(q.t).toBeLessThan(secs); expect(q.held).toBeLessThan(25); }); return r; };
  for (const late of [0.25, 0.35, 0.45]) it(`six people who react ${late} s late all get through`, () => { all({ late }, 150); });
  it('so do those who never dash, the timid, the late, the greedy, and gentle mode', () => {
    all({ dash: false, late: 0.35 }, 170); all({ timid: true, dash: false, late: 0.45 }, 250); all({ late: 0.6 }, 170); all({ gentle: true, late: 0.45 }, 170); for (const r of all({ greedy: true, dash: true }, 200)) expect(r.s.relics.filter(Boolean).length, `x ${r.s.x}`).toBeGreaterThanOrEqual(2); mkdirSync('/tmp/world3', { recursive: true }); writeFileSync('/tmp/world3/upstairs-people.txt', told.join('\n'));
  });
  it('from every post with one light left, in both modes', () => { for (const gentle of [false, true]) for (let post = 0; post < 4; post++) for (let k = 0; k < 4; k++) { const r = play({ late: 0.35, seed: k, dash: k % 2 === 0, post, gentle, low: true }, 200); expect(r.won, `post ${post}, ${k}, gentle ${gentle}: x ${r.s.x.toFixed(1)}`).toBe(true); } });
  it('holding right alone does not get him over the first wall', () => { const s = create(); run(s, 40, right); expect(s.x).toBeLessThan(39.5); });
  it('the sea keeps nobody: from every place in it, in every pillar and at every moment, he comes out and gets to the bell', () => {
    const fails: string[] = []; for (const [n, w] of L.waters.entries()) for (const [k, u] of [0.1, 0.5, 0.9].entries()) for (const v of [0.15, 0.85]) {
      const s = create(), x = w.x + w.w * u; if (x > 248 || x < -13) continue; Object.assign(s, { x, y: w.y + w.h * v, post: L.posts.filter(p => p.x < x).length - 1, grounded: false }); s.noon!.aunt!.asked = true; if (w.wake !== undefined) s.glow[w.wake] = k * 4; const r = play({ late: 0.35, seed: k, dash: k === 1 }, 200, s); if (!r.won) fails.push(`water ${n} at ${x.toFixed(1)}, ${v}: x ${r.s.x.toFixed(1)} y ${r.s.y.toFixed(1)}`);
    } expect(fails).toEqual([]);
  });
  it('hands off he falls out of the sea by himself, unhurt; out of a pillar he only has to walk', () => { for (const w of L.waters) { const x = w.x + w.w / 2; if (x > 245 || x < -13) continue; const s = create(); s.enemies.forEach(e => { e.alive = false; }); Object.assign(s, { x, y: w.y + 3, post: 1, grounded: false }); run(s, 14, q => (w.wake === undefined && !q.blooms.some(Boolean) ? still : right), q => q.grounded && !q.wet); expect(s.grounded && !s.wet, `from ${x} to ${s.x.toFixed(1)}, ${s.y.toFixed(1)}`).toBe(true); expect(s.hp).toBe(3); } });
  it('he may stand still for ten seconds anywhere and still get there', () => { const fails: string[] = []; for (let x = 2; x < 236; x += 12) { const y = Math.max(...L.solids.filter(o => o.kind === 'ground' && x > o.x + 0.3 && x < o.x + o.w - 0.3).map(o => o.y + o.h), -99); if (y < -9) continue; const s = create(); Object.assign(s, { x, y, post: L.posts.filter(p => p.x < x).length - 1 }); run(s, 10); const r = play({ late: 0.35, seed: x, dash: x % 24 === 2 }, 200, s); if (!r.won) fails.push(`${x}: stuck at ${r.s.x.toFixed(1)}`); } expect(fails).toEqual([]); });
  it('the last flower brings her down on her heap and she sleeps; nobody passes it by, and nothing is thrown any more', () => {
    for (const jump of [false, true]) { const s = create(), f = L.blooms[UP.last]; Object.assign(s, { x: f.x - 5, y: f.y, post: 3 }); const e = run(s, 7, (_, n) => ({ x: s.x < f.x + 3 ? 1 : 0, jump: jump && s.x > f.x - 3.2 && n % 200 < 60, dash: jump && Math.abs(s.x - f.x + 1) < 0.2 })); const types = e.map(q => q.type); expect(s.blooms[UP.last], `jump ${jump}`).toBe(true); expect(types.filter(t => t === 'aunt-sleeps')).toHaveLength(1); const after = clone(s); expect(run(after, 12, (_, n) => ({ x: 0, jump: n % 80 < 20, dash: false })).some(q => q.type === 'aim')).toBe(false); }
  });
  it('she always has something to stand on: `wallBy` sees each wall from where he comes', () => { for (const w of walls()) { const s = create(); Object.assign(s, { x: w.x - 4, y: w.floor }); expect(wallBy(s)).toBe(w.x); } });
  it('the recorded run still ends unhurt, with every flower and Old Flame', () => { const s = create(); for (const [a, n] of JSON.parse(readFileSync('tools/run-upstairs.json', 'utf8')).inputs as [number, number][]) for (let k = 0; k < n; k++) step(s, { x: (a % 3) - 1, jump: a % 6 >= 3, dash: a >= 6 }); expect(s.won).toBe(true); expect(s.hp).toBe(3); expect([...s.relics, ...s.blooms].every(Boolean)).toBe(true); });
});
