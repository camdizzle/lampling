/** The two that walk: a pillow that is still asleep, and a cup, upside down on two small shoes. docs/world3/plan.md 6.5. Model front is +z, their feet are at 0. */
import * as THREE from 'three';
import { lathe } from './art';
import { at, clamp, damp, smooth } from './actors-kit';
import { faces, light, rig, sew, sheet, type Drops, type Joint, type Piece, type Rings, type V3 } from './actors-cupboard-kit';
import type { Frame } from './contracts';
import type { Spawn } from './level';
import { facet, glowMat, gp, taper } from './props-kit';
import { hopOf } from './sim-rattle';
import type { Enemy, State } from './sim';

export interface Air { drops: Drops; rings: Rings }
export interface Body { mesh: THREE.Object3D; /** `near`: he may be in the picture */ update(s: State, f: Frame, e: Enemy): void; reset(): void }
export type Make = (i: number, sp: Spawn, air: Air) => Body;
const TAU = Math.PI * 2;

/* ------------------------------------------------------------------ bolster: a pillow that walks in its sleep */

/** Ticking, piping and nightcap: [ground, stripe, thin stripe, piping, cap, band]. */
const BEDDING = [[0xfff2dc, 0x3f6cf0, 0x8fb0ff, 0xe8402e, 0xe8402e, 0x3f6cf0], [0xfff2dc, 0xe8483a, 0xffa890, 0x2a50d0, 0x2f62e0, 0xffd070], [0xfff2dc, 0x18a088, 0x8fe0c0, 0xf0701c, 0xf0701c, 0xffe0a0], [0xfff2dc, 0xe0609a, 0xffb8d0, 0x5a3ab8, 0x6a48c8, 0xffc0d8]] as const;
const B: Joint[] = [[-1, 0, 0.2, 0], [0, 0, 0.62, 0], [1, 0, 1.04, -0.03], [2, 0.02, 1.26, -0.03], [3, 0.03, 1.48, -0.03], [-1, 0.17, 0.06, 0.02], [-1, -0.17, 0.06, 0.02]];
const W = 0.54, H = 0.48, D = 0.38, CY = 0.66;
/** Four corners pulled out, the sides drawn in, fat in the middle. */
const plump = (u: number, v: number, side: number): V3 => { const b = Math.pow(Math.max(0, (1 - Math.pow(Math.abs(u), 3)) * (1 - Math.pow(Math.abs(v), 3))), 0.52); return [W * u * (1 - 0.2 * (1 - v * v) * u * u), CY + H * v * (1 - 0.2 * (1 - u * u) * v * v) - 0.03 * (1 - v) * (1 - u * u), side * D * b * (1.05 - 0.18 * v)]; };
function pillow(look: number) {
  const [paper, wide, thin, pipe, capC, band] = BEDDING[look], out: Piece[] = [], N = 22, soft = (_x: number, y: number): [number, number, number] => [0, 1, smooth(y, 0.26, 0.86)], PAT = [0, 0, 1, 1, 0, 2, 0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 2, 0, 1, 1, 0, 0];
  for (const side of [1, -1]) { const g = sheet((u, v) => plump(side * (u * 2 - 1), v * 2 - 1, side), N, 14); out.push([faces(g, (_x, _y, _z, k, o) => { const c = Math.floor((k % (N * 2)) / 2); o.set(PAT[c] === 1 ? wide : PAT[c] === 2 ? thin : paper); }, 0.1), soft]); }
  const rim: V3[] = [], n = 14; for (let q = 0; q < 4; q++) for (let i = 0; i < n; i++) { const k = (i / n) * 2 - 1, [u, v] = [[k, -1], [1, k], [-k, 1], [-1, -k]][q]; rim.push(plump(u, v, 1)); }
  out.push([gp(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rim.map(p => new THREE.Vector3(...p)), true, 'catmullrom', 0.2), 84, 0.026, 5, true), pipe, 0.18), soft]);
  // A tuft at each of the two lower corners.
  for (const s of [1, -1]) for (let i = 0; i < 4; i++) { const a = -0.9 + i * 0.36; out.push([gp(taper([[s * W * 0.98, CY - H * 0.98, 0], [s * (W + 0.06 * Math.cos(a)), CY - H - 0.07 + i * 0.016, (i - 1.5) * 0.03], [s * (W + 0.09 * Math.cos(a)), CY - H - 0.12 + i * 0.03, (i - 1.5) * 0.045]], u => 0.02 * (1 - u * 0.5), 4, 4), pipe, 0.18), 0, true]); }
  // Its eyes are shut: two warm lines, as of a lamp behind a door.
  const skin = (x: number, y: number, up: number): V3 => { const p = plump(x / W, (y - CY) / H, 1); return [x, y, p[2] + up]; };
  for (const s of [1, -1]) {
    // A soft patch round each, so that the stripes keep out of its face.
    out.push([gp(sheet((u, v) => { const a = u * TAU, r = v; return skin(s * 0.165 + Math.cos(a) * r * 0.135, 0.755 + Math.sin(a) * r * 0.1, 0.008 - 0.004 * r); }, 18, 2), paper, 0.14), 1, true]);
    out.push([gp(taper([-1, -0.5, 0, 0.5, 1].map(k => skin(s * 0.165 + k * 0.092, 0.785 - 0.052 * (1 - k * k), 0.014)), u => 0.017 + 0.012 * Math.sin(u * Math.PI), 10, 7), 0xe86414, 1.1), 1, true]);
    for (const k of [-0.75, 0, 0.75]) { const x = s * 0.165 + k * 0.078, y = 0.73 + 0.034 * k * k; out.push([gp(taper([skin(x, y, 0.016), skin(x + k * 0.03, y - 0.036, 0.02)], () => 0.009, 2, 4), 0xe06010, 0.9), 1, true]); }
  }
  // The nightcap: long, soft, and too heavy at its end.
  const cap = taper([[0, 1.0, -0.03], [0.01, 1.18, -0.03], [0.02, 1.4, -0.03], [0.03, 1.68, -0.03]], u => 0.19 * Math.pow(1 - u, 1.05) + 0.03, 18, 18), capHold = (_x: number, y: number): [number, number, number] => { const f = clamp((y - 1.06) / 0.22, 0, 1.999), k = Math.floor(f); return [2 + k, 3 + k, smooth(f - k, 0, 1)]; };
  out.push([faces(cap, (_x, _y, _z, k, o) => { const row = Math.floor(k / 36); o.set(row % 4 === 2 ? band : capC); }, 0.14), capHold], [gp(at(new THREE.TorusGeometry(0.19, 0.045, 7, 20), 0, 1.03, -0.03, 1, 1, 1, Math.PI / 2), band, 0.16), 2]);
  { const pom = new THREE.IcosahedronGeometry(0.085, 1); out.push([gp(facet(pom.translate(0.03, 1.72, -0.03)), band, 0.5), 4]); }
  // Two felt slippers.
  for (const [j, s] of [[5, 1], [6, -1]] as const) out.push([gp(at(new THREE.SphereGeometry(1, 12, 8), s * 0.17, 0.075, 0.07, 0.105, 0.078, 0.17), capC, 0.12), j], [gp(at(new THREE.SphereGeometry(1, 12, 6), s * 0.17, 0.03, 0.07, 0.112, 0.032, 0.18), 0x5a2430), j, true], [gp(facet(at(new THREE.IcosahedronGeometry(0.04, 0), s * 0.17, 0.14, 0.17)), band, 0.4), j, true], [gp(taper([[s * 0.17, 0.12, 0], [s * 0.15, 0.3, 0]], () => 0.045, 3, 7), paper), j, true]);
  return sew(out);
}
const pillows: (THREE.BufferGeometry | null)[] = [];
export const makeBolster: Make = (i, _sp, air) => {
  const look = i % BEDDING.length, geo = pillows[look] ??= pillow(look); geo.addEventListener('dispose', () => { pillows[look] = null; });
  const { m, b } = rig(geo, glowMat({ min: 1, rim: 0.3 }, { roughness: 0.85 }), B, 1.5); let yaw = 0, dir = 0, bow = 9, down = 0, tip = 0, tipV = 0, seen = 0, was = true, poof = 0;
  return {
    mesh: m,
    reset() { yaw = dir = 0; bow = 9; down = seen = 0; was = true; },
    update(s, f, e) {
      const t = f.time + i * 1.7, dt = f.dt; if (!dir) { dir = e.vx < 0 ? -1 : 1; yaw = dir * 0.5; }
      // It bumps into nothing at all, bows as if it were sorry, and only then turns round. Meanwhile it is shown a little behind where it is.
      if (e.alive && e.vx && Math.sign(e.vx) !== dir) { dir = Math.sign(e.vx); bow = 0; } bow += dt; const sorry = bow < 0.62 ? Math.sin((bow / 0.62) * Math.PI) : 0, to = bow < 0.42 ? -dir : dir;
      yaw = damp(yaw, to * 0.5, 6, dt); seen = damp(seen, e.alive && bow < 0.5 ? clamp(-dir * 1.7 * bow, -0.25, 0.25) : 0, bow < 0.5 ? 30 : 5, dt);
      if (was && !e.alive) { poof = 1; for (let k = 0; k < 9; k++) air.drops.add(e.x + (Math.random() - 0.5) * 0.7, e.y + 0.7, 0.3, (Math.random() - 0.5) * 4, 2 + Math.random() * 3, 0.045 + Math.random() * 0.03, 0xfff6e4, 1.1, 1.6, 2.2, 2.6); } was = e.alive; poof = damp(poof, 0, 5, dt);
      down = damp(down, e.alive ? 0 : 1, e.alive ? 5 : 11, dt); const w = e.alive ? 1 : 0, step = t * 5.6, bob = Math.abs(Math.sin(step)) * 0.045 * w, sigh = Math.sin(t * (e.alive ? 2.1 : 1.3)) * 0.5 + 0.5;
      m.position.set(e.x + seen, e.y, 0); m.rotation.set(0, yaw * (1 - down), 0);
      // Out: it lies on its back and sleeps on, properly this time.
      b[0].position.set(0, 0.2 + bob + down * 0.05, -down * 0.1); b[0].rotation.set(sorry * 0.6 - down * 1.38 - 0.1 * w, 0, Math.sin(step) * 0.085 * w); b[0].scale.set(1 + down * 0.08 + poof * 0.2, 1 - poof * 0.25, 1 + sigh * (0.05 + down * 0.1) - poof * 0.2);
      b[1].rotation.set(sorry * 0.25, 0, -Math.sin(step + 0.6) * 0.1 * w); b[1].scale.setScalar(1 + sigh * 0.02);
      const want = (dir * 0.2 + Math.sin(step + 1) * 0.12) * w + 0.5 * down, away = -Math.sign(yaw || 1); tipV += ((want - tip) * 60 - tipV * 6) * Math.min(dt, 0.03); tip += tipV * Math.min(dt, 0.03);
      b[2].rotation.set(-0.1 + sorry * 0.2, 0, away * 0.04 + tip * 0.2); b[3].rotation.set(0.12, 0, away * -0.85 + tip * 0.6); b[4].rotation.set(sorry * 0.6, 0, away * -0.95 + tip * 0.9);
      for (const [j, o] of [[5, 0], [6, Math.PI]] as const) { const q = step + o, side = j === 5 ? 1 : -1; b[j].position.set(side * 0.17, 0.06 + Math.max(0, Math.sin(q)) * 0.1 * w + down * 0.1, 0.02 + Math.cos(q) * 0.13 * w + down * 0.62); b[j].rotation.set(-Math.max(0, Math.cos(q)) * 0.35 * w - down * 1.2, side * 0.12, down * side * 0.25); }
    },
  };
};

/* ------------------------------------------------------------------ cup */

const CUP: [r: number, y: number][] = [[0.455, 0.005], [0.472, 0.02], [0.468, 0.06], [0.462, 0.085], [0.455, 0.12], [0.428, 0.23], [0.386, 0.34], [0.322, 0.44], [0.262, 0.5], [0.214, 0.535], [0.206, 0.55], [0.236, 0.615], [0.212, 0.63], [0.185, 0.585], [0.001, 0.57]];
const LIP = 0.17;
const cupR = (y: number) => { for (let i = 1; i < 10; i++) if (y <= CUP[i][1]) { const [a, p] = CUP[i - 1], [c, q] = CUP[i]; return a + ((c - a) * (y - p)) / (q - p || 1); } return 0.2; };
const J: Joint[] = [[-1, 0, 0, 0], [0, 0, LIP, -0.36], [0, 0.15, 0.06, 0.03], [0, -0.15, 0.06, 0.03], [0, 0, 0.4, 0]];
function cupGeometry(look: number) {
  const out: Piece[] = [], white = 0xf6faff, blue = [0x2346d8, 0x2346d8, 0xe23a2c][look], pale = [0x86a8ff, 0x86a8ff, 0xffa890][look], seg = 44, on = (a: number, y: number, up = 0.004): V3 => { const r = cupR(y) + up; return [Math.sin(a) * r, y + LIP, Math.cos(a) * r]; };
  out.push([faces(lathe(CUP.map(([r, y]) => [r, y + LIP]), seg), (_x, y, _z, _k, o) => { const h = y - LIP; o.set(h > 0.02 && h < 0.082 || h > 0.555 && h < 0.63 ? blue : white); }, 0.07), 1]);
  out.push([gp(lathe([[0.001, 0.535], [0.2, 0.5], [0.31, 0.4], [0.37, 0.3], [0.41, 0.2], [0.437, 0.1], [0.455, 0.005]].map(([r, y]) => [r, y + LIP]) as [number, number][], 30).scale(-1, 1, 1), 0x141c5a, 0.05), 1]);
  // Painted by hand: a thin line, and blossoms with their leaves going round.
  const leaf = (a: number, y: number, dir: number, l: number, w: number, c: number, gl = 0.05) => { const g = sheet((u, v) => { const k = u * l, q = (v - 0.5) * w * Math.pow(Math.sin(Math.PI * Math.pow(clamp(u, 0.001, 0.999), 0.8)), 0.7), dx = Math.cos(dir) * k - Math.sin(dir) * q, dy = Math.sin(dir) * k + Math.cos(dir) * q; return on(a + dx / cupR(y + dy), y + dy); }, 5, 2); out.push([gp(g, c, gl), 1, true]); };
  out.push([gp(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 32 }, (_, k) => new THREE.Vector3(...on((k / 32) * TAU, 0.115, 0.001))), true), 48, 0.006, 4, true), blue), 1, true]);
  const n = 6; for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU; const petals = look === 1 ? 4 : 6; for (let k = 0; k < petals; k++) leaf(a, 0.27, (k / petals) * TAU + 0.3, 0.092, look === 1 ? 0.088 : 0.062, blue); out.push([gp(at(new THREE.SphereGeometry(0.026, 8, 6), ...on(a, 0.27), 1), 0xffc030, 0.2), 1, true]); const h = a + Math.PI / n; leaf(h, 0.17, 1.2, 0.09, 0.05, pale); leaf(h, 0.17, 1.94, 0.09, 0.05, pale); leaf(h, 0.16, Math.PI / 2, 0.17, 0.034, blue);
  }
  // The handle, behind.
  const h: V3[] = [[0, 0.1 + LIP, -0.44], [0, 0.09 + LIP, -0.62], [0, 0.2 + LIP, -0.75], [0, 0.36 + LIP, -0.7], [0, 0.43 + LIP, -0.52], [0, 0.41 + LIP, -0.32]]; out.push([gp(taper(h, u => 0.05 - 0.012 * Math.sin(u * Math.PI), 20, 10), white, 0.07), 1]); out.push([gp(taper(h.map(([x, y, z]) => [x, y + (y - LIP - 0.26) * 0.17, z - 0.04] as V3), u => 0.014 * Math.sin(u * Math.PI) + 0.002, 18, 6), blue), 1, true]);
  // Two lights look out, when it lifts its rim. Legs, and red shoes with a strap.
  out.push([gp(at(new THREE.SphereGeometry(1, 18, 12), 0, 0.41, 0, 0.29, 0.17, 0.27), 0x18206a, 0.06), 0, true]); for (const s of [1, -1]) out.push([light(s * 0.112, 0.4, 0.262, 0.056, 0xffd078, 2.6, 1.25), 4, true]);
  for (const [j, s] of [[2, 1], [3, -1]] as const) out.push([gp(taper([[s * 0.15, 0.08, 0.02], [s * 0.145, 0.4, 0]], () => 0.036, 3, 7), 0xfff0d8), j], [gp(at(new THREE.SphereGeometry(1, 14, 9), s * 0.15, 0.075, 0.075, 0.098, 0.08, 0.158), 0xee3420, 0.16), j], [gp(at(new THREE.SphereGeometry(1, 12, 6), s * 0.15, 0.024, 0.078, 0.104, 0.026, 0.166), 0xfff0d8), j, true], [gp(taper([[s * 0.15 - 0.09, 0.09, 0.03], [s * 0.15, 0.155, 0.05], [s * 0.15 + 0.09, 0.09, 0.03]], () => 0.015, 8, 5), 0xa81c18), j, true], [gp(at(new THREE.SphereGeometry(0.02, 6, 5), s * 0.15 + 0.07, 0.125, 0.04), 0xffc850, 0.6), j, true]);
  return sew(out);
}
const cups: (THREE.BufferGeometry | null)[] = [];
export const makeCup: Make = (i, _sp, air) => {
  const look = i % 3, geo = cups[look] ??= cupGeometry(look); geo.addEventListener('dispose', () => { cups[look] = null; });
  const { m, b } = rig(geo, glowMat({ min: 1, rim: 0.4 }, { roughness: 0.2, side: THREE.DoubleSide, envMapIntensity: 1.6 }), J, 1.5); let yaw = 0, lift = 0, liftV = 0, down = 0, sq = 0, sqV = 0, roll = 1, was = true, wasUp = 0, turn = 0, shy = 0;
  return {
    mesh: m,
    reset() { yaw = lift = liftV = down = sq = sqV = 0; was = true; wasUp = 0; },
    update(s, f, e) {
      const t = f.time + i * 2.3, dt = Math.min(f.dt, 0.04), up = hopOf(s, i) || (e.vy < -0.1 ? 0.5 : 0), dir = e.vx < 0 ? -1 : 1, hx = f.hx - e.x, wait = s.noon?.rattle?.wait ?? 0;
      if (!yaw) yaw = dir * 0.7; yaw = damp(yaw, dir * 0.72, 9, dt); turn = damp(turn, dir, 7, dt);
      // Is he near, and looking? Then the rim claps down. It lifts it again behind his back, and now and then for no reason, to see where it goes.
      const near = Math.abs(hx) < 7 && Math.abs(f.hy - e.y) < 5, looks = Math.abs(hx) < 3.4 && near && Math.sign(-hx) === s.face && !up; shy = looks ? 0.7 : Math.max(0, shy - dt); const peek = near ? (shy ? 0 : 0.35 + 0.65 * smooth(Math.sin(t * 1.4), -0.75, -0.3)) : smooth(Math.sin(t * 0.9), 0.1, 0.5) * 0.85;
      if (wait > 0 && Math.abs(hx) < 5.5) sqV -= 26 * dt; const want = !e.alive ? 0 : up ? 0.62 + 0.2 * Math.sin(up * 2) : peek * 0.5; liftV += ((want - lift) * (want < lift ? 420 : 150) - liftV * (want < lift ? 26 : 15)) * dt; lift = Math.max(-0.02, lift + liftV * dt);
      if (up && !wasUp) { sqV = 5; } if (!up && wasUp && e.alive) { sqV = -7; air.rings.add(e.x, e.y, 0.5, 0.3, 0xbfd0ff, 0.25); } wasUp = up; sqV += (-sq * 260 - sqV * 13) * dt; sq = clamp(sq + sqV * dt, -0.32, 0.3);
      if (was && !e.alive) { roll = Math.sign(-hx) || 1; for (let k = 0; k < 6; k++) air.drops.add(e.x, e.y + 0.5, 0.3, (Math.random() - 0.5) * 5, 2 + Math.random() * 3, 0.035, 0xbfd0ff, 1.6, 0.5); } was = e.alive; down = damp(down, e.alive ? 0 : 1, e.alive ? 7 : 9, dt);
      const w = e.alive && !up ? 1 : 0, step = t * 10.5, rock = Math.sin(step) * w, still = e.alive ? 0 : 1, wob = still * Math.sin(t * 2.2) * 0.09 * down;
      m.position.set(e.x, e.y + down * 0.32, 0); m.rotation.set(0, yaw * (1 - down * 0.6), 0); b[0].rotation.set(0, 0, down * (roll * 1.72 + wob) + rock * 0.05); b[0].position.set(0, 0, 0);
      // The cup turns on its feet so that its handle is always seen, behind.
      b[1].position.set(0, LIP + Math.abs(rock) * 0.02 + Math.max(0, lift) * 0.04, -0.36); b[1].rotation.set(-lift, 0, -rock * 0.03); b[1].scale.set(1 - sq * 0.5, 1 + sq, 1 - sq * 0.5); spin(b[1], 0.62 * turn);
      b[4].position.set(0, 0.4 + sq * 0.05, 0); b[4].rotation.set(0, clamp(hx * 0.08, -0.4, 0.4) * dir * 0.5, 0); b[4].scale.set(1, e.alive ? (Math.sin(t * 1.3 + i) > 0.985 ? 0.1 : 1) : 0.4 + 0.3 * Math.sin(t * 3), 1);
      for (const [j, o] of [[2, 0], [3, Math.PI]] as const) { const q = step + o, side = j === 2 ? 1 : -1; b[j].position.set(side * 0.15, 0.06 + Math.max(0, Math.sin(q)) * 0.1 * w - (up ? 0.03 : 0), 0.03 + Math.cos(q) * 0.13 * w); b[j].rotation.set(up ? Math.sin(t * 16 + o) * 0.55 : still ? Math.sin(t * 5 + o) * 0.5 * down : -Math.max(0, Math.cos(q)) * 0.3, side * 0.1, 0); }
    },
  };
};
/** Turns the china round its own middle although it hinges at its back. */
const pivot = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), qy = new THREE.Quaternion();
function spin(j: THREE.Bone, a: number) { qy.setFromAxisAngle(Y, a); pivot.set(0, 0, 0.36).applyQuaternion(j.quaternion).add(j.position); j.quaternion.multiply(qy); j.position.copy(pivot).sub(pivot.set(0, 0, 0.36).applyQuaternion(j.quaternion)); }
