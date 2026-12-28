/** World 4's waters: drops that travel and carry whoever swims in them, honey, and basins that the rain fills. Pure functions of the level's clock, so whoever draws them asks the same questions. */
import type { LevelData } from './level';

type Water = LevelData['waters'][number];
/** In honey: how fast he swims, how far a stroke takes him, how fast he sinks, as shares of what they are in water. */
export const HONEY = { speed: 0.6, stroke: 0.82, sink: 0.35 };
/** A basin fills and runs dry in so many seconds. */
export const FILL = 0.9;
const share = (v: number) => v - Math.floor(v);
/** Where a drop is, from its place in the level data. */
export const dewAt = (w: Water, t: number): [number, number] => { if (!w.period) return [0, 0]; const k = 0.5 - 0.5 * Math.cos(2 * Math.PI * (t / w.period + (w.phase ?? 0))); return [(w.mx ?? 0) * k, (w.my ?? 0) * k]; };
export const dewMove = (w: Water, a: number, b: number): [number, number] => { const p = dewAt(w, a), q = dewAt(w, b); return [q[0] - p[0], q[1] - p[1]]; };
/** Whether it rains at time `t`, by the clock of a shutter, and how full a basin is, 0 to 1. */
export const raining = (r: readonly [number, number, number], t: number) => share(t / r[0] + r[2]) < r[1];
export function rainFill(r: readonly [number, number, number], t: number) { const k = share(t / r[0] + r[2]) * r[0], wet = r[1] * r[0]; return k < wet ? Math.min(1, k / FILL) : Math.max(0, 1 - (k - wet) / FILL); }
/** The height of its surface at `x`. */
export function dewTop(w: Water, x: number, t: number) {
  if (w.rain) return w.y + w.h * rainFill(w.rain, t); const [dx, dy] = dewAt(w, t), u = (x - w.x - dx - w.w / 2) / (w.w / 2);
  return w.y + dy + w.h / 2 + (w.h / 2) * Math.sqrt(Math.max(0, 1 - u * u));
}
export function inDew(w: Water, x: number, y: number, t: number) {
  if (w.rain) return x > w.x && x < w.x + w.w && y > w.y && y < dewTop(w, x, t); const [dx, dy] = dewAt(w, t);
  return ((x - w.x - dx - w.w / 2) / (w.w / 2)) ** 2 + ((y - w.y - dy - w.h / 2) / (w.h / 2)) ** 2 < 1;
}
