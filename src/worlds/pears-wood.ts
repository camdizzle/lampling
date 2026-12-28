/** Everything in the orchard one can stand on or bump into, as one piece of old wood. It is made from the very boxes the rule knows, so that no edge lies: their front bulges like bark and is round at its rims; where a tree is hollow one sees the pale cut of the wood, and at its back a wall with knotholes through which the sea shines. */
import * as THREE from 'three';
import { rng } from '../art';
import { level, type Solid } from '../level';
import { CELLAR, H, HOLLOW } from '../levels/pears';
import { BARK, Build, CUT, FUNGUS, MOSS, SOIL, noise, type P3 } from './pears-kit';

const X0 = -31, X1 = 213, Y0 = -22, Y1 = 34, Q = 0.1, NX = Math.round((X1 - X0) / Q), NY = Math.round((Y1 - Y0) / Q);
/** How deep things are: the rim of whatever he stands on, and the back wall of a hollow. */
export const RIM = 0.95, BACK = -2.7;
/** The insides of the trees: from, to, foot, top. */
export const ROOMS: [number, number, number, number][] = [[...HOLLOW.first, H.bed, 15], [106, 110, H.bed, 15], [103, 113, 4.6, 9.8], [...HOLLOW.second, H.bed, 15], [...HOLLOW.third, H.bed, 15], [CELLAR.x0, CELLAR.x1, CELLAR.y0, CELLAR.y1]];
/** Holes in their back walls: middle, half their size. */
export const KNOTS: [number, number, number, number][] = [[46, -2.6, 1.2, 1.7], [52.9, -2.8, 1.1, 1.5], [49.4, 6.2, 1.7, 1.2], [46, 10.6, 1.4, 1.9], [52.6, 11.4, 1.5, 1.2], [108, 7.2, 2.7, 1.9], [108, 12.8, 1.2, 1.2], [133, -2.8, 1.4, 1.7], [139.8, 3.0, 1.2, 1.1], [135, 2.4, 1.6, 1.1], [133.4, 7.6, 1.6, 1.4], [135.4, 12, 1.9, 1.5], [165, -2.8, 1.3, 1.6], [173.4, -3, 1.4, 1.4], [164.6, 2.6, 0.9, 0.9], [172.6, 2.7, 1.5, 1.1], [169.4, 6.9, 1.2, 1.0], [174, 7.0, 1.1, 1.2], [166, 12, 1.7, 1.5]];
const cl = THREE.MathUtils.clamp, ground = (o: Solid) => o.kind === 'ground' && o.x < X1 && o.x + o.w > X0;
/** The wood as it is drawn: what the rule knows, but the last crown is a bough over open water like the first one. Nobody gets under it. */
export const shapes = (): Solid[] => level.solids.flatMap(o => (o.kind === 'ground' && o.x === HOLLOW.third[1] && o.y + o.h === H.crown ? [{ ...o, w: 4.4 }, { ...o, x: o.x + 4.4, w: o.w - 4.4, y: 13.3, h: H.crown - 13.3 }, { ...o, x: o.x + 4.4, w: o.w - 4.4, y: -40, h: 40 + H.bed }] : [o]));

/** How far it is from here to the nearest place of a kind, on squares of a tenth. */
function away(of: (i: number, j: number) => boolean) {
  const d = new Float32Array(NX * NY); for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) d[j * NX + i] = of(i, j) ? 0 : 9; const w = Q, e = Q * 1.4142;
  for (let j = 1; j < NY; j++) for (let i = 1; i < NX - 1; i++) { const o = j * NX + i; if (d[o]) d[o] = Math.min(d[o], d[o - 1] + w, d[o - NX] + w, d[o - NX - 1] + e, d[o - NX + 1] + e); }
  for (let j = NY - 2; j >= 0; j--) for (let i = NX - 2; i > 0; i--) { const o = j * NX + i; if (d[o]) d[o] = Math.min(d[o], d[o + 1] + w, d[o + NX] + w, d[o + NX + 1] + e, d[o + NX - 1] + e); }
  return (x: number, y: number) => { const u = cl((x - X0) / Q - 0.5, 0, NX - 1.01), v = cl((y - Y0) / Q - 0.5, 0, NY - 1.01), i = Math.floor(u), j = Math.floor(v), f = u - i, g = v - j, o = j * NX + i; return (d[o] * (1 - f) + d[o + 1] * f) * (1 - g) + (d[o + NX] * (1 - f) + d[o + NX + 1] * f) * g; };
}
/** Lines across a side: close together at its ends, where it bends. */
const lines = (a: number, b: number, step: number) => { const w = b - a; if (w < 1.3) return [a, a + Math.min(0.14, w * 0.2), (a + b) / 2, b - Math.min(0.14, w * 0.2), b]; const n = Math.max(1, Math.round((w - 1) / step)), l = [a, a + 0.14, a + 0.5]; for (let i = 1; i < n; i++) l.push(a + 0.5 + ((w - 1) * i) / n); l.push(b - 0.5, b - 0.14, b); return l; };

/** Where the front of the wood is at a place, once it is built: what grows on it asks. `low`: in the earth. */
export const face = { at: (_x: number, _y: number, _low = false) => RIM };
export function wood(k: Build) {
  const full = new Uint8Array(NX * NY), put = (o: { x: number; y: number; w: number; h: number }, a: Uint8Array, v: number) => { const i0 = cl(Math.round((o.x - X0) / Q), 0, NX), i1 = cl(Math.round((o.x + o.w - X0) / Q), 0, NX), j0 = cl(Math.round((o.y - Y0) / Q), 0, NY), j1 = cl(Math.round((o.y + o.h - Y0) / Q), 0, NY); for (let j = j0; j < j1; j++) a.fill(v, j * NX + i0, j * NX + i1); };
  const all = shapes().filter(ground); for (const o of all) put(o, full, 1); const rooms = new Uint8Array(NX * NY); for (const [a, b, c, d] of ROOMS) put({ x: a, y: c, w: b - a, h: d - c }, rooms, 1); for (let i = 0; i < full.length; i++) if (full[i]) rooms[i] = 0;
  const cut = away((i, j) => !!rooms[j * NX + i]), at = (x: number, y: number) => { const i = Math.floor((x - X0) / Q), j = Math.floor((y - Y0) / Q); return i >= 0 && j >= 0 && i < NX && j < NY && full[j * NX + i] === 1; }, open = (x: number, y: number) => { const i = Math.floor((x - X0) / Q), j = Math.floor((y - Y0) / Q); return i >= 0 && j >= 0 && i < NX && j < NY && rooms[j * NX + i] === 1; };
  // Round to the sides like a trunk, and at the top and under it only at the rim, so that he stands on something.
  const side1 = new Float32Array(NX * NY), rim1 = new Float32Array(NX * NY); for (let j = 0; j < NY; j++) { let n = 0; for (let i = 0; i < NX; i++) { n = full[j * NX + i] ? n + Q : 0; side1[j * NX + i] = n; } n = 0; for (let i = NX - 1; i >= 0; i--) { n = full[j * NX + i] ? n + Q : 0; side1[j * NX + i] = Math.min(side1[j * NX + i], n); } } for (let i = 0; i < NX; i++) { let n = 0; for (let j = 0; j < NY; j++) { n = full[j * NX + i] ? n + Q : 0; rim1[j * NX + i] = n; } n = 0; for (let j = NY - 1; j >= 0; j--) { n = full[j * NX + i] ? n + Q : 0; rim1[j * NX + i] = Math.min(rim1[j * NX + i], n); } }
  const round = (d: number, R: number) => Math.sqrt(1 - (1 - Math.min(1, d / R)) ** 2), much = (a: Float32Array, x: number, y: number) => { const u = cl((x - X0) / Q - 0.5, 0, NX - 1.01), v = cl((y - Y0) / Q - 0.5, 0, NY - 1.01), i = Math.floor(u), j = Math.floor(v), f = u - i, g = v - j, o = j * NX + i; return Math.max(0, (a[o] * (1 - f) + a[o + 1] * f) * (1 - g) + (a[o + NX] * (1 - f) + a[o + NX + 1] * f) * g - Q * 0.5); };
  const front = (x: number, y: number, low = false) => { const dx = much(side1, x, y), dy = much(rim1, x, y), swell = Math.min(1, dx, dy) * (0.5 * (noise(x * 1.15 + noise(x * 0.4, y * 0.25) * 2.2, y * 0.16) - 0.4)); return Math.min(low ? 9 : 0.42 + 1.05 * round(dx, 1.7), 0.92 + 0.5 * round(dy, 0.45)) + swell + 0.25 * Math.min(1, Math.min(dx, dy) / 3); };
  face.at = front;
  // What it is made of, by where it is.
  const bark = new THREE.Color(0x240a1e), light = new THREE.Color(0x72264c), pale = new THREE.Color(0xc87a6c), moss = new THREE.Color(0xa83466), soil = new THREE.Color(0x5a1238), shelf = new THREE.Color(0x9a3a52);
  const skin = (low: boolean, thin: boolean) => (x: number, y: number, z: number, out: THREE.Color) => {
    const n = noise(x * 0.5, y * 0.35, z * 0.4); if (low) { out.copy(soil).lerp(bark, 0.75 * noise(x * 0.12, y * 0.7 + 0.5 * noise(x * 0.3, 1), 6)).lerp(light, 0.4 * n); if (y > H.bed - 0.3 && z < 1.05) out.lerp(moss, 0.35 * n); return; }
    if (thin) { out.copy(shelf).lerp(pale, z > 0.8 ? 0.35 : 0.1 * n); return; } out.copy(bark).lerp(light, 0.55 * n); const c = cut(x, y); if (z > 0.85 && c < 0.5) out.lerp(pale, (1 - c / 0.5) ** 0.8); if (y > H.crown - 0.35) out.lerp(moss, 0.85 * cl((y - H.crown + 0.35) / 0.3, 0, 1) * cl(1.4 - Math.max(0, z - 0.95) * 1.2, 0, 1));
  };
  for (const o of all) {
    const x0 = Math.max(o.x, X0 + 0.2), x1 = Math.min(o.x + o.w, X1 - 0.2), y0 = Math.max(o.y, Y0 + 0.2), y1 = Math.min(o.y + o.h, Y1 - 0.2), low = y1 <= -1.4 && x1 - x0 > 5 || y1 <= CELLAR.y1, thin = o.h < 1.05 && !low && o.w > 2; if (y1 - y0 < 0.1 || x1 - x0 < 0.1) continue;
    const xs = lines(x0, x1, 0.85), ys = lines(y0, y1, low ? 1.6 : 0.95), nu = xs.length - 1, nv = ys.length - 1, X = (u: number) => xs[Math.round(u * nu)], Y = (v: number) => ys[Math.round(v * nv)], tint = skin(low, thin), what: number | ((x: number, y: number) => number) = low ? SOIL : thin ? FUNGUS : (x, y) => (cut(x + 0.1, y + 0.1) < 0.35 ? CUT : BARK);
    const ix = (x: number) => cl(x, x0 + 0.06, x1 - 0.06), iy = (y: number) => cl(y, y0 + 0.06, y1 - 0.06), Fz = (x: number, y: number) => front(ix(x), iy(y), low); k.skin((u, v) => [X(u), Y(v), Fz(X(u), Y(v))], nu, nv, tint, what);
    // Its four sides, where something can be seen of them. In a hollow they are cut wood.
    const zs = [0, 0.18, 0.5, 1], Z = (t: number, x: number, y: number) => { const z = Fz(x, y); return z + (BACK - z) * zs[Math.round(t * 3)]; }, mid = (l: number[], i: number) => (l[i] + l[i + 1]) / 2, inner = new THREE.Color(0x9a4058), side = (dx: number, dy: number): ((x: number, y: number, z: number, out: THREE.Color) => void) => (x, y, z, out) => { if (low || thin) { tint(x, y, z, out); if (thin && dy > 0) out.lerp(pale, 0.45); if (low && dy > 0) out.lerp(moss, 0.4 * noise(x * 0.9, z)); return; } if (open(x + dx * 0.3, y + dy * 0.3)) out.copy(inner).lerp(pale, 0.45 * cl((z - 0.2) / 0.8, 0, 1)); else if (dy > 0) out.copy(moss).lerp(light, 0.4 * noise(x, z)); else tint(x, y, Math.min(z, 0.8), out); };
    const wk = (x: number, y: number, top = false): number => (low ? SOIL : thin ? FUNGUS : open(x, y) ? CUT : top ? MOSS : BARK);
    k.skin((u, v) => [X(u), y1, Z(v, X(u), y1)], nu, 3, side(0, 1), (x) => wk(x + 0.05, y1 + 0.1, true), 0, false, i => at(mid(xs, i), y1 + 0.05)); k.skin((u, v) => [X(u), y0, Z(1 - v, X(u), y0)], nu, 3, side(0, -1), (x) => wk(x + 0.05, y0 - 0.1), 0, false, i => at(mid(xs, i), y0 - 0.05) || y0 < Y0 + 1);
    k.skin((u, v) => [x1, Y(v), Z(u, x1, Y(v))], 3, nv, side(1, 0), (_x, y) => wk(x1 + 0.1, y + 0.05), 0, false, (i, j) => i > 0 && at(x1 + 0.05, mid(ys, j))); k.skin((u, v) => [x0, Y(v), Z(1 - u, x0, Y(v))], 3, nv, side(-1, 0), (_x, y) => wk(x0 - 0.1, y + 0.05), 0, false, (i, j) => i < 2 && at(x0 - 0.05, mid(ys, j)));
  }
  // Where two sides of a hollow meet, the wood has grown round.
  for (let j = 1; j < NY - 1; j++) for (let i = 1; i < NX - 1; i++) { const o = j * NX + i; if (!rooms[o]) continue; for (const [h, v] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { if (!full[o + h] || !full[o + v * NX]) continue; const cx = X0 + (i + (h > 0 ? 1 : 0)) * Q, cy = Y0 + (j + (v > 0 ? 1 : 0)) * Q, R = 0.75 + 0.7 * noise(cx * 3, cy * 3); if (level.thorns.some(t => t.soft && cx > t.x - 0.6 && cx < t.x + t.w + 0.6 && cy > t.y - 0.5 && cy < t.y + t.h + 0.8)) continue; const f = (u: number, w: number): P3 => { const A = (h * v > 0 ? u : 1 - u) * Math.PI / 2, bend = 1 + 0.08 * Math.sin(w * 9 + cx); return [cx - h * R * (1 - Math.sin(A)) * bend, cy - v * R * (1 - Math.cos(A)) * bend, 0.35 + (BACK - 0.45) * w]; }; const tone = (x: number, y: number, z: number, out: THREE.Color) => { out.set(0x8a3854).lerp(pale, 0.4 * cl(z + 0.4, 0, 1)).multiplyScalar(0.75 + 0.5 * noise(x * 2, y * 2, z)); };
    k.skin(f, 6, 3, tone, CUT, 0.05); for (let q = 0; q < 6; q++) { const A = f(q / 6, 0), B = f((q + 1) / 6, 0); k.quad([[cx, cy, 0.35], A, B, [cx, cy, 0.35]], tone, CUT, 0.05); } } }
  // The back walls of the hollows, with their knotholes, torn off at the top.
  const inside = new THREE.Color(0xb04a5c), dark = new THREE.Color(0x4a1636);
  for (const [a, b, c, d] of ROOMS) { if (c === H.bed && d === 15 && a === 106) { /* the well behind the round room */ } const x0 = a - 0.9, x1 = b + 0.9, y0 = c - 0.6, y1 = d === 15 ? 16.4 : d + 0.6, nu = Math.round((x1 - x0) / 0.42), nv = Math.round((y1 - y0) / 0.42), ring = new Map<number, [number, number]>(), W = nu + 1;
    const flat = (i: number, j: number): [number, number] => { const x = x0 + ((x1 - x0) * i) / nu, top = d === 15 ? 14 + 2.6 * noise(x * 0.8, 3) + 0.5 * Math.sin(x * 5) : y1; return [x, y0 + ((top - y0) * j) / nv]; }; for (const [kx, ky, rx, ry] of KNOTS) for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const [x, y] = flat(i, j), u = (x - kx) / rx, v = (y - ky) / ry, q = Math.hypot(u, v); if (q > 0.01 && Math.abs(q - 1) * Math.min(rx, ry) < 0.24) ring.set(j * W + i, [kx + (u / q) * rx, ky + (v / q) * ry]); }
    const P = (i: number, j: number): P3 => { const [x, y] = ring.get(j * W + i) ?? flat(i, j); return [x, y, BACK - 0.5 * (1 - Math.min(1, (2 * Math.min(x - x0, x1 - x)) / 3)) * -1 - 0.55 * noise(x * 0.9 + noise(x * 0.3, y * 0.2) * 2, y * 0.12, 4)]; };
    k.skin((u, v) => P(Math.round(u * nu), Math.round(v * nv)), nu, nv, (x, y, _z, out) => { out.copy(dark).lerp(inside, cl(0.1 + noise(x * 0.7 + 1.4 * noise(x * 0.3, y * 0.4), y * 0.16) * 1.1, 0, 1)); }, CUT, 0.3, false, (i, j) => { const [x, y] = flat(i + 0.5, j + 0.5); return KNOTS.some(([kx, ky, rx, ry]) => Math.hypot((x - kx) / rx, (y - ky) / ry) < 0.985) || (a === 106 && y > 4.5 && y < 9.4); }); }
  for (const [x, y, rx, ry] of KNOTS) k.rope((_x, _y, _z, out) => { out.copy(pale).lerp(light, 0.35); }, Array.from({ length: 15 }, (_, i) => { const a = (i / 14) * Math.PI * 2; return [x + Math.cos(a) * rx * 1.02, y + Math.sin(a) * ry * 1.02, BACK - 0.05]; }), t => 0.23 + 0.05 * Math.sin(t * 25), 22, 6, CUT);
}

/** Bowed roots that carry the trunks one swims under: they spring from the foot of the trunk, stand wide behind his way and go into the bed. */
export function stilts(k: Build) {
  const r = rng(31), tone = (x: number, y: number, z: number, out: THREE.Color) => { out.set(0x260a1e).lerp(new THREE.Color(0x5a1a3a), noise(x * 0.9, y * 0.5, z)); };
  for (const o of shapes()) { if (o.kind !== 'ground' || o.y < H.bed + 1 || o.h < 6 || o.x > 176) continue; const y = o.y, foot = o.x < 20 ? -1.6 : H.bed, fall = y - foot, n = o.w > 2.5 ? 7 : 5; for (let i = 0; i < n; i++) { const e = (i / (n - 1)) * 2 - 1 + (r() - 0.5) * 0.12, x = o.x + o.w / 2 + e * o.w * 0.34, L = Math.min(3.4, 1.1 + fall * 0.45) * (0.75 + 0.4 * r()), z = -1.3 - r() * 1.5, out = Math.sign(e || 1); k.rope(tone, [[x - e * 0.3, y + 2.4, -0.9], [x, y + 0.3, -0.9], [x + e * L * 0.55, y - fall * 0.16, z], [x + e * L * 0.95, y - fall * 0.5, z - 0.3], [x + e * L * 0.98, foot + fall * 0.16, z - 0.2], [x + e * L * 1.1 + out * 0.5, foot - 0.4, z + 0.3]], t => (0.5 - 0.26 * Math.sin(t * 2.6)) * Math.min(1.15, 0.55 + o.w * 0.2) + 0.25 * Math.max(0, t - 0.8), 12, 7, BARK); } }
}
