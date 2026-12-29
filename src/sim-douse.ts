/** Father Douse, in the last house of the last road: the lamplighter who lit every lamp there is, and to whom nobody ever said good night. He is very tall and very tired, and wears a snuffer for a hat; the top of it is sharp, so nobody lands on him.
 * He jumps to where his guest stands and comes down hard. The first time the floor cracks under him, the second time it breaks; so whoever keeps to the cracks lets him down, three storeys, one after the other, into his own bed. Between two jumps he blows the dark along the floor, and at the height of a flame.
 * `level.douse.floors`: his storeys, top down, each of tiles (dusk-kit.ts); `level.boss.y` is the ground under them, where the bed stands, in the middle between x0 and x1. */
import { level } from './level';
import { HERO, clamp, ease, type Rule, type Touch } from './sim-base';
import { heightOf } from './sim-frost';
import type { State } from './sim';

/** wake: he looks up, or about him after a fall, and waits for his guest to come down; he hurts nobody then. fall: for `hang` he stands on nothing, then he drops. */
export type DouseMode = 'sleep' | 'wake' | 'stalk' | 'crouch' | 'jump' | 'land' | 'puff' | 'fall' | 'done';
declare module './sim-base' { interface NoonState { douse?: { mode: DouseMode; t: number; x: number; y: number; vx: number; vy: number; face: number; /** storeys he still has to fall through */ hp: number; turn: number; /** x, y, vx, age of each puff of dark */ puffs: number[][]; /** per solid that is a tile: 0 whole, 1 cracked, 2 gone */ tiles: number[] } } }
/** By storey where there are three numbers. low, high: the middle of a puff above the floor. */
export const DOUSE = { tall: 2.7, wide: 0.55, wake: 1.6, up: 0.8, walk: [1.6, 2.1, 2.6], stalk: [1.35, 1.1, 0.9], crouch: [0.55, 0.48, 0.42], leap: 3.4, g: [28, 33, 38], land: [0.75, 0.65, 0.55], aim: 0.6, gap: 0.55, puffs: ['l', 'lh', 'lhl'], puff: [5, 5.8, 6.6], low: 0.4, high: 1.22, r: 0.33, foot: 0.5, hang: 0.35, drop: 34, bed: 0.7 };
type D = NonNullable<NonNullable<State['noon']>['douse']>;
const set = (q: D, mode: DouseMode) => { q.mode = mode; q.t = 0; };
/** The floor under storey `n`; below the last one, his bed. */
const floorOf = (n: number) => level.douse!.floors[n] ?? level.boss!.y;
/** The middle of his bed. */
export const bedX = () => (level.boss!.x0 + level.boss!.x1) / 2;
const tilesUnder = (x: number, y: number, r: number) => level.solids.flatMap((o, i) => (o.kind === 'tile' && Math.abs(o.y + o.h - y) < 0.05 && o.x < x + r && o.x + o.w > x - r ? [i] : []));
const fresh = (hp: number) => ({ mode: 'sleep' as DouseMode, t: 0, x: level.boss!.x1 - 5, y: floorOf(3 - hp), vx: 0, vy: 0, face: -1, hp, turn: 0, puffs: [] as number[][] });
/** Nothing under his middle. */
const hole = (q: D, x: number) => !tilesUnder(x, floorOf(3 - q.hp), 0.01).some(i => q.tiles[i] < 2);
export const DOUSES: Rule = {
  start(n) { n.douse = { ...fresh(3), tiles: level.solids.map(() => 0) }; },
  step(s, _i, dt, emit) {
    const q = s.noon!.douse!, a = level.boss!, K = DOUSE, lv = Math.min(2, 3 - q.hp), slow = s.gentle ? 0.8 : 1, y0 = floorOf(3 - q.hp); q.t += dt;
    if (q.mode === 'sleep') { if (s.x > a.x0 + 3 && s.x < a.x1 && s.y > a.y - 1) { set(q, 'wake'); emit('douse-wake', q.x, q.y); } return; }
    if (q.mode === 'done') return;
    s.x = clamp(s.x, a.x0 + 0.5, a.x1 - 0.5); const x0 = a.x0 + 1, x1 = a.x1 - 1, to = s.x < q.x ? -1 : 1, /** his guest has fallen through before him */ below = s.y < q.y - 2;
    q.puffs = q.puffs.map(([x, y, vx, t]) => [x + vx * slow * dt, y, vx, t + dt]).filter(o => o[0] > a.x0 && o[0] < a.x1);
    const drop = () => { q.hp--; q.vx = q.vy = 0; q.puffs = []; set(q, 'fall'); emit('douse-fall', q.x, q.y, undefined, 3 - q.hp); };
    if (q.mode === 'wake') { q.face = to; if (s.y > q.y + 3 || !s.grounded && s.y > q.y + 1) q.t = Math.min(q.t, K.wake - K.up); if (q.t > K.wake) set(q, 'stalk'); return; }
    if (q.mode === 'stalk') {
      q.face = to; const x = clamp(q.x + to * K.walk[lv] * slow * dt, x0, x1); if (Math.abs(s.x - q.x) > 0.4 && !hole(q, x + to * K.wide)) q.x = x;
      if (q.t > K.stalk[lv] / slow) { q.turn++; if (q.turn % 2 || below) set(q, 'crouch'); else { set(q, 'puff'); emit('douse-aim', q.x, q.y + K.high); } } return;
    }
    if (q.mode === 'crouch') { q.face = to; if (q.t > K.crouch[lv] / slow) { q.vy = Math.sqrt(2 * K.g[lv] * K.leap); q.vx = (clamp(s.x, x0, x1) - q.x) * K.g[lv] / (2 * q.vy); set(q, 'jump'); emit('douse-jump', q.x, q.y); } return; }
    if (q.mode === 'jump') {
      q.vy -= K.g[lv] * dt; q.x = clamp(q.x + q.vx * dt, x0, x1); q.y += q.vy * dt; if (q.vy > 0 || q.y > y0) return;
      q.y = y0; q.vx = q.vy = 0; if (hole(q, q.x)) { drop(); return; }
      emit('douse-land', q.x, y0, undefined, 3 - q.hp);
      for (const i of tilesUnder(q.x, y0, K.foot)) if (q.tiles[i] < 2) { const o = level.solids[i]; q.tiles[i]++; emit(q.tiles[i] > 1 ? 'douse-break' : 'douse-crack', o.x + o.w / 2, y0, i, 3 - q.hp); }
      if (hole(q, q.x)) drop(); else set(q, 'land'); return;
    }
    if (q.mode === 'land') { if (q.t > K.land[lv] / slow) set(q, 'stalk'); return; }
    if (q.mode === 'puff') {
      const all = K.puffs[lv], k = Math.floor((q.t - K.aim / slow) / (K.gap / slow)), was = Math.floor((q.t - dt - K.aim / slow) / (K.gap / slow)); if (k < 0) { q.face = to; return; }
      if (k > was && k < all.length) { const y = q.y + (all[k] === 'l' ? K.low : K.high); q.puffs = [...q.puffs, [q.x + q.face * 0.8, y, q.face * K.puff[lv], 0]]; emit('douse-puff', q.x + q.face * 0.8, y, undefined, k); }
      if (k >= all.length) set(q, 'stalk'); return;
    }
    if (q.mode === 'fall') {
      if (q.t < K.hang) return; q.vy -= K.drop * dt; q.y += q.vy * dt; const end = q.hp ? y0 : a.y + K.bed;
      if (!q.hp) { const above = floorOf(2); q.x += (bedX() - q.x) * ease((above - 1 - q.y) / (above - 1 - end)); }
      if (q.y > end) return; q.y = end; q.vy = 0; if (q.hp) { set(q, 'wake'); q.t = K.wake - K.up; q.turn = 0; emit('douse-land', q.x, q.y, undefined, 3 - q.hp); } else { q.x = bedX(); set(q, 'done'); emit('douse-done', q.x, q.y); }
    }
  },
  touch(s, _i, emit): Touch | null {
    const q = s.noon!.douse!, K = DOUSE, tall = heightOf(s); if (q.mode === 'sleep' || q.mode === 'done' || q.mode === 'wake' || q.mode === 'fall') return null;
    for (const p of q.puffs) { const [x, y] = p, d = Math.hypot(Math.max(0, Math.abs(s.x - x) - HERO.w / 2 + 0.05), Math.max(0, y - s.y - tall, s.y - y)); if (d >= K.r) continue; if (s.dashT > 0) { q.puffs = q.puffs.filter(o => o !== p); s.canDash = true; emit('puff-pop', x, y); return null; } if (s.safe <= 0) return x; }
    const dy = s.y - q.y; return s.safe <= 0 && Math.abs(s.x - q.x) < K.wide + HERO.w / 2 - 0.12 && dy < K.tall && dy > -tall + 0.1 ? q.x : null;
  },
  /** Out of hearts, the whole house is mended; in gentle mode the storeys that are done stay broken, so he can go down to where they were. */
  back(s, out) {
    const q = s.noon!.douse!; if (q.mode === 'done') return; const hp = out && !s.gentle ? 3 : q.hp || 1, y = floorOf(3 - hp);
    Object.assign(q, fresh(hp), { tiles: q.tiles.map((v, i) => (level.solids[i].y + level.solids[i].h > y + 0.1 ? v : 0)) });
  },
  over: s => s.noon!.douse!.mode === 'done',
  key: s => { const q = s.noon!.douse!; return q.mode === 'sleep' || q.mode === 'done' ? q.mode : `${q.mode}${q.hp}${Math.round(q.t * 6)},${Math.round(q.x * 2)},${Math.round(q.y)},${q.puffs.map(b => `${Math.round(b[0])}.${Math.round(b[1] * 2)}`).join(' ')},${q.tiles.join('')}`; },
};
/** A piece of his floor: there until he has come down on it twice. */
export const TILE: Rule = { start() {}, step() {}, gone: (s, i) => (s.noon!.douse?.tiles[i] ?? 0) > 1 };
