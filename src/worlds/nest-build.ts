/** The tower itself: floors the hero walks on, the ruined wall with its windows, and the clockwork. */
import * as THREE from 'three';
import { level, type Solid } from '../level';
import { noise, rng } from '../art';
import { C, Glows, V, clamp, h1, lerp, smoothstep, type Chunks } from '../scenery-kit';
import { BRASS, Bag, COPPER, IRON, MZ, TAU, WOOD, X, Y, Z, at, beam, block, box, brass, chain, cog, cyl, gear, lathe, rope, stoneTone, train, type Soup } from './nest-kit';
import type { Dial } from './nest-sky';

export interface Kit { near: Bag; wall: Bag; turn: Bag; far: Bag; farTurn: Bag; fluff: Chunks; glows: Glows }
export const FRONT = 1.95, BACK = -3.7;

/** Height of the path, for things that should follow it. */
const PATH: [number, number][] = [[-30, 0], [20, 0], [23, 5], [50, 5], [53, 4], [60, 6], [64, 8], [80, 9], [99, 9], [104, 12], [111, 16.5], [122, 17.6], [133, 23.5], [143, 24], [150, 19], [157, 14.5], [165, 14.5], [177, 20], [184, 22], [240, 22]];
export function pathY(x: number) { for (let i = 1; i < PATH.length; i++) if (x < PATH[i][0]) { const [a, p] = PATH[i - 1], [b, q] = PATH[i]; return lerp(p, q, clamp((x - a) / (b - a), 0, 1)); } return 22; }
export const floors = () => level.solids.filter(s => s.kind === 'ground');
/** Highest floor under x, not above `max`. */
export const floorAt = (x: number, max = 99) => floors().reduce((t, s) => (x > s.x + 0.3 && x < s.x + s.w - 0.3 && s.y + s.h <= max ? Math.max(t, s.y + s.h) : t), -99);

/** Nothing under this height is ever in view near x. */
const low = (x: number) => Math.min(pathY(x - 11), pathY(x), pathY(x + 11), x > 30 && x < 46 ? -0.6 : 99) - 4.3;
const col = new THREE.Color(), RUG = [0x9c2f50, 0x3b3f86, 0xa8542e, 0x7a2f6a].map(C);
function floor(b: Kit, s: Solid, id: number) {
  const R = rng(id * 97 + 5), x0 = s.x, x1 = s.x + s.w, top = s.y + s.h, m = b.near.at((x0 + x1) / 2), thin = s.h < 2, zF = FRONT, zB = thin ? -2.6 : BACK, all = floors();
  const covered = (x: number, side: number) => all.reduce((t, g) => (g !== s && Math.abs((side < 0 ? g.x + g.w : g.x) - x) < 0.02 ? Math.max(t, g.y + g.h) : t), -99);
  const eL = Math.max(covered(x0, -1), s.y), eR = Math.max(covered(x1, 1), s.y), openL = eL < top - 0.1, openR = eR < top - 0.1;
  // The body hides behind the masonry.
  m.add(box(s.w - 0.3, s.h - 0.3, zF - zB - 0.5), 0x57446a, at((x0 + x1) / 2, top - 0.2 - (s.h - 0.3) / 2, (zF + zB) / 2));
  // Coping: worn slabs whose upper faces are the collision top.
  const slab = (cx: number, cz: number, hu: number, hw: number) => { const c = stoneTone(cx * 3.1 + cz, 3).clone().lerp(C(0xc9aea0), 0.35).multiplyScalar(1.12); block(m, V(cx, top, cz), X, MZ, hu, hw, 0.045, 0.32, c); };
  const zi = zF - 0.62, side = 0.62;
  { let x = x0; while (x < x1 - 0.01) { let w = 0.95 + R() * 0.75; if (x1 - x - w < 0.6) w = x1 - x; slab(x + w / 2, zF - 0.27, w / 2 - 0.012, 0.35); x += w; } }
  for (const [open, x] of [[openL, x0 + side / 2], [openR, x1 - side / 2]] as const) if (open) { let z = zi; while (z > zB + 0.01) { let w = 0.9 + R() * 0.6; if (z - w < zB + 0.5) w = z - zB; slab(x, z - w / 2, side / 2 - 0.01, w / 2 - 0.012); z -= w; } }
  // Boards run along the path, dead level where the hero walks and a little sprung behind.
  const fx0 = x0 + (openL ? side : 0), fx1 = x1 - (openR ? side : 0), rows = Math.round((zi - zB) / 0.4), rw = (zi - zB) / rows;
  for (let r = 0; r < rows; r++) { const z = zi - (r + 0.5) * rw; let x = fx0 - R() * 1.5; while (x < fx1) { const w = 1.6 + R() * 1.9, a = Math.max(x, fx0), e = Math.min(x + w, fx1), lift = z < -1.3 ? (R() - 0.6) * 0.05 : 0; x += w; if (e - a < 0.12) continue; if (z < -2.2 && R() < 0.07) continue;
    col.copy(WOOD[Math.floor(R() * 4)]).lerp(C(0xc08a5a), 0.25 + R() * 0.3).multiplyScalar(0.82 + 0.3 * R()); block(m, V((a + e) / 2, top + lift, z), X, MZ, (e - a) / 2 - 0.012, rw / 2 - 0.014, 0.02, 0, col); } }
  // Rugs: thin enough to keep the feet on the floor.
  if (!thin && s.w > 6 && s.w < 27) for (let k = 0; k < Math.max(1, Math.floor(s.w / 13)); k++) { const w = Math.min(4.4, s.w * 0.4), cx = lerp(x0 + 1.4 + w / 2, x1 - 1.4 - w / 2, Math.floor(s.w / 13) > 1 ? k : 0.35 + R() * 0.3), c = RUG[(id + k) % 4], g = new THREE.PlaneGeometry(w, 2, 44, 18); g.rotateX(-Math.PI / 2);
    m.add(g, (px, _y, pz, o) => { const u = Math.abs(px - cx) / (w / 2), v = Math.abs(pz + 0.35), e = Math.max(u - 1 + 2 / w, v), dia = Math.abs(((px - cx) * 1.4 + 40) % 1 - 0.5) + Math.abs(((pz + 0.35) * 1.4 + 40.5) % 1 - 0.5); o.copy(c); if (e > 0.93) o.set(0xe0b050); else if (e > 0.78) o.multiplyScalar(0.55); else if (e > 0.7) o.set(0xd9a860); else if (dia < 0.24) o.lerp(C(0xf0c890), 0.7); else if (dia > 0.72) o.multiplyScalar(0.7); o.multiplyScalar(0.8 + 0.3 * noise(px * 6, pz * 6)); }, at(cx, top + 0.012, -0.35)); }
  const bottom = s.y;
  // Face: a brass band of teeth, then courses of stone.
  const face = (len: number, O: (u: number, y: number, out: number) => THREE.Vector3, U: THREE.Vector3, floorY: number, key: number) => {
    const y0 = top - 0.33, band = thin ? 0.2 : 0.42; if (y0 - floorY < 0.2) return;
    block(m, O(len / 2, y0 - band / 2, -0.03), U, Y, len / 2, band / 2, 0.03, 0.06, C(0x5a3f4c));
    if (!thin) { const n = Math.round(len / 0.34); for (let i = 0; i < n; i++) block(m, O((i + 0.5) * (len / n), y0 - 0.2, 0.05), U, Y, 0.095, 0.13, 0.03, 0, BRASS[i % 4], -0.75); block(m, O(len / 2, y0 - band - 0.02, 0.06), U, Y, len / 2, 0.05, 0.02, 0, BRASS[1], -0.75); }
    let y = y0 - band - 0.07, row = 0;
    const lim = Math.min(low(s.x), low(s.x + s.w / 2), low(s.x + s.w)); while (y > floorY + 0.08 && y > lim) { let h = 0.42 + h1(row * 3.3 + id) * 0.2; if (y - h < floorY + 0.25) h = y - floorY; let u = row % 2 ? 0 : -0.45; const dk = clamp((top - y) / 7, 0, 1);
      while (u < len - 0.01) { let w = 0.75 + h1(u * 1.3 + row * 7 + key) * 0.55; if (len - u - w < 0.35) w = len - u; const a = Math.max(0, u), e = Math.min(len, u + w), i = Math.floor(u * 17 + row * 131 + key * 7), jut = h1(i) < 0.12 ? 0.07 : h1(i + 5) < 0.06 ? -0.12 : (h1(i * 2.2) - 0.5) * 0.045; u += w;
        const c = stoneTone(i, row).lerp(C(0x3a2f5c), dk * 0.55); block(m, O((a + e) / 2, y - h / 2, jut - 0.04), U, Y, (e - a) / 2 - 0.016, h / 2 - 0.016, 0.045, Math.abs(jut) > 0.05 ? 0.12 : 0, c); }
      y -= h; row++; } };
  face(s.w, (u, y, out) => V(x0 + u, y, zF + out), X, bottom, id * 3.3);
  // Portholes: a small wheel still turning inside the wall, with a stolen light behind it.
  if (s.h >= 4) for (let x = x0 + 2.6 + R() * 1.5; x < Math.min(x1, 209) - 2; x += 5.4 + R() * 3) { const y = top - 2.25 - R() * 0.4, r = 0.62 + R() * 0.2, q = b.near.at(x); q.add(cyl(r, r, 0.05, 28), 0x150e24, at(x, y, zF + 0.06, 1, Math.PI / 2)); q.add(new THREE.SphereGeometry(r * 0.42, 12, 8), 0xff9a44, at(x, y, zF + 0.02, [1, 1, 0.35]), { k: 1.3 }); b.glows.add(x, y, zF + 0.3, r * 3, 0xff8a3a, 0.3);
    q.add(new THREE.TorusGeometry(r + 0.06, 0.09, 7, 30), brass(1), at(x, y, zF + 0.09), { k: -0.9 }); const n = Math.round((r + 0.3) * 10); for (let i = 0; i < n; i++) { const a = ((i + 0.5) / n) * TAU, rr = r + 0.3; block(q, V(x + Math.cos(a) * rr, y + Math.sin(a) * rr, zF + 0.1), V(-Math.sin(a), Math.cos(a), 0), V(-Math.cos(a), -Math.sin(a), 0), (rr * TAU) / n / 2 - 0.015, 0.17, 0.05, 0.2, stoneTone(x * 7 + i).lerp(C(0xc49a82), 0.4)); }
    gear(b.turn.at(x), x, y, zF + 0.1, r * 0.8, 14, { x, y, w: (R() < 0.5 ? -1 : 1) * 0.5, p: R(), amp: R() < 0.5 ? -1 : 0 }, Math.floor(R() * 3), { spokes: 5, thick: 0.07 }, x); }
  const dz = zF - zB; if (openR) face(dz, (u, y, out) => V(x1 + out - 0.0, y, zF - u), MZ, eR, id + 40); if (openL) face(dz, (u, y, out) => V(x0 - out, y, zB + u), Z, eL, id + 80);
  // Broken underside: courses that lose more and more of their stones.
  const deep = thin ? 0.5 : clamp(s.w * 0.28, 1.2, 3.4); if (bottom > low(s.x + s.w / 2)) for (const z of thin ? [1.4, -0.4] : [1.55, 0.2, -1.6]) for (let r = 0; r * 0.42 < deep; r++) { let u = x0 + (r % 2) * 0.4 + 0.1; while (u < x1 - 0.5) { const w = 0.7 + R() * 0.6, c = u + w / 2, e = Math.min(c - x0, x1 - c), d = Math.min(1, e / 2.2) * deep * (0.25 + 1.1 * noise(c * 0.55, id, z)); u += w; if (r * 0.42 > d) continue; const y = bottom - (r + 0.5) * 0.42, cc = stoneTone(c * 9 + r * 31 + z, r).lerp(C(0x2b2348), 0.45 + 0.3 * (r * 0.42) / deep);
    const g = box(w - 0.04, 0.4, 1.1 - 0.1 * r); m.add(g, cc.getHex(), at(c, y, z - 0.1 * r, 1, (R() - 0.5) * 0.06, (R() - 0.5) * 0.1, (R() - 0.5) * 0.08)); } }
}

/** Openings in the wall. */
interface Arch { x: number; y: number; w: number; h: number }
export const DIALS: Dial[] = [{ x: 8.4, y: 7.2, z: -9.1, r: 4.7, seed: 3.1, broken: 0.07 }, { x: 57.4, y: 11.2, z: -9.1, r: 4.5, seed: 8.4, broken: 0.1 }, { x: 106.4, y: 16.2, z: -9.1, r: 7.7, seed: 5.7, broken: 0.09 }, { x: 128, y: 21, z: -9.1, r: 3.5, seed: 1.9, broken: 0.05 }, { x: 162, y: 21, z: -9.1, r: 4.7, seed: 12.2, broken: 0.12 }];
const ARCHES: Arch[] = [{ x: -17.5, y: 0.6, w: 5, h: 4 }, { x: -5, y: 0.4, w: 5.6, h: 4.4 }, { x: 20.2, y: 1.6, w: 4.4, h: 7 }, { x: 27.4, y: 6.4, w: 5, h: 3.8 }, { x: 37.4, y: 1.6, w: 8, h: 6.6 }, { x: 48.2, y: 6.2, w: 4.6, h: 4 }, { x: 66.6, y: 9, w: 4, h: 3.8 }, { x: 94.4, y: 10.2, w: 4.4, h: 3.6 }, { x: 94.4, y: 20.4, w: 4.4, h: 3.8 }, { x: 118.8, y: 18.4, w: 5, h: 4.4 }, { x: 119, y: 8, w: 4.6, h: 4 }, { x: 138.4, y: 25, w: 7, h: 4 }, { x: 137, y: 14, w: 5, h: 3.4 }, { x: 172.6, y: 16, w: 7.4, h: 6 }];
const PIERS = [-11.4, 0.6, 15.8, 31.6, 43.8, 91, 114.9, 123.4, 133, 143.4, 168, 179.4];
const inArch = (a: Arch, x: number, y: number, m: number) => { const r = a.w / 2 + m, dx = Math.abs(x - a.x); if (dx > r || y < a.y - m) return false; const s = a.y + a.h; return y <= s || Math.hypot(dx, y - s) < r; };
const TOWERS: [number, number][] = [[-27, 70.2], [89.6, 145], [155.8, 183]];
/** Upper edge of the ruin. */
const crest = (x: number, t: [number, number]) => { const e = Math.min(x - t[0], t[1] - x); return pathY(x) + 11.4 + (noise(x * 0.16, 3) - 0.62) * 9 + (noise(x * 0.9, 8) - 0.5) * 1.6 - 7.5 * smoothstep(3.5 - e, 0, 3.5); };

export function walls(b: Kit) {
  const zW = -8.6, tall = (x: number) => Math.min(pathY(x - 9), pathY(x), pathY(x + 9)) - 8.5;
  for (const t of TOWERS) {
    const RH = 0.6; for (let r = -20; r < 72; r++) { const y = r * RH; let x = t[0] + (r % 2 ? 0.6 : 0);
      while (x < t[1]) { const i = Math.floor(x * 13 + r * 211), w = 1.0 + h1(i) * 0.75, cx = x + w / 2; x += w; if (y < tall(cx) || y > crest(cx, t)) continue; const e = Math.min(cx - t[0], t[1] - cx); if (e < 1.8 && h1(i + 3) < 0.6 - e * 0.3) continue;
        let cut = false; for (const d of DIALS) if (Math.hypot(cx - d.x, y - d.y) < d.r + 0.35) { cut = true; break; } if (!cut) for (const a of ARCHES) if (inArch(a, cx, y, 0.1)) { cut = true; break; } if (cut) continue;
        const c = stoneTone(i, r).clone().multiplyScalar(0.72); if (h1(i * 1.9) < 0.07) c.lerp(COPPER[0], 0.4); block(b.wall.at(cx), V(cx, y, zW + (h1(i * 4.1) - 0.5) * 0.12 + (h1(i * 2.7) < 0.06 ? 0.14 : 0)), X, Y, w / 2 - 0.022, RH / 2 - 0.022, 0.07, 0, c);
        const q = b.wall.at(cx), z = zW - 0.16, x0 = cx - w / 2 - 0.01, x1 = cx + w / 2 + 0.01, y0 = y - RH / 2 - 0.01, y1 = y + RH / 2 + 0.01; for (const [px, py] of [[x0, y0], [x1, y0], [x1, y1], [x0, y0], [x1, y1], [x0, y1]]) q.vert(px, py, z, 0, 0, 1, 0.03, 0.018, 0.04); } } }
  const vous = (s: Soup, cx: number, cy: number, r0: number, r1: number, a: number, da: number, z: number, i: number, c?: THREE.Color, k = 0) => { const U = V(-Math.sin(a), Math.cos(a), 0), W = V(-Math.cos(a), -Math.sin(a), 0), r = (r0 + r1) / 2; block(s, V(cx + Math.cos(a) * r, cy + Math.sin(a) * r, z), U, W, (r * da) / 2 - 0.02, (r1 - r0) / 2, 0.07, 0.5, c ?? stoneTone(i * 5.3).clone().lerp(C(0xc49a82), 0.4).multiplyScalar(1.05), k); };
  for (const a of ARCHES) { const s = b.wall.at(a.x), r = a.w / 2, n = Math.round((Math.PI * r) / 0.62), sy = a.y + a.h; for (let i = 0; i < n; i++) vous(s, a.x, sy, r - 0.05, r + 0.62 + (i % 2) * 0.12, ((i + 0.5) / n) * Math.PI, Math.PI / n, zW + 0.24, i + a.x);
    const nj = Math.round(a.h / 0.66); for (let i = 0; i < nj; i++) for (const sd of [-1, 1]) { const w = 0.6 + ((i + (sd > 0 ? 1 : 0)) % 2) * 0.24; block(s, V(a.x + sd * (r - 0.05 + w / 2), a.y + ((i + 0.5) / nj) * a.h, zW + 0.24), X, Y, w / 2, a.h / nj / 2 - 0.02, 0.07, 0.5, stoneTone(i * 3 + a.x + sd).clone().lerp(C(0xc49a82), 0.35)); }
    block(s, V(a.x, a.y - 0.16, zW + 0.42), X, Y, r + 0.9, 0.17, 0.05, 0.9, stoneTone(a.x).clone().lerp(C(0xc49a82), 0.4)); block(s, V(a.x, sy + r + 0.42, zW + 0.42), X, Y, 0.3, 0.55, 0.08, 0.5, stoneTone(a.x + 2).clone().lerp(C(0xd4b8a4), 0.5));
    // The depth of the wall, seen through the opening.
    const g: number[] = [], N = 16, P: [number, number][] = [[a.x - r, a.y], [a.x - r, sy]]; for (let i = 1; i < N; i++) { const q = Math.PI * (1 - i / N); P.push([a.x + Math.cos(q) * r, sy + Math.sin(q) * r]); } P.push([a.x + r, sy], [a.x + r, a.y], [a.x - r, a.y]);
    for (let i = 0; i < P.length - 1; i++) { const [p, q] = P[i], [u, v] = P[i + 1]; g.push(p, q, zW, p, q, zW - 1.5, u, v, zW - 1.5, p, q, zW, u, v, zW - 1.5, u, v, zW); } const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(g, 3)); bg.computeVertexNormals(); const nn = bg.attributes.normal; for (let i = 0; i < nn.count; i++) if (nn.getX(i) * (a.x - g[i * 3]) + nn.getY(i) * (sy - 1 - g[i * 3 + 1]) < 0) nn.setXYZ(i, -nn.getX(i), -nn.getY(i), 0); s.add(bg, 0x6a5878);
    // Iron tracery in some of them.
    if (h1(a.x * 1.3) < 0.55) { for (const k of [-0.34, 0.34]) s.add(cyl(0.06, 0.06, a.h + r * 0.9, 6), IRON, at(a.x + k * a.w * 0.5, a.y + (a.h + r * 0.9) / 2, zW - 0.5)); s.add(new THREE.TorusGeometry(r * 0.44, 0.06, 5, 26), IRON, at(a.x, sy + r * 0.42, zW - 0.5)); s.add(cyl(0.05, 0.05, a.w, 6), IRON, at(a.x, sy - 0.2, zW - 0.5, 1, 0, 0, Math.PI / 2)); } }
  for (const d of DIALS) { const s = b.wall.at(d.x), n = Math.round((TAU * d.r) / 0.8); for (let i = 0; i < n; i++) vous(s, d.x, d.y, d.r + 0.2, d.r + 0.95 + (i % 2) * 0.12, ((i + 0.5) / n) * TAU, TAU / n, zW + 0.26, i + d.x);
    s.add(new THREE.TorusGeometry(d.r + 0.14, 0.17, 8, 72), brass(1), at(d.x, d.y, zW + 0.25), { k: -0.9 }); s.add(new THREE.TorusGeometry(d.r * 1.0, 0.07, 6, 72), brass(2), at(d.x, d.y, zW + 0.1), { k: -0.9 });
    for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU, r = d.r + 0.58; s.add(new THREE.SphereGeometry(i % 3 ? 0.13 : 0.2, 7, 5), brass(i), at(d.x + Math.cos(a) * r, d.y + Math.sin(a) * r, zW + 0.34), { k: -0.9 }); }
    // Hands: dark, pierced, ending in moth-wing tips.
    const hand = (L: number, w: number, ph: number, om: number, z: number, amp: number) => { const sh = new THREE.Shape(); sh.moveTo(-w * 0.5, -L * 0.2); sh.quadraticCurveTo(0, -L * 0.28, w * 0.5, -L * 0.2); sh.lineTo(w * 0.4, L * 0.55); sh.quadraticCurveTo(w * 2.6, L * 0.6, w * 1.9, L * 0.76); sh.quadraticCurveTo(w * 0.6, L * 0.78, 0, L); sh.quadraticCurveTo(-w * 0.6, L * 0.78, -w * 1.9, L * 0.76); sh.quadraticCurveTo(-w * 2.6, L * 0.6, -w * 0.4, L * 0.55); sh.closePath();
      b.turn.at(d.x).add(new THREE.ExtrudeGeometry(sh, { depth: 0.08, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 1, curveSegments: 5 }), 0x2a2238, at(d.x, d.y, z), { spin: { x: d.x, y: d.y, w: om, p: ph, amp }, k: -0.4 }); };
    hand(d.r * 0.86, d.r * 0.05, -1.0 - d.seed, -0.026, zW + 0.12, -1); hand(d.r * 0.56, d.r * 0.07, 0.9 + d.seed, -0.004, zW + 0.02, 0);
    b.turn.at(d.x).add(lathe([[0.001, 0.2], [0.14, 0.17], [0.22, 0.05], [0.24, 0]], 16), brass(1), at(d.x, d.y, zW + 0.25, d.r / 4, Math.PI / 2), { k: -1 }); }
  for (const x of PIERS) { const t = TOWERS.find(q => x > q[0] && x < q[1])!, y1 = crest(x, t) - 0.6, s = b.wall.at(x), y0 = tall(x), cap = pathY(x) + 6.2; let y = y0, r = 0; while (y < y1) { const h = 0.78 + h1(x + r) * 0.2, w = Math.abs(y - cap) < 0.6 ? 1.05 : 0.82; for (const [k, a] of r % 2 ? [[0, w]] : [[-w / 2, w / 2], [w / 2, w / 2]]) block(s, V(x + k, y + h / 2, zW + 0.72 + (w - 0.82)), X, Y, a - 0.02, h / 2 - 0.02, 0.08, 0.9, stoneTone(x * 3 + r * 7 + k).clone().lerp(C(0xb08a80), 0.25)); y += h; r++; }
    if (y1 > cap + 1) { s.add(cyl(0.05, 0.05, 1.2, 6), brass(0), at(x, cap - 1.4, zW + 1.5, 1, Math.PI / 2), { k: -0.9 }); } }
  // Scaffolding, floor joists and line shafts run the length of each tower.
  for (const t of TOWERS) for (let x = t[0] + 3; x < t[1] - 8; x += 9.5) { const a = x, e = Math.min(t[1] - 2, x + 9.8), y = Math.max(pathY(a), pathY(e)) + 7.6 + (h1(x) - 0.5) * 1.4, s = b.wall.at(x); beam(s, V(a, y, -6.9), V(e, y + (h1(x * 2) - 0.5) * 0.5, -6.9), 0.44, 0.42, x);
    for (let k = 0; k < 4; k++) { const jx = lerp(a, e, (k + 0.5) / 4); beam(s, V(jx, y + 0.35, -8.4), V(jx, y + 0.32, -3.6 - h1(jx) * 1.4), 0.26, 0.24, jx); } beam(s, V(a + 0.4, y - 2.1, -7.6), V(a + 2.4, y, -6.9), 0.24, 0.24, x + 4); }
}

/** Clockwork: trains of gears in front of the wall, giants behind it, pendulums, weights and chimes. */
export function clockwork(b: Kit) {
  const T = b.turn, R = rng(61);
  train(T, -9.6, 5.6, -6.9, 0.16, 30, 0.16, 0, [[-20, 16, 1], [48, 24, 2]]);
  train(T, 1.4, 2.2, -5.6, 0.13, 26, 0.3, 1, [[62, 14, 0], [120, 32, 0], [25, 12, 2]], true);
  train(T, 14.4, 9.6, -7.0, 0.17, 34, -0.14, 0, [[-38, 14, 2], [12, 30, 1]]);
  train(T, 30.2, 3.2, -6.2, 0.15, 36, 0.18, 1, [[70, 18, 0], [128, 22, 0], [40, 12, 2]]);
  train(T, 43.4, 10.4, -6.6, 0.16, 32, 0.2, 0, [[-60, 14, 1], [-5, 24, 2]], true);
  train(T, 52.2, 6.6, -5.4, 0.12, 24, -0.36, 2, [[-30, 14, 0], [-80, 30, 1]]);
  train(T, 63.4, 13.4, -6.6, 0.17, 28, 0.2, 0, [[-70, 14, 2], [-10, 20, 1]]);
  train(T, 98.9, 14.4, -6.0, 0.17, 26, -0.2, 0, [[95, 34, 1], [160, 14, 2]], true);
  train(T, 113.6, 9.6, -6.6, 0.17, 38, 0.13, 0, [[60, 16, 2], [110, 24, 1]]);
  train(T, 114.2, 23.6, -6.4, 0.16, 28, -0.2, 1, [[-20, 12, 0], [28, 26, 0]]);
  train(T, 126.0, 13.8, -5.2, 0.18, 40, 0.12, 0, [[35, 16, 2], [-25, 26, 1]]);
  train(T, 132.6, 27.4, -6.6, 0.17, 30, 0.18, 0, [[-68, 14, 1]], true);
  train(T, 144.6, 27.6, -6.2, 0.16, 26, -0.2, 1, [[-110, 16, 0], [-60, 30, 0]]);
  train(T, 158.6, 24.8, -6.4, 0.16, 26, 0.2, 0, [[-120, 12, 2], [-70, 22, 1]], true);
  train(T, 168.6, 13.2, -5.8, 0.17, 36, -0.15, 1, [[-20, 14, 2], [28, 30, 0]]);
  train(T, 178.6, 25.4, -6.8, 0.17, 30, 0.17, 0, [[-95, 18, 2], [-40, 26, 1]]);
  // Under the floors, half in the fog.
  train(T, 27, -2.2, -3.2, 0.2, 34, 0.12, 0, [[8, 18, 1]]); train(T, 47, -2.8, -3.4, 0.2, 36, -0.12, 1, [[20, 20, 0]]); train(T, 62, 0.2, -4, 0.2, 40, 0.1, 0, [[-12, 18, 2]]);
  // Out in the open: wheels that hold the broken walkway between the towers.
  train(T, 74.6, 3.2, -5.6, 0.24, 40, 0.1, 0, [[22, 18, 1], [-8, 34, 0]]); train(T, 86.5, 4.6, -6.8, 0.24, 44, -0.09, 1, [[-50, 18, 0]]); train(T, 151.2, 9.4, -5.4, 0.22, 42, 0.1, 0, [[70, 16, 2]]);
  // Giants behind the wall, seen through the arches.
  for (const [x, y, z, r, n, w, k] of [[-5, 4.4, -16, 5.4, 40, 0.07, 0], [26, 11, -17, 6.4, 44, -0.06, 1], [41, 3, -17, 7.4, 52, 0.05, 0], [69, 17, -15, 6, 42, -0.07, 2], [92.6, 11, -15.5, 5.6, 40, 0.07, 1], [119, 21, -17, 5.6, 44, 0.07, 0], [140.5, 31, -17, 6.6, 46, -0.06, 0], [174, 18, -17, 7, 48, 0.06, 1]]) gear(b.farTurn.at(x), x, y, z, r, n, { x, y, w }, k, { spokes: 8, twist: k ? 0 : 0.3 }, x);
  // Pendulums.
  for (const [x, y, L, z, a, w, r] of [[-2.2, 11.4, 6.2, -5, 0.2, 1.25, 0.72], [23.4, 13.6, 6.4, -5.2, 0.22, 1.2, 0.66], [47.4, 15.6, 7.4, -5, 0.18, 1.1, 0.78], [66.2, 18, 6.6, -5.2, 0.2, 1.2, 0.66], [119.4, 28.4, 8, -5, 0.18, 1.05, 0.82], [137.6, 33.6, 6.8, -4.9, 0.2, 1.15, 0.72], [163.6, 26.4, 8.2, -5.2, 0.17, 1.05, 0.85]]) pendulum(T.at(x), x, y, z, L, r, { x, y, w, p: x, amp: a });
  // Weights on chains, and chimes.
  for (const [x, y0, y1, z] of [[-13.6, 12, 4.4, -4.6], [12.6, 12, 4.6, -4.4], [13.3, 12, 6.3, -4.7], [33.4, 16, 7.8, -5], [34.1, 16, 6.2, -5.2], [51.8, 17, 9.6, -4.6], [70.6, 19, 13, -5], [91.6, 20, 13.4, -4.8], [100.4, 30, 23.2, -5], [112.8, 26, 21.4, -5], [122.6, 30, 22.6, -4.8], [124.8, 34, 27, -3.4], [129.7, 34, 26.2, -3.4], [142.6, 34, 28.4, -4.6], [157.4, 26, 18, -4.4], [166.8, 28, 20, -4.8], [181.4, 34, 26, -4.8]]) weight(b.near.at(x), x, y0, y1, z, 0.8 + R() * 0.5);
  for (const [x, y, z, n] of [[17.6, 6.6, -3.4, 6], [42.4, 13, -4.6, 7], [96.6, 15.6, -3.4, 6], [121, 24.8, -3.8, 6], [140.8, 30.4, -4, 7], [160.2, 20.6, -3.6, 6]]) chimes(b.near.at(x), x, y, z, n);
}
function pendulum(s: Soup, x: number, y: number, z: number, L: number, r: number, spin: THREE.Vector2 | { x: number; y: number; w: number; p: number; amp: number }) {
  const o = { spin: spin as { x: number; y: number; w: number; p: number; amp: number }, k: -0.9 }; s.add(cyl(0.05, 0.05, L, 6), brass(2), at(x, y - L / 2, z), o); s.add(cyl(0.028, 0.028, L * 0.8, 5), COPPER[1], at(x - 0.13, y - L * 0.45, z), o); s.add(cyl(0.028, 0.028, L * 0.8, 5), COPPER[1], at(x + 0.13, y - L * 0.45, z), o);
  s.add(lathe([[0.001, 0.2], [0.35, 0.19], [0.7, 0.12], [0.8, 0.13], [0.86, 0.09], [1, 0.05], [1, -0.05], [0.8, -0.12], [0.001, -0.2]].map(([a, b]) => [a * r, b * r * 1.1] as [number, number]).reverse(), 36), (X, Y, _z, q) => { const d = Math.hypot(X - x, Y - y + L) / r; q.copy(BRASS[d > 0.74 ? 2 : d > 0.36 && d < 0.42 ? 1 : 0]).multiplyScalar(d < 0.36 ? 1.25 : 0.95); }, at(x, y - L, z, 1, Math.PI / 2), o);
  s.add(new THREE.OctahedronGeometry(r * 0.3), COPPER[1], at(x, y - L - r * 1.2, z, [0.7, 1.2, 0.5]), o); s.add(box(0.34, 0.16, 0.12), BRASS[1], at(x, y - L * 0.85, z), o);
}
export function weight(s: Soup, x: number, y0: number, y1: number, z: number, k = 1) {
  chain(s, x, Math.min(y0, pathY(x) + 10.5), y1 + 0.2, z, 0.08); s.add(lathe([[0.001, 0.1], [0.07, 0.08], [0.09, 0], [0.2, -0.06], [0.24, -0.14], [0.21, -0.2], [0.21, -1.02], [0.25, -1.08], [0.2, -1.2], [0.08, -1.27], [0.05, -1.36], [0.001, -1.42]].map(([a, b]) => [a * k, b * k] as [number, number]).reverse(), 16), (_x, Y, _z, q) => q.copy(BRASS[Math.abs((Y - y1) / k + 0.6) < 0.36 ? 0 : 2]).multiplyScalar(0.9), at(x, y1 + 0.1, z), { k: -0.95 });
}
function chimes(s: Soup, x: number, y: number, z: number, n: number) { const w = n * 0.24; s.add(box(w + 0.4, 0.16, 0.18), WOOD[2], at(x, y, z)); chain(s, x - w / 2, y + 2.6, y, z, 0.06); chain(s, x + w / 2, y + 2.6, y, z, 0.06); for (let i = 0; i < n; i++) { const L = 1.0 + i * 0.17, px = x - w / 2 + (i + 0.5) * 0.24; s.add(cyl(0.065, 0.065, L, 9), brass(2), at(px, y - 0.2 - L / 2, z), { k: -1, sway: 0.012 }); s.add(new THREE.SphereGeometry(0.075, 8, 5), COPPER[1], at(px, y - 0.2 - L, z), { k: -1, sway: 0.012 }); } }

/** The last pier: it stops the hero, so it must look like it. */
function pier(b: Kit, g: Solid) {
  const m = b.near.at(g.x), cx = g.x + g.w / 2, top = g.y + g.h; let y = top - 0.42, i = 0; m.add(box(g.w - 0.1, 12, 3.7), 0x57446a, at(cx, y - 6, -0.1)); while (y > 15) { const h = 0.62, c = () => stoneTone(i++ * 7.3 + y).clone().lerp(C(0xc49a82), 0.2); block(m, V(cx, y - h / 2, 1.94), X, Y, g.w / 2, h / 2 - 0.016, 0.045, 0.2, c()); let z = 1.94; const odd = Math.round(y / h) % 2; for (const w of odd ? [1.3, 1.3, 1.3] : [0.65, 1.3, 1.3, 0.65]) { block(m, V(g.x, y - h / 2, z - w / 2), Z, Y, w / 2 - 0.016, h / 2 - 0.016, 0.045, 0, c()); z -= w; } y -= h; }
  m.add(box(g.w + 0.16, 0.3, 4.1), stoneTone(3).clone().lerp(C(0xc49a82), 0.6).getHex(), at(cx, top - 0.15, -0.1)); m.add(box(g.w + 0.06, 0.1, 4), BRASS[1], at(cx, top - 0.36, -0.1), { k: -0.75 });
}
export function ground(b: Kit) { const last = floors().find(s => s.x >= 211); if (last) pier(b, last); floors().forEach((s, i) => { if (s.x < 211) floor(b, s, i + 1); }); }

/** The bell chamber: open to the sky, framed by pillars and a great timber bell frame. */
export function chamber(b: Kit) {
  const a = level.boss!, y = a.y, s = b.near.at(a.x0 + 4), s2 = b.near.at(a.x1), R = rng(501);
  const pillar = (x: number, z: number, h: number, broken: boolean) => { const q = x < 200 ? s : s2, r = 0.62; q.add(cyl(r * 1.45, r * 1.6, 0.4, 8), stoneTone(x).clone().getHex(), at(x, y + 0.2, z)); q.add(cyl(r * 1.2, r * 1.4, 0.24, 8), 0xa89098, at(x, y + 0.5, z)); let yy = y + 0.62, i = 0; while (yy < y + h) { const hh = 0.8 + R() * 0.3; q.add(cyl(r * 0.99, r, hh - 0.03, 10), stoneTone(x + i * 5).clone().multiplyScalar(1.15).getHex(), at(x + (broken && yy > y + h - 1.4 ? 0.1 : 0), yy + hh / 2, z, 1, 0, R() * 3, broken && yy > y + h - 1.4 ? 0.08 : 0)); yy += hh; i++; }
    q.add(new THREE.TorusGeometry(r * 1.05, 0.07, 6, 20), brass(1), at(x, y + 0.72, z, 1, Math.PI / 2), { k: -0.9 }); if (!broken) { q.add(cyl(r * 1.5, r * 1.02, 0.5, 8), 0xb09aa2, at(x, yy + 0.2, z)); q.add(new THREE.TorusGeometry(r * 1.05, 0.08, 6, 20), brass(0), at(x, yy - 0.1, z, 1, Math.PI / 2), { k: -0.9 }); } return yy; };
  const H = 9.6; for (const x of [a.x0 - 1.2, a.x1 + 1.4]) for (const z of [-3.2, -6.6]) pillar(x, z, H, false); pillar(a.x0 + 4.9, -6.8, 3.2, true); pillar(a.x1 - 4.4, -6.8, 2.2, true);
  // Floor behind, a low broken balustrade, and the ring of the bell floor let into it.
  b.near.at(199).add(box(27, 0.5, 5.2), 0x5a4a68, at((a.x0 + a.x1) / 2, y - 0.42, -5.9)); for (let i = 0; i < 26; i++) { const x = a.x0 - 1.6 + i * 1.0; for (const z of [-4.3, -5.5, -6.7, -7.8]) { if (R() < 0.06) continue; block(b.near.at(x), V(x + (z < -5 ? 0.4 : 0), y - 0.03 - R() * 0.03, z), X, MZ, 0.48, 0.58, 0.04, 0.2, stoneTone(i * 3 + z).clone().multiplyScalar(1.05)); } }
  for (let i = 0; i < 27; i++) { const x = a.x0 - 1.6 + i * 0.95, n = noise(x * 0.5, 77); if (n < 0.36) continue; const h = n > 0.5 ? 0.95 : 0.5; b.near.at(x).add(lathe([[0.11, 0], [0.11, 0.08], [0.07, 0.14], [0.13, 0.4], [0.06, 0.66], [0.1, 0.8], [0.1, 0.86]].map(([p, q]) => [p, q * h] as [number, number]), 9), 0xa08c9c, at(x, y, -8.1)); if (h > 0.9) block(b.near.at(x), V(x, y + 0.98, -7.95), X, Y, 0.47, 0.1, 0.03, 0.34, stoneTone(i).clone().multiplyScalar(1.15)); }
  for (const [r, t] of [[4.6, 0.06], [4.1, 0.035]]) b.near.at(199).add(new THREE.TorusGeometry(r, t, 5, 80, Math.PI * 2), brass(1), at(level.goal.x, y - t * 0.96, -0.9, [1, 0.62, 1], Math.PI / 2), { k: -1 });
  // Bell frame above, out of the great moth's way.
  const top = y + H + 1.2; for (const z of [-3.2, -6.6]) beam(b.near.at(199), V(a.x0 - 3, top, z), V(a.x1 + 3, top + 0.15, z), 0.62, 0.55, z); for (const x of [a.x0 - 1.2, a.x0 + 4.4, a.x0 + 8, a.x1 - 8, a.x1 - 4.2, a.x1 + 1.4]) beam(b.near.at(x), V(x, top + 0.5, -7.4), V(x, top + 0.5, -2.2), 0.4, 0.4, x);
  for (const [sd, x] of [[1, a.x0 - 1.2], [-1, a.x1 + 1.4]]) for (const z of [-3.2, -6.6]) beam(b.near.at(x), V(x, top - 3.2, z), V(x + sd * 2.9, top - 0.2, z), 0.36, 0.32, x + z);
  for (const [x, r, z, w] of [[a.x0 + 2.6, 1.15, -5, 0.7], [a.x0 + 6.4, 0.72, -4.9, 0.95], [a.x1 - 6.2, 0.8, -4.9, 0.9], [a.x1 - 2.2, 1.3, -5, 0.62]]) bell(b.turn.at(x), x, top - 0.2, z, r, { x, y: top - 0.2, w, p: x, amp: 0.07 });
}
function bell(s: Soup, x: number, y: number, z: number, r: number, spin: { x: number; y: number; w: number; p: number; amp: number }) {
  s.add(box(r * 1.5, r * 0.3, r * 0.36), WOOD[1], at(x, y - 0.05, z), { spin }); for (const k of [-0.45, 0.45]) s.add(box(r * 0.12, r * 0.6, r * 0.42), BRASS[1], at(x + k * r, y - r * 0.16, z), { spin, k: -0.9 });
  s.add(lathe([[0.96, -1.98], [1.06, -1.92], [1.0, -1.78], [0.86, -1.62], [0.76, -1.4], [0.66, -1.05], [0.6, -0.7], [0.52, -0.5], [0.34, -0.36], [0.12, -0.32], [0.001, -0.32]].map(([p, q]) => [p * r, q * r] as [number, number]), 32), (_X, Y, _Z, q) => { const v = (Y - y) / r; q.copy(BRASS[0]).lerp(COPPER[0], 0.3); if (Math.abs(v + 1.62) < 0.05 || Math.abs(v + 0.72) < 0.05) q.copy(BRASS[2]); if (v < -1.8) q.multiplyScalar(1.2); }, at(x, y, z), { spin, k: -0.95 });
  s.add(lathe([[0.001, -1.1], [0.9, -1.92]].map(([p, q]) => [p * r, q * r] as [number, number]).reverse(), 20), 0x1c1428, at(x, y + 0.02, z), { spin }); s.add(new THREE.SphereGeometry(r * 0.2, 10, 8), IRON, at(x, y - r * 2.02, z), { spin, k: -0.6 });
}
export { cog, rope };
