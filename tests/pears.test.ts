import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { level, levels, nightPlaces, useLevel } from '../src/level';
import { CELLAR, H, HOLLOW } from '../src/levels/pears';
import { create, step, type Input } from '../src/sim';
import { GLOBE } from '../src/sim-globe';
import { checkLevel } from './check';
import { checkNight } from './night-check';
import { put, run, still } from './night-lab';
import { back, cells, id, person, sees, stings, way } from './pears-player';

nightPlaces(true); const at = levels.findIndex(l => l.id === 'pears'); useLevel(at);
const fresh = (gentle = false) => { useLevel(at); return create(gentle); }, dice = (a: number) => () => { a = (a * 16807 + 7) % 2147483647; return a / 2147483647; };
/** Where one gets out who goes up in pear `i` and does nothing, or steers as he likes: 30 times. */
const rides = (i: number, how: 'random' | 'hands off' | 'left' | 'right' | 'pressing') => { const g = level.globes![i], out: { top: boolean; x: number; y: number; t: number; hp: number }[] = [];
  for (let k = 0; k < 30; k++) { const s = fresh(k % 2 === 1), r = dice(k * 77 + 5 + i); put(s, g.x + r() - 0.5, g.y - 0.6 + (r() - 0.5) * 0.8); s.t = r() * 5; let x = 0, in0 = -1; for (let n = 0; n < 120 * 20; n++) { if (n % 50 === 0) x = how === 'random' || how === 'pressing' ? (r() < 0.5 ? 1 : -1) : how === 'left' ? -1 : how === 'right' ? 1 : 0; step(s, { x: x as Input['x'], jump: how === 'pressing' && n % 40 < 12, dash: false }); if (in0 < 0 && s.noon!.globe!.in >= 0) in0 = n; const e = s.events.find(q => q.type === 'glass-pop'); if (e) { out.push({ top: e.n === 1, x: s.x, y: s.y, t: (n - in0) / 120, hp: s.hp }); break; } } } return out; };
const LAST = 12;

describe('the glass', () => {
  it('goes up through every tree, whoever steers: 30 of 30 are out at the top within 12 s, and nobody is stung', () => {
    for (const i of level.globes!.keys()) if (i !== LAST) for (const how of ['random', 'hands off', 'left', 'right', 'pressing'] as const) { const all = rides(i, how); expect(all.length, `pear ${i}, ${how}`).toBe(30); expect(all.filter(o => o.hp < 3), `pear ${i}, ${how}`).toEqual([]); expect(Math.max(...all.map(o => o.t)), `pear ${i}, ${how}`).toBeLessThan(12); expect(all.filter(o => o.top).length, `pear ${i}, ${how}`).toBeGreaterThanOrEqual(28); }
  }, 240000);
  it('in the last tree gets no further than the knot, and opens there by itself', () => { for (const how of ['random', 'hands off', 'left', 'right'] as const) for (const o of rides(LAST, how)) { expect([o.top, o.hp]).toEqual([false, 3]); expect(o.y).toBeLessThan(4); expect(o.t).toBeLessThan(12); } }, 60000);
  it('opens at a dash, and when jump is held long', () => { for (const inp of [(n: number) => ({ x: 0, jump: false, dash: n === 60 }), (n: number) => ({ x: 0, jump: n > 60, dash: false })] as ((n: number) => Input)[]) { const s = fresh(); put(s, 48.4, -3.4); const said = run(s, 1.4 + GLOBE.burst, (_q, n) => inp(n)); expect(said.some(e => e.type === 'glass-in')).toBe(true); expect(said.some(e => e.type === 'glass-pop' && !e.n)).toBe(true); } });
  it('hangs there again after three seconds, for slow players after one and a half', () => { for (const [gentle, secs] of [[false, GLOBE.back], [true, GLOBE.slow]] as const) { const s = fresh(gentle); put(s, 20.6, 0.3); run(s, 9, still, q => q.events.some(e => e.type === 'glass-pop')); const t = s.t; run(s, 5, still, q => !q.noon!.globe!.gone[0]); expect(s.t - t).toBeCloseTo(secs, 1); } });
  it('makes a tree blossom when each of its pears has rung', () => { const s = fresh(); put(s, 20.6, 0.3); expect(run(s, 2).filter(e => e.type === 'blossom').map(e => e.i)).toEqual([0]); });
  it('lets go of him when he falls out of the world of the living, and at every return all pears hang again', () => { const s = fresh(); put(s, 48.4, -3.4); run(s, 1); expect(s.noon!.globe!.in).toBe(1); s.hp = 1; s.safe = 0; s.noon!.globe!.in = -1; put(s, 51.6, 3); s.noon!.globe!.gone[1] = 3; run(s, 4, still, q => q.events.some(e => e.type === 'respawn')); expect(s.noon!.globe!.in).toBe(-1); });
});

describe('nobody can be shut in, and nobody gets round', () => {
  it('no crown can be climbed from the water, no hollow tree passed without going in at its foot', () => {
    // More than anybody can: 3.0 out of the sea, 12 to the side in the air, no nettle stings. Then one tree after another is closed at its foot.
    for (const [name, x, y, past] of [['the old trunk', 13, 3, 20], ['first', 42, -2.4, 56], ['chute', 101, -1, 114], ['second', 129, -2.6, 143], ['third', 161, -2.6, 177]] as const) { const all = cells([id(0, H.crown)], { jump: 7, leap: 6, kind: 'bold', shut: [x, y] }); expect([...all].map(back).filter(([a]) => a > past).slice(0, 3), name).toEqual([]); }
  }, 60000);
  it('from every place he can get to he gets to the bell, unhurt, even if he swims against nothing and jumps low', () => {
    const lifts = level.globes!.flatMap((g, i) => { const o = rides(i, 'hands off')[0]; return [{ from: [g.x, g.y - 0.5], to: [o.x, o.top ? H.sea - 0.5 : o.y] }]; });
    const all = cells([id(0, H.crown)], { jump: 7, leap: 6, kind: 'bold' }), good = new Set([id(196, H.crown)]), dear = new Set<number>(), bad: [number, number][] = [], NX = id(0, 0.5) - id(0, 0);
    for (const c of all) { if (good.has(c)) continue; const go = (from: number[]) => { const r = cells(from, { jump: 5, leap: 5, kind: 'shy', lifts, until: good }); return { r, ok: [...r].some(q => good.has(q)) }; }, one = go([c]); if (one.ok) { good.add(c); continue; }
      // Between two curtains, without glass: it costs him one sting to get out.
      const two = go([...one.r].flatMap(q => [q - 1, q + 1, q - NX, q + NX]).filter(q => stings(q) && all.has(q))); if (two.ok) dear.add(c); else { bad.push(back(c)); if (bad.length > 12) break; } }
    expect(bad).toEqual([]); expect(all.size).toBeGreaterThan(8000); expect(dear.size / all.size).toBeLessThan(0.08);
  }, 480000);
  it('people put down anywhere reach the next post', () => {
    for (const [x, y, to] of [[-10, 5, 0], [11, 0, 0], [22, -3, 0], [33, 8, 0], [40, -5, 0], [44, 6, 0], [54, 6, 0], [54, 10, 0], [64, 0, 2], [74, 9, 2], [82, -4, 2], [90, 8, 2], [99, -4, 2], [104.6, 7, 2], [112, 6, 2], [118, 0, 3], [127, -5, 3], [133, 6, 3], [141, 2, 3], [150, 9, 4], [153, -5, 4], [160, 8, 4], [175, 2.6, 4], [174, 6.4, 4], [174.6, -10, 4], [165.4, -9.6, 4]] as const) {
      const s = fresh(); put(s, x, y); s.post = to - 1; const deep = y < -7, w = way(deep), end = to > 3 ? w.length - 1 : w.findIndex(q => q.post === to), from = w.map((q, i) => [i, Math.hypot(q.x - x, (q.y - y) * 1.4) + (sees(s, q) ? 0 : 20)] as const).filter(([i]) => i <= end && i > w.findIndex(q => q.post === (to === 2 ? 0 : to - 1))).sort((a, b) => a[1] - b[1])[0][0];
      const r = person(s, { late: 0.3, greedy: deep, from, secs: 150, to: q => q.post >= to }); expect(s.won || s.post >= to, `from ${x}, ${y}: on the way to ${JSON.stringify(r.name)} at ${s.x.toFixed(1)}, ${s.y.toFixed(1)}: ${r.said.join(' ')}`).toBe(true);
    }
  }, 240000);
  it('who only hops along on the water gets past no tree', () => { for (const [x, y, wall] of [[10, 13, 13], [17, 11, 27.2], [32, 12, 42.2], [63, 13, 68.2], [116, 13, 129.2], [149, 13, 161.2]] as const) for (const beat of [18, 24, 32]) { const s = fresh(); put(s, x, y); run(s, 30, (_q, n) => ({ x: 1, jump: n % beat < beat / 2, dash: n % 90 === 0 })); expect(s.x, `from ${x}, stroke ${beat}`).toBeLessThan(wall); } });
  it('no glass gets into the cellar', () => { const s = fresh(); put(s, 170.8, -3.6); run(s, 9, (_q, n) => ({ x: n % 200 < 100 ? 1 : -1, jump: false, dash: false }), q => { expect(q.noon!.globe!.in < 0 || q.y > CELLAR.y1).toBe(true); return false; }); expect(HOLLOW.third[1]).toBe(CELLAR.x1); });
});

describe('people', () => {
  it.each([[0.25, true, false, 0], [0.35, false, false, 0], [0.45, false, false, 0], [0.35, false, false, 0.7], [0.3, true, true, 0], [0.3, false, true, 0]])('who sees everything %s s late gets to the bell (dash %s, wants everything %s, stops %s s at every thing)', (late, dash, greedy, shy) => { const s = fresh(); const r = person(s, { late, dash, greedy, shy }); expect(s.won, `on the way to ${JSON.stringify(r.name)}: ${r.said.join(' ')}`).toBe(true); expect(s.falls).toBeLessThan(4); if (greedy) expect(s.relics.every(Boolean)).toBe(true); });
  it('from every post on, in both ways of playing', () => { for (const gentle of [false, true]) for (const [n, p] of level.posts.entries()) { const s = fresh(gentle); put(s, p.x, p.y); s.post = n; const r = person(s, { late: 0.35, from: n === 4 ? way().findIndex(w => w.x === 158) : n === 1 ? way().findIndex(w => w.pear === 4) : way().findIndex(w => w.post === n) + 1 }); expect(s.won, `post ${n}, ${gentle}: ${JSON.stringify(r.name)}, ${r.said.join(' ')}`).toBe(true); } }, 120000);
  it.each([[0.6, 0, 13], [0.4, 0.7, 14]])('most slow ones get to the bell within four minutes: %s s late, stopping %s s at every thing, %s of 20', (late, shy, least) => { let won = 0; for (let k = 0; k < 20; k++) { const s = fresh(), r = dice(k * 991 + 17); for (let i = 0; i < 5; i++) r(); put(s, level.start.x + (r() - 0.5) * 2, level.start.y); s.t = r() * 6; person(s, { late: late + (r() - 0.5) * 0.1, shy }); if (s.won) won++; } expect(won).toBeGreaterThanOrEqual(least); }, 120000);
  it('the recorded run still gets there, unhurt, with every flower and all three flames', () => { const s = fresh(); for (const [a, n] of JSON.parse(readFileSync('tools/run-pears.json', 'utf8')).inputs as [number, number][]) for (let i = 0; i < n; i++) step(s, { x: ((a % 3) - 1) as Input['x'], jump: a % 6 >= 3, dash: a >= 6 }); expect([s.won, s.hp, s.falls, s.blooms.every(Boolean), s.relics.every(Boolean)]).toEqual([true, 3, 0, true, true]); });
});
checkLevel('pears'); checkNight('pears');
