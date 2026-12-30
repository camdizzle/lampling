/** Small helpers for writing levels. Coordinates are world units; `top` is the walkable height. */
import type { Pt, Solid } from '../level';

export function kit() {
  const solids: Solid[] = [];
  return {
    solids,
    /** Solid ground from x0 to x1. */
    ground: (x0: number, x1: number, top: number, h = 3) => solids.push({ kind: 'ground', x: x0, y: top - h, w: x1 - x0, h }),
    /** Thin platform you can jump up through. */
    leaf: (x0: number, x1: number, top: number) => solids.push({ kind: 'leaf', x: x0, y: top - 0.3, w: x1 - x0, h: 0.3 }),
    /** Shelf that falls soon after you land, then grows back. */
    crumble: (x0: number, x1: number, top: number) => solids.push({ kind: 'crumble', x: x0, y: top - 0.5, w: x1 - x0, h: 0.5 }),
    /** Glides from (x, top) by (mx, my) and back every `period` seconds. */
    ferry: (x: number, top: number, w: number, mx: number, my: number, period: number, phase = 0) => solids.push({ kind: 'ferry', x, y: top - 0.4, w, h: 0.4, mx, my, period, phase }),
    /** Slope from height `y0` at x0 to `y1` at x1, lying on ground whose top is the lower of the two. */
    slope: (x0: number, x1: number, y0: number, y1: number) => solids.push({ kind: 'slope', x: x0, y: Math.min(y0, y1), w: x1 - x0, h: Math.abs(y1 - y0), up: y1 > y0 ? 1 : -1 }),
    /** One-unit-wide wall that only a dash breaks; (x, y) is its lower left corner. */
    bramble: (x: number, y: number, h: number) => solids.push({ kind: 'bramble', x, y, w: 1, h }),
    /** `n` platforms of width w circling (cx, cy) at radius r. A negative period turns clockwise. Tops stay level. */
    gear: (cx: number, cy: number, r: number, n: number, w: number, period: number, phase = 0) => {
      for (let i = 0; i < n; i++) solids.push({ kind: 'gear', x: cx - w / 2, y: cy - 0.35, w, h: 0.35, mx: r, my: r, period, phase: phase + i / n });
    },
    /** Hill that breathes: its back lies at `top` and rises by `rise` once every `period` seconds. A jump while it rises throws you. */
    hill: (x0: number, x1: number, top: number, rise: number, period: number, phase = 0, h = 9) => solids.push({ kind: 'hill', x: x0, y: top - h, w: x1 - x0, h, my: rise, period, phase }),
    /** Platform that is only there for the fraction `on` of each period. */
    shutter: (x0: number, x1: number, top: number, period: number, on = 0.6, phase = 0) => solids.push({ kind: 'shutter', x: x0, y: top - 0.3, w: x1 - x0, h: 0.3, period, on, phase }),
  };
}
export const line = (x0: number, x1: number, y: number, n: number): Pt[] => Array.from({ length: n }, (_, i) => ({ x: x0 + ((x1 - x0) * i) / Math.max(1, n - 1), y }));
export const arc = (x0: number, x1: number, y: number, h: number, n: number): Pt[] => Array.from({ length: n }, (_, i) => { const k = i / (n - 1); return { x: x0 + (x1 - x0) * k, y: y + h * 4 * k * (1 - k) }; });
