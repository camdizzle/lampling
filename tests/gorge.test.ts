import { beforeEach, describe, expect, it, vi } from 'vitest';
import { levels, useLevel } from '../src/level';
import { GORGE_AT as A } from '../src/levels/gorge';
import { create, noonAt, step, type State } from '../src/sim';
import { FERRY, isAboard, isBack } from '../src/sim-ferry';
import { checkNight } from './night-check';
import { left, put, right, run, still } from './night-lab';
import { gorgeWay, play, type Person } from './ferry-player';

vi.setConfig({ testTimeout: 300000 }); // whole levels are played here, and the machine may be busy
/** The way zigzags: right across at the top, left across below, right again with her. So far has he come, up and down counted. */
const ROAD = new Map([[-14, 0], [60.6, 88], [5.4, 160], [102.4, 263], [132, 314]]);
checkNight('gorge', { road: p => ROAD.get(p.x) ?? NaN });

const index = levels.findIndex(l => l.id === 'gorge'), L = levels[index], sea = (s: State) => s.noon!.tide!;
/** The sea stands at step `k` as if he had called it: 0 nobody yet, 1 to 3 on the way down, 4 for the way home. */
const stand = (k: number, x: number, y: number, post = -1) => { const s = create(); for (let i = 0; i < k; i++) { s.blooms[i] = true; s.glow[i] = +(i === k - 1); } Object.assign(sea(s), { h: A.SEA[k], to: A.SEA[k], by: k - 1 }); if (k > 2) { s.noon!.ferry!.come[A.ship] = FERRY.come; } if (k > 3) s.noon!.x[A.ship] = 83 - L.solids[A.ship].x; Object.assign(s, { x, y, post }); run(s, 0.1); return s; };

describe('the Deep End', () => {
  beforeEach(() => useLevel(index));
  it('has what the plan asks for', () => {
    expect(L.blooms.filter(b => b.tide)).toHaveLength(4); expect(L.blooms).toHaveLength(9); expect(L.posts).toHaveLength(3); expect(L.guests).toHaveLength(3); expect(L.spawns.map(e => e.kind).sort()).toEqual(['bolster', 'brolly', 'brolly', 'spoon']); expect(L.motes.length).toBeGreaterThan(40); for (const s of L.signs) expect(s.text.length).toBeLessThanOrEqual(70);
  });
  it('every flower stands on something that is there at the sea it belongs to, and no post or mote inside a wall', () => {
    for (const [i, b] of L.blooms.slice(0, 4).entries()) { const s = stand(i, -20, 24); run(s, 0.5); expect(L.solids.some((o, k) => { const [x, y] = noonAt(s, k); return b.x > o.x + x && b.x < o.x + x + o.w && Math.abs(o.y + y + o.h - b.y) < 0.35; }), `flower ${i}`).toBe(true); }
    for (const p of [...L.blooms.slice(4), ...L.posts, L.goal]) expect(L.solids.some(o => (o.kind === 'ground' || o.kind === 'leaf') && p.x > o.x && p.x < o.x + o.w && Math.abs(o.y + o.h - p.y) < 0.01), JSON.stringify(p)).toBe(true); for (const p of [...L.motes, ...L.relics]) expect(L.solids.some(o => (o.kind === 'ground' || o.kind === 'leaf') && p.x > o.x && p.x < o.x + o.w && p.y > o.y && p.y < o.y + o.h), JSON.stringify(p)).toBe(false);
  });
  it('nobody stands under a landing or in the first picture after a post', () => { for (const p of [L.start, ...L.posts]) for (const w of L.spawns) expect(Math.abs(w.x - p.x) > 5 || Math.abs(w.y - p.y) > 3, `${JSON.stringify(w)} at ${JSON.stringify(p)}`).toBe(true); });
  it('nothing hangs over the buoy or over her shaft: whoever rises with the sea rises free', () => {
    const over = (x0: number, x1: number, y: number) => L.solids.filter(o => o.kind !== 'float' && !o.bow && o.x < x1 && o.x + o.w > x0 && o.y + o.h > y); expect(over(105.5, 113.5, 6)).toEqual([]);
    // Her decks behind him reach 9.6 above her keel's line at the lowest sea; what he walks on in front of them hangs higher.
    for (const o of L.solids) if (o.kind === 'ground' && o.x < 70 && o.x + o.w > 8 && o.y > 0) expect(o.y).toBeGreaterThan(A.SEA[3] - FERRY.draught + 5 + 1.2);
  });
  it('the gate under the arch opens at the lowest sea and at no other', () => { for (let k = 0; k < 5; k++) { const s = stand(k, -20, 24); run(s, 1); expect(!!s.noon!.sill![A.gate], `sea ${A.SEA[k]}`).toBe(k === 3); } });
  it('she lies far back until the lowest flower, is not to be touched there, and is here 3 s later', () => {
    const s = stand(2, 3, 8.5); expect(isBack(s, A.ship)).toBe(true); expect(s.blooms[2]).toBe(true); const said = run(s, FERRY.come + 0.1).map(e => e.type); expect(said).toContain('horn'); expect(isBack(s, A.ship)).toBe(false); expect(s.hp).toBe(3);
  });
  it('the last flower stays a bud until her bow is there', () => {
    const s = stand(3, 108.9, 5.4, 2); s.noon!.ferry!.come[A.ship] = 0; s.blooms[2] = false; run(s, 1); expect(s.blooms[3]).toBe(false); s.blooms[2] = true; const t0 = s.t; run(s, 40, still, q => q.blooms[3]); expect(s.blooms[3]).toBe(true); expect(s.t - t0).toBeLessThan(25); // left alone on the buoy she comes for him by herself
  });
  const crowd = (p: Partial<Person>, guests = false) => Array.from({ length: 6 }, (_, k) => play(gorgeWay(guests), { late: 0.25, seed: k + 3, first: k * 0.4, dash: k % 2 === 1, wait: 1.2, ...p }, 200));
  for (const late of [0.25, 0.35, 0.45]) it(`six people who react ${late} s late all get home, and nobody has to wait more than 4 s`, () => { for (const [k, r] of crowd({ late }).entries()) { expect(r.won, `${k} at ${r.at}, x ${r.s.x.toFixed(1)}`).toBe(true); expect(r.t).toBeLessThan(110); expect(r.stood).toBeLessThan(4); } });
  it('whoever stops for the three who wait brings them all home, in little more time', () => { for (const [k, r] of crowd({ late: 0.35 }, true).entries()) { expect(r.won, `${k} at ${r.at}, x ${r.s.x.toFixed(1)}`).toBe(true); expect([0, 1, 2].map(g => isAboard(r.s, g))).toEqual([true, true, true]); expect(r.t).toBeLessThan(120); } });
  it('and in gentle mode, and from every post with one light left', () => {
    for (const r of crowd({ gentle: true, late: 0.35 })) expect(r.won).toBe(true);
    const from = [10, 18, 21]; // where the way goes on
    for (const gentle of [false, true]) for (let post = 0; post < 3; post++) for (let k = 0; k < 3; k++) { const p = L.posts[post], s = stand([1, 2, 3][post], p.x, p.y, post); s.gentle = gentle; s.hp = 1; if (post === 2) s.noon!.x[A.ship] = 83 - L.solids[A.ship].x; const r = play(gorgeWay().slice(from[post]), { late: 0.35, seed: k, first: k * 0.9 }, 200, s); expect(r.won, `post ${post}, ${k}, gentle ${gentle}: at ${r.at}, x ${r.s.x.toFixed(1)}`).toBe(true); }
  });
  it('the sea cannot lock anybody in: every sea with every place', () => {
    // Where he stands, and where the way goes on from there at each sea. Three of the twenty cannot be: the harbour is behind a wall higher than any sea, and its gate opens only at the lowest one, so nobody is there before.
    const places = [['rim', -5, 24], ['balcony', 35, 17.8], ['low balcony', 2, 8.4], ['harbour', 100, 5.4]] as const, next = [0, 3, 12, 20, -1], fails: string[] = []; let never = 0;
    for (const [name, x, y] of places) for (let k = 0; k < 5; k++) {
      if (name === 'harbour' && k < 3) { never++; continue; } const s = stand(k, x, y, name === 'harbour' ? 2 : -1), home = k === 4 && name === 'harbour';
      // At the sea for the way home, left of the wall, the first boat swims at the rim again: he goes down once more. On the low balcony the lowest flower is beside him and calls the sea at once, so from there it is always the voyage.
      const way = home ? gorgeWay().slice(-2) : name === 'low balcony' ? gorgeWay().slice(20) : k === 4 ? [{ x: 5.6, y: 24.6 }, ...gorgeWay().slice(1)] : gorgeWay().slice(name === 'harbour' ? 21 : next[k]), r = play(way, { late: 0.3, seed: k }, 170, s); if (!r.won) fails.push(`${name} at ${A.SEA[k]}: goal ${r.at}, x ${r.s.x.toFixed(1)}, y ${r.s.y.toFixed(1)}, sea ${sea(r.s).h.toFixed(1)}`);
    } expect(never).toBe(3); expect(fails).toEqual([]);
  });
  it('whoever dives straight to the lowest flower has found a short cut: she comes, and the voyage is still before him', () => {
    const s = stand(0, 3, 8.5); s.y = 8.5; run(s, 1); expect(s.blooms[2]).toBe(true); expect(sea(s).to).toBe(A.SEA[3]); const r = play(gorgeWay().slice(20), { late: 0.3 }, 150, s); expect(r.won).toBe(true);
  });
  it('whoever falls off on the voyage gets aboard again, wherever she is', () => { const fails: string[] = []; for (let k = 0; k < 8; k++) { const s = stand(3, 5.4, 8.4, 1); s.noon!.x[A.ship] = k * 4; put(s, 12 + k * 7, 5); const r = play(gorgeWay().slice(20), { late: 0.3, seed: k }, 150, s); if (!r.won) fails.push(`${k}: x ${r.s.x.toFixed(1)}`); } expect(fails).toEqual([]); });
  it('whoever only hops along the surface, or only swims, does not get out by it', () => { for (const go of [right, left]) { const s = create(); let hop = 0; for (let n = 0; n < 120 * 45 && !s.won; n++) step(s, { ...go, jump: ++hop % 30 < 16 }); expect(s.won).toBe(false); expect(s.x).toBeLessThan(74); } });
});
