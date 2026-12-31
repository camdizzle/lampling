import { beforeAll, expect, it } from 'vitest';
import { level, levels, useLevel, type Side } from '../src/level';
import { HERO, create, step, type Input, type State } from '../src/sim';
import { LOFT } from '../src/levels/flats';
import { checkLevel } from './check';

checkLevel('flats');
beforeAll(() => useLevel(levels.findIndex(l => l.id === 'flats')));
const DAY = 0, NIGHT = 1, onSide = (o: { side?: Side }, side: Side) => o.side === undefined || o.side === side;
/** A hero set down at a post, or at the start for -1, after `wait` steps of the level's clock. */
const from = (post: number, wait = 0): State => { const s = create(); for (let i = 0; i < wait; i++) step(s, { x: 0, jump: false, dash: false }); if (post >= 0) Object.assign(s, level.posts[post], { post, peak: level.posts[post].y }); return s; };

it('holds what a level should hold, and every wake number exists', () => {
  const l = level; for (const [n, lo, hi] of [[l.blooms.length, 9, 14], [l.posts.length, 5, 8], [l.motes.length, 45, 80], [l.relics.length, 3, 3], [l.spawns.length, 8, 14]]) { expect(n).toBeGreaterThanOrEqual(lo); expect(n).toBeLessThanOrEqual(hi); }
  for (const o of [...l.solids, ...l.winds, ...l.spawns]) if (o.wake !== undefined) expect(l.blooms[o.wake]).toBeDefined();
  for (const h of l.signs) { expect(h.text.length).toBeLessThanOrEqual(60); expect(h.text).not.toMatch(/[\u2013\u2014]/); }
});
it('flowers, posts and the bell stand on the day side', () => {
  for (const p of [...level.blooms, ...level.posts, level.goal]) expect(level.solids.some(o => o.kind === 'ground' && onSide(o, DAY) && p.x >= o.x + HERO.w / 2 && p.x <= o.x + o.w - HERO.w / 2 && Math.abs(o.y + o.h - p.y) < 0.01), JSON.stringify(p)).toBe(true);
});
it('nothing solid or sharp is over a pool, up to 1.4, on either side', () => {
  for (const g of level.gates!) for (const o of [...level.solids, ...level.thorns]) expect(o.x < g.x + g.w && o.x + o.w > g.x && o.y < 1.4 && o.y + o.h > -0.05, `${JSON.stringify(g)} ${JSON.stringify(o)}`).toBe(false);
});
it('holding right, or left, gets nobody to the bell, except from the post beside it', () => {
  for (let post = -1; post < level.posts.length - 1; post++) for (const x of [1, -1]) { const s = from(post); for (let i = 0; i < 40 * 120; i++) step(s, { x, jump: false, dash: false }); expect(s.won, `${post} ${x}`).toBe(false); }
});
it('waiting at a post never hurts', () => {
  for (let post = -1; post < level.posts.length; post++) { const s = from(post); for (let i = 0; i < 30 * 120; i++) step(s, { x: 0, jump: false, dash: false }); expect(s.hp, `post ${post}`).toBe(3); }
});
it('nobody leaves the world, however they mash', () => {
  let seed = 11; const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
  for (let post = -1; post < level.posts.length; post++) for (let k = 0; k < 8; k++) {
    const s = from(post), a: Input = { x: 1, jump: false, dash: false }, lean = 0.35 + rnd() * 0.4;
    for (let i = 0; i < 40 * 120; i++) {
      if (i % 14 === 0) { if (rnd() < 0.15) a.x = rnd() < lean ? 1 : -1; if (rnd() < 0.3) a.jump = !a.jump; a.dash = rnd() < 0.12; }
      step(s, a); if (s.y < -0.2 || s.x < -12 || s.x > 208 || s.events.some(e => e.type === 'fall')) throw new Error(`out at ${s.x}, ${s.y}, side ${s.side}`);
    }
  }
}, 60000);

it('the advice on the last roof works: jump in, and dash at the top of each rise', () => {
  for (let x = 147.4; x < 150; x += 0.4) for (const late of [66, 72, 78, 84]) {
    const s = from(3); Object.assign(s, { x, vx: 8 }); let since = 0, crossed = 0;
    for (let i = 0; i < 700 && s.x < 200; i++) { step(s, { x: 1, jump: i < 60, dash: crossed > 0 && since >= late && since < late + 4 }); since++; if (s.events.some(e => e.type === 'cross')) { since = 0; crossed++; } }
    expect(s.hp, `from ${x}, ${late}`).toBe(3); expect(crossed).toBeGreaterThan(1);
  }
});

it('whoever does what that sign says comes up beside the bell, and not in an alley behind it', () => {
  const ends: string[] = [];
  for (let x = 147.9; x < 150; x += 0.3) for (const hold of [24, 40, 60]) for (const late of [4, 14, 24, 34]) {
    const s = from(3); let j = 0, crossed = 0, since = 0, end = '';
    for (let i = 0; i < 1800 && !end; i++) {
      if (!j && !crossed && s.x >= x) j = hold; const falling = crossed > 0 && s.vy <= 0; since = falling ? since + 1 : 0;
      step(s, { x: 1, jump: j > 1, dash: falling && since >= late && since < late + 5 }); if (j > 1) j--;
      for (const e of s.events) { if (e.type === 'cross') { crossed++; since = 0; } if (e.type === 'hurt') end = 'hurt'; } if (crossed && s.grounded) end = s.x > 199 ? (s.side ? 'alley' : 'island') : 'short';
    } ends.push(end);
  }
  expect(ends).not.toContain('alley'); expect(ends).not.toContain('hurt'); expect(ends.filter(e => e === 'island').length / ends.length).toBeGreaterThan(0.75);
});
it('a jump into the pool of the half house never ends in a corner by night', () => {
  let day = 0, all = 0;
  for (let x = 113.5; x < 116.9; x += 0.3) for (const hold of [8, 24, 60]) { const s = from(2); s.enemies.forEach(e => { e.alive = false; }); let j = 0, crossed = 0; for (let i = 0; i < 1200 && !(crossed && s.grounded); i++) { if (!j && s.x >= x) j = hold; step(s, { x: 1, jump: j > 1, dash: false }); if (j > 1) j--; if (s.events.some(e => e.type === 'cross')) crossed++; } all++; if (s.side === DAY && s.x > 123) day++; }
  expect(day / all).toBeGreaterThan(0.9);
});
it('no post stands close to spines, and whoever stands on the island of the bell has lit its post', () => {
  for (const p of level.posts) for (const h of level.thorns) if (onSide(h, DAY) && Math.abs(h.y - p.y) < 1) expect(Math.max(h.x - p.x, p.x - h.x - h.w)).toBeGreaterThan(1.5);
  for (let x = 199.7; x < 207.6; x += 0.4) for (const y of [2.4, 5]) { const s = from(3); Object.assign(s, { x, y }); for (let i = 0; i < 120; i++) step(s, { x: 0, jump: false, dash: false }); if (s.y > 2) expect(s.post, `${x}`).toBe(level.posts.length - 1); }
});

/** A stretch one can stand on, on one side. */
interface Rest { side: Side; x0: number; x1: number; y: number }
const rests = (): Rest[] => ([0, 1] as Side[]).flatMap(side => {
  const all = level.solids.filter(o => onSide(o, side));
  return all.flatMap(o => {
    const y = o.y + o.h; let free: [number, number][] = [[o.x, o.x + o.w]];
    const cut = (a: number, b: number) => { free = free.flatMap(([p, q]): [number, number][] => (b <= p || a >= q ? [[p, q]] : ([[p, a], [b, q]] as [number, number][]).filter(([u, v]) => v - u > 0.05))); };
    for (const b of all) if (b !== o && b.kind === 'ground' && b.y + b.h > y + 0.3 && b.y < y + HERO.h) cut(b.x, b.x + b.w);
    for (const h of level.thorns) if (onSide(h, side) && Math.abs(h.y - y) < 0.3) cut(h.x, h.x + h.w);
    return free.map(([x0, x1]) => ({ side, x0, x1, y }));
  });
});
it('wherever one can come to rest, day or night, there is a way on to the bell', () => {
  const R = rests(), at = (s: State) => R.findIndex(r => r.side === s.side && Math.abs(r.y - s.y) < 0.05 && s.x > r.x0 - 0.36 && s.x < r.x1 + 0.36);
  /** One leap: run off or jump at x, steer for `to`, dash or not, and see where it ends. */
  const leap = (r: Rest, x: number, dir: number, hold: number, to: number, dash: number) => {
    const s = create(); s.enemies.forEach(e => { e.alive = false; }); Object.assign(s, { x, y: r.y, peak: r.y, side: r.side, vx: 8 * dir }); let crossed = 0;
    for (let i = 0; i < 420; i++) {
      step(s, { x: i < 4 ? dir : Math.abs(s.x - to) < 0.3 ? 0 : Math.sign(to - s.x), jump: i < hold, dash: dash > 0 && i >= dash && i < dash + 4 });
      for (const e of s.events) { if (e.type === 'hurt') return -1; if (e.type === 'cross' && ++crossed > 3) return -1; }
      if (s.grounded && i > 8) return at(s);
    }
    return -1;
  };
  const leads = R.map(r => {
    const out = new Set<number>(), w = r.x1 - r.x0, xs = w < 6 ? [r.x0 - 0.2, r.x0 + w / 2, r.x1 + 0.2] : [r.x0 - 0.2, r.x0 + 2.5, r.x1 - 2.5, r.x1 + 0.2];
    for (const x of xs) for (const dir of [-1, 1]) for (const hold of [0, 24, 99]) for (const far of [-2, 2, 4.5, 7, 11]) for (const dash of [0, 40]) { const n = leap(r, x, dir, hold, x + dir * far, dash); if (n >= 0) out.add(n); }
    return out;
  });
  const spread = (i: number, next: (i: number) => Iterable<number>) => { const seen = new Set([i]), todo = [i]; while (todo.length) for (const j of next(todo.pop()!)) if (!seen.has(j)) { seen.add(j); todo.push(j); } return seen; };
  const home = R.findIndex(r => r.side === DAY && r.y === 0 && r.x0 < 0 && r.x1 > 0), bell = R.findIndex(r => r.side === DAY && Math.abs(r.y - level.goal.y) < 0.01 && level.goal.x > r.x0 && level.goal.x < r.x1);
  const reached = spread(home, i => leads[i]), saved = spread(bell, i => R.flatMap((_, k) => (leads[k].has(i) ? [k] : [])));
  expect(reached.size).toBeGreaterThan(60);
  expect([...reached].filter(i => !saved.has(i)).map(i => R[i])).toEqual([]);
}, 120000);

it('the walkers: three on the long roof, three between the third post and the wide gap, none within reach of the bell', () => {
  const w = level.spawns.filter(e => e.kind === 'squint' || e.kind === 'peep' || e.kind === 'curler'); expect(w.filter(e => e.x > 71 && e.x < 80 && e.y === 7.2).length).toBe(3); expect(w.filter(e => e.x > 105 && e.x < 150).length).toBe(3);
  for (const e of w) { expect(level.goal.x - e.x).toBeGreaterThan(40); for (const g of level.gates!) expect(e.y === 0 && e.x > g.x && e.x < g.x + g.w, JSON.stringify(e)).toBe(false); }
});
it('no walker ever stands on open water, whoever wakes it and from wherever', () => {
  for (const x of [69, 74, 82, 107, 112, 116, 118, 124.8, 128, 133]) for (const y of [0, 7.2]) {
    const s = create(); for (let i = 0; i < 40 * 120; i++) {
      Object.assign(s, { x, y, vx: 0, vy: 0, side: 0, hp: 3, safe: 0, peak: y }); step(s, { x: 0, jump: false, dash: false });
      level.spawns.forEach((sp, k) => { if (sp.kind !== 'squint' && sp.kind !== 'peep') return; const e = s.enemies[k]; if (!level.solids.some(o => onSide(o, DAY) && Math.abs(o.y + o.h - e.y) < 0.01 && e.x > o.x && e.x < o.x + o.w)) throw new Error(`${sp.kind} ${k} at ${e.x}, ${e.y}`); });
    }
  }
}, 60000);
it('the walkers by the half house lie down when the flower beside them opens', () => {
  const s = from(2); for (const i of [9, 11]) { Object.assign(s, level.blooms[i], { vx: 0, vy: 0, safe: 1 }); step(s, { x: 0, jump: false, dash: false }); }
  level.spawns.forEach((sp, i) => { if (sp.x > 105 && sp.x < 150) expect(s.enemies[i].alive, JSON.stringify(sp)).toBe(false); });
});

/** One leap off the roof before the wide gap; turns back `lag` steps after the crossing, and dashes at the top or not. */
const toLoft = (x: number, hold: number, lag: number, dash: boolean) => {
  const s = from(2); s.enemies.forEach(e => { e.alive = false; }); Object.assign(s, { x, y: 7.2, peak: 7.2, vx: 8 }); let at = -1;
  for (let i = 0; i < 700; i++) { const k = at < 0 ? -1 : i - at; step(s, { x: k > lag ? (Math.abs(s.x - 134) < 0.3 ? 0 : Math.sign(134 - s.x)) : 1, jump: i < hold, dash: dash && k >= 84 && k < 88 }); if (s.events.some(e => e.type === 'cross')) { if (at >= 0) break; at = i; } if (s.grounded && i > 8) break; } return s.grounded && s.side === NIGHT && s.y === LOFT.y;
};
it('the loft: a jump from the roof and a dash back at the top reach it, nothing lower does, and there is a way out of it to the next post', () => {
  let got = 0, all = 0; for (let x = 131.5; x < 133.7; x += 0.3) for (const hold of [24, 40, 60]) for (const lag of [6, 12, 18]) { all++; if (toLoft(x, hold, lag, true)) got++; } expect(got / all).toBeGreaterThan(0.85);
  // up from the ground by day, or from the lower rungs of the well
  for (const [x, y] of [[134, 0], [136.6, 0], [135.5, 2.4], [134.6, 4.8]]) for (const hold of [0, 60]) { const s = from(2); Object.assign(s, { x, y, peak: y, vx: 0 }); let c = 0; for (let i = 0; i < 700; i++) { step(s, { x: c ? -1 : 1, jump: i < hold, dash: false }); if (s.events.some(e => e.type === 'cross')) c++; if (s.grounded && c) break; } expect(s.y < LOFT.y || y === 4.8, `${x} ${y} ${hold}`).toBe(true); }
  let out = 0, n = 0; for (let x = 132; x < 135; x += 0.4) for (const hold of [0, 30, 60]) { const s = from(2); Object.assign(s, { x, y: LOFT.y, peak: LOFT.y, side: NIGHT, vx: 0 }); let j = 0; for (let i = 0; i < 700 && s.post < 3; i++) { if (s.x > 135 && !j) j = 1; step(s, { x: 1, jump: j > 0 && j++ < hold, dash: false }); } n++; if (s.post === 3) out++; } expect(out / n).toBeGreaterThan(0.6);
});
it('the loft holds nothing but motes and a way back, and no sign speaks of it', () => {
  const inside = (p: { x: number; y: number; side?: Side }) => p.side === NIGHT && p.x > LOFT.x0 && p.x < LOFT.x1 && p.y > LOFT.y && p.y < LOFT.top;
  expect(level.motes.filter(inside).length).toBe(5); expect([...level.relics, ...level.blooms, ...level.posts].filter(inside)).toEqual([]); expect(level.signs.some(h => /loft|light|thread/i.test(h.text))).toBe(false);
});
