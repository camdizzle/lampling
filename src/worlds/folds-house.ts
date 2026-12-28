/** The house, room by room: floors that are full of drawers, walls that are shelves up out of sight, aisles that run back until they are only light. Everything here stands still. */
import * as THREE from 'three';
import { rng } from '../art';
import { level } from '../level';
import { Bench, Benches, C, K, LABELS, P, SILKS, h1, houseMat, lerp, type Craft } from './folds-kit';

/** Where the shelves stand close behind the way, and where one looks into the depth of the house instead: from, to, floor, and what is there. */
export const BACK = -3;
export type Bay = 'shelf' | 'aisle' | 'open';
export const BAYS: [x0: number, x1: number, floor: number, kind: Bay][] = [
  [-4, 3.6, 0, 'aisle'], [3.6, 25.2, 0, 'shelf'], [25.2, 37, 0, 'aisle'], [37, 44.2, 0, 'shelf'], [44.2, 57.3, 0, 'aisle'], [57.9, 80.2, 0, 'shelf'], [80.8, 126, 0, 'open'], [126, 140.7, 0, 'aisle'], [141.3, 147, 0, 'shelf'],
  [147.3, 173, 9, 'shelf'], [173, 184, 9, 'aisle'], [184, 203, 9, 'shelf'],
];
const lime: Craft = { c: P.lime }, cool: Craft = { c: P.limeCool };

/** Small things that several rooms have. `b` takes them; places are in units of the level. */
export const knob = (b: Bench, x: number, y: number, z: number, r = 0.075) => b.turned([x, y, z], 'z', [[r * 0.45, 0], [r * 0.4, r * 0.7], [r, r * 1.1], [r * 0.8, r * 1.9], [0.001, r * 2.1]], 8, { k: K.brass, c: P.brass, keep: 0.75, glow: 0.05 });
export const label = (b: Bench, x: number, y: number, z: number, w: number, n: number) => b.panel([x - w / 2, y - w / 8, z], [1, 0, 0], [0, 1, 0], w, w / 4, { k: K.label, c: C(0xffffff), seed: ((n % LABELS.length) + LABELS.length) % LABELS.length, keep: 0.9, glow: 0.35 });
/** A front of drawers: rows of `h`, each with its brass and now and then its label. */
export function drawers(B: Benches, x0: number, x1: number, y0: number, y1: number, z: number, h: number, w: number, seed: number, often = 0.4, sink = 0.24, first = 0.84) {
  const rows = Math.max(1, Math.round((y1 - y0) / h)), hh = (y1 - y0) / rows;
  for (let r = 0; r < rows; r++) { let x = x0, i = 0; while (x < x1 - 0.05) {
    const s = seed + r * 17.3 + i * 3.1; let ww = w * (0.75 + 0.5 * h1(s)); if (x1 - x - ww < w * 0.6) ww = x1 - x; const b = B.at(x), y = y1 - (r + 1) * hh, out = h1(s + 9) < 0.1 && r < 2 ? 0.34 : 0.07, dim = Math.max(0.2, first - r * sink), c = P.lime.clone().multiplyScalar(dim), g = 0.055;
    b.box(x + g, y + g, z - 0.05, x + ww - g, y + hh - g, z + out, { c, seed: h1(s + 2) * 30 }, 'fb');
    if (hh > 0.6) b.panel([x + g + 0.12, y + g + 0.12, z + out + 0.004], [1, 0, 0], [0, 1, 0], ww - 2 * g - 0.24, hh - 2 * g - 0.24, { c: c.clone().multiplyScalar(0.95), seed: h1(s + 3) * 30 });
    const named = h1(s + 5) < often && ww > 1.7; if (named) label(b, x + ww / 2, y + hh * 0.66, z + out + 0.012, Math.min(1.75, ww - 0.5), Math.floor(h1(s + 6) * 97)); const ky = named ? y + hh * 0.30 : y + hh * 0.5;
    if (ww > 1.9) { knob(b, x + ww * 0.3, ky, z + out); knob(b, x + ww * 0.7, ky, z + out); } else knob(b, x + ww * 0.5, ky, z + out);
    // One was not quite shut: some night looks out.
    if (out > 0.2) b.box(x + 0.3, y + hh - g, z - 0.02, x + ww - 0.3, y + hh + 0.09, z + out - 0.06, { k: K.silk, c: SILKS[Math.floor(h1(s + 7) * 10)], keep: 1, seed: s }, 'fb');
    x += ww; i++; } }
}

/** Folded nights by the thousand: pads of silk with a round front edge, one drawing for each stretch. */
export class Pads {
  private m = new Map<number, { a: number[]; c: THREE.Color[] }>(); count = 0;
  add(x: number, y: number, z: number, w: number, h: number, d: number, c: THREE.Color, turn = 0, tilt = 0) { const k = Math.floor(x / 22) + (y > 20 ? 1000 : 0); let q = this.m.get(k); if (!q) this.m.set(k, (q = { a: [], c: [] })); q.a.push(x, y, z, w, h, d, turn, tilt); q.c.push(c); this.count++; }
  /** A pile of `n`, never quite straight. Returns how high it is. */
  pile(x: number, y: number, z: number, w: number, d: number, n: number, seed: number) { let h = 0; for (let i = 0; i < n; i++) { const t = 0.12 + 0.07 * h1(seed + i * 1.7), ww = w * (0.86 + 0.14 * h1(seed + i * 2.9)); this.add(x + (h1(seed + i * 5.3) - 0.5) * 0.09, y + h, z, ww, t, d, SILKS[Math.floor(h1(seed * 1.3 + i * 7.7) * SILKS.length)], (h1(seed + i * 9.1) - 0.5) * 0.07); h += t; } return h; }
  build(mat: THREE.Material, into: THREE.Object3D) {
    const g = pad(), D = new THREE.Object3D();
    for (const q of this.m.values()) {
      const n = q.c.length, m = new THREE.InstancedMesh(g, mat, n); for (let i = 0; i < n; i++) { const [x, y, z, w, h, d, turn, tilt] = q.a.slice(i * 8, i * 8 + 8); D.position.set(x, y, z); D.rotation.set(0, turn, tilt); D.scale.set(w, h, d); D.updateMatrix(); m.setMatrixAt(i, D.matrix); m.setColorAt(i, q.c[i]); }
      m.receiveShadow = true; m.matrixAutoUpdate = false; m.computeBoundingSphere(); into.add(m);
    }
  }
}
/** A pad of one by one by one, its foot in the middle of the origin's near edge... its front is round. */
export function pad() {
  const b = new Bench(), o: Craft = { k: K.silk, c: C(0xffffff), keep: 0.95 }, n = 4, prof = Array.from({ length: n + 1 }, (_, i) => { const a = (i / n) * Math.PI - Math.PI / 2; return [Math.sin(a) * 0.5 + 0.5, 0.5 + Math.cos(a) * 0.10, Math.sin(a), Math.cos(a)]; });
  const v = (x: number, i: number) => { const [y, z, ny, nz] = prof[i]; b.vert([x, y, z], [0, ny * 0.8, nz * 0.8 + 0.2], x + 0.5, y, 1, 1, o); };
  for (let i = 0; i < n; i++) { v(-0.5, i); v(0.5, i); v(0.5, i + 1); v(-0.5, i); v(0.5, i + 1); v(-0.5, i + 1); }
  b.panel([-0.5, 1, 0.5], [1, 0, 0], [0, 0, -1], 1, 1, o); for (const s of [-1, 1]) b.panel([s * 0.5, 0, -s * 0.5], [0, 0, s], [0, 1, 0], 1, 1, o); return b.build();
}

/** A shelf wall close behind the way: cupboards below, so that whoever walks there stands before something quiet, and open shelves above. */
function shelfWall(B: Benches, D: Pads, x0: number, x1: number, floor: number, high: number, seed: number) {
  // Higher up than one mostly sees, the shelves are only painted.
  const top = floor + 2.57 + 1.3 * (x0 > 141 && x1 < 148 ? 15 : 10); for (let x = x0; x < x1 - 0.1; x += 23.6) { const e = Math.min(x1, x + 23.6); B.at((x + e) / 2, 13).panel([x, top, BACK - 0.02], [1, 0, 0], [0, 1, 0], e - x, high - top, { k: K.cells, c: P.lime, seed: Math.floor(seed) % 23 }); }
  const n = Math.max(1, Math.round((x1 - x0) / 2.7)), w = (x1 - x0) / n, z = BACK, base = floor + 2.45, row = 1.3, r = rng(seed * 31 + 7);
  for (let i = 0; i < n; i++) {
    const a = x0 + i * w, b = B.at(a), s = seed + i * 4.7;
    // Below: a pair of cupboard doors, with a round hole cut in each for the air.
    b.box(a, floor, z - 0.1, a + w, base, z + 0.02, { ...lime, fade: 0.12, seed: s }, 'fblr'); for (const k of [0, 1]) { const dx = a + 0.1 + k * (w / 2 - 0.02), dw = w / 2 - 0.18; b.box(dx, floor + 0.22, z, dx + dw, base - 0.16, z + 0.07, { ...lime, seed: s + k, fade: 0.08 }, 'f'); b.panel([dx + 0.14, floor + 0.38, z + 0.074], [1, 0, 0], [0, 1, 0], dw - 0.28, 1.25, { ...cool, seed: s + k + 2, fade: 0.05 }); knob(b, dx + (k ? 0.1 : dw - 0.1), floor + 1.2, z + 0.07, 0.055); }
    if (h1(s) < 0.5) label(b, a + w / 2, base - 0.42, z + 0.085, 1.5, Math.floor(h1(s + 1) * 97));
    b.box(a, base, z - 1.1, a + w, base + 0.12, z + 0.16, { c: P.limeWarm, seed: s }, 'fblr');
    // Above: upright boards, shelves, and what lies on them.
    b.box(a - 0.06, base + 0.12, z - 1.1, a + 0.06, top, z + 0.02, { ...lime, seed: s + 5 }, 'fbt'); const rows = Math.floor((top - base) / row);
    b.panel([a, base, z - 1.1], [1, 0, 0], [0, 1, 0], w, top - base, { k: K.plaster, c: P.shade, seed: s });
    for (let j = 0; j < rows; j++) {
      const y = base + 0.12 + j * row, q = h1(s + j * 13.7); if (j) b.box(a + 0.06, y - 0.09, z - 1.1, a + w - 0.06, y, z - 0.02, { c: P.limeWarm, seed: s + j }, 'flr'); if (q < 0.05) continue;
      if (q > 0.93) { D.pile(a + 0.75, y, z - 0.45, 1.1, 0.8, 3 + Math.floor(r() * 4), s + j * 3.3); b.turned([a + 1.95, y, z - 0.45], 'y', [[0.001, 0], [0.24, 0], [0.30, 0.2], [0.26, 0.48], [0.12, 0.58], [0.15, 0.64], [0.001, 0.66]], 12, { c: P.limeCool, seed: 3 }); continue; }
      for (const k of [0, 1]) if (h1(s + j * 3.1 + k * 7) > 0.08) D.pile(a + w * (0.27 + 0.46 * k), y, z - 0.45, w * 0.42, 0.82, 2 + Math.floor(r() * 5), s + j * 11.1 + k * 5.7);
      if (j && h1(s + j * 5.9) < 0.16) label(b, a + w * (0.3 + 0.4 * h1(s + j)), y - 0.045, z - 0.012, 0.95, Math.floor(h1(s + j * 2.3) * 97));
    }
  }
}
/** An aisle: tall cases stand on both sides and run away from us, and at the end a window with its shutters closed. */
function aisle(B: Benches, x0: number, x1: number, floor: number, top: number, seed: number) {
  const b = B.at((x0 + x1) / 2), deep = -46, w = x1 - x0, n = w > 9 ? 2 : 1, cw = w / n, h = top - floor;
  b.panel([x0, floor, BACK + 0.4], [1, 0, 0], [0, 0, -1], w, -deep, { k: K.boards, c: P.board, seed });
  for (let i = 0; i <= n; i++) {
    const c = x0 + i * cw, half = i === 0 || i === n ? 0.12 : 0.55; let z = BACK - 0.2, k = 0;
    // Each case is so long; between them one could turn into the next aisle.
    while (z > deep) { const l = 6.4, z1 = z - l, s = seed + i * 7 + k * 3; b.box(c - half, floor, z - 0.16, c + half, floor + h, z, { ...lime, seed: s }, 'flrbt'); if (i > 0) b.panel([c - half, floor, z1], [0, 0, 1], [0, 1, 0], l, h, { k: K.cells, c: P.lime, seed: Math.floor(s) % 29 }); if (i > 0) b.panel([c - half - 0.03, floor, z - 0.12], [0, 0, 1], [0, 1, 0], 0.14, h, lime); if (i < n) b.panel([c + half, floor, z], [0, 0, -1], [0, 1, 0], l, h, { k: K.cells, c: P.lime, seed: Math.floor(s + 5) % 29 }); z = z1 - (k === 1 && i > 0 && i < n ? 2.6 : 0); k++; }
  }
  b.panel([x0, floor, deep], [1, 0, 0], [0, 1, 0], w, h, { k: K.plaster, c: P.lime, seed });
  for (let i = 0; i < n; i++) { const c = x0 + (i + 0.5) * cw; for (let k = 0; k < 9; k++) b.panel([c - 1.3, floor + 6 + k * 1.1, deep + 0.2], [1, 0, 0], [0, 1, 0], 2.6, 0.62, { k: K.lamp, c: C(0xfff2d4), glow: 2.2, keep: 1 }); }
}
/** Behind the long row there is only depth: rows of cases, one behind the other, far enough off to be no hiding place. */
function open(B: Benches, x0: number, x1: number, floor: number, top: number, seed: number) {
  B.at(x0).panel([x0, floor, BACK + 1], [0, 0, -1], [0, 1, 0], 32, top - floor, { ...cool, seed: 4 }); B.at(x1).panel([x1, floor, -33], [0, 0, 1], [0, 1, 0], 32, top - floor, { ...cool, seed: 6 });
  for (let x = x0; x < x1; x += 11.3) { const w = Math.min(11.3, x1 - x), b = B.at(x + w / 2); b.panel([x, floor, BACK + 0.4], [1, 0, 0], [0, 0, -1], w, 32, { k: K.boards, c: P.board, seed: seed + x });
    for (const [z, off, gap] of [[-12, 0, 2.4], [-21, 5, 3.2]]) { let a = x; while (a < x + w - 0.1) { const c = Math.min(8.9, x + w - a); if (c > 1.2) { b.panel([a, floor, z], [1, 0, 0], [0, 1, 0], c, top - floor, { k: K.cells, c: P.lime, seed: Math.floor(a + off) % 31 }); b.panel([a, floor, z - 2], [0, 0, 1], [0, 1, 0], 2, top - floor, cool); b.panel([a + c, floor, z], [0, 0, -1], [0, 1, 0], 2, top - floor, cool); } a += c + gap; } }
    b.panel([x, floor, -33], [1, 0, 0], [0, 1, 0], w, top - floor, { k: K.plaster, c: P.lime, seed: seed + 3 }); for (let k = 0; k < 8; k++) b.panel([x + w * 0.5 - 1.2, floor + 7 + k * 1.05, -32.8], [1, 0, 0], [0, 1, 0], 2.4, 0.6, { k: K.lamp, c: C(0xfff2d4), glow: 2.2, keep: 1 }); }
}
/** Left of the front door one only sees the wall it is in: panelled, cool, and nothing to do there. */
function facade(B: Benches) {
  const b = B.at(-10), z = 0.9; b.box(-30, 0, BACK, -4, 38, z, { ...lime, seed: 3 }, 'ftlb'); for (let i = 0; i < 6; i++) { const x = -7.9 - i * 3.9; b.box(x, 0.7, z, x + 3.3, 1.9, z + 0.05, { ...cool, seed: i }, 'f'); b.box(x, 2.5, z, x + 3.3, 9.2, z + 0.05, { ...lime, seed: i + 9 }, 'f'); b.panel([x + 0.3, 2.8, z + 0.06], [1, 0, 0], [0, 1, 0], 2.7, 6.1, { ...cool, seed: i + 4 }); b.box(x, 9.9, z, x + 3.3, 17, z + 0.05, { ...lime, seed: i + 5 }, 'f'); } b.box(-30, 0, z, -3.94, 0.45, z + 0.12, { c: P.limeWarm, seed: 2 }, 'fl');
}
/** Floors, walls, presses and the high shelf: whatever he can stand on or run into, drawn from the level itself. */
function solids(B: Benches) {
  for (const o of level.solids) {
    if (o.x >= 203 || (o.kind !== 'ground' && o.kind !== 'leaf')) continue; const x1 = Math.min(203, o.x + o.w), top = o.y + o.h, s = o.x * 1.3 + 2, w = x1 - o.x;
    if (o.kind === 'leaf') { const b = B.at(o.x + w / 2); b.box(o.x, top - 0.16, BACK, x1, top, 0.75, { c: P.limeWarm, seed: s }, 'f'); b.box(o.x + 0.1, top - 0.30, BACK, x1 - 0.1, top - 0.16, 0.6, { ...cool, seed: s }, 'f'); for (const x of [o.x + 0.5, x1 - 0.6]) { b.stick([x, top - 0.3, 0.45], [x, top - 1.7, BACK + 0.05], 0.06, lime); b.stick([x, top - 0.25, BACK + 0.1], [x, top - 1.9, BACK + 0.1], 0.07, lime); } continue; }
    if (w < 1.3) { // a wall one looks along: an edge with a moulding, and its two faces
      const x0 = Math.max(o.x, -5); if (o.x < 0) { facade(B); continue; } B.at(o.x).box(x0, o.y, BACK - 1.1, x1, Math.max(top, 38), 0.9, { ...lime, seed: s }, 'ft'); if (o.h > 9 || o.y > 0) B.at(o.x).box(x0 - 0.06, o.y - 4.6, BACK - 1.1, x1 + 0.06, o.y, BACK + 0.12, { ...lime, seed: s + 1 }, 'ftb'); if (o.y > 0) B.at(o.x).box(o.x - 0.12, o.y, BACK, x1 + 0.12, o.y + 0.2, 1.02, { c: P.limeWarm, seed: s }, 'f'); continue; }
    const front = 1.3, thin = o.h < 2, press = o.y >= 8.9 && o.h > 2 && o.x < 170;
    // Boards on top, in stretches.
    for (let x = o.x; x < x1 - 0.01; x += 13) { const e = Math.min(x1, x + 13), b = B.at((x + e) / 2); if (press) { b.box(x, top - 0.14, BACK, e, top, front - 0.35, { c: P.limeWarm, seed: s }, 'f'); continue; } b.panel([x, top, front], [1, 0, 0], [0, 0, -1], e - x, front - BACK + 0.1, { k: K.boards, c: P.board, seed: 5 }); b.box(x, top - 0.34, front - 0.02, e, top + 0.001, front + 0.1, { c: P.limeWarm, seed: s }, 'fblr'); }
    if (press) { const b = B.at(o.x + w / 2), z = front - 0.5; b.box(o.x + 0.06, o.y, BACK, x1 - 0.06, top - 0.14, z, { ...lime, seed: s, fade: 0.1 }, 'ftb'); drawers(B, o.x + 0.12, x1 - 0.12, o.y + 0.1, top - 0.2, z, 1.15, 2.3, s, 0.6, 0.05, 0.95); continue; }
    if (thin) { for (let x = o.x; x < x1; x += 2.6) B.at(x).box(x + 0.1, o.y, BACK, Math.min(x1, x + 0.55), top - 0.34, front - 0.25, { ...cool, seed: x }, 'ft'); for (let x = o.x; x < x1; x += 13) B.at(x).panel([x, o.y + 0.14, BACK], [1, 0, 0], [0, 0, 1], Math.min(13, x1 - x), front - BACK - 0.2, { ...cool }); B.at(o.x).panel([o.x, o.y, BACK], [0, 0, 1], [0, 1, 0], front - BACK, o.h, lime); B.at(x1).panel([x1, o.y, front], [0, 0, -1], [0, 1, 0], front - BACK, o.h, lime); continue; }
    // The front of the floor: drawers all the way down.
    const x0 = Math.max(o.x, -18), foot = -15; for (let x = x0; x < x1; x += 26) B.at(x).panel([x, foot, front - 0.04], [1, 0, 0], [0, 1, 0], Math.min(26, x1 - x), top - 0.34 - foot, { c: P.shade, seed: 1 });
    drawers(B, x0, x1, foot, top - 0.36, front, 1.42, 2.9, s, 0.42); if (o.x > 0) B.at(o.x).panel([o.x, Math.max(0, o.y), BACK], [0, 0, 1], [0, 1, 0], front - BACK, top - Math.max(0, o.y), { ...lime, fade: 0.15 });
  }
}
export function house(group: THREE.Group) {
  const mat = houseMat(), near = new Benches(), back = new Benches(), pads = new Pads(); solids(near);
  BAYS.forEach(([x0, x1, floor, kind], i) => { const top = 40, seed = 3 + i * 23.7; if (kind === 'shelf') shelfWall(near, pads, x0, x1, floor, top, seed); else (kind === 'aisle' ? aisle : open)(back, x0, x1, floor, top, Math.floor(seed)); });
  return { mat, near, back, pads, lerp };
}
