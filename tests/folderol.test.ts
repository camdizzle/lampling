import { beforeAll, describe, expect, it } from 'vitest';
import { addLevels, levels, useLevel } from '../src/level';
import { FOLDEROL, clone, create, isGone, step, type FolderolMode, type State } from '../src/sim';
import { newFolderol, pulled, railed, sways } from '../src/sim-folderol';
import { ROOM, WIDE, fight, type Person } from './folderol-player';

const F = FOLDEROL, still = { x: 0, jump: false, dash: false }, { x0, x1, y } = ROOM.boss!, mid = (x0 + x1) / 2, heap = ROOM.solids.findIndex(o => o.pulled);
beforeAll(() => { addLevels([ROOM]); useLevel(levels.indexOf(ROOM)); });
/** In her room, with so many nights left. */
const room = (x = x0 + 4, hp = 3, gentle = false, up = 0) => { const s = create(gentle); Object.assign(s, { x, y: y + up, post: 0, grounded: true }); s.folderol = newFolderol(hp); return s; };
const run = (s: State, n: number, inp = still) => { const got: string[] = []; for (let i = 0; i < n; i++) { step(s, inp); got.push(...s.events.map(e => e.type)); } return got; };
const until = (s: State, ok: () => boolean, inp = still, most = 4000) => { let n = 0; while (!ok()) { step(s, inp); if (++n > most) throw new Error('it never came to that'); } return s; };
/** She does `mode` with so many nights left, at the left or right end; he is out of her way and whole. */
const when = (mode: FolderolMode, hp = 3, dir = -1, x = mid, up = 0) => { const s = room(x, hp); s.folderol!.mode = hp === 1 ? 'climb' : 'run'; Object.assign(s.folderol!, { dir, x: mid, t: hp === 1 ? 9 : 0 }); return until(s, () => { Object.assign(s, { x: x0 - 3, y, safe: 0, hp: 3 }); return s.folderol!.mode === mode && s.folderol!.dir === dir; }); };

describe('Miss Folderol', () => {
  it('sees him when he is in the room, not before, takes fright, and runs', () => {
    const s = room(x0 - 3); run(s, 600); expect(s.folderol!.mode).toBe('sleep'); s.x = x0 + 3.2; expect(run(s, 2)).toContain('folderol-wake'); expect(run(s, 200)).toContain('folderol-run'); expect(s.folderol!.dir).toBe(-1);
  });
  it('holds him in the room until she is content', () => { const s = room(); until(s, () => s.folderol!.mode === 'run'); for (const x of [-1, 1]) for (let n = 0; n < 400; n++) { step(s, { x, jump: false, dash: n % 40 === 0 }); s.hp = 3; expect(s.x).toBeGreaterThanOrEqual(x0 + 0.5); expect(s.x).toBeLessThanOrEqual(x1 - 0.5); } });
  it('bruises from the side she runs to, never from behind, never on a shelf, and on top he bounces', () => {
    const hit = (dx: number, up: number, vy = 0, hp = 3) => { const s = when('run', hp, 1); until(s, () => { s.x = x0 - 3; return s.folderol!.v > 5; }); Object.assign(s, { x: s.folderol!.x + dx, y: s.folderol!.y + up, vx: 0, vy, grounded: !vy, safe: 0, hp: 3 }); step(s, still); return s; };
    expect(hit(1.3, 0).hp).toBe(2); expect(hit(-0.8, 0).hp).toBe(3); expect(hit(1.3, 2.5).hp).toBe(3); const up = hit(0.4, 2, -5); expect(up.hp).toBe(3); expect(up.vy).toBeGreaterThan(10); expect(up.events.map(e => e.type)).toContain('spring');
    const s = room(x0 + 4.6, 3, false, 2.5); s.folderol!.mode = 'run'; run(s, 120 * 25); expect(s.hp).toBe(3); // a shelf is safe for as long as he likes
  });
  it('only a dash pulls a night out, only while the pile sways, from either side', () => {
    const go = (mode: FolderolMode, dx: number, dash: boolean) => { const s = when(mode), f = s.folderol!; if (mode === 'run') until(s, () => { s.x = x0 - 3; return f.v > 4; }); Object.assign(s, { x: f.x + dx, y, vx: 0, vy: 0, grounded: true, face: -Math.sign(dx), canDash: true, dashCool: 0, safe: 2, prevDash: false }); run(s, 6, { x: -Math.sign(dx), jump: false, dash }); return f.hp; };
    expect(go('sway', 1.9, true)).toBe(2); expect(go('sway', -1.1, true)).toBe(2); expect(go('sway', 1.9, false)).toBe(3); expect(go('run', 1.9, true)).toBe(3);
  });
  it('a dash as she sets off fresh takes nothing, on the floor and on the rail: he has to wait for the sway', () => {
    for (const hp of [3, 2, 1]) { const s = room(mid, hp), f = s.folderol!; if (hp === 3) { f.mode = 'wake'; f.t = 0; } else { f.mode = 'stare'; f.t = 0.7; }
      until(s, () => { const up = hp === 1 ? F.rail : 0; Object.assign(s, { x: f.x + f.dir * 1.2, y: y + up, vy: 0, grounded: !up, safe: 9, hp: 3, dashCool: 0, canDash: true }); return f.mode === 'run'; });
      for (let n = 0; n < 40; n++) { step(s, { x: -f.dir, jump: false, dash: true }); expect(f.hp).toBe(hp); } }
    // The breath after a sway he missed still counts.
    const s = when('sway'), f = s.folderol!; until(s, () => { Object.assign(s, { x: f.x + 1, y, safe: 9, dashCool: 0, canDash: true, dashT: 0 }); return f.mode === 'run'; }); run(s, 6, { x: -1, jump: false, dash: true }); expect(f.hp).toBe(2);
  });
  it('nothing hurts while she sways or stares: whoever stands beside the pile then is safe', () => { const s = when('sway'), f = s.folderol!; for (const dx of [-0.9, 0, 0.9]) { const q = clone(s); q.x = f.x + dx; run(q, Math.floor(sways(f) * 120) - 4); expect(q.hp).toBe(3); } });
  it('each miss gives more time in the next round, up to a point, and in gentle mode it is longer from the start', () => {
    const s = room(x0 + 4.6, 3, false, 2.5); s.folderol!.mode = 'run'; const long: number[] = []; for (let k = 0; k < 6; k++) { until(s, () => s.folderol!.mode === 'sway'); const t = s.t; until(s, () => s.folderol!.mode === 'run'); long.push(+(s.t - t).toFixed(1)); }
    expect(long).toEqual([1.3, 1.3, 1.8, 2.3, 2.8, 2.8]); expect(sways(newFolderol(), true)).toBeGreaterThan(1.8);
  });
  it('the second night falls into a heap, a step 1.2 high, and only then', () => {
    const s = when('sway', 2), f = s.folderol!; expect(isGone(s, heap)).toBe(true); Object.assign(s, { x: f.x + 1.8, face: -1, canDash: true, dashCool: 0, prevDash: false }); run(s, 3, { x: -1, jump: false, dash: true }); expect(f.hp).toBe(1); expect(isGone(s, heap)).toBe(true);
    run(s, Math.ceil(F.drop * 120)); expect(isGone(s, heap)).toBe(false); Object.assign(s, { x: x0 + 7.5, y: y + 2, vy: 0, grounded: false }); run(s, 60); expect(s.y).toBeCloseTo(y + 1.2); until(s, () => railed(f)); expect(f.y).toBeCloseTo(y + F.rail);
  });
  it('on the rail she runs over whoever stands on the floor, the heap or a shelf', () => { for (const [x, up] of [[mid, 0], [x0 + 7.5, 1.2], [x0 + 4.6, 2.5], [x0 + 10.4, 2.5]]) { const s = room(x, 1, false, up); s.folderol!.mode = 'run'; run(s, 120 * 12); expect(s.hp, `${x}`).toBe(3); expect(s.y).toBeCloseTo(y + up); } });
  it('with the third night out she is set down, is content, walks out past the bell, and the bell can be rung', () => {
    const s = when('sway', 1), f = s.folderol!; expect(f.y).toBeCloseTo(y + F.rail); Object.assign(s, { x: f.x + 1.8, y: f.y, face: -1, canDash: true, dashCool: 0, prevDash: false, grounded: false }); const got = run(s, 3, { x: -1, jump: false, dash: true }); expect(got).toContain('folderol-pull'); expect(pulled(f)).toBe(3); expect(s.won).toBe(false);
    until(s, () => f.mode === 'calm'); expect(f.y).toBe(y); s.hp = 3; until(s, () => s.won, { x: 1, jump: false, dash: false }); expect(s.x).toBeGreaterThan(x1); run(s, 1200); expect(f.x).toBeCloseTo(x1 + F.out); expect(s.hp).toBe(3);
  });
  it('there is no way to the bell round her', () => { const s = room(); for (let n = 0; n < 4000; n++) { step(s, { x: 1, jump: n % 50 < 25, dash: false }); expect(s.x).toBeLessThan(x1); s.hp = 3; } expect(s.won).toBe(false); });
  it.each([[false, 3], [true, 1]])('gentle %s: after the last flame goes out, %i nights are left to pull', (gentle, hp) => {
    const s = room(mid, 1, gentle); s.folderol!.mode = 'run'; s.hp = 1; s.safe = 0; let back = false; for (let n = 0; n < 9000 && !back; n++) { Object.assign(s, { x: s.folderol!.x + s.folderol!.dir * 0.8, y: s.folderol!.y, vy: 0 }); if (s.folderol!.mode !== 'run') s.safe = 0; step(s, still); back = s.events.some(e => e.type === 'respawn'); }
    expect(back).toBe(true); expect(s.folderol!.mode).toBe('sleep'); expect(s.folderol!.hp).toBe(hp); expect(isGone(s, heap)).toBe(hp !== 1);
  });
  it('a copied fight goes on exactly like the first', () => { const s = room(); run(s, 700, { x: 1, jump: true, dash: false }); const q = clone(s), keys = (n: number) => ({ x: n % 90 < 45 ? 1 : -1, jump: n % 60 < 20, dash: n % 70 === 0 }); for (let n = 0; n < 2400; n++) { step(s, keys(n)); step(q, keys(n)); } expect(q.folderol).toEqual(s.folderol); expect([q.x, q.y, q.hp]).toEqual([s.x, s.y, s.hp]); });
});

describe('people who react only to what is in their picture, 30 fights each', () => {
  const many = (p: Omit<Person, 'seed'>) => { const all = Array.from({ length: 30 }, (_, i) => fight({ ...p, seed: 101 + i * 977 })), secs = all.map(f => f.secs).sort((a, b) => a - b); return { won: all.filter(f => f.won).length, half: secs[15], most: secs[29], hurts: all.reduce((n, f) => n + f.hurts, 0) / 30, unseen: Math.max(...all.map(f => f.unseen)) }; };
  for (const [name, wide] of Object.entries(WIDE)) for (const third of ['heap', 'shelf'] as const) it.each([[0.05, 0, 24], [0.25, 0, 24], [0.35, 0.2, 60], [0.45, 0.4, 90]])(`${name}, ${third}: %f s late, letting %f of the chances go`, (late, slips, limit) => {
    const r = many({ late, slips, wide, third }); expect(r.won).toBe(30); expect(r.most).toBeLessThan(limit); expect(r.unseen).toBe(0); expect(r.hurts).toBeLessThan(slips ? 2 : 0.01);
  }, 60000);
  it('whoever never thinks of the heap and jumps from the floor gets there too', () => { const r = many({ late: 0.3, slips: 0.2, third: 'floor' }); expect(r.won).toBe(30); expect(r.half).toBeLessThan(50); }, 60000);
  it.each([[0.05, 0, 0], [0.25, 0, 0], [0.45, 0.4, 1]])('whoever stays on the floor and jumps over her, %f s late, letting %f go', (late, slips, hurts) => { const r = many({ late, slips, hops: true }); expect(r.won).toBe(30); expect(r.hurts).toBeLessThanOrEqual(hurts); expect(r.most).toBeLessThan(60); }, 60000);
  it('gentle mode is kinder', () => { const p = { late: 0.5, slips: 0.5 }, r = many({ ...p, gentle: true }), q = many(p); expect(r.won).toBe(30); expect(r.hurts).toBeLessThanOrEqual(q.hurts); }, 60000);
  it('a corner is no hiding place, but nobody is held fast in it', () => {
    const s = room(x0 + 0.5); s.folderol!.mode = 'run'; for (let n = 0; n < 1200 && s.hp === 3; n++) step(s, still); expect(s.hp).toBe(2); expect(s.x).toBeGreaterThanOrEqual(x0 + 0.5);
  });
});

