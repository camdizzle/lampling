/** Help with saying what the picture has to hold. */
import type { Spot } from './def';
import type { Ground } from './space';

/** Points round the edge of the land, which is taken to be a rounded square: its middle, half its width and depth in squares, and how far its edge hangs down at a row. */
export function outline(g: Ground, o: { c: number; r: number; half: [number, number]; drop?: (r: number) => number }): Spot[] {
  const out: Spot[] = []; for (let i = 0; i < 40; i++) { const a = (i / 40) * 6.283, c = o.c + o.half[0] * Math.sign(Math.cos(a)) * Math.min(1, Math.abs(Math.cos(a)) * 1.25), r = o.r + o.half[1] * Math.sign(Math.sin(a)) * Math.min(1, Math.abs(Math.sin(a)) * 1.25); out.push([g.X(c), g.base(r) - (o.drop?.(r) ?? 0), g.Z(r)]); } return out;
}
/** Cuts what a wide window shows into pages for a tall one: `cuts` are the columns between them. Each page takes in a little of its neighbour (`over`, in squares). */
export function paged(g: Ground, whole: Spot[], cuts: number[], over = 0.7) {
  const at = [-99, ...cuts, 99]; return { whole, pages: at.slice(1).map((to, i) => whole.filter(([x]) => x > g.X(at[i]) - over && x < g.X(to) + over)).map((page, i) => { const rows = whole.map(q => q[2]), y = g.base(0); for (const c of [i ? cuts[i - 1] - over : null, i < cuts.length ? cuts[i] + over : null]) if (c !== null) for (const z of [Math.min(...rows), Math.max(...rows)]) page.push([g.X(c), y, z]); return page; }), pageAt: (x: number) => cuts.filter(c => x > g.X(c) + 0.2).length };
}
