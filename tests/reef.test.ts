import { expect, it } from 'vitest';
import { levels, useLevel, type Solid } from '../src/level';
import { create, HERO, step, TUNE, type Input, type State } from '../src/sim';
import { checkLevel } from './check';

checkLevel('reef');

const l = levels.find(x => x.id === 'reef')!, top = (o: Solid) => o.y + o.h;
const fresh = () => { useLevel(levels.indexOf(l)); return create(); };
/** The platform under (x, y), whether it is open yet or not. */
const on = (x: number, y: number) => { const o = l.solids.find(o => x >= o.x && x <= o.x + o.w && Math.abs(top(o) - y) < 0.01); expect(o, `nothing at ${x}, ${y}`).toBeDefined(); return o!; };
const play = (s: State, seconds: number, inp: (s: State, n: number) => Input) => { for (let n = 0; n < seconds * 120 && !s.won; n++) step(s, inp(s, n)); return s; };

it('has the parts a world 2 level needs', () => {
  expect(l.world).toBe(2); expect(l.dashFromStart).toBe(true); expect(l.start).toEqual({ x: 0, y: 0 }); expect(l.gates).toBeUndefined(); expect(l.fade).toBeUndefined();
  for (const [n, min, max] of [[l.blooms.length, 9, 14], [l.posts.length, 5, 9], [l.motes.length, 45, 75], [l.relics.length, 3, 3], [l.spawns.length, 14, 20]]) { expect(n).toBeGreaterThanOrEqual(min); expect(n).toBeLessThanOrEqual(max); }
  for (const o of l.solids) { expect(o.x).toBeGreaterThanOrEqual(-14); expect(o.x + o.w).toBeLessThanOrEqual(210); expect(o.y).toBeGreaterThanOrEqual(-10); expect(top(o)).toBeLessThanOrEqual(45); }
  for (const s of l.spawns) expect(['squint', 'drifter', 'roly']).toContain(s.kind);
  for (const s of l.signs) { expect(s.text.length).toBeLessThanOrEqual(62); expect(s.text).not.toMatch(/[–—]/); }
});

it('every wake number exists, and every flower owns something', () => {
  const owned = [...l.solids, ...l.winds].map(o => o.wake).filter(w => w !== undefined);
  for (const w of [...owned, ...l.spawns.map(s => s.wake).filter(w => w !== undefined)]) expect(l.blooms[w!], `flower ${w}`).toBeDefined();
  l.blooms.forEach((_, i) => expect(owned, `flower ${i} opens nothing`).toContain(i));
  for (const o of l.solids) expect(o.wake !== undefined, JSON.stringify(o)).toBe(o.kind === 'leaf');
  for (const w of l.winds) expect(w.wake, JSON.stringify(w)).toBeDefined();
});

it('no fan keeps a runner waiting', () => {
  // Across at a run and up at the speed of a shoal, one after the other: no way round is shorter than that by much.
  for (const o of l.solids) if (o.wake !== undefined) {
    const b = l.blooms[o.wake], far = Math.max(0, o.x - b.x, b.x - o.x - o.w), high = Math.abs(top(o) - b.y);
    expect(o.after ?? 0, `fan at ${o.x}`).toBeLessThanOrEqual(far / TUNE.speed + high / 9);
  }
});

it('walking, or walking and jumping, to the right does not finish', () => {
  expect(play(fresh(), 60, () => ({ x: 1, jump: false, dash: false })).won).toBe(false);
  expect(play(fresh(), 90, (_, n) => ({ x: 1, jump: n % 70 < 40, dash: false })).won).toBe(false);
});

it('no jump on the way needs more than 85 percent of the best one', () => {
  // Measured with the simulation, edge to edge: [rise, gap for a jump, gap for a jump and a dash].
  const best = [[-4, 9.02, 14.19], [-2, 8.16, 13.32], [-1, 7.76, 12.79], [0, 7.36, 12.19], [1, 6.82, 11.52], [2, 6.29, 10.72], [2.8, 5.56, 9.72]];
  const reach = (rise: number, dash: boolean) => { const i = Math.max(1, best.findIndex(b => b[0] >= rise)), a = best[i - 1], b = best[i], k = (rise - a[0]) / (b[0] - a[0]), c = dash ? 2 : 1; return a[c] + (b[c] - a[c]) * k; };
  const ways: [number, number][][] = [
    [[8, 0], [12, 2.6], [17, 5], [24, 6]], [[48, 7.6], [53, 8.4], [60, 8]], [[78, 8], [70, 10.8], [66, 13], [61, 14]], [[76, 8], [79, 10.8], [82, 13.2], [87, 15]],
    [[106, 17], [115, 17.4], [120, 17.8], [126, 17], [134, 17.6], [139, 18.2], [145, 18.6]], [[135, 22.8], [129, 24.4], [122, 25.4], [114, 27]],
    [[114, 27], ...[28, 28.4, 28, 27.2, 26].map((y, i): [number, number] => [121 + i * 6.3, y]), [153, 24.6], [159, 23], [172, 19.8]], [[117, 13.4], [126, 12.4], [122.8, 14.6], [126, 17]],
    [[185, 19.8], [192, 22.2], [197, 24.6], [203, 26.6]], [[187, 26.6], [178, 27.6]], [[177.5, 35], [182, 35.8], [188, 36], [195, 35.4]], [[204, 35.4], [203, 37.8], [199, 39.6], [192, 41.4]],
  ];
  let dashes = 0;
  for (const w of ways) for (let i = 1; i < w.length; i++) {
    const a = on(...w[i - 1]), b = on(...w[i]), gap = Math.max(0, b.x - a.x - a.w, a.x - b.x - b.w), rise = top(b) - top(a), dash = gap > reach(rise, false); if (dash) dashes++;
    expect(rise, `${w[i - 1]} to ${w[i]}`).toBeLessThanOrEqual(2.801); expect(gap / reach(rise, dash), `${w[i - 1]} to ${w[i]}`).toBeLessThanOrEqual(0.85);
  }
  // The gap the sign talks about is the only one that needs the dash.
  expect(dashes).toBe(1);
});

it('standing still at any post, awake or asleep around it, is safe', () => {
  for (const up of [false, true]) l.posts.forEach((p, i) => {
    const s = fresh(); Object.assign(s, { x: p.x, y: p.y, post: i }); if (up) { s.glow.fill(1); s.woke.fill(9); }
    play(s, 20, () => ({ x: 0, jump: false, dash: false })); expect(s.hp, `post ${i}`).toBe(3); expect(s.x).toBeCloseTo(p.x, 5); expect(s.y).toBeCloseTo(p.y, 5);
  });
});

it('the world is closed at both ends', () => {
  for (const x of [-1, 1]) {
    const s = fresh(); if (x > 0) Object.assign(s, { x: 206, y: 35.4, post: 6 });
    // Only the walls are asked about here.
    s.enemies.forEach(e => { e.alive = false; }); s.glow.fill(1); s.woke.fill(9); play(s, 30, (_, n) => ({ x, jump: n % 60 < 40, dash: n % 90 > 70 })); expect(s.x).toBeGreaterThan(-12); expect(s.x).toBeLessThan(208); expect(s.falls).toBe(0);
  }
});

it('the Old Flame in the hollow cannot be had by falling past it', () => {
  // Every flower up to the one that opens the fans below is awake; the deaths are aimed at the flame from each edge near it.
  for (const [x, y] of [[116.6, 17.4], [119.5, 17.8], [122.3, 17.8], [124.9, 17], [130.7, 17], [132.9, 17.6]]) for (let d = 0; d < 60; d += 3) for (const aim of [-1, 1]) {
    const s = fresh(); Object.assign(s, { x, y, post: 1 }); for (let i = 0; i < 8; i++) { s.glow[i] = 1; s.woke[i] = 9; }
    for (let n = 0; n < 240 && s.falls === 0; n++) step(s, { x: s.y > 16.9 ? aim : Math.sign(127.6 - s.x), jump: false, dash: s.y < 16.9 && n > d + 20 && n < d + 26 }); expect(s.relics[1], `from ${x}, dash at ${d}`).toBe(false);
  }
});

it('there is room to stand, and to jump a little, on every platform of the way', () => {
  for (const o of l.solids) if (o.kind === 'leaf') for (const x of [o.x + 0.4, o.x + o.w / 2, o.x + o.w - 0.4]) expect(l.solids.filter(q => q.kind === 'ground' && x > q.x && x < q.x + q.w && q.y < top(o) + HERO.h + 1.4 && top(q) > top(o)), `over the fan at ${o.x}`).toEqual([]);
});

it('only four creatures are put to sleep by a flower, and the rest are up and about', () => {
  expect(l.spawns.filter(s => s.wake !== undefined).map(s => s.wake)).toEqual([1, 2, 7, 9]);
  // Never more than three awake ones within the width of a short run on one floor.
  for (const a of l.spawns) expect(l.spawns.filter(b => b.wake === undefined && b.y === a.y && b.x >= a.x && b.x < a.x + 9).length, `from ${a.x}`).toBeLessThanOrEqual(3);
});

it('no creature hangs where a full jump of the high wave or the last wide gap goes', () => {
  for (const s of l.spawns) expect(s.x > 116 && s.x < 170 && s.y > 24.6, JSON.stringify(s)).toBe(false);
});

/** The three sleepwalkers in a row, met at a run by someone who jumps `off` units before the first and sees everything 0.25 s late. */
const meetRow = (off: number) => {
  const s = fresh(), ids = l.spawns.map((p, i) => ({ p, i })).filter(q => q.p.roams && q.p.y === 8).map(q => q.i), seen: number[][] = []; expect(ids.length).toBe(3); Object.assign(s, { x: 58.6, y: 8, post: 0 }); let best = 0, hurt = false;
  for (let n = 0; n < 700 && !hurt && s.x < 78 && !(best && s.grounded); n++) {
    seen.push(s.enemies.map(e => e.x)); const old = seen[Math.max(0, n - 30)], next = ids.find(i => s.enemies[i].alive && s.enemies[i].x > s.x - 0.6); let x = 1, jump = !s.grounded;
    if (next !== undefined) { const far = s.enemies[next].x - s.x; if (s.grounded) jump = far < off && far > 0.8; else { const t = (s.vy + Math.sqrt(s.vy * s.vy + 100 * Math.max(0, s.y - 8.9))) / 50, v = (old[next] - 0.7 - 2.8 * t - s.x) / Math.max(0.05, t); x = v > s.vx + 0.6 ? 1 : v < s.vx - 1.5 ? (v < 0 ? -1 : 0) : s.vx > 4 ? 1 : 0; } }
    step(s, { x, jump, dash: false }); for (const e of s.events) { if (e.type === 'stomp') best = Math.max(best, e.n ?? 0); if (e.type === 'hurt') hurt = true; }
  }
  return { best, hurt };
};
it('the row of sleepwalkers can be bounced across from almost any first jump that lands', () => {
  let landed = 0, all = 0; for (let off = 3; off <= 8; off += 0.25) { const r = meetRow(off); if (r.best) landed++; if (r.best === 3 && !r.hurt) all++; }
  expect(landed).toBeGreaterThan(12); expect(all / landed).toBeGreaterThan(0.8);
});

it('from the flower on the branch a runner never has to slow down, and the leap at the end lands from half a unit too early', () => {
  for (const early of [0.05, 0.3, 0.6]) {
    const s = fresh(); Object.assign(s, { x: 206.4, y: 26.6, post: 6 }); s.safe = 0; let slow = 0, up = 0;
    for (let n = 0; n < 600 && s.x > 175.3 && s.y > 21; n++) { if (s.grounded && s.x < 186 + early) up = 50; step(s, { x: -1, jump: up-- > 0, dash: false }); if (n > 30 && s.vx > -7.9) slow++; if (s.x < 181 && s.grounded) break; }
    expect(s.y, `leaping ${early} early`).toBeCloseTo(27.6, 3); expect(slow).toBe(0); expect(s.hp).toBe(3);
  }
});

it('whoever falls short of the leap lands on the foot, unhurt, and can climb again', () => {
  const s = fresh(); for (let i = 0; i <= 10; i++) { s.glow[i] = 1; s.woke[i] = 9; } Object.assign(s, { x: 190, y: 26.6, post: 6 });
  play(s, 3, s => ({ x: s.y > 26 ? -1 : 0, jump: false, dash: false })); expect(s.y).toBeCloseTo(19.8, 3); expect(s.hp).toBe(3); expect(s.x).toBeGreaterThan(175);
});
