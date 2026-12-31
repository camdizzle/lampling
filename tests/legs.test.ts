import { beforeEach, describe, expect, it } from 'vitest';
import { level, levels, useLevel, type Solid } from '../src/level';
import { VIGIL, besideVigil, clone, create, isGone, solidOffset, step, sunDown, type State } from '../src/sim';
import { solve } from '../tools/bot';
import { at, fan, type Way } from '../tools/routes/ways';
import { SWEEPS } from '../src/sim-sweep';
import { checkLevel } from './check';

checkLevel('legs');

const index = levels.findIndex(l => l.id === 'legs'), L = levels[index];
const top = (o: Solid) => o.y + o.h;
/** Number of the platform whose top is at (x, y). */
const find = (x: number, y: number) => { const i = L.solids.findIndex(o => x >= o.x && x <= o.x + o.w && Math.abs(top(o) - y) < 0.01); if (i < 0) throw new Error(`nothing to stand on at ${x}, ${y}`); return i; };
const startAt = (post: number, t = 0) => { const s = create(); s.t = t; if (post >= 0) Object.assign(s, { post, x: L.posts[post].x, y: L.posts[post].y }); if (post >= 0) SWEEPS.back!(s); return s; };
const STEP = L.solids.findIndex(o => o.kind === 'ferry');
/** Where the Step is met: always there, halfway out. */
const RIBBON = find(67, 25.8);
/** The main way, platform by platform. */
const PATH = [find(0, 0), find(12, 2.6), find(17, 5), find(24, 6), find(47, 8.4), find(51, 10.4), find(56, 12), find(50, 14.2), find(54, 16.2), find(48, 18), find(46, 19.8), find(49, 21.2), find(52, 22.6), find(56, 24), find(63, 24.6), RIBBON, STEP,
  find(80, 28), find(92, 29.4), find(100, 30), find(109, 32.2), find(115, 34.6), find(124, 34.4), find(135, 30.8), find(141, 32.9), find(147, 34)];
const STAIR = [find(46, 19.8), find(49, 21.2), find(52, 22.6)].map(i => L.solids[i]);
beforeEach(() => useLevel(index));

describe('legs: the data', () => {
  it('has what a level needs', () => {
    expect(L.start).toEqual({ x: 0, y: 0 }); expect(L.world).toBe(2); expect(L.fade).toBe(9); expect(L.dashFromStart).toBe(true); expect(L.relics).toHaveLength(3);
    for (const [n, lo, hi] of [[L.blooms.length, 9, 14], [L.posts.length, 5, 8], [L.motes.length, 45, 75], [L.spawns.length, 8, 14]]) { expect(n).toBeGreaterThanOrEqual(lo); expect(n).toBeLessThanOrEqual(hi); }
    for (const o of L.solids) { expect(o.x).toBeGreaterThanOrEqual(-14); expect(o.x + o.w).toBeLessThan(210); expect(o.y).toBeGreaterThanOrEqual(-10); expect(top(o)).toBeLessThan(45); }
    for (const s of L.spawns) expect(['squint', 'peep', 'drifter', 'gun']).toContain(s.kind);
  });
  it('every wake number names a flower, and its feathers open within a second, but for the stair that builds itself', () => {
    for (const o of [...L.solids, ...L.winds, ...L.spawns]) if (o.wake !== undefined) expect(L.blooms[o.wake], `flower ${o.wake}`).toBeDefined();
    for (const o of L.solids) if (o.wake !== undefined) { expect(o.kind).toBe('leaf'); expect(o.after).toBeLessThan(STAIR.includes(o) ? 2.5 : 1); }
    for (let k = 1; k < STAIR.length; k++) expect(STAIR[k].after! - STAIR[k - 1].after!).toBeCloseTo(0.9);
  });
  it('signs are short, and the last one is the boss advice, read from the last post', () => {
    for (const s of L.signs) { expect(s.text.length, s.text).toBeLessThanOrEqual(60); expect(s.text).not.toMatch(/[\u2013\u2014]/); }
    const s = L.signs[L.signs.length - 1], p = L.posts[L.posts.length - 1]; expect(s.text).toMatch(/three flowers.*yawns.*beside/); expect(Math.abs(s.x - p.x)).toBeLessThan(2.2); expect(s.y).toBe(p.y);
  });
  it('the arena is where Old Vigil expects it, with a post before it and a wall behind it', () => {
    const b = L.boss!; expect([b.who, b.x0, b.x1, b.y]).toEqual(['vigil', 150, 172, 34]); expect(b.flowers!.map(i => L.blooms[i])).toEqual([153, 161, 169].map(x => ({ x, y: 34 }))); expect(L.goal).toEqual({ x: 161, y: 34 });
    const p = L.posts[L.posts.length - 1]; expect(p.x).toBeGreaterThan(145); expect(p.x).toBeLessThan(149);
    expect(L.solids.some(o => o.kind === 'ground' && o.x === 172 && o.y <= 34 && top(o) >= 40)).toBe(true); expect(L.solids.some(o => o.kind === 'ground' && o.x < 150 && o.x + o.w >= 172 && top(o) === 34)).toBe(true);
  });
});

describe('legs: fair to people', () => {
  it('nobody finishes by only holding right', () => { const s = create(); for (let n = 0; n < 120 * 90; n++) step(s, { x: 1, jump: false, dash: false }); expect(s.won).toBe(false); expect(s.x).toBeLessThan(30); });
  it('standing at any post is safe, whenever you arrive', () => {
    for (let p = -1; p < L.posts.length; p++) for (let t = 0; t < 12; t += 1.5) { const s = startAt(p, t); for (let n = 0; n < 120 * 14; n++) step(s, { x: 0, jump: false, dash: false }); expect(s.hp, `post ${p + 1} at ${t} s`).toBe(3); }
  });
  it('no jump on the main way needs more than 85 percent of what a jump without the dash can do', () => {
    /** How far a full running jump carries, from edge to edge, landing `rise` higher. */
    const reach = (rise: number) => {
      levels.push({ ...L, solids: [{ kind: 'ground', x: -20, y: -3, w: 20, h: 3 }], blooms: [], motes: [], spawns: [], signs: [], posts: [], relics: [], boss: undefined, floor: -60, start: { x: -3, y: 0 } }); useLevel(levels.length - 1); levels.pop();
      const s = create(); let air = 0; for (let n = 0; n < 400; n++) { const go = air > 0 || s.x > 0.25; if (go) air++; step(s, { x: 1, jump: go, dash: false }); if (air > 5 && s.vy <= 0 && s.y <= rise) return s.x + 0.35; } return 0;
    };
    const tall = 3.29;
    for (let k = 1; k < PATH.length; k++) {
      if (PATH[k] === STEP || PATH[k - 1] === STEP) continue;
      const a = L.solids[PATH[k - 1]], b = L.solids[PATH[k]], rise = top(b) - top(a), gap = Math.max(0, b.x - a.x - a.w, a.x - b.x - b.w), name = `platform ${PATH[k - 1]} to ${PATH[k]}`;
      expect(rise / tall, name).toBeLessThanOrEqual(0.85); expect(gap / reach(rise), name).toBeLessThanOrEqual(0.85);
    }
  });
  it('no storey of the leg is climbed like the one below it', () => {
    // Each climb as steps: what kind, which way, and whether one must wait for it.
    const climb = (from: number, to: number) => PATH.slice(from, to).map((p, k) => { const o = L.solids[p], q = L.solids[PATH[from + k - 1]]; return `${o.kind} ${Math.sign(o.x + o.w / 2 - q.x - q.w / 2)} ${(o.after ?? 0) > 1}`; }).join();
    const all = [climb(4, 7), climb(7, 10), climb(10, 14)]; expect(new Set(all).size).toBe(3);
  });
  it('whoever slips in the leg lands inside it, unhurt', () => {
    for (const i of PATH.slice(4, 13)) { const o = L.solids[i]; for (const x of [o.x - 0.3, o.x + o.w / 2, o.x + o.w + 0.3]) { const s = startAt(0); s.enemies.forEach(e => { e.alive = false; }); Object.assign(s, { x, y: top(o) + 0.5, grounded: false }); for (let n = 0; n < 240; n++) step(s, { x: 0, jump: false, dash: false }); expect(s.grounded && s.hp === 3 && s.y >= Math.min(18, top(o)) - 6.01, `platform ${i} at ${x}`).toBe(true); } }
  });
  const waitOn = (t: number) => { const s = startAt(1, t); Object.assign(s, { x: 66.9, y: 25.8 }); return s; };
  it('from the ribbon the Step can be boarded with a plain jump, after a wait of 2.5 s at most', () => {
    const o = L.solids[STEP], jump = (from: State) => { const s = clone(from); for (let n = 0; n < 130; n++) { const to = o.x + o.w / 2 + solidOffset(o, s.t)[0] - s.x; step(s, { x: Math.abs(to) < 0.25 ? 0 : Math.sign(to), jump: n < 44, dash: false }); if (n > 5 && s.grounded) return s.ride === STEP; if (s.y < 20) return false; } return false; };
    let run = 0, most = 0; for (let t = 0; t < 18; t += 0.1) { if (jump(waitOn(t))) run = 0; else most = Math.max(most, run += 0.1); } expect(most).toBeLessThanOrEqual(2.5);
  });
  it('whoever only stands on the ribbon is safe there, and is taken up to the far quill', () => {
    for (let t = 0; t < 9; t += 0.45) { const s = waitOn(t); let n = 0; while (s.x < 74 && n++ < 120 * 12) { step(s, { x: 0, jump: false, dash: false }); expect(s.y, `after ${n / 120} s`).toBeGreaterThan(25.7); } expect(s.ride, `from ${t} s`).toBe(STEP); }
  });
  it('the Step cannot be left out', () => { const a = L.solids[RIBBON], b = L.solids[find(80, 28)]; expect(b.x - a.x - a.w).toBeGreaterThan(10); });
  // The bot leaves each flower with only 55 percent of its night left, and must still be off its feathers before they fold.
  const stretches: [flower: number, way: () => Way[]][] = [
    [0, () => [fan('1', 12.5, 2.6), fan('2', 17.5, 5), at('ledge', 23, 6, 1.6)]], [1, () => [fan('1', 47.3, 8.4), fan('2', 51.1, 10.4), at('band', 55, 12, 2)]], [2, () => [fan('1', 50.4, 14.2, 1.3), fan('2', 54.3, 16.2, 1.3), at('band', 44, 18, 1.5)]],
    [3, () => [fan('1', 46.5, 19.8), fan('2', 49.1, 21.2), fan('3', 51.7, 22.6), at('band', 54.6, 24, 1.6)]], [3, () => [fan('1', 37.1, 18.8), fan('2', 32.1, 20.6), fan('3', 37.1, 18.8), at('band', 42.6, 18, 1.6)]],
    [4, () => [fan('1', 63, 24.6, 1.2), fan('ribbon', 66.9, 25.8, 1.2)]], [5, () => [fan('1', 91.7, 29.4, 1.4), at('quill', 99, 30, 1.6)]], [6, () => [fan('1', 109, 32.2, 1.5), at('quill', 114, 34.6, 1.3), at('past the peep', 119, 34.6, 1.2), fan('2', 124.1, 34.4, 1.5), at('low quill', 133.4, 30.8, 1.8)]],
    [6, () => [fan('1', 109, 32.2, 1.5), fan('2', 103.6, 34.8, 1.2), at('side quill', 98.8, 37, 1.6)]], [7, () => [fan('1', 141.2, 32.9, 1.4), at('bank', 146.4, 34, 1.4)]],
  ];
  it.each(stretches)('55 percent of the night of flower %i is enough', (flower, way) => {
    let s: State = create(); Object.assign(s, { x: L.blooms[flower].x, y: L.blooms[flower].y }); step(s, { x: 0, jump: false, dash: false });
    s.blooms[flower] = true; s.glow[flower] = L.fade! * 0.55; s.woke[flower] = L.fade! * 0.45;
    for (const w of way()) { const r = solve(s, { ...w, steps: 120 }); expect(r, `flower ${flower}, ${w.name}`).not.toBeNull(); s = r!.state; }
    expect(s.hp).toBe(3);
  }, 60000);
});

/** Plays by rule of thumb: looks for the next platform, wakes its flower if need be, and sees everything that moves `late` seconds late. */
function latePlayer(t: number, late: number, limit = 200) {
  const s = startAt(-1, t), seen: State[] = [], same: Record<number, number> = { [find(47, 12)]: 6, [find(43, 18)]: 9, [find(30, 6.8)]: 3 }; let k = 0, hold = 0, rest = 0, short = 0;
  const feel = () => L.solids.findIndex((o, i) => { const [ox, oy] = solidOffset(o, s.t); return !isGone(s, i) && s.x + 0.35 > o.x + ox && s.x - 0.35 < o.x + o.w + ox && Math.abs(top(o) + oy - s.y) < 0.04; });
  for (let n = 0; n < limit * 120 && !s.won; n++) {
    seen.push(clone(s)); if (seen.length > late * 120) seen.shift(); const old = seen[0], v = old.vigil!;
    if (hold > 0) { if (!--hold) rest = 5; } else if (rest > 0) rest--;
    let x = 0, dash = false; const press = () => { if (hold <= 0 && rest <= 0) hold = 45; }, go = (to: number, near = 0.4) => (Math.abs(to - s.x) < near ? 0 : Math.sign(to - s.x));
    const foot = s.grounded ? feel() : -1; if (foot >= 0) { const i = PATH.indexOf(foot); if (i >= 0) k = i; else if (same[foot] !== undefined) k = same[foot]; }
    if (k === PATH.length - 1) {
      const dark = L.boss!.flowers!.filter(i => old.glow[i] <= 0).sort((a, b) => Math.abs(L.blooms[a].x - s.x) - Math.abs(L.blooms[b].x - s.x));
      x = v.mode === 'sleep' ? 1 : v.mode === 'yawn' || v.mode === 'calm' ? go(161) : v.mode === 'tilt' && Math.abs(s.x - v.px) < 1.8 ? Math.sign(s.x - v.px) || 1 : dark.length ? go(L.blooms[dark[0]].x) : go(161);
    } else {
      const a = L.solids[PATH[k]], b = L.solids[PATH[k + 1]], [ax] = solidOffset(a, s.t), [bx, by] = solidOffset(b, s.t), x0 = b.x + bx, x1 = x0 + b.w, dir = Math.sign((x0 + x1) / 2 - s.x) || 1, /** a step that sinks leaves no time to go back for the flower of the one after it */ f = b.kind === 'crumble' ? L.solids[PATH[k + 2]].wake : b.wake;
      const aim = b.kind === 'ground' ? (dir > 0 ? x0 + 1.4 : x1 - 1.4) : (x0 + x1) / 2;
      if (foot < 0) {
        x = go(aim); let cx = s.x, cy = s.y, cv = s.vy; for (let q = 0; q < 90 && !(cv < 0 && cy <= top(b)); q++) { cv = Math.max(-19, cv - (cv < 0 ? 52.5 : 37.5) / 60); cy += cv / 60; cx += (x * 8) / 60; }
        if (s.vy < 3 && s.canDash && s.y > top(b) - 1 && (x > 0 ? x0 - 0.2 > cx : x < 0 && cx > x1 + 0.2)) { if (++short > late * 100) dash = true; } else short = 0;
      } else if (f !== undefined && old.glow[f] < 2.5 && Math.abs(L.blooms[f].y - s.y) < 0.5) x = go(L.blooms[f].x);
      else if (f !== undefined && old.glow[f] > 0 && isGone(old, PATH[k + 1])) x = go(a.x + a.w / 2, 0.6); // it is about to open
      else if (PATH[k + 1] === STEP) x = go(a.x + a.w / 2, 0.6);
      else {
        const edge = PATH[k] === STEP ? a.x + ax + a.w : k === 0 ? 10.4 : k === 3 ? 44.6 : k === 6 ? 53.4 : k === 9 ? 44.6 : dir > 0 ? a.x + a.w : a.x;
        x = PATH[k] === STEP && x0 - edge > 2.4 ? go(a.x + ax + a.w / 2, 0.6) : dir; if (x === dir && (edge - s.x) * dir < 0.25) press();
        for (const e of old.enemies) if (e.alive && (e.x - s.x) * x > 0 && Math.abs(e.x - s.x) < 2.4 && Math.abs(e.y - s.y) < 1) press();
      }
    }
    step(s, { x, jump: hold > 0, dash }); if (s.events.some(e => e.type === 'respawn')) { hold = 0; seen.length = 0; }
  }
  return s;
}
it.each([0, 1.3, 2.9, 4.4, 6.1, 7.7])('legs: someone who sees everything 0.25 s late still finishes (starting at %f s)', t => { const s = latePlayer(t, 0.25); expect(s.won, `${s.x.toFixed(1)}, ${s.y.toFixed(1)}`).toBe(true); expect(s.falls).toBe(0); });

/** Tends the nearest dark flower, but only `wait` seconds (give or take a third) after seeing that it is dark; steps aside when he takes aim. */
function tend(wait: number, seed: number, gentle = false, limit = 180) {
  const s = Object.assign(create(gentle), { x: 149, y: 34, post: L.posts.length - 1 }), rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647; let left = 0, goal: number | null = null, sun = 0;
  for (let n = 0; n < limit * 120; n++) {
    const v = s.vigil!; if (v.mode === 'calm') return n / 120;
    const dark = L.boss!.flowers!.filter(i => s.glow[i] <= 0).map(i => L.blooms[i].x).sort((a, b) => Math.abs(a - s.x) - Math.abs(b - s.x)), want = v.mode === 'sleep' ? 153 : v.mode === 'yawn' ? (besideVigil(s.x) ? null : 162) : dark[0] ?? null;
    if (want !== goal || want === null) { goal = want; left = wait * (0.7 + 0.6 * rnd()); } else left -= 1 / 120;
    let x = want !== null && (left <= 0 || v.mode === 'sleep') && Math.abs(want - s.x) > 0.2 ? Math.sign(want - s.x) : 0; if (v.mode === 'tilt' && v.t > 0.25 && Math.abs(s.x - v.px) < 1.4) x = s.x >= v.px ? (s.x > 170 ? -1 : 1) : s.x < 151.5 ? 1 : -1;
    step(s, { x, jump: false, dash: false }); if (v.mode === 'watch') { expect(sunDown(s.vigil!)).toBeGreaterThanOrEqual(sun - 1e-9); } sun = sunDown(s.vigil!);
  }
  return 0;
}
describe('legs: Old Vigil and the slow', () => {
  const seeds = Array.from({ length: 12 }, (_, k) => k * 77 + 5), times = (wait: number, gentle = false) => seeds.map(k => tend(wait, k, gentle)).sort((a, b) => a - b);
  it.each([[1, false], [1.5, false], [2.5, false], [1.5, true]])('someone who waits %f s before every errand puts him to bed (gentle: %s)', (wait, gentle) => { const t = times(wait, gentle); expect(t[0]).toBeGreaterThan(0); expect(t[6]).toBeLessThan(100); });
  it('someone attentive needs 20 to 35 s', () => { for (const wait of [0, 0.3]) { const t = times(wait); expect(t[0]).toBeGreaterThan(20); expect(t[11]).toBeLessThan(35); } });
  it('dusk gathers faster with every flower that is awake, and not at all with none', () => { expect(VIGIL.gather).toHaveLength(4); expect(VIGIL.gather[0]).toBe(0); for (let k = 1; k < 4; k++) expect(VIGIL.gather[k]).toBeGreaterThan(VIGIL.gather[k - 1]); expect(VIGIL.gather[3]).toBe(1); });
});
