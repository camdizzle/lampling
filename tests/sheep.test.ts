import { describe, expect, it, vi } from 'vitest';
import { level, levels, useLevel } from '../src/level';
import { DT, carry, clone, create, isGone, step, type State } from '../src/sim';
import { SHEEP, flockGround, flockWay } from '../src/sim-flock';
import { checkLevel } from './check';
import { back, flock, play } from './sheep-player';

vi.setConfig({ testTimeout: 60000 }); // whole levels are played here, and the machine may be busy
checkLevel('sheep');

const STILL = { x: 0, jump: false, dash: false }, RIGHT = { x: 1, jump: false, dash: false };
const begin = (gentle = false) => { useLevel(levels.findIndex(l => l.id === 'sheep')); return create(gentle); };
const wait = (s: State, t: number, inp = STILL) => { for (let k = 0; k < t; k += DT) step(s, inp); return s; };
/** Sets him down at a place, `t` seconds after the beginning, with the flowers before it awake. */
const from = (x: number, y: number, t = 0, gentle = false) => { const s = begin(gentle); level.blooms.forEach((b, i) => { if (b.x < x) { s.blooms[i] = true; s.glow[i] = 1; } }); wait(s, t); Object.assign(s, { x, y, vx: 0, vy: 0, grounded: true, ride: -1, post: level.posts.filter(p => p.x < x).length - 1 }); return s; };
const inRow = (x0: number, x1: number) => flock().filter(i => level.solids[i].x > x0 && level.solids[i].x < x1);
const MOMENTS = Array.from({ length: 12 }, (_, i) => i * 0.15);
/** The people in Four Million Sheep who only ride, or only hop, are taken from here to there. */
const arrives = (s: State, how: 'ride' | 'hop' | 'dash', to: number, late = 0.25) => { const r = play(s, how, late, { until: q => q.x > to && q.grounded && q.ride < 0, max: 40 }); return { ok: s.x > to, ...r }; };

describe('a row of sheep', () => {
  it('walks evenly, six apart, on the ground there is, and hops over its stiles', () => {
    const s = begin(), row = inRow(50, 54); expect(row).toHaveLength(7); let hops = 0, bleats = 0;
    for (let n = 0; n < 120 * 13; n++) {
      const was = row.map(i => back(s, i)); step(s, STILL); bleats += s.events.filter(e => e.type === 'bleat' && row.includes(e.i!)).length;
      row.forEach((i, k) => { const b = back(s, i), o = level.solids[i]; if (b.x < was[k].x) { expect(isGone(s, i)).toBe(true); return; } expect((b.x - was[k].x) / DT).toBeCloseTo(3.4, 3); const over = Math.abs(b.x - 74) < SHEEP.reach; if (!over) expect(b.y).toBeCloseTo(o.y + o.h + flockGround(o, b.x), 5); else if (Math.abs(b.x - 74) < 0.02) { hops++; expect(b.y).toBeCloseTo(-0.2 + 2.3, 1); } });
      const xs = row.filter(i => !isGone(s, i)).map(i => back(s, i).x).sort((a, b) => a - b); for (let k = 1; k < xs.length; k++) expect(xs[k] - xs[k - 1]).toBeCloseTo(6, 4);
    }
    expect(hops).toBeGreaterThan(5); expect(bleats).toBeGreaterThanOrEqual(7);
    // Over the banks its back is as high above the grass as elsewhere above the wool.
    const o = level.solids[row[0]]; expect(flockGround(o, 54)).toBeCloseTo(1.5); expect(flockGround(o, 65)).toBe(0); expect(flockGround(o, 93)).toBeCloseTo(1.5);
  });
  it('lies as white stones until its flower wakes, then gets up and goes, over and over', () => {
    const s = begin(), row = inRow(-3, 0); wait(s, 3); for (const i of row) { expect(flockWay(s, i)[0]).toBe(0); expect(s.noon!.flock!.up[i]).toBe(0); } const lying = row.map(i => back(s, i).y), before = row.map(i => back(s, i).x); s.blooms[0] = true; s.glow[0] = 1;
    wait(s, 1); const last = row.length - 1; expect(level.solids[row[last]].phase).toBeLessThan(0.1); row.forEach((i, k) => { expect(back(s, i).x).toBeCloseTo(before[k]); expect(back(s, i).y - lying[k]).toBeGreaterThanOrEqual(0); }); expect(back(s, row[last]).y).toBeGreaterThan(lying[last] + 0.3); expect(back(s, row[0]).y).toBeLessThan(lying[0] + 0.2); wait(s, 20); expect(row.some(i => flockWay(s, i)[0] > 0)).toBe(true); expect(s.y).toBe(0);
  });
  it('is copied with everything it remembers', () => { const s = wait(begin(), 2), q = clone(s); wait(q, 2); const i = inRow(50, 54)[3]; expect(back(q, i).x).not.toBeCloseTo(back(s, i).x, 0); wait(s, 2); expect(back(q, i)).toEqual(back(s, i)); });
});

describe('Four Million Sheep, the river', () => {
  it('carries whoever sits down and does nothing over the gorge, at any moment', () => {
    for (const t of MOMENTS) { let sat = 0; const s = from(57.6, 0, t), r = play(s, 'ride', 0.05, { until: q => (q.ride >= 0 ? ++sat : (sat = 0)) > 60, max: 10 }); expect(s.ride, `${t}`).toBeGreaterThan(-1); wait(s, 0.4); expect(s.ride).toBeGreaterThan(-1); wait(s, 12); expect([s.x > 92, s.y, s.falls, s.hp, r.falls], `${t}`).toEqual([true, 0, 0, 3, 0]); }
  });
  it('lets whoever runs across their backs over, without a dash, at any moment', () => { for (const t of MOMENTS) for (const late of [0.25, 0.35]) { const s = from(57.6, 0, t), r = arrives(s, 'hop', 92, late); expect([r.ok, r.falls], `${t} ${late}`).toEqual([true, 0]); expect(r.t).toBeLessThan(11.5); } });
  it('swallows whoever steps beside them, and gives him back', () => { const s = from(57.6, 0, 0.6); let fell = false; for (let n = 0; n < 360; n++) { step(s, STILL); if (n === 0) Object.assign(s, { x: 69.5, y: -1.4, grounded: false }); fell ||= s.events.some(e => e.type === 'fall'); } expect(fell).toBe(true); expect([s.x, s.hp]).toEqual([level.posts[0].x, 2]); });
  it('shows it all first where nobody can fall', () => { const s = begin(); for (const x of [16, 22, 28, 34, 40]) expect(level.solids.some(o => o.kind === 'ground' && x > o.x && x < o.x + o.w && o.y + o.h === -1.5)).toBe(true); wait(s, 60, RIGHT); expect([s.falls, s.hp]).toEqual([0, 3]); });
});

describe('Four Million Sheep, odd or even', () => {
  const get = (odd: boolean, t: number) => {
    const s = from(104, 0, t), row = inRow(99, 102); let put = 0, on = false, got = -1;
    for (let n = 0; n < 120 * 40 && s.x < 136; n++) {
      if (got < 0) { const i = row.find((i, k) => (k % 2 === 1) === odd && Math.abs(back(s, i).x - 106.2) < 0.03 && !isGone(s, i)); if (i === undefined) { step(s, STILL); continue; } got = i; Object.assign(s, { x: back(s, i).x, y: back(s, i).y + 0.3, vy: 0, grounded: false }); }
      if (s.ride === got) on = true; else if (on) { on = false; put++; }
      // Once he is on the grass he walks on.
      step(s, { x: put && s.ride < 0 ? 1 : 0, jump: put > 0 && s.x > 133.5 && s.y < 0, dash: false });
    } return { x: s.x, put, hp: s.hp, falls: s.falls };
  };
  it('the odd ones carry him over both beds, the even ones creep under and leave him on the grass, unhurt', () => {
    for (const t of [0, 1.1, 2.3, 3.7]) { const a = get(true, t); expect(a.x, `${t}`).toBeGreaterThan(136); expect([a.put, a.hp, a.falls]).toEqual([0, 3, 0]); const b = get(false, t); expect(b.put, `${t}`).toBeGreaterThan(0); expect([b.x > 136, b.hp, b.falls]).toEqual([true, 3, 0]); }
  });
});

describe('Four Million Sheep, the run home', () => {
  const run = (jumps: boolean, t: number, squints = false) => {
    const s = from(152.5, 0, 0); if (!squints) s.enemies.forEach(e => { e.alive = false; }); wait(s, 1.9 + t); let hold = 0, all = 0, top = 0, fastest = 0; const herd = flock(), t0 = s.t;
    // He gets on, wherever the first back is.
    play(s, 'hop', 0.05, { until: q => q.ride >= 0, max: 5 });
    while (s.x < 240 && s.t - t0 < 40) {
      let jump = false; if (hold > 0) { hold -= DT; jump = true; } else if (jumps && s.ride >= 0) { const me = back(s, s.ride), next = herd.some(i => { const b = back(s, i), d = b.x - me.x; return !isGone(s, i) && d > 1 && d < 3.6; }); if (!next && s.x > me.x + 0.8) hold = 0.35; }
      else if (jumps && s.grounded && herd.some(i => { const d = back(s, i).x - 1.4 - s.x; return !isGone(s, i) && d > 0 && d < 2; })) hold = 0.35;
      const x = s.x; step(s, { x: 1, jump, dash: false }); fastest = Math.max(fastest, (s.x - x) / DT); all++; if (s.y > 0.95) top++;
    } return { t: s.t - t0, on: top / all, hp: s.hp, x: s.x, fastest };
  };
  it('carries whoever jumps the holes nearly all the way, at thirteen a second', () => { for (const t of MOMENTS.slice(0, 8)) { const r = run(true, t); expect(r.on, `${t}`).toBeGreaterThan(0.78); expect(r.t).toBeLessThan(10.5); expect(r.fastest).toBeGreaterThan(12.9); expect(r.hp).toBe(3); } });
  it('drops whoever only holds right, never hurts him, and lets him trot home', () => { for (const t of MOMENTS.slice(0, 8)) { const r = run(false, t); expect(r.on, `${t}`).toBeLessThan(0.6); expect(r.x).toBeGreaterThan(239); expect(r.hp).toBe(3); } });
  it('hangs its Old Flame where a jump from their backs reaches it and one from the meadow does not', () => {
    const reach = (y: number) => { const s = from(152.5, 0, 0); s.enemies.forEach(e => { e.alive = false; }); Object.assign(s, { x: 204, y, vy: 15.8, grounded: false, jumping: true, coyote: 0 }); for (let n = 0; n < 120 && !s.relics[2]; n++) { s.x = 204; step(s, { x: 0, jump: true, dash: false }); } return s.relics[2]; };
    expect(reach(1.1)).toBe(true); expect(reach(0.7)).toBe(true); expect(reach(0)).toBe(false); expect(reach(0.4)).toBe(false);
  });
});

describe('Four Million Sheep, whole', () => {
  it('is not finished by holding right', () => { const s = wait(begin(), 120, RIGHT); expect(s.won).toBe(false); expect(s.x).toBeLessThan(60); });
  for (const late of [0.25, 0.35]) it(`people who see ${late} s late finish, riding, hopping or dashing, six of six`, () => {
    for (const how of ['ride', 'hop', 'dash'] as const) for (const t of [0, 0.5, 1, 1.5, 2, 2.5]) { const r = play(wait(begin(), t), how, late); expect(r.won, `${how} ${t}: ${r.stuck.toFixed(0)} ${r.at}`).toBe(true); expect(r.t, `${how} ${t}`).toBeLessThan(150); }
  });
  it('waits for whoever stands still for five seconds beside every flower', () => { for (const how of ['ride', 'hop'] as const) for (const t of [0, 1.3]) { const r = play(wait(begin(), t), how, 0.25, { rest: 5 }); expect(r.won, `${how} ${t} ${r.at}`).toBe(true); } });
  it('can be finished from every post, after a fall and after a hit, in both modes', () => {
    for (const gentle of [false, true]) for (let p = 0; p < level.posts.length; p++) for (const t of [0.2, 1.4]) {
      const s = wait(begin(gentle), t); for (let k = 0; k <= p; k++) carry(s); s.hp = 2; s.safe = gentle ? 3 : 1.5; const r = play(s, p % 2 ? 'hop' : 'ride', 0.25); expect(r.won, `${gentle} ${p} ${t} ${r.stuck.toFixed(0)} ${r.at}`).toBe(true);
    }
  });
});
