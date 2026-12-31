import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { level, levels, nightPlaces, useLevel } from '../src/level';
import { AWNINGS, CELLAR, CRATES, FRONT, HILL, M, OPEN, TERRACE, UMBRELLAS } from '../src/levels/market';
import { create, step, type Input } from '../src/sim';
import { hopOf } from '../src/sim-rattle';
import { checkLevel } from './check';
import { GREEDY, person, type Who } from './market-player';
import { checkNight } from './night-check';
import { put, right, run, still } from './night-lab';

nightPlaces(true); const at = levels.findIndex(l => l.id === 'market'); useLevel(at);
const inside = (x: number, y: number, gentle = false) => { useLevel(at); return put(create(gentle), x, y); };
const cups = level.spawns.flatMap((p, i) => (p.kind === 'cup' ? [i] : []));
/** Presses at a beat: `hold` of every `per` steps. */
const taps = (hold: number, per: number, x: 1 | 0 | -1 = 1) => (_s: unknown, n: number): Input => ({ x, jump: n % per < hold, dash: false });

describe('they jump when he lands', () => {
  it('the first safe place shows it: whoever only climbs the two steps sees the cup on the awning hop at every landing, and it cannot reach him', () => {
    const s = inside(1, M.stage); let hops = 0, up = false; run(s, 7, (q, n) => ({ x: q.x > 8.6 ? 0 : 1, jump: n % 100 < 22, dash: false }), q => { const h = hopOf(q, 0) > 0.5; if (h && !up) hops++; up = h; return false; }); expect(hops).toBeGreaterThan(2); expect(s.hp).toBe(3); expect(s.y).toBeLessThan(4.6);
  });
  it('the white hill calls the whole street', () => { const s = inside(HILL.x, 9); let n = 0; const said = run(s, 1.4, still, q => { n = Math.max(n, cups.filter(i => hopOf(q, i) > 0.5).length); return false; }); expect(said.some(e => e.type === 'boom')).toBe(true); expect(n).toBe(cups.filter(i => Math.abs(level.spawns[i].x - HILL.x) < HILL.see - 2).length); expect(n).toBeGreaterThan(5); });
  it('he can walk up on the hill from either side, once he has hopped on to its foot', () => { for (const [x, d] of [[93, 1], [109, -1]] as const) { const s = inside(x, 0.05); run(s, 4, (q, n) => ({ x: Math.abs(q.x - HILL.x) < 0.3 ? 0 : d, jump: n > 10 && n < 50 && q.y < 0.95, dash: false })); expect(s.y, `from ${x}`).toBeCloseTo(HILL.y); } });
  it('jumping when one of them is 1.4 to 3.6 away is safe nearly always, wherever it walks', () => {
    let hurt = 0, n = 0; for (const i of cups.filter(q => level.spawns[q].y === 0 && ![156, 161.7].includes(level.spawns[q].x))) for (let d = 1.4; d <= 3.6; d += 0.22) for (let k = 0; k < 8; k++) {
      const s = inside(level.spawns[i].x - 7.4, 0.02); s.enemies.forEach((e, q) => { if (q !== i) e.alive = false; }); if (level.solids.every(o => o.kind !== 'ground' || s.x < o.x || s.x > o.x + o.w || Math.abs(o.y + o.h) > 0.1)) s.x = level.spawns[i].x - 5; run(s, 0.2 + k * 0.47); let hold = 0;
      for (let t = 0; t < 500 && s.hp === 3 && s.x < level.spawns[i].x + 4; t++) { const e = s.enemies[i], gap = e.x - s.x; if (s.grounded && e.alive && gap > 0 && gap < d && hold <= 0) hold = 36; step(s, { x: 1, jump: hold-- > 0, dash: false }); } n++; if (s.hp < 3) hurt++;
    }
    expect(n).toBeGreaterThan(500); expect(hurt / n, `${hurt} of ${n}`).toBeLessThan(0.2);
  }, 60000);
});

describe('the ways up', () => {
  it('no jump reaches an awning over the street, a hop off a cup does', () => { for (const [x0, x1, y] of AWNINGS.slice(1)) { const s = inside(x0 - 2.5, 0.05); s.enemies.forEach(e => { e.alive = false; }); run(s, 3, (_q, n) => ({ x: 1, jump: n % 90 < 46, dash: n % 90 === 20 }), q => q.x > x1); expect(s.y, `${x0}`).toBeLessThan(y - 0.2); } });
  it('6 s after everything has been knocked over the way up is there again', () => {
    for (const [, x1] of [AWNINGS[2], AWNINGS[4], AWNINGS[6]]) { const s = inside(x1 - 14 < 58 ? 29.8 : x1 - 9, 0.05); const near = cups.filter(i => Math.abs(level.spawns[i].x - x1) < 7); near.forEach(i => { s.enemies[i].alive = false; }); s.safe = 99; run(s, 6); expect(near.filter(i => Math.abs(s.enemies[i].x - s.x) > 6 && !s.enemies[i].alive), `at ${x1}`).toEqual([]); }
  });
  it('the shop front: not by any jump from the street, but through its cellar on foot, and over it off a cup', () => {
    const wall = inside(159.5, 0.05); wall.enemies.forEach(e => { e.alive = false; }); run(wall, 8, (_q, n) => ({ x: 1, jump: n % 110 < 50, dash: n % 110 === 30 }), q => q.y > FRONT[2] - 0.2 && q.grounded); expect(wall.y).toBeLessThan(FRONT[2] - 0.5);
    const cellar = inside(158.6, M.cellar + 0.05); run(cellar, 9, (q, n) => ({ x: 1, jump: q.x > CELLAR.out - 0.3 && n % 80 < 34, dash: false }), q => q.x > 173 && q.y > -0.1); expect(cellar.x).toBeGreaterThan(172.9); expect(cellar.hp).toBe(3);
  });
  it('up the crates and from umbrella to umbrella he gets to the hill without setting foot on the street', () => { const s = inside(CRATES[0][0] - 1, 0.05); let low = false; const r = person(s, { late: 0.3, to: [...GREEDY.slice(4, 7), ...GREEDY.slice(15, 21)], secs: 60, until: q => { if (q.x > 70 && q.y < 5 && q.x < 97) low = true; return q.x > HILL.x - 1 && q.y < 4 && q.grounded; } }); expect(r.said.filter(t => t.startsWith('gave'))).toEqual([]); expect(low).toBe(false); expect(s.y).toBeCloseTo(HILL.y, 0); void TERRACE; void UMBRELLAS; });
});

describe('the sea shuts nobody in', () => {
  const basins = [[26.4, 53.6], [64.8, 82.4], [118.4, 137], [173, 186]] as const;
  it('from anywhere under the boards, holding right and tapping at any beat brings him out again, however short the taps', () => {
    for (const [a, b] of basins) for (let x = a; x <= b; x += (b - a) / 5) for (const [hold, per] of [[4, 24], [8, 40], [14, 70], [30, 40], [50, 100]]) { const s = inside(x, -4); s.safe = 999; run(s, 40, taps(hold, per), q => q.grounded && q.y > -0.1); expect(s.y, `from ${x.toFixed(1)}, ${hold} of ${per}: at ${s.x.toFixed(1)}, ${s.y.toFixed(1)}`).toBeGreaterThan(-0.1); expect(s.falls).toBe(0); }
  }, 120000);
  it('no water leads past anything: every basin ends at stone before the next post', () => { for (const [i, [, b]] of basins.entries()) { const s = inside(basins[i][0], -4); s.safe = 999; run(s, 30, (_q, n) => ({ x: 1, jump: n % 30 < 4, dash: n % 90 === 0 }), q => q.y > -0.1); expect(s.x).toBeLessThan(b + 1); } });
  it('somebody who hops along on the water wherever there is any still gets to the bell', () => { useLevel(at); const s = create(); const r = person(s, { late: 0.3, hops: true, secs: 200 }); expect(s.won, r.said.join(' ')).toBe(true); });
});

describe('people', () => {
  const crowd: [string, Who][] = [['quick', { late: 0.25, dash: true }], ['never dashes', { late: 0.35 }], ['late', { late: 0.45 }], ['timid', { late: 0.35, timid: true }], ['greedy', { late: 0.3, to: GREEDY }]];
  it.each(crowd)('six of six get to the bell, not one of them in more than 150 s: %s', (name, w) => { for (let k = 0; k < 6; k++) { useLevel(at); const s = create(); run(s, k * 0.37); const r = person(s, { ...w, secs: 200 }); expect(s.won, `${name} ${k}: ${r.said.join(' ')}`).toBe(true); expect(s.t).toBeLessThan(150); expect(r.hurts, r.said.join(' ')).toBeLessThan(16); } }, 60000);
  it('may always wait: ten seconds anywhere on the street, on the hill or up on the umbrellas, and the bell can still be reached', () => { for (const [x, y] of [[4, M.stage], [18, 0], [31, 0], [43, 0], [60, 6], [76.2, 7.3], [83, TERRACE[2]], [91, 0], [HILL.x, HILL.y], [115, 0], [125, 0], [142, 0], [156, 0], [165, M.cellar], [165.7, FRONT[2]], [177, 0], [188, 0]]) { const s = inside(x, y + 0.02); run(s, 10); const r = person(s, { late: 0.35, secs: 150 }); expect(s.won, `from ${x},${y}: ${r.said.join(' ')}`).toBe(true); } }, 60000);
  it('holding right alone does not get there', () => { useLevel(at); const s = create(); run(s, 60, () => ({ x: 1, jump: false, dash: false })); expect(s.won).toBe(false); });
  it('from every post on, in both ways of playing, and after a fall', () => { for (const gentle of [false, true]) for (const [n, p] of level.posts.entries()) { const s = inside(p.x, p.y, gentle); s.post = n; s.hp = 1; const r = person(s, { late: 0.35, secs: 120 }); expect(s.won, `post ${n}: ${r.said.join(' ')}`).toBe(true); } });
  it('no creature walks within 8 behind a post', () => { for (const p of level.posts) expect(level.spawns.filter(e => e.x + (e.range ?? 0) > p.x - 2 && e.x - (e.range ?? 0) < p.x + 7.5), `post at ${p.x}`).toEqual([]); });
  it('the recorded run still gets there, unhurt, with every flower and all three flames', () => { if (!existsSync('tools/run-market.json')) return; useLevel(at); const s = create(); for (const [a, n] of JSON.parse(readFileSync('tools/run-market.json', 'utf8')).inputs as [number, number][]) for (let i = 0; i < n; i++) step(s, { x: ((a % 3) - 1) as 0 | 1 | -1, jump: a % 6 >= 3, dash: a >= 6 }); expect([s.won, s.hp, s.falls, s.blooms.every(Boolean), s.relics.every(Boolean)]).toEqual([true, 3, 0, true, true]); });
});
checkLevel('market'); checkNight('market');
