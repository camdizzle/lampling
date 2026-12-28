/** The garden: a white terrace, hedges cut with a rule, lawns that run off into the glare, and a sunken garden the noon has not found. */
import * as THREE from 'three';
import { rng } from '../art';
import { level, type Spawn } from '../level';
import { HUE, Heap, K, Reef, TAU, ball, box, clamp, clipMat, lerp, limb, pen, smooth, turned, type P3 } from './toes-kit';
import { clipped, cone, forget, hedge, pile, post, spiral, tub, type Shape } from './toes-topiary';

const { white, sage, pale, deep, stone, lawn, worn } = HUE;
export const FRONT = 1.15, BACK = -1.0, LOW = -9;
/** Where the sunken garden lies. */
export const SUNK = { x0: 167.2, x1: 188.8, floor: -5.5, back: -7.2 };
/** Which bush stands over the toes of each shadow, by its number among the shadows: shape, depth, size, turn. */
export const BUSH: { is: Shape; z: number; s: number; turn: number; dx?: number }[] = [
  { is: 'cat', z: -3.4, s: 0.01, turn: 0 }, { is: 'swan', z: -0.8, s: 1, turn: 0 }, { is: 'chair', z: -3.5, s: 1.08, turn: 0.32 }, { is: 'ship', z: -4.2, s: 1.12, turn: 0.16, dx: 1.2 },
  { is: 'pot', z: -1.9, s: 1, turn: 0 }, { is: 'snail', z: -3.8, s: 1.18, turn: -0.12 }, { is: 'parasol', z: -4.0, s: 1.05, turn: 0.2 }, { is: 'cat', z: -3.0, s: 1.12, turn: -0.35 }, { is: 'clock', z: -3.2, s: 1.0, turn: 0 } ];
export const shades = () => level.spawns.map((sp, i) => ({ sp, i })).filter(o => o.sp.kind === 'shade');
const reach = (sp: Spawn) => sp.range + (sp.cart ? sp.cart[0] : 0);

/** Level ground from x0 to x1: gravel to walk on, a white kerb, and the terrace wall under it. */
function terrace(kit: Reef, x0: number, x1: number, y: number, bottom: number, o: { left?: boolean; right?: boolean; back?: number } = {}) {
  const n = 4; for (let a = x0; a < x1 - 0.01;) { const b = Math.min(x1, (Math.floor(a / 20 + 1e-6) + 1) * 20), h = kit.at((a + b) / 2);
    h.sheet(Math.max(1, Math.ceil((b - a) / n)), 2, (u, v, p) => p.set(lerp(a, b, u), y, lerp(FRONT - 0.22, o.back ?? BACK - 0.4, v)), pen({ c: white, k: K.gravel }));
    box(h, [a, y - 0.30, FRONT - 0.24], [b, y + 0.015, FRONT + 0.10], { c: white, k: K.stone, ink: p => 0.30 * (1 - smooth(p.y, y - 0.3, y - 0.2)) }, 0.05, 'blrk', n);
    h.sheet(Math.max(1, Math.ceil((b - a) / n)), 4, (u, v, p) => p.set(lerp(a, b, u), lerp(bottom, y - 0.29, v), FRONT - 0.04), pen({ c: stone, k: K.wall, ink: p => 0.55 * smooth(p.y, y - 0.75, y - 0.30) + 0.2 * (1 - smooth(p.y, bottom, bottom + 2)) })); a = b; }
  if (o.left) side(kit.at(x0), x0, y, bottom, -1, o.back); if (o.right) side(kit.at(x1), x1, y, bottom, 1, o.back);
}
/** The end of a terrace, seen from the side. */
const side = (h: Heap, x: number, y: number, bottom: number, s: number, back = BACK - 0.4) => h.sheet(3, 3, (u, v, p) => p.set(x, lerp(bottom, y - 0.005, v), s > 0 ? lerp(FRONT, back, u) : lerp(back, FRONT, u)), pen({ c: stone, k: K.wall }));
/** A block of clipped hedge he may stand on: a white slab lies on top. */
function block(h: Heap, x0: number, x1: number, y0: number, y1: number, cut = 'bk', z = BACK - 0.7) { box(h, [x0 + 0.05, y0, z], [x1 - 0.05, y1 - 0.14, FRONT - 0.18], { ink: p => 0.5 * (1 - smooth(p.y, y0, y0 + 0.5)) }, 0.10, cut, 0.9); box(h, [x0, y1 - 0.16, z - 0.05], [x1, y1, FRONT - 0.08], { c: white, k: K.stone }, 0.05, 'bk', 3); }

export function buildLand(into: THREE.Object3D) {
  const near = new Reef(20), mid = new Reef(40), far = new Reef(400), R = rng(77), { x0: SX, x1: EX } = SUNK, end = 256;
  // ---- the ground he walks on
  terrace(near, -14, 2.5, 2.4, LOW, { right: true, back: -6 }); terrace(near, 2.5, SX, 0, LOW, { right: true }); terrace(near, EX, end + 30, 0, LOW, { left: true });
  terrace(near, -40, -14, 2.4, LOW);
  // ---- lawns behind it
  const grass = (x0: number, x1: number, z0: number, z1: number, y = -0.02, h = mid.at((x0 + x1) / 2, -9), c = lawn) => h.sheet(Math.max(1, Math.ceil((x1 - x0) / 10)), Math.max(1, Math.ceil((z0 - z1) / 8)), (u, v, p) => p.set(lerp(x0, x1, u), y, lerp(z0, z1, v)), pen({ c, k: K.lawn }));
  for (let x = 2.5; x < SX - 0.1; x += 40) { const b = Math.min(SX, x + 40); grass(x, b, BACK - 0.4, -70); } grass(SX, EX, SUNK.back, -70); for (let x = EX; x < end + 60; x += 40) grass(x, x + 40, BACK - 0.4, -70); grass(-90, 2.5, -6, -70, 0); 
  const F = far.at(100, -99); F.sheet(8, 2, (u, v, p) => p.set(lerp(-500, 800, u), -0.05, lerp(-69, -420, v)), pen({ c: lawn, k: K.lawn }));
  // White walks across the lawns, and one that runs beside us.
  const walk = (x0: number, x1: number, z0: number, z1: number) => mid.at((x0 + x1) / 2, -9).sheet(Math.max(1, Math.ceil((x1 - x0) / 12)), 2, (u, v, p) => p.set(lerp(x0, x1, u), 0.012, lerp(z0, z1, v)), pen({ c: white, k: K.gravel }));
  for (let x = -60; x < 300; x += 40) walk(x, x + 40, -11.5, -14.5);
  for (const x of [24, 61, 97, 130, 163, 197, 222, 251]) walk(x - 1.3, x + 1.3, -1.4, -70);
  // ---- hedges: one for each shadow, rubbed dark as far as it gets, with a post at either end
  for (const { sp } of shades()) { const r = reach(sp), a = sp.x - r, b = sp.x + r, dark = (x: number) => smooth(x, a - 0.05, a + 0.25) * (1 - smooth(x, b - 0.25, b + 0.05));
    if (sp.y > -1) for (let x = a - 0.6; x < b + 0.6 - 0.01;) { const e = Math.min(b + 0.6, (Math.floor(x / 20 + 1e-6) + 1) * 20); hedge(near.at((x + e) / 2), x, e, 0, dark); x = e; }
    if (!sp.cart) for (const x of [a, b]) if (!(x > 2.4 && x < 4 && sp.x < 10) && !level.solids.some(o => o.kind === 'hatch' && Math.abs(x - o.x) < 1.2)) post(near.at(x), x + (x < sp.x ? -0.3 : 0.3), 0);
    if (sp.cart) { post(near.at(a), a - 0.3, 0); post(near.at(b), b + 0.3, 0); } }
  // ---- bushes
  shades().forEach(({ sp }, k) => { const b = BUSH[k]; if (k && !sp.cart) clipped(near.at(sp.x), b.is, sp.x + (b.dx ?? 0), b.is === 'swan' ? 2.4 : 0, b.z, b.s, b.turn); });
  { const h = near.at(30); box(h, [28.5, 1.8, -2.4], [31.5, 2.7, FRONT - 0.15], {}, 0.22, 'k', 0.8); box(h, [28.5, 0, -2.6], [31.5, 2.0, -1.85], { ink: 0.75, glow: 0.4 }, 0.1, 'bk', 1); } // what the swan sits on: a clipped shelf over the path
  // ---- blocks to climb, walls with a gate
  for (const o of level.solids) { if (o.y + o.h < 0.5 || o.x < 2.4 || o.kind === 'hatch' || o.kind === 'leaf' || o.x > 255 || o.h > 12) continue; const x0 = o.x, x1 = o.x + o.w, y0 = Math.max(0, o.y), y1 = o.y + o.h, h = near.at((x0 + x1) / 2);
    if (x0 === 28.5) continue; if (y1 === 5.6) { wall(h, x0, x1, y0, y1); continue; } if (y1 === 1.75) { box(h, [x0 + 0.05, 0, -1.7], [x1 - 0.02, 1.8, FRONT - 0.18], { ink: p => 0.5 * (1 - smooth(p.y, 0, 0.5)) }, 0.10, 'bkt', 0.9); continue; } if (y1 === 2.3) { box(h, [x0, y0, -1.75], [x1, y1, FRONT - 0.06], { c: white, k: K.stone, ink: p => (p.y < y0 + 0.02 ? 0.6 : 0) }, 0.08, 'k', 2); box(h, [x0 + 0.1, 0, -2.5], [x1 - 0.1, y0 + 0.1, -1.82], { ink: 0.6 }, 0.1, 'bk', 1); continue; }
    block(h, x0, x1, y0, y1); }
  sunken(near, mid); bridge(near); ends(near, mid);
  dress(near, mid, far, R);
  near.build(clipMat(), into); mid.build(clipMat({ air: 0.24, key: 'mid' }), into, false); far.build(clipMat({ air: 0.27, key: 'far', rose: 3 }), into, false); forget();
}
/** A clipped wall across the path, open below for the gate. */
function wall(h: Heap, x0: number, x1: number, y0: number, y1: number) {
  box(h, [x0, y0, -7], [x1, y1 - 0.3, FRONT + 0.12], { ink: p => 0.25 * (1 - smooth(p.y, y0, y0 + 0.3)) }, 0.14, 'k', 1); box(h, [x0 - 0.12, y1 - 0.34, -7], [x1 + 0.12, y1, FRONT + 0.22], { c: pale }, 0.12, 'k', 1); box(h, [x0, 0, -7], [x1, y0 + 0.2, -1.15], { ink: 0.35 }, 0.1, 'bkt', 1);
  for (const z of [0.55, -2.4, -5.2]) ball(h, (x0 + x1) / 2, y1 + 0.42, z, 0.5, { c: pale }, 14);
}
/** Stairs down behind the last hedge, a cool room under the lawn, and stairs up again. */
function sunken(near: Reef, mid: Reef) {
  const { x0, x1, floor, back } = SUNK, col = { c: stone, k: K.stone };
  for (const o of level.solids) { const y = o.y + o.h; if ((o.kind && o.kind !== 'ground') || o.x < x0 - 0.01 || o.x + o.w > x1 + 0.01 || y > -1) continue; terrace(near, o.x, o.x + o.w, y, LOW, { left: y > floor && o.x > 180, right: y > floor && o.x < 180, back }); }
  // Side and back walls, the back one with blind arches.
  const h = near.at(178); for (const [x, s] of [[x0, 1], [x1, -1]]) h.sheet(4, 4, (u, v, p) => p.set(x, lerp(floor, 0, v), s > 0 ? lerp(FRONT, back, u) : lerp(back, FRONT, u)), pen({ c: stone, k: K.wall }));
  h.sheet(12, 4, (u, v, p) => p.set(lerp(x0, x1, u), lerp(floor, 0, v), back), pen({ c: stone, k: K.wall })); for (let x = 171.4; x < 186; x += 2.55) { h.sheet(10, 1, (u, v, p) => { const a = (1 - u) * Math.PI; p.set(x + Math.cos(a) * 0.95, lerp(floor + 0.3, -2.7 + Math.sin(a) * 0.95, v), back + 0.03); }, pen({ c: worn, k: K.stone, ink: 0.55 })); limb(h, Array.from({ length: 9 }, (_, i) => { const a = Math.PI * (1 - i / 8); return [x + Math.cos(a) * 1.02, -2.7 + Math.sin(a) * 1.02, back + 0.08] as P3; }), () => 0.09, col, 14, 6); limb(h, [[x - 1.27, floor, back + 0.14], [x - 1.27, -2.7, back + 0.14]], () => 0.15, col, 1, 8); }
  // The lawn goes on over it as a lid of stone, thick with ivy along its edge.
  box(h, [171.2, -0.8, back], [184.4, 0, FRONT - 0.05], { ...col, ink: p => (p.y < -0.78 ? 0.7 : 0) }, 0.06, 'k', 2); h.sheet(4, 2, (u, v, p) => p.set(lerp(171.2, 184.4, u), 0.004, lerp(FRONT - 0.25, back, v)), pen({ c: white, k: K.gravel }));
  const R = rng(5); for (let i = 0; i < 46; i++) { const x = 171.3 + R() * 13, l = 0.5 + 1.5 * R() * (0.4 + 0.6 * Math.abs(Math.sin(x * 0.9))), z = FRONT - 0.02 + R() * 0.1; for (let j = 0; j * 0.21 < l; j++) { const y = -0.72 - j * 0.21, s = 0.15 * (1 - (0.5 * j * 0.21) / l); h.sheet(2, 2, (u, v, p) => { const a = (u - 0.5) * 2, b = v; p.set(x + (j % 2 ? 0.08 : -0.08) - a * s * Math.sin(Math.PI * clamp(b, 0.05, 0.98)) * 1.1, y - b * s * 1.7, z + 0.03 * (1 - a * a)); }, pen({ c: j % 3 ? sage : pale, sway: 0.03 * j, glow: 0.5 })); } }
  // A round basin with still water in it, ferns, and two pillars that carry the lid.
  turned(h, 178, floor, -4.2, [[2.0, 0], [2.05, 0.1], [1.9, 0.2], [1.95, 0.55], [2.1, 0.62], [2.1, 0.72], [1.85, 0.72], [1.8, 0.5]], col, 30); for (const x of [173.4, 182.6]) { turned(h, x, floor, -3.2, [[0.55, 0], [0.55, 0.25], [0.42, 0.35], [0.36, 0.6], [0.33, 4.0], [0.42, 4.2], [0.55, 4.35], [0.55, 4.75]], col, 16); }
  for (let i = 0; i < 22; i++) { const x = 172 + i * 0.58 + R() * 0.3, z = -5.2 - R() * 1.3; if (Math.abs(x - 178) < 2.2 && z > -6.2) continue; for (let j = 0; j < 6; j++) { const a = (j - 2.5) * 0.42 + R() * 0.2, L = 0.8 + R() * 0.6; h.sheet(2, 6, (u, v, p) => { const w = 0.13 * Math.sin(Math.PI * Math.pow(v, 0.6)) * (u - 0.5) * 2; p.set(x + Math.sin(a) * L * v + w * Math.cos(a), floor + L * (1.1 * v - 0.55 * v * v * Math.abs(a)), z + 0.3 * v); }, pen({ c: j % 2 ? sage : deep, glow: 0.5, sway: 0 })); } }
  void mid;
}
/** The way in: a white bridge over a cool place, a step down at its end. */
function bridge(near: Reef) {
  const o = level.solids.find(q => q.kind === 'leaf')!, x0 = o.x, x1 = o.x + o.w, y = o.y + o.h, h = near.at(7), col = { c: white, k: K.stone };
  h.sheet(5, 1, (u, v, p) => p.set(lerp(x0, x1, u), y, lerp(FRONT, -1.0, v)), pen({ c: white, k: K.gravel })); box(h, [x0, y - 0.22, FRONT - 0.2], [x1, y + 0.02, FRONT + 0.08], col, 0.05, 'b', 3);
  // One flat arch carries it, open to the front, so that what lies below is seen.
  h.sheet(36, 1, (u, v, p) => { const x = lerp(x0, x1, u); p.set(x, lerp(y - 0.34 - 0.42 * Math.pow(Math.abs(u * 2 - 1), 3), y - 0.2, v), FRONT - 0.1); }, pen({ c: stone, k: K.stone, ink: 0.12 })); h.sheet(36, 1, (u, v, p) => { const x = lerp(x0, x1, u); p.set(x, y - 0.34 - 0.42 * Math.pow(Math.abs(u * 2 - 1), 3), lerp(-1.0, FRONT - 0.1, v)); }, pen({ c: stone, k: K.stone, ink: 0.3 }));
  box(h, [x1 + 0.02, 0, -1.6], [x1 + 1.2, 1.04, FRONT - 0.15], { ink: p => 0.5 * (1 - smooth(p.y, 0, 0.4)) }, 0.1, 'bk', 0.9); box(h, [x1, 1.05, -1.65], [x1 + 1.2, 1.2, FRONT - 0.05], col, 0.05, 'bk', 3);
  // Balusters along the back of the bridge and of the terrace before it.
  for (const [a, b] of [[-11.8, x0], [x0, x1]]) { const n = Math.round((b - a) / 0.56); for (let i = 0; i <= n; i++) { const x = lerp(a + 0.2, b - 0.2, i / n), q = near.at(x); turned(q, x, y, -1.12, [[0.10, 0], [0.06, 0.08], [0.115, 0.26], [0.05, 0.5], [0.09, 0.62]], col, 8); } box(near.at((a + b) / 2), [a, y + 0.6, -1.28], [b, y + 0.76, -0.96], col, 0.04, 'b', 4); }
  tub(near.at(-6), -6.4, y, -2.2, 1.1, 0.9); pile(near.at(-6), -6.4, y + 0.85, -2.2, 0.62, 2); tub(near.at(-1), -0.6, y, -2.2, 1.1, 0.9); cone(near.at(-1), -0.6, y + 0.85, -2.2, 0.55, 2.3);
}
/** The tall hedges where the garden begins and ends, and a white round temple for the bell. */
function ends(near: Reef, mid: Reef) {
  { const h = near.at(-13), y = 2.4; box(h, [-16.5, y, -6], [-12, 11.4, FRONT - 0.1], {}, 0.2, 'bk', 1.4); box(h, [-16.7, 11.35, -6], [-11.85, 12, FRONT + 0.05], { c: pale }, 0.14, 'k', 1.4); h.sheet(12, 1, (u, v, p) => { const a = (1 - u) * Math.PI; p.set(-14.2 + Math.cos(a) * 1.05, lerp(y, y + 2.1 + Math.sin(a) * 1.05, v), FRONT - 0.08); }, pen({ c: worn, ink: 1, glow: 0.2 })); }
  { const h = near.at(258); box(h, [256, 0, -6], [262, 11.4, FRONT - 0.1], {}, 0.2, 'bk', 1.4); box(h, [255.85, 11.35, -6], [262.2, 12, FRONT + 0.05], { c: pale }, 0.14, 'k', 1.4); h.sheet(12, 1, (u, v, p) => { const a = (1 - u) * Math.PI; p.set(259 + Math.cos(a) * 1.25, lerp(0, 2.4 + Math.sin(a) * 1.25, v), FRONT - 0.08); }, pen({ c: worn, ink: 1, glow: 0.2 })); }
  const h = near.at(248), x = level.goal.x, z = -4.4, col = { c: white, k: K.stone }; turned(h, x, 0, z, [[3.3, 0], [3.3, 0.16], [3.0, 0.17], [3.0, 0.34], [0.01, 0.34]], col, 36);
  for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + TAU / 16; turned(h, x + Math.sin(a) * 2.6, 0.34, z + Math.cos(a) * 2.6, [[0.30, 0], [0.30, 0.12], [0.21, 0.2], [0.19, 3.6], [0.22, 3.7], [0.31, 3.86], [0.31, 4.0]], col, 12); }
  h.sheet(40, 5, (u, v, p) => { const a = u * TAU, q = [[2.3, 4.34], [2.95, 4.34], [2.95, 4.75], [3.12, 4.8], [3.12, 4.95], [2.7, 4.97]][Math.round(v * 5)]; p.set(x + Math.sin(a) * q[0], q[1], z + Math.cos(a) * q[0]); }, pen(col), true);
  h.sheet(40, 10, (u, v, p) => { const a = u * TAU, t = v * Math.PI / 2, r = 2.62 * Math.cos(t) + 0.02; p.set(x + Math.sin(a) * r, 4.95 + 2.2 * Math.sin(t), z + Math.cos(a) * r); }, (u, _v, _p, d) => { d.c.copy(pale); d.grain = K.leaf; d.glow = 1; d.tip = 0.3 * Math.pow(Math.abs(Math.cos(u * 8 * Math.PI)), 12); }, true); ball(h, x, 7.5, z, 0.34, col, 12);
  void mid;
}
/** The dry fountain, and what was left lying about by whoever cuts all this. */
export const WELL = { x: 81.7, z: -6.2 };
function left(near: Reef) {
  const { x, z } = WELL, col = { c: white, k: K.stone }, h = near.at(x);
  turned(h, x, 0, z, [[4.15, 0], [4.15, 0.16], [3.85, 0.2], [3.85, 0.7], [4.1, 0.78], [4.1, 0.95], [3.65, 0.95], [3.6, 0.25], [0.6, 0.2]], col, 48); turned(h, x, 0.2, z, [[0.75, 0], [0.75, 0.2], [0.42, 0.4], [0.34, 1.1], [0.5, 1.6], [0.7, 1.8]], col, 18); turned(h, x, 1.95, z, [[0.5, 0], [1.5, 0.22], [2.25, 0.62], [2.4, 0.66], [2.4, 0.78], [2.15, 0.78], [1.4, 0.42], [0.4, 0.3]], col, 40, p => { p.y += 0.0; });
  turned(h, x, 2.2, z, [[0.4, 0], [0.24, 0.3], [0.22, 1.0], [0.42, 1.4]], col, 14); turned(h, x, 3.5, z, [[0.3, 0], [0.85, 0.14], [1.25, 0.42], [1.33, 0.46], [1.33, 0.56], [1.15, 0.56], [0.7, 0.32], [0.2, 0.2]], col, 30); turned(h, x, 3.7, z, [[0.2, 0], [0.14, 0.3], [0.2, 0.55], [0.32, 0.75], [0.2, 0.98], [0.001, 1.12]], col, 14);
  // A ladder, a basket of clippings, and shears stuck where the work stopped.
  const ladder = (q: Heap, px: number, pz: number, tall: number, lean: number) => { for (const s of [-1, 1]) limb(q, [[px + s * 0.34, 0, pz + lean], [px + s * 0.24, tall, pz]], () => 0.055, { c: white, k: K.paint, glow: 0.1 }, 1, 6); for (let i = 1; i < tall / 0.42; i++) { const v = (i * 0.42) / tall, w = lerp(0.34, 0.24, v); limb(q, [[px - w, v * tall, pz + lean * (1 - v)], [px + w, v * tall, pz + lean * (1 - v)]], () => 0.038, { c: white, k: K.paint, glow: 0.1 }, 1, 5); } };
  ladder(near.at(53), 53.1, -3.0, 4.6, 1.0); ladder(near.at(225), 225.4, -3.0, 5.6, 1.2);
  const basket = (q: Heap, px: number, pz: number) => { turned(q, px, 0, pz, [[0.34, 0], [0.42, 0.2], [0.46, 0.42], [0.50, 0.44], [0.48, 0.5]], { c: HUE.cream, k: K.paint, ink: p => 0.25 + 0.25 * Math.sin(p.y * 60) }, 14); ball(q, px, 0.46, pz, [0.42, 0.24, 0.42], {}, 12); limb(q, [[px - 0.44, 0.45, pz], [px - 0.3, 0.92, pz], [px + 0.3, 0.92, pz], [px + 0.44, 0.45, pz]], () => 0.032, { c: HUE.cream, k: K.paint }, 10, 5); };
  basket(near.at(41), 41.2, -2.3); basket(near.at(128), 128.6, -2.2); basket(near.at(192.5), 192.6, -2.6);
  const shears = (q: Heap, px: number, py: number, pz: number) => { for (const s of [-1, 1]) { limb(q, [[px, py, pz], [px + s * 0.22, py + 0.55, pz + 0.05]], () => 0.045, { c: HUE.rose, k: K.paint, glow: 0.4 }, 2, 6); limb(q, Array.from({ length: 11 }, (_, i) => [px + s * 0.29 + Math.cos((i / 10) * TAU) * 0.12, py + 0.67 + Math.sin((i / 10) * TAU) * 0.16, pz + 0.05] as P3), () => 0.04, { c: HUE.rose, k: K.paint, glow: 0.4 }, 14, 6); limb(q, [[px, py, pz], [px - s * 0.09, py - 0.62, pz]], v => 0.055 * (1 - v) + 0.008, { c: white, k: K.paint, glow: 0.2 }, 2, 4); } };
  shears(near.at(73), 73.4, 1.45, -1.4); shears(near.at(225), 236.2, 1.45, -1.4);
}
/** Everything that is only there to be looked at. */
function dress(near: Reef, mid: Reef, far: Reef, R: () => number) {
  const free = (x: number, w: number) => !shades().some(({ sp }) => Math.abs(sp.x - x) < w) && !(x > SUNK.x0 - w && x < SUNK.x1 + w);
  left(near);
  // Rows of cones and spirals along the walk behind.
  for (let i = 0, x = 6; x < 290; x += 6.2, i++) { const h = mid.at(x, -9); if (!(x > 76 && x < 88) && !shades().some(({ sp }, k) => k && Math.abs(sp.x + 1.2 - x) < 3.4)) { const k = i % 4; if (k === 0) cone(h, x, 0, -16.6, 1.25, 4.6); else if (k === 2) spiral(h, x, 0, -16.6, 1.15, 4.8, 4); else pile(h, x, 0, -16.6, 0.95, 3, { c: k === 1 ? sage : pale }, 14); }
    if (free(x, 7) && !(x > 74 && x < 89) && x < 240) { const q = R(); if (q < 0.45) pile(h, x + R() * 2, 0, -9.2, 0.72, 2, {}, 14); else if (q < 0.8) cone(h, x + R() * 2, 0, -9.2, 0.8, 2.5 + R()); } }
  // A tall clipped wall far behind, with arches cut through it, and the shapes that look over it.
  for (let x = -60; x < 320; x += 7) { const h = mid.at(x, -30); box(h, [x + 1.9, 0, -29], [x + 7, 7.6, -27.6], {}, 0.2, 'bk', 3); h.sheet(12, 1, (u, v, p) => p.set(x - 0.02 + u * 1.96, lerp(4.4 + 1.0 * Math.sqrt(1 - Math.pow(u * 2 - 1, 2)), 7.6, v), -27.62), pen()); h.sheet(12, 1, (u, v, p) => p.set(x - 0.02 + u * 1.96, 4.4 + 1.0 * Math.sqrt(1 - Math.pow(u * 2 - 1, 2)), lerp(-29, -27.62, v)), pen({ ink: 0.5 })); box(h, [x - 0.2, 7.5, -29.2], [x + 7.2, 8.1, -27.3], { c: pale }, 0.15, 'lrk', 4); if (((x + 60) / 7) % 2 === 0) ball(h, x + 4.4, 9.0, -28.3, 1.05, { c: pale }, 12); }
  const G = far.at(0, -99), giants: [Shape, number, number, number, number][] = [['cat', 12, -62, 5.2, 0.4], ['swan', 66, -74, 5.0, 0], ['clock', 104, -60, 3.0, 0.2], ['ship', 142, -90, 5.4, 0.1], ['snail', 196, -66, 4.6, 0], ['chair', 238, -72, 4.4, -0.3], ['parasol', 276, -60, 4.0, 0], ['ship', -30, -90, 5, 0]];
  for (const [is, x, z, s, t] of giants) clipped(G, is, x, 0, z, s, t);
  for (let i = 0; i < 46; i++) { const x = -90 + i * 9 + R() * 5, z = -44 - R() * 30; if (R() < 0.5) cone(G, x, 0, z, 2 + R() * 1.4, 8 + R() * 6, {}, 10); else pile(G, x, 0, z, 1.8 + R() * 0.8, 3, {}, 10); }
  // Between the niches of the terrace wall: small balls in white pots, on brackets.
  for (let x = -38.4; x < 286; x += 6.4) if (!(x > SUNK.x0 - 1 && x < SUNK.x1 + 1)) { const h = near.at(x); box(h, [x - 0.5, -3.75, FRONT - 0.1], [x + 0.5, -3.55, FRONT + 0.8], { c: white, k: K.stone }, 0.05, 'k', 3); box(h, [x - 0.2, -4.3, FRONT - 0.1], [x + 0.2, -3.72, FRONT + 0.42], { c: white, k: K.stone, ink: 0.25 }, 0.08, 'k', 3); turned(h, x, -3.55, FRONT + 0.42, [[0.17, 0], [0.2, 0.04], [0.3, 0.34], [0.35, 0.36], [0.35, 0.44], [0.2, 0.44]], { c: white, k: K.paint, glow: 0.06 }, 12); ball(h, x, -2.72, FRONT + 0.42, 0.46, {}, 14); }
  // The lower garden, under the terrace: seen past the edge of the picture's foot, and whole on an upright phone.
  const B = (x: number) => mid.at(x, -9); for (let x = -40; x < 290; x += 20) { B(x).sheet(4, 4, (u, v, p) => p.set(lerp(x, x + 20, u), LOW, lerp(30, FRONT - 0.1, v)), pen({ c: white, k: K.gravel })); const h = near.at(x + 10);
    for (let i = 0; i < 4; i++) { const px = x + 2.5 + i * 5; if (i % 2) { const deepIn = px > SUNK.x0 - 3 && px < SUNK.x1 + 3 ? 0.42 : 1; cone(h, px, LOW, 4.6, 1.15 * Math.sqrt(deepIn), (6.6 + 0.6 * R()) * deepIn); } else { const deepIn = px > SUNK.x0 - 3 && px < SUNK.x1 + 3 ? 0.42 : 1; spiral(h, px, LOW, 4.4, 1.0 * Math.sqrt(deepIn), 5.2 * deepIn, deepIn < 1 ? 2 : 4); } for (const z of [8.5]) pile(h, px + 2.5, LOW, z, 0.9, 1, { c: pale }, 14); }
    box(h, [x + 0.3, LOW, 6.2], [x + 9.2, LOW + 0.7, 6.8], {}, 0.12, 'bk', 2); box(h, [x + 10.8, LOW, 6.2], [x + 19.7, LOW + 0.7, 6.8], {}, 0.12, 'bk', 2); }
}
export type { P3 };
