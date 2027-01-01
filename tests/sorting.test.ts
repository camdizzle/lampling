import { beforeEach, describe, expect, it } from 'vitest';
import { level, levels, useLevel, type LevelData, type Solid, type Spawn } from '../src/level';
import { DT, HERO, STAMPER, clone, create, step, toppled, type GameEvent, type Input, type State } from '../src/sim';
import { checkLevel } from './check';
import { play, rng, type Style } from './sorting-player';
checkLevel('sorting');
const at = levels.findIndex(l => l.id === 'sorting'), L = levels[at], top = (o: Solid) => o.y + o.h, bales = L.solids.filter(o => o.kind === 'bramble');
const all = (s: State, n: number, i: Partial<Input> = {}) => { const out: GameEvent[] = []; for (let k = 0; k < n; k++) { step(s, { x: 0, jump: false, dash: false, ...i }); out.push(...s.events); } return out; };

describe('the Stamper', () => {
  const lab = (o: Partial<LevelData> = {}) => { const i = levels.length; levels.push({ ...L, tumbles: undefined, id: 'lab', solids: [{ kind: 'ground', x: -40, y: -3, w: 100, h: 3 }], blooms: [], posts: [], motes: [], relics: [], signs: [], start: { x: -10, y: 0 }, goal: { x: 58, y: 0 }, spawns: [{ kind: 'stamper', x: 0, y: 0, range: 0.02 }], ...o }); useLevel(i); levels.pop(); };
  const put = (x: number, y = 0, o: Partial<State> = {}) => Object.assign(create(), { x, y, grounded: y === 0, ...o });
  const names = (e: GameEvent[]) => e.map(k => k.type).filter(t => /spring|topple|upright|hurt|stomp/.test(t));
  it.each([[0, false], [0, true], [0.85, false], [-0.85, true]])('throws up whoever lands on it, %f from its middle, about 4.8 high, button held or not (%s), and is none the worse', (dx, jump) => {
    lab(); const s = put(dx, 3); let high = 0, e: GameEvent[] = []; for (let n = 0; n < 90; n++) { e = e.concat(all(s, 1, { jump })); if (e.some(k => k.type === 'spring')) high = Math.max(high, s.y); } expect(names(e)).toEqual(['spring']); expect(high - STAMPER.top).toBeGreaterThan(4.65); expect(high - STAMPER.top).toBeLessThan(4.95); expect(s.enemies[0]).toMatchObject({ alive: true }); expect(toppled(s.enemies[0])).toBe(0); expect(s.canDash).toBe(true);
  });
  it('throws again and again, and never hurts from above', () => { lab(); const s = put(0, 3), e = names(all(s, 1200)); expect(e.length).toBeGreaterThan(6); expect(new Set(e)).toEqual(new Set(['spring'])); expect(s.hp).toBe(3); });
  it('hurts from the side, from both sides', () => { for (const d of [1, -1]) { lab(); const s = put(-3 * d), e = names(all(s, 60, { x: d })); expect(e[0]).toBe('hurt'); expect(s.hp).toBe(2); } });
  it('is knocked over by a dash, which is given back, and is harmless while it lies there', () => {
    lab(); const s = put(-2.4); all(s, 1, { x: 1 }); const e = names(all(s, 14, { x: 1, dash: true })); expect(e).toEqual(['topple']); expect(s.canDash).toBe(true); expect(toppled(s.enemies[0])).toBe(1);
    all(s, 240, { x: -1 }); s.x = -1.5; s.vx = 0; expect(names(all(s, 60, { x: 1 }))).toEqual([]); expect(s.x).toBeGreaterThan(1.5); expect(s.hp).toBe(3);
  });
  it('gets up again after a while and a warning, but never into anybody', () => {
    lab(); const s = put(-9); s.enemies[0].down = DT; let rock = 0; const e: GameEvent[] = []; for (let n = 0; n < 120 * 7; n++) { e.push(...all(s, 1)); if (toppled(s.enemies[0]) > 1) rock += DT; } expect(names(e)).toEqual(['upright']); expect(rock).toBeGreaterThan(0.8); expect(toppled(s.enemies[0])).toBe(0);
    const q = put(0.5); q.enemies[0].down = DT; expect(names(all(q, 2400))).toEqual([]); expect(q.hp).toBe(3); q.x = 9; expect(names(all(q, 240))).toEqual(['upright']);
  });
  it('stands again for whoever comes back to a post', () => { lab(); const s = put(-9); s.enemies[0].down = 1; s.y = -20; all(s, 2); expect(toppled(s.enemies[0])).toBe(0); });
  it('may be a sleepwalker: comes at the hero, turns at bales, and keeps still while it lies', () => {
    lab({ spawns: [{ kind: 'stamper', x: 0, y: 0, range: 0, roams: true }], solids: [{ kind: 'ground', x: -40, y: -3, w: 100, h: 3 }, { kind: 'bramble', x: -6, y: 0, w: 1, h: 2.5 }] });
    const s = put(-20); all(s, 240); expect(s.enemies[0].x).toBe(0); s.x = -9; s.safe = 0; expect(all(s, 2).map(e => e.type)).toContain('stir'); all(s, 160); expect(s.enemies[0].x).toBeLessThan(-1.8); let least = 9; for (let n = 0; n < 600; n++) { all(s, 1); least = Math.min(least, s.enemies[0].x); } expect(least).toBeGreaterThan(-5.2);
    s.enemies[0].down = DT; const x = s.enemies[0].x; all(s, 300); expect(s.enemies[0].x).toBe(x);
  });
  it('is no obstacle to a dash through a bale: one dash does both', () => { lab({ solids: [{ kind: 'ground', x: -40, y: -3, w: 100, h: 3 }, { kind: 'bramble', x: -2, y: 0, w: 1, h: 2.5 }] }); const s = put(-2.7); all(s, 1, { x: 1 }); expect(all(s, 20, { x: 1, dash: true }).map(e => e.type).filter(t => t === 'burst' || t === 'topple')).toEqual(['burst', 'topple']); expect(s.hp).toBe(3); });
});

describe('the letter bales', () => {
  beforeEach(() => useLevel(at));
  it('each stand on a floor, never on another bale, and close their way up to the ceiling or can be hopped over', () => {
    for (const b of bales) { expect(L.solids.some(o => o.kind === 'ground' && Math.abs(top(o) - b.y) < 0.01 && o.x <= b.x && o.x + o.w >= b.x + b.w), JSON.stringify(b)).toBe(true); const roof = L.solids.filter(o => o.kind === 'ground' && o.y > b.y && o.x <= b.x + 0.01 && o.x + o.w >= b.x + b.w - 0.01).map(o => o.y).sort((p, q) => p - q)[0]; expect(b.h <= 1.6 || Math.abs(roof - top(b)) < 0.11, `${JSON.stringify(b)} under ${roof}`).toBe(true); }
  });
  it('fall three to a dash', () => { for (const [x, y] of [[191.9, 10.3], [126, 5.9]]) { const s = Object.assign(create(), { x: x + 0.6, y, face: -1 }); s.enemies.forEach(e => { e.alive = false; }); all(s, 6, { x: -1 }); let n = 0; for (let k = 0; k < 40; k++) n += all(s, 1, { x: -1, dash: s.dashT > 0 || k === 0 }).filter(e => e.type === 'burst').length; if (y === 10.3) expect(n).toBe(3); } });
});

/** Places closed in by bales, and where one is out of them. */
const POCKETS: { name: string; from: [number, number][]; x0: number; x1: number; out: (s: State, from: State) => boolean }[] = [
  { name: 'the pigeonholes', from: [[43, 0], [59, 0], [45, 2.9]], x0: 43.6, x1: 57.4, out: s => s.y < 0.1 && (s.x < 43.6 || s.x > 57.4) },
  { name: 'the machine', from: [[108.6, 3], [111.5, 5.9], [127.3, 3], [129, 5.9]], x0: 109.6, x1: 130, out: s => s.y < 3.1 && s.x < 109.6 || s.x > 130.2 },
  { name: 'the chute', from: [[187.2, 13.2], [193.6, 10.3], [184.6, 7.4], [193.6, 4.5], [184.6, 1.6], [193.6, -1.3]], x0: 179, x1: 197.4, /** one shelf up is enough: from there the same holds */ out: (s, from) => s.y > 16 || s.y > from.y + 2.5 || s.x > 197.4 },
];
/** Whether he gets out on foot from here, without the dash. */
function walksOut(from: State, out: (s: State, from: State) => boolean) {
  let front = [clone(from)]; const seen = new Set<string>();
  for (let n = 0; n < 400 && front.length; n++) { const next: State[] = []; for (const f of front) for (const x of [1, -1, 0]) for (const jump of [true, false]) { const s = clone(f); for (let i = 0; i < 10; i++) step(s, { x, jump, dash: false }); if (s.grounded && out(s, from)) return true; const k = [Math.round(s.x * 1.5), Math.round(s.y * 1.5), Math.round(s.vx / 8), Math.round(s.vy / 5), +s.prevJump].join(); if (!seen.has(k)) { seen.add(k); next.push(s); } } front = next; }
  return false;
}
describe('no traps', () => {
  beforeEach(() => useLevel(at));
  it.each(POCKETS)('$name: whatever bales he bursts, in whatever order, he can walk out without the dash', ({ from, x0, x1, out }) => {
    // Only what is near, so that it goes quickly. Bales never come back: what gets him out with a few of them gone does so with more gone.
    const i0 = levels.length; levels.push({ ...L, tumbles: undefined, id: 'lab', solids: L.solids.filter(o => o.x < x1 + 14 && o.x + o.w > x0 - 14), blooms: [], posts: [], motes: [], relics: [], spawns: [], signs: [] }); useLevel(i0); levels.pop();
    const known = new Map<string, boolean[][]>(); let tried = 0;
    for (let seed = 1; seed <= 18; seed++) {
      const R = rng(seed), [x, y] = from[seed % from.length], s = Object.assign(create(), { x, y }); /** down the chute he has come through all that lies above */ if (x0 === 179) level.solids.forEach((o, i) => { s.brambles[i] = o.kind === 'bramble' && o.y > y + 0.1; }); let dir = 1, jump = false, dash = false;
      for (let n = 0; n < 120 * 14; n++) {
        if (n % 24 === 0) { if (R() < 0.3) dir = -dir; jump = R() < 0.45; dash = R() < 0.4; } step(s, { x: dir, jump, dash: dash && n % 24 < 4 }); if (s.x < x0 - 4 || s.x > x1 + 4) dir = s.x < x0 ? 1 : -1;
        if (n % 24 !== 23 || !s.grounded || s.x < x0 || s.x > x1 || out(s, s)) continue;
        const key = `${Math.round(s.x)},${Math.round(s.y * 2)}`, was = known.get(key) ?? []; if (was.some(k => k.every((b, i) => !b || s.brambles[i]))) continue;
        expect(walksOut(s, out), `${key} without ${s.brambles.map((b, i) => (b ? level.solids[i].x : '')).join(' ')}`).toBe(true); was.push(s.brambles.slice()); known.set(key, was); tried++;
      }
    }
    expect(tried).toBeGreaterThan(20);
  }, 120000);
  it('every bale can be burst from where he meets it', () => { for (const b of bales) for (const d of [1, -1]) { const s = create(), x = d > 0 ? b.x - HERO.w / 2 - 0.02 : b.x + 1 + HERO.w / 2 + 0.02; if (L.solids.some(o => o !== b && (o.kind === 'ground' || o.kind === 'bramble') && x > o.x - 0.34 && x < o.x + o.w + 0.34 && b.y + 0.3 < top(o) && b.y + 0.9 > o.y)) continue; Object.assign(s, { x, y: b.y, face: d }); s.enemies.forEach(e => { e.alive = false; }); expect(all(s, 4, { x: d, dash: true }).some(e => e.type === 'burst'), `${b.x} ${d}`).toBe(true); } });
  it('nobody hangs in the air by pushing against a wall', () => {
    for (const o of L.solids) if (o.kind === 'ground') for (const d of [1, -1]) for (let y0 = o.y - 1; y0 < top(o) + 6; y0 += 1.7) {
      const x = d > 0 ? o.x - 0.36 : o.x + o.w + 0.36; if (x < -12 || x > 222 || L.solids.some(q => (q.kind === 'ground' || q.kind === 'bramble') && x + 0.35 > q.x && x - 0.35 < q.x + q.w && y0 < top(q) && y0 + HERO.h > q.y)) continue;
      const s = Object.assign(create(), { x, y: y0, grounded: false }); s.enemies.forEach(e => { e.alive = false; e.down = DT; }); let air = 0, y = s.y; for (let n = 0; n < 360 && air < 90; n++) { all(s, 1, { x: d }); if (!s.grounded && Math.abs(s.y - y) < 0.25 && Math.abs(s.x - x) < 1) air++; else { air = 0; y = s.y; } } expect(air, `${s.x.toFixed(1)} ${s.y.toFixed(1)}`).toBeLessThan(90);
    }
  });
  it('whoever never dashes waits at the front door, unhurt', () => { const r = play({ late: 0.25, dash: 'never', way: 'low', seed: 1 }, -1, 30); expect(r.won).toBe(false); expect(r.hurts).toEqual([]); expect(r.at[0]).toBeLessThan(11.2); });
});

describe('fairness', () => {
  beforeEach(() => useLevel(at));
  const STYLES: [string, Omit<Style, 'seed'>][] = [['0.25 s late', { late: 0.25, dash: 'taught', way: 'any' }], ['0.4 s late', { late: 0.4, dash: 'taught', way: 'any' }], ['over the top', { late: 0.25, dash: 'taught', way: 'top' }], ['through the drawers', { late: 0.25, dash: 'taught', way: 'middle' }], ['dashes at everything', { late: 0.25, dash: 'always', way: 'any' }], ['aims at every Stamper', { late: 0.25, dash: 'taught', way: 'any', bounces: true }], ['stops and looks', { late: 0.4, dash: 'taught', way: 'any', looks: 1.4 }]];
  it.each(STYLES)('%s: finishes from the start and from every post, and is never hurt in the first 3 s after one', (_, k) => {
    for (const post of [-1, 0, 1, 2]) { let sore = 0; for (let seed = 1; seed <= 12; seed++) { const r = play({ ...k, seed }, post); sore += r.hurts.length; expect(r.won, `seed ${seed} from ${post}`).toBe(true); expect(r.hurts.filter(h => h.since < 3), `seed ${seed} from ${post}`).toEqual([]); if (post < 0) { expect(r.time).toBeGreaterThan(28); expect(r.time).toBeLessThan(110); } } expect(sore / 12, `from ${post}`).toBeLessThan(2.5); }
  }, 60000);
  it('no creature waits in the attic, in the chute, in the yard, or where he comes down from the attic', () => { for (const e of L.spawns as Spawn[]) { expect(e.x).toBeLessThan(171); expect(e.y > 6 && e.x > 63 && e.x < 90).toBe(false); expect(Math.abs(e.x - 88.5), JSON.stringify(e)).toBeGreaterThan(3.5); } });
  it('is as big as planned', () => { expect(L.posts).toHaveLength(3); expect(L.relics).toHaveLength(3); expect(L.signs.length).toBeLessThanOrEqual(4); expect(L.motes.length).toBeGreaterThanOrEqual(45); expect(L.motes.length).toBeLessThanOrEqual(75); expect(L.spawns.length).toBeLessThanOrEqual(13); });
  it('the attic is only for whoever is thrown there', () => { levels.push({ ...L, tumbles: undefined, solids: L.solids.filter(o => o.x > 60 && o.x < 101), blooms: [], posts: [], motes: [], relics: [], spawns: [], signs: [] }); useLevel(levels.length - 1); levels.pop(); const s = Object.assign(create(), { x: 89, y: 3 }); expect(walksOut(s, q => q.y > 6)).toBe(false); expect(walksOut(s, q => q.x < 70)).toBe(true); });
});
