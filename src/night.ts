/** World 2: round pools of night in a land where it is always noon. Main sets them each frame; every material reads them. */
import { U } from './art';
import { level } from './level';
import { DT, type State } from './sim';

const POOLS = 8, HERO_R = 1.25;
const near = new Int32Array(POOLS - 2);
/** The rolling night as it is drawn: its middle between two steps of the simulation, and its radius, which grows when the first flower wakes. */
export const wheel = { x: 0, r: 0 };
export interface Pool { x: number; y: number; r: number }
/** Pools that are not flowers, such as those that a turned face makes. A level's extras put them in and change `x`, `y`, `r` as they like, before or after they are drawn; 0 is none. The nearest pools of both kinds get the places in the shader, so keep them few. Emptied when the next level is built. */
export const extraPools: Pool[] = [];
/** Moves the pools towards what the flowers say, and hands the nearest ones to the shaders. Slot 0 is the hero's own bubble, slot 1 the bell's. */
export function updatePools(pools: Pool[], s: State, hx: number, hy: number, camX: number, dt: number, dawn: number, share = 1) {
  const R = level.pool ?? 8, u = U.uNights.value;
  pools.forEach((p, i) => {
    const left = level.fade ? s.glow[i] / level.fade : 1, want = s.glow[i] > 0 ? R * (level.fade ? 0.34 + 0.66 * Math.sqrt(left) : 1) : 0;
    p.r += (want - p.r) * (1 - Math.exp(-(want > p.r ? 3.4 : 6) * dt)); if (p.r < 0.02 && !want) p.r = 0;
  });
  const bubble = s.side ? 0 : HERO_R; u[0].z += (bubble - u[0].z) * (1 - Math.exp(-9 * dt)); u[0].x = hx; u[0].y = hy + 0.55; u[0].w = 0;
  const k = dawn * dawn; u[1].set(level.goal.x, level.goal.y + 1.5, k * 260, 0);
  near.fill(-1); const from = s.roll ? 3 : 2, many = POOLS - from;
  if (s.roll) { const L = level.roll!, want = s.blooms[0] ? L.r : 0; wheel.x = s.roll.x - s.roll.v * DT * (1 - share); wheel.r += (want - wheel.r) * (1 - Math.exp(-2.6 * dt)); if (!want) wheel.r = 0; u[2].set(wheel.x, L.y, wheel.r, 0.7); } else wheel.r = 0;
  const pool = (i: number) => (i < pools.length ? pools[i] : extraPools[i - pools.length]);
  for (let i = 0; i < pools.length + extraPools.length; i++) {
    if (pool(i).r <= 0) continue; let n = i;
    for (let j = 0; j < many; j++) { if (near[j] < 0 || Math.abs(pool(n).x - camX) < Math.abs(pool(near[j]).x - camX)) { const o = near[j]; near[j] = n; n = o; if (n < 0) break; } }
  }
  for (let j = 0; j < many; j++) { const p = near[j] < 0 ? null : pool(near[j]); if (p) u[j + from].set(p.x, p.y, p.r, near[j] * 1.7); else u[j + from].z = 0; }
}
/** How deep in night a point on the play plane is, 0..1. `side` is the hero's side of the mirror. */
export function nightAt(x: number, y: number, side = 0) {
  if (side) return 1; let v = 0;
  const u = U.uNights.value; for (let i = 1; i < POOLS; i++) if (u[i].z > 0) v = Math.max(v, Math.min(1, Math.max(0, (u[i].z - Math.hypot(x - u[i].x, y - u[i].y)) / 1.2)));
  return v;
}

/** World 3: every ordinary flower that is awake holds a round pool of First Morning. sea.ts draws them. The one that lasts for a while only calls its small sea, and tide flowers call the large one: neither brings a morning. */
export function growMornings(pools: Pool[], s: State, dt: number) {
  pools.forEach((p, i) => { const b = level.blooms[i]; if (!b || b.tide || level.waters.some(w => w.wake === i)) return; const want = s.blooms[i] ? level.pool ?? 8.5 : 0; p.r += (want - p.r) * (1 - Math.exp(-(want > p.r ? 1.9 : 6) * dt)); if (p.r < 0.02 && !want) p.r = 0; });
}
