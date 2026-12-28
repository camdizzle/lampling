import { readFileSync } from 'node:fs';
import { beforeEach, describe, expect, it } from 'vitest';
import { levels, useLevel, type Solid } from '../src/level';
import { DRIFT, DT, HERO, create, driftAt, driftSeen, isGone, step, type State } from '../src/sim';
import { checkLevel } from './check';
import { wander } from './fall-stranger';
import { FORKS, GREAT, L, mid, play, spots, type Person } from './fall-player';
checkLevel('fall');
const at = levels.findIndex(l => l.id === 'fall'), still = { x: 0, jump: false, dash: false }, right = { x: 1, jump: false, dash: false }, leaves = L.solids.map((o, i) => ({ o, i })).filter(q => q.o.kind === 'drift' && q.i !== GREAT), great = L.solids[GREAT];
const speed = (o: Solid) => o.my! / o.period!, onLeaf = (i: number, t = 0): State => { const o = L.solids[i], s = create(); s.t = t; const [x, y] = driftAt(o, t); s.enemies.forEach(e => { e.alive = false; }); Object.assign(s, { x: o.x + o.w / 2 + x, y: o.y + o.h + y }); for (let n = 0; n < 24; n++) step(s, still); return s; };
/** The moment at which leaf `i` is `k` of the way down. */
const when = (i: number, k: number) => { const o = L.solids[i]; return (((k - (o.phase ?? 0)) % 1) + 1) % 1 * o.period!; };
beforeEach(() => useLevel(at));

describe('falling leaves', () => {
  it('stands in its place, and draws its own platforms', () => { expect(at).toBeGreaterThan(levels.findIndex(l => l.id === 'orchard')); expect(at).toBeLessThan(levels.findIndex(l => l.id === 'nest')); expect(L.own).toBe(true); });
  it('sink steadily for ever, and only move at once where nobody can see them', () => {
    let uneven = 0, seen = 0, pop = 0;
    for (const { o } of leaves) for (let t = 0; t < o.period! * 2.2; t += 1 / 30) { const d = driftAt(o, t)[1] - driftAt(o, t + 1 / 30)[1], a = driftSeen(o, t), b = driftSeen(o, t + 1 / 30); if (d < 0) seen = Math.max(seen, a, b); else uneven = Math.max(uneven, Math.abs(d * 30 - speed(o))); pop = Math.max(pop, Math.abs(a - b)); }
    expect(uneven).toBeLessThan(1e-6); expect(seen).toBeLessThan(0.01); expect(pop).toBeLessThan(0.1);
  });
  it('carry whoever stands on them, at 1.2 to 2.5 a second, and let him through from below', () => {
    for (const p of spots.filter(q => q.drift)) {
      const i = p.ids[0], o = L.solids[i], s = onLeaf(i, when(i, 0.3)), y0 = s.y; expect(speed(o)).toBeGreaterThan(1.1); expect(speed(o)).toBeLessThan(2.51);
      for (let n = 0; n < 120; n++) { step(s, still); expect(s.ride).toBe(i); expect(s.grounded).toBe(true); expect(Math.abs(s.y - (o.y + o.h + driftAt(o, s.t)[1]))).toBeLessThan(0.05); } expect(y0 - s.y).toBeCloseTo(speed(o), 1);
      const u = onLeaf(i, when(i, 0.3)); u.y -= 1.5; u.vy = 14; u.grounded = false; u.ride = -1; let high = -99; for (let n = 0; n < 90; n++) { step(u, still); high = Math.max(high, u.y - (o.y + o.h + driftAt(o, u.t)[1])); } expect(high).toBeGreaterThan(0.3); expect(u.ride).toBe(i);
    }
  });
  it('let go of him only when they are almost gone', () => { const { o, i } = leaves.find(q => q.o.x > 48)!, s = onLeaf(i, when(i, 0.7)); expect(s.ride).toBe(i); while (s.ride === i) step(s, still); expect(driftSeen(o, s.t)).toBeLessThan(DRIFT.firm + 0.02); expect(s.y).toBeLessThan(L.floors![0].y + 3); });
  it('always leave another leaf above: straight up, again and again, climbs even with a look each time', () => {
    for (const p of spots.filter(q => q.drift && q.x0 > 48)) { const i = p.ids[0], s = onLeaf(i, when(i, 0.72)), y0 = s.y; let stood = 0, hold = 0, best = y0; for (let n = 0; n < 120 * 9; n++) { stood = s.grounded ? stood + 1 : 0; if (stood > 0.5 * 120) hold = 50; step(s, { x: 0, jump: hold-- > 0, dash: false }); if (s.grounded) best = Math.max(best, s.y); } expect(best - y0, `column ${mid(p)}`).toBeGreaterThan(4); }
  });
  it('sink into the bed before they fade there, and end under the open sky below where a fall is a fall', () => { for (const { o } of leaves) { const low = o.y + o.h - o.my!; if (o.x < 38) expect(low + 0.5).toBeLessThan(o.x < 24 ? 20.6 : 21.6); else { expect(low).toBeGreaterThan(L.floors![0].y + 1); expect(low).toBeLessThan(L.floors![0].y + 2); } } });
});

describe('the great leaf', () => {
  const rim = (): State => { const s = create(); return Object.assign(s, { x: great.x + 1, y: great.y + great.h, post: 2 }); };
  it('waits for as long as it takes, then sets off softly', () => { const s = create(); Object.assign(s, { x: 153, y: 25, post: 2 }); for (let n = 0; n < 120 * 20; n++) step(s, still); expect(s.sunk[GREAT]).toBe(0); expect(driftAt(great, s.t, 0)).toEqual([0, -0]); const u = rim(); for (let n = 0; n < 24; n++) step(u, still); expect(u.sunk[GREAT]).toBeGreaterThan(0); expect(great.y + great.h - u.y).toBeLessThan(0.1); });
  it('takes even somebody who never moves all the way down, for one flame at most', () => { for (let d = 0.2; d < 4; d += 0.4) { const s = rim(); s.x = great.x + d; for (let n = 0; n < 120 * 14; n++) step(s, still); expect(s.y).toBeLessThan(0.5); expect(s.hp).toBeGreaterThan(1); expect(s.falls).toBe(0); } });
  it('spares whoever stands at its left edge', () => { const s = rim(); s.x = great.x + 0.6; for (let n = 0; n < 120 * 14; n++) step(s, still); expect(s.hp).toBe(3); });
  it('is back at the top soon after, and after a return to the post', () => {
    const s = rim(); for (let n = 0; n < 120; n++) step(s, still); expect(s.sunk[GREAT]).toBeCloseTo(1, 1); Object.assign(s, { x: 153, y: 25 }); for (let n = 0; n < 120 * 17; n++) step(s, still); expect(s.sunk[GREAT]).toBe(0); expect(isGone(s, GREAT)).toBe(false);
    const u = rim(); for (let n = 0; n < 240; n++) step(u, still); u.y = -20; step(u, still); expect(u.x).toBe(L.posts[2].x); expect(u.sunk[GREAT]).toBe(0);
  });
  it('slips past every branch without passing through it', () => { const slabs = L.solids.filter(q => q.kind === 'ground' && q.w < 6 && q.x > 154.5 && q.x + q.w < 166.1); expect(slabs.length).toBe(4); let bad = 0; for (let t = 0; t < great.period!; t += DT) { const [x, y] = driftAt(great, 0, t), a = great.x + x, top = great.y + great.h + y; for (const q of slabs) if (a < q.x + q.w && a + great.w > q.x) if (top > q.y + 0.01 && top - great.h < q.y + q.h) bad++; } expect(bad).toBe(0); });
  it('leaves room to stand under the thorns, and nobody walks off a branch into one', () => {
    for (const x of [162.2, 164]) { const s = create(); Object.assign(s, { x, y: 13.8, post: 2 }); for (let n = 0; n < 240; n++) step(s, { x: -1, jump: false, dash: false }); expect(s.hp).toBe(3); }
  });
});

describe('people who are not perfect', () => {
  const crowd: Record<string, Person> = { '0.25 s late': { late: 0.25, wary: true }, '0.4 s late': { late: 0.4, wary: true }, 'stops and looks': { late: 0.25, pause: 1.3, wary: true }, 'only what is in front, 0.4 s late': { late: 0.4 } };
  for (const [name, who] of Object.entries(crowd)) it.each([-1, 0, 1, 2])(`${name}: finishes from post %i, and is not hurt in the first 3 s`, post => {
    const runs = Array.from({ length: 6 }, (_, i) => play(who, { t: i * 1.37, seed: 11 + i * 97, post })), times = runs.map(r => r.time).sort((a, b) => a - b);
    for (const r of runs) { expect(r.stuck).toBe(false); expect(r.s.won).toBe(true); for (const h of r.hurts) expect(h.after, `at ${h.x}`).toBeGreaterThan(3); }
    expect(runs.reduce((n, r) => n + r.falls.length, 0)).toBeLessThan(3); if (post < 0) { expect(times[0]).toBeGreaterThan(38); expect(times[5]).toBeLessThan(95); }
  }, 60000);
  it('somebody clumsy as well as late falls now and then, and still gets there', () => { const runs = Array.from({ length: 10 }, (_, i) => play({ late: 0.4, clumsy: 2.2 }, { t: i * 0.37, seed: 11 + i * 97 })); expect(runs.filter(r => r.s.won).length).toBe(10); const n = runs.reduce((k, r) => k + r.falls.length, 0) / 10; expect(n).toBeGreaterThan(0.5); expect(n).toBeLessThan(5); }, 60000);
  it('there is a way on from every place he can stand', () => {
    for (const [x, y] of [[11.4, 20.6], [19, 20.6], [25, 21.6], [31, 21.6], [37.6, 21.6], [28.9, 32.6], [70.9, 20], [76.6, 20], [155.4, 0], [165.5, 0], [163, 23.5], [163, 13.8], [154.3, 25]]) for (const t of [0, 1.1, 2.3]) expect(play({ late: 0.4 }, { from: { x, y }, t }).s.won, `from ${x}, ${y}`).toBe(true);
  }, 60000);
  it('a stranger who sees only what is in the picture gets through at the first try, in about a minute', () => {
    for (const post of [-1, 1, 2]) { const r = Array.from({ length: 8 }, (_, i) => wander({ late: 0.35, think: [0.25, 0.7], aim: 0.8, tap: 0.15 }, { t: i * 1.13, seed: 31 + i * 71, post })), times = r.map(a => a.time).sort((a, b) => a - b); expect(r.filter(a => a.won).length, `from post ${post}`).toBeGreaterThan(6); expect(r.reduce((n, a) => n + a.falls, 0)).toBeLessThan(8); if (post < 0) { expect(times[4]).toBeGreaterThan(48); expect(times[4]).toBeLessThan(95); } }
  }, 60000);
  it('whoever steps off the upper branch in the trunk does not drop onto thorns', () => { for (let v = 0; v <= 8; v += 0.5) { const s = create(); Object.assign(s, { x: 161.7, y: 23.5, post: 2 }); s.sunk[GREAT] = 13; for (let n = 0; n < 240; n++) step(s, { ...still, x: s.grounded && s.y > 23 ? -Math.max(0.1, v / 8) : 0 }); expect(s.y).toBeLessThan(0.5); expect(s.hp, `at ${v}`).toBe(3); } });
  it('whoever drops from the rim without the leaf lands and goes on', () => { for (let x = 155.8; x < 165.6; x += 0.7) { const s = create(); Object.assign(s, { x, y: 27, post: 2, grounded: false }); s.sunk[GREAT] = 11; for (let n = 0; n < 120 * 40 && !s.won; n++) step(s, { ...still, x: s.y < 0.6 ? 1 : s.x > 161 ? -1 : s.x < 157.5 ? 1 : 0 }); expect(s.won, `${x}`).toBe(true); expect(s.falls).toBe(0); } });
  it('holding right alone does not finish', () => { const s = create(); for (let n = 0; n < 120 * 60; n++) step(s, right); expect(s.won).toBe(false); });
});

describe('the lay of it', () => {
  it('the recorded run still ends unhurt, with every flower and Old Flame', () => { const s = create(); for (const [a, n] of JSON.parse(readFileSync('tools/run-fall.json', 'utf8')).inputs as [number, number][]) for (let k = 0; k < n; k++) step(s, { x: (a % 3) - 1, jump: a % 6 >= 3, dash: a >= 6 }); expect(s.won).toBe(true); expect(s.hp).toBe(3); expect([...s.relics, ...s.blooms].every(Boolean)).toBe(true); });
  it('has 3 posts, 45 to 75 motes, 3 Old Flames, 4 creatures and few signs', () => { expect([L.posts.length, L.relics.length, L.spawns.length]).toEqual([3, 3, 4]); expect(L.motes.length).toBeGreaterThan(44); expect(L.motes.length).toBeLessThan(76); expect(L.signs.length).toBeLessThan(5); });
  it('no creature reaches a fork, or the leaves next to one', () => { for (const e of L.spawns) for (const [a, b] of FORKS) if (e.x > 48) expect(Math.min(Math.abs(e.x - 0.6 - b), Math.abs(e.x + 0.6 - a)) > 4 && (e.x < a || e.x > b), `${e.x}`).toBe(true); });
  it('the first column after each fork is no further than a step and a hop', () => { for (const p of spots.filter(q => !q.drift && q.x1 < 150)) { const next = spots.find(q => q.x0 > p.x1)!; expect(next.x0 - p.x1).toBeLessThan(2.6 + HERO.w); expect(L.solids[next.ids[0]].w).toBeGreaterThan(2.4); } });
});
