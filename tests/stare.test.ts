import { beforeEach, describe, expect, it, vi } from 'vitest';
import { levels, useLevel } from '../src/level';
import { DT, HERO, create, noonAt, step, type State } from '../src/sim';
import { LOOK, hasMet, isAwake } from '../src/sim-gazer';
import { extraPools } from '../src/night';
import { Faces } from '../src/worlds/stare-faces';
import { survey } from '../src/worlds/stare-kit';
import { checkLevel } from './check';
import { person } from './stare-player';

vi.setConfig({ testTimeout: 60000 }); // whole levels are played here, and the machine may be busy
checkLevel('stare');
const at = levels.findIndex(l => l.id === 'stare'), L = levels[at], faces = L.solids.flatMap((o, i) => (o.kind === 'gazer' ? [i] : [])), mid = (i: number) => L.solids[i].x + L.solids[i].w / 2, top = (i: number) => L.solids[i].y + L.solids[i].h;
const still = { x: 0, jump: false, dash: false }, right = { x: 1, jump: false, dash: false }, run = (s: State, t: number, i = still) => { for (let n = 0; n < t / DT; n++) step(s, i); };
beforeEach(() => useLevel(at));
/** At flower `k` or post, with every flower before it awake. */
const from = (x: number, y: number, flowers: number, gentle = false) => { const s = create(gentle); for (let i = 0; i < flowers; i++) { s.blooms[i] = true; s.glow[i] = 1; s.woke[i] = 9; } let post = -1; L.posts.forEach((p, i) => { if (p.x <= x) post = i; }); Object.assign(s, { x, y, post }); for (const e of s.enemies) if (e.x < x + 2) e.alive = false; return s; };
const flowersBefore = (x: number) => L.blooms.filter(b => b.x < x).length;

describe('the pair behind the hollow', () => {
  it('leaves whoever has just climbed out at least a second on the bank before one of them can touch him', () => {
    for (const speed of [1, 0.7]) { const s = create(); Object.assign(s, { x: 70, y: 0.4, post: 0 }); let up = -1, met = -1; for (let n = 0; n < 1400 && met < 0; n++) { const near = L.solids.some(o => o.kind === 'ground' && o.x > s.x && o.x - s.x < 1 && o.y + o.h > s.y + 0.25 && o.y + o.h < s.y + 2.6); step(s, { x: speed, jump: near || s.vy > 0, dash: false }); if (up < 0 && s.x > 75 && s.y > 5.4) up = n; if (up >= 0 && s.enemies.some((e, i) => e.alive && L.spawns[i].x > 80 && Math.hypot(e.x - s.x, e.y - s.y) < 1)) met = n; } expect(up).toBeGreaterThan(0); expect(met, `speed ${speed}`).toBeGreaterThan(up); expect((met - up) * DT).toBeGreaterThan(1); }
  });
});
describe('the faces', () => {
  it('stand still by day, whatever he does under them', () => { const s = create(); s.enemies.forEach(e => { e.alive = false; }); Object.assign(s, { x: mid(faces[0]) - 2, y: 0 }); run(s, 4); expect(noonAt(s, faces[0])).toEqual([0, 0]); expect(isAwake(s, faces[0])).toBe(false); });
  it('wake with their flower, or once he has stood on the one before, and stay awake', () => {
    const s = from(103, 5.5, 3); run(s, 0.1); expect(faces.map(i => isAwake(s, i))).toEqual([true, true, true, true, false, false, false]);
    for (const k of [3, 4, 5, 6]) { Object.assign(s, { x: mid(faces[k]), y: top(faces[k]) + 0.4, vy: 0 }); run(s, 0.6); expect(s.ride).toBe(faces[k]); expect(hasMet(s, faces[k])).toBe(true); expect(isAwake(s, faces[Math.min(6, k + 1)])).toBe(true); }
    expect(faces.every(i => isAwake(s, i))).toBe(true);
  });
  it('sink to where a plain jump reaches them, then carry him up to their full height', () => {
    const s = from(18.2, 0, 1); run(s, 3); expect(top(faces[0]) + noonAt(s, faces[0])[1]).toBeCloseTo(Math.max(LOOK.over, top(faces[0]) - L.solids[faces[0]].my!), 1);
    for (let n = 0; n < 480 && s.ride !== faces[0]; n++) step(s, { x: 0, jump: n < 50, dash: false }); expect(s.ride).toBe(faces[0]); s.x = mid(faces[0]) + noonAt(s, faces[0])[0]; run(s, 3); expect(s.ride).toBe(faces[0]); expect(s.y).toBeCloseTo(top(faces[0]), 1);
  });
  it('never squeeze him: sinking on to him, a face lets him through', () => { const s = from(20, 0, 1); run(s, 4); expect(s.hp).toBe(3); expect(s.y).toBeCloseTo(0); expect(s.falls).toBe(0); });
  it('whoever stands anywhere on a face can wait there as long as he likes', () => { for (const k of [3, 4, 5, 6]) for (const d of [-1.4, 0, 1.4]) { const s = from(103, 5.5, 3); for (const i of faces) { s.noon!.gazer!.awake[i] = s.noon!.gazer!.met[i] = true; } s.enemies.forEach(e => { e.alive = false; }); Object.assign(s, { x: mid(faces[k]) + d, y: top(faces[k]) + 0.05 }); run(s, 12); expect(s.ride, `${k} ${d}`).toBe(faces[k]); expect(s.falls).toBe(0); } });
  it('the four over open sky: 12 apart, without a dash, waiting 0 to 3 s on each', () => { for (const late of [0.15, 0.25, 0.35]) for (const pace of [0, 0.5, 1, 1.5, 2, 3]) { const r = person(from(103, 5.5, 3), late, pace, { to: 160.4, most: 60, seed: 3 }); expect(r.x, `${late} ${pace}`).toBeGreaterThan(160); expect(r.falls, `${late} ${pace}`).toBe(0); } });
  it('every face that moves stands in a pool of night', () => {
    survey(); const n0 = extraPools.length, F = new Faces(), pools = extraPools.slice(n0), s = from(15, 0, 1), f = { dt: 1 / 60, time: 0, hx: 15, hy: 0 } as never as { dt: number; time: number; hx: number; hy: number };
    for (const [x, y, t] of [[18, 0, 3], [50, 0.4, 3], [103, 5.5, 3], [mid(faces[3]), top(faces[3]) + 0.1, 3], [mid(faces[4]), top(faces[4]) + 0.1, 3]]) { if (x > 40) { s.glow[1] = s.glow[2] = 1; s.woke[1] = s.woke[2] = 9; } s.enemies.forEach(e => { e.alive = false; }); Object.assign(s, { x, y, vx: 0, vy: 0 });
      for (let k = 0; k < t * 60; k++) { step(s, still); step(s, still); f.time += f.dt; f.hx = s.x; f.hy = s.y; F.update(s, f as never); faces.forEach((i, j) => { const [ox, oy] = noonAt(s, i); if (Math.hypot(ox, oy) > 0.6) { expect(pools[j].r, `face ${j} at ${x}`).toBeGreaterThan(1.2); expect(Math.hypot(pools[j].x - mid(i) - ox, pools[j].y - top(i) - oy)).toBeLessThan(1.5); } }); } }
  });
});
describe('the hill that turns round', () => {
  const planks = L.solids.flatMap((o, i) => (o.wake === 3 ? [i] : []));
  it('its neck comes down as one bridge without a gap, never steeper than he walks', () => { expect(planks.length).toBe(12); planks.forEach((i, k) => { const o = L.solids[i]; expect(o.x).toBeCloseTo(171 + k); expect(top(i) - (k ? top(planks[k - 1]) : 10)).toBeLessThan(0.2); expect(o.after!).toBeLessThan(1.4); }); expect(top(planks[11])).toBeCloseTo(12); });
  it('whoever runs on from the flower at once, or waits, walks across and does not fall', () => { for (const wait of [0, 0.4, 1, 3]) { const s = from(162.6, 10, 3); s.enemies.forEach(e => { e.alive = false; }); let t = -1; for (let n = 0; n < 120 * 8 && s.x < 185; n++) { if (t < 0 && s.glow[3] > 0) t = 0; if (t >= 0) t += DT; step(s, t < 0 || t > wait ? right : still); } expect(s.x, `${wait}`).toBeGreaterThan(184.9); expect(s.falls).toBe(0); } });
  it('before that the gap has a floor and steps back up to the flower', () => { const s = from(176, 6, 3); s.enemies.forEach(e => { e.alive = false; }); let hold = 0; for (let n = 0; n < 120 * 8 && s.x > 164; n++) { if (s.grounded && hold <= 0 && L.solids.some((o, i) => o.kind === 'ground' && o.wake === undefined && o.x + o.w < s.x && o.x + o.w > s.x - 1 && top(i) > s.y + 0.3)) hold = 40; step(s, { x: -1, jump: hold-- > 0, dash: false }); } expect(s.x).toBeLessThan(164.2); expect(s.y).toBeCloseTo(10); expect(s.falls).toBe(0); });
});
describe('people who see it for the first time', () => {
  it('late by 0.25 and 0.35 s, without a dash, 8 of 8 get there within 50 s', () => { for (const late of [0.25, 0.35]) for (const pace of [0, 0.8, 1.6, 3]) { const r = person(create(), late, pace, { seed: 1 + pace * 5 }); expect(r.won, `${late} ${pace} at ${r.x}`).toBe(true); expect(r.time, `${late} ${pace}`).toBeLessThan(50); expect(r.faces.length).toBe(7); } });
  it('five seconds of looking round after each flower changes nothing', () => { for (const gentle of [false, true]) { const r = person(create(gentle), 0.25, 0.8, { still: 5 }); expect(r.won, `${gentle} at ${r.x}`).toBe(true); expect(r.falls).toBe(0); } });
  it('the bell can be reached from every flower and post, in both modes', () => { for (const gentle of [false, true]) for (const p of [...L.blooms, ...L.posts]) { const r = person(from(p.x - 0.5, p.y, flowersBefore(p.x), gentle), 0.25, 0.8); expect(r.won, `${p.x} ${gentle} at ${r.x}`).toBe(true); } });
  it('and after a fall between the faces', () => { for (const gentle of [false, true]) { const s = from(103, 5.5, 3, gentle); s.enemies.forEach(e => { e.alive = false; }); Object.assign(s, { x: 120, y: 2 }); for (let n = 0; n < 1200 && !(n > 30 && s.grounded); n++) step(s, still); expect(s.y).toBeGreaterThan(-1); const r = person(s, 0.25, 0.8); expect(r.won, `${gentle} at ${r.x}`).toBe(true); } });
  it('and with only one flame left', () => { const s = create(); s.hp = 1; for (const e of s.enemies) if (e.x > 25 && e.x < 45) e.alive = false; expect(person(s, 0.25, 0.8).won).toBe(true); });
  it('holding right alone does not finish', () => { const s = create(); run(s, 60, right); expect(s.won).toBe(false); });
  it('no sign and no flower stands in the way of another, and the first face hangs over firm ground', () => { expect(L.signs.length).toBeGreaterThanOrEqual(3); expect(L.solids.some(o => o.kind === 'ground' && mid(faces[0]) - 3 > o.x && mid(faces[0]) + 3 < o.x + o.w && o.y + o.h === 0)).toBe(true); expect(HERO.w).toBeLessThan(2 * 1.7); });
});
