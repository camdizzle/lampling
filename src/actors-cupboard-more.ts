/** World 3's later guests: a black umbrella that hunts, a carpet bag, an alarm clock and the cuckoo clock it lives in, a clothes stand that falls to pieces, a teapot that throws tea-eggs, a nightshirt nobody is in, a bottle that shoots corks, and the Aunt's pincushions. The rules are in sim-sea-folk.ts, sim-roly.ts, sim-cold.ts, sim-airy.ts and sim-aunt.ts.
 * The models look along +x, with their feet at y = 0. */
import * as THREE from 'three';
import { clamp, rimmed, smooth } from './actors-kit';
import { J, Lot, ball, createFixtures, createFolk, eyes, feet, merge1, walk, type Maker } from './actors-airy';
import { faces, sew, sheet, type Piece, type V3 } from './actors-cupboard-kit';
import { U, brollyPieces } from './actors-cupboard-sea';
import { lathe, noise } from './art';
import type { Actors, Frame } from './contracts';
import { level, type CreatureKind, type Spawn } from './level';
import { glowMat, gp, taper } from './props-kit';
import { Mesher } from './scenery-kit';
import type { State } from './sim';

import { MOLE } from './sim-cold';
import { rolyLean } from './sim-roly';
import { ALARM, bagLive, bagOf, blast, gampOf, indoors, ringing } from './sim-sea-folk';

const TAU = Math.PI * 2, C = new THREE.Color(), BRASS = 0xffa224, CREAM = 0xfff0d8, RED = 0xe23a24, NAVY = 0x2a3a9a, DARK = 0x1a1220, AX = new THREE.Vector3();
type Kind = 'gamp' | 'bag' | 'alarm' | 'valet' | 'pot' | 'shirt';
const wood = (a: number, b: number) => (x: number, y: number, z: number, o: THREE.Color) => { o.set(a).lerp(C.set(b), 0.25 + 0.5 * noise(x * 3, y * 11, z * 3)); };
/** Wool, in the pattern of a carpet: a border, and roses between leaves. */
const rug = (a: number, y: number, o: THREE.Color) => { const u = ((a * 3.1) % 1 + 1) % 1, v = ((y * 2.5) % 1 + 1) % 1, d = Math.hypot(u - 0.5, (v - 0.5) * 1.1), leaf = Math.abs(Math.sin(a * 19.5 + y * 6)) * Math.abs(Math.sin(y * 15.7 - a * 5)); o.set(d < 0.13 ? 0xffd070 : d < 0.3 ? 0xf0504a : leaf > 0.72 ? 0x2fa08a : 0x5a1f5a); if (y < 0.16) o.set(Math.floor(a * 9.4) % 2 ? 0xffd070 : 0x8a2a4a); };

const MAKE: Record<Kind, Maker> = {
  gamp() {
    return { pieces: brollyPieces(0x2c2260, 0x5a44b0, 0xff6ab0, 0xff9ad0), joints: U, reach: 1.7, pose(b, s, f, e, _w, _step, i) {
      const [shut, lean] = gampOf(e), t = f.time + i, dead = e.alive ? 0 : 1, fold = Math.max(shut, dead * 0.8);
      // Shut it goes tip first; open it hangs in the water and breathes.
      b[0].position.y = 0.3 + 0.05 * Math.sin(t * 2); b[0].rotation.set(-0.3 * (1 - fold), 0, -lean * (e.roam > 0 ? 1 : 0.6) + 0.12 * Math.sin(t * 1.3) * (1 - fold)); void s;
      for (let q = 0; q < 8; q++) { const a = (q / 8) * TAU; b[1 + q].quaternion.setFromAxisAngle(AX.set(Math.cos(a), 0, -Math.sin(a)), fold * 0.95 - 0.1 * (1 - fold) + (1 - fold) * 0.09 * Math.sin(t * 3 + q * 0.4)); }
      b[9].position.set(clamp((f.hx - e.x) * 0.02, -0.06, 0.06), 0.14 - 0.1 * fold, 0); b[9].scale.set(1, Math.sin(t * 1.1) > 0.97 ? 0.1 : 1, 1);
    } };
  },
  /** Two halves on one hinge. Its middle is where the rule has its mouth. */
  bag() {
    const out: Piece[] = [], H = 1.35, D = 0.62;
    for (const s of [1, -1]) {
      const j = s > 0 ? 1 : 2, half = (k: number, inside: boolean) => sheet((u, v) => { const a = (inside ? 1 - u : u) * Math.PI - Math.PI / 2, y = v * H, fat = (0.3 + 0.62 * Math.pow(Math.sin(Math.min(1, v * 1.15 + 0.12) * Math.PI * 0.5), 0.8) - 0.5 * Math.pow(v, 3)) * k; return [s * Math.cos(a) * fat, y - 0.55 + (1 - k) * 0.1, Math.sin(a) * (D + 0.12 * Math.sin(v * 3)) * k * (inside ? 0.94 : 1) * (s > 0 ? -1 : 1)] as V3; }, 20, 14);
      out.push([faces(half(1, false), (x, y, z, _k, o) => rug(Math.atan2(z, Math.abs(x)) / 1.57 + (s > 0 ? 0 : 0.37), y + 0.55, o), 0.12), j]); out.push([faces(half(0.93, true), (_x, y, _z, _k, o) => { o.set(0x3a0a28).lerp(C.set(0xff4a50), smooth(y, -0.4, 0.75)); }, 0.45), j]);
      // The brass frame, with studs that serve as teeth.
      const rim = Array.from({ length: 15 }, (_, k) => { const a = (k / 14) * Math.PI - Math.PI / 2; return [s * Math.cos(a) * 0.41, 0.8, Math.sin(a) * 0.63] as V3; }); out.push([gp(taper(rim, () => 0.055, 30, 7), BRASS, 0.25), j]);
      for (let k = 1; k < 14; k += 2) out.push([gp(new THREE.ConeGeometry(0.06, 0.2, 5).translate(rim[k][0] * 0.94, 0.93, rim[k][2] * 0.94), 0xfff6e0, 0.4), j, true]);
      out.push([gp(taper([[s * 0.42, 0.78, 0.2], [s * 0.62, 1.02, 0.26], [s * 0.78, 0.94, 0.3], [s * 0.76, 0.66, 0.34]], () => 0.05, 14, 7), 0x8a3a1c, 0.1), j]);
      // Its eyes: two lamps that have been in there for years.
      out.push([gp(ball(s * 0.45, 0.42, 0.5, 0.2, 0.2, 0.12, 16), CREAM, 0.55), j], [gp(ball(s * 0.42, 0.42, 0.6, 0.095, 0.11, 0.05, 12), DARK), 3 + (s > 0 ? 0 : 1), true], [gp(ball(s * 0.39, 0.47, 0.645, 0.032, 0.032, 0.02, 8), 0xffffff, 2), 3 + (s > 0 ? 0 : 1), true], [gp(new THREE.SphereGeometry(0.225, 16, 8, 0, TAU, 0, 1.25).scale(1, 1, 0.62).rotateZ(-s * 0.35).translate(s * 0.45, 0.43, 0.5), 0x8a2a4a), j]);
      for (const z of [0.34, -0.34]) out.push([gp(ball(s * 0.3, -0.56, z, 0.11, 0.08, 0.11, 9), BRASS, 0.2), 0]);
    }
    return { pieces: out, joints: [[-1, 0, 0, 0], [0, 0, -0.5, 0], [0, 0, -0.5, 0], [1, 0, 0.42, 0], [2, 0, 0.42, 0]], reach: 2.6, pose(b, s, f, e, _w, _step, i, sp) {
      const g = bagOf(e), t = f.time + i, m = Math.max(g.mouth, 0), ax = clamp((f.hx - e.x) * 0.03, -0.07, 0.07), chew = e.held === 3 && (e.clock ?? 0) < 0 ? 0.16 * Math.abs(Math.sin(t * 9)) : 0, open = 0.05 + 0.86 * m + 0.05 * Math.sin(t * 1.7) * (1 - m) + chew;
      b[1].rotation.z = -open; b[2].rotation.z = open; /* under a hill it hunts on this side of it, where it can be seen */ const deep = g.leap ? 1 - Math.min(1, g.leap * 5, (1 - g.leap) * 5) : 1; b[0].position.set(0, 0.35 + 0.05 * Math.sin(t * 2), 2.1 * deep); b[0].rotation.z = clamp(-e.vx * 0.06, -0.3, 0.3) + (g.swell ? 0.05 * Math.sin(t * 45) * g.swell : 0); const k = 1 + 0.16 * g.swell; b[0].scale.set(k * (1 + 0.06 * Math.sin(t * 2.3)), 1 + 0.06 * g.swell - 0.03 * Math.sin(t * 2.3), k);
      for (const j of [3, 4]) b[j].position.set(ax, 0.92 + (g.mouth || g.swell ? 0.05 : clamp((f.hy - e.y) * 0.03, -0.05, 0.05)), 0); b[0].scale.multiplyScalar(bagLive(s, sp) ? 1 : 0.001);
    } };
  },
  alarm() {
    const out: Piece[] = [], y = 0.56; out.push([gp(new THREE.CylinderGeometry(0.36, 0.36, 0.3, 30).rotateZ(1.57).translate(-0.02, y, 0), RED, 0.14), 1], [gp(new THREE.TorusGeometry(0.36, 0.045, 8, 30).rotateY(1.57).translate(0.13, y, 0), BRASS, 0.2), 1], [gp(new THREE.TorusGeometry(0.36, 0.035, 8, 30).rotateY(1.57).translate(-0.17, y, 0), BRASS, 0.2), 1], [gp(new THREE.CylinderGeometry(0.33, 0.33, 0.02, 30).rotateZ(1.57).translate(0.14, y, 0), 0xfff8e4, 0.55), 1]);
    for (let k = 0; k < 12; k++) { const a = (k / 12) * TAU; out.push([gp(new THREE.BoxGeometry(0.02, k % 3 ? 0.04 : 0.075, 0.024).translate(0, 0.275, 0).rotateX(a).translate(0.16, y, 0), 0x6a2a2a), 1, true]); } for (const s of [1, -1]) out.push([gp(ball(0.17, y + 0.07, s * 0.12, 0.035, 0.075, 0.055, 12), DARK), 1, true], [gp(ball(0.2, y + 0.1, s * 0.12 + 0.015, 0.012, 0.02, 0.018, 8), 0xffffff, 1.5), 1, true]); out.push([gp(taper([[0.17, y - 0.08, 0.13], [0.18, y - 0.13, 0], [0.17, y - 0.08, -0.13]], () => 0.018, 8, 5), 0x6a2a2a), 1, true]);
    // Its two bells and the hammer between them.
    for (const s of [1, -1]) out.push([gp(new THREE.SphereGeometry(0.2, 18, 9, 0, TAU, 0, 1.6).rotateX(s * 0.55).translate(-0.02, y + 0.37, s * 0.22), BRASS, 0.3), 4], [gp(new THREE.CylinderGeometry(0.02, 0.02, 0.18, 6).rotateX(s * 0.55).translate(-0.02, y + 0.36, s * 0.2), 0x8a5a2a), 1, true]); out.push([gp(new THREE.CylinderGeometry(0.016, 0.016, 0.22, 6).translate(-0.02, y + 0.42, 0), 0x8a5a2a), 5], [gp(ball(-0.02, y + 0.54, 0, 0.055, 0.055, 0.055, 9), RED, 0.3), 5]); feet(out, 0.26, 0, 0.17, BRASS, NAVY);
    return { pieces: out, joints: [[-1, 0, 0, 0], [0, 0, 0.3, 0], [0, 0, 0, 0], [0, 0, 0, 0], [1, 0, 0.9, 0], [1, 0, 0.9, 0]], pose(b, _s, f, e, w, step, i, sp) {
      const r = ringing(e), t = f.time, q = r > 0 ? 1 : 0, big = q * (0.04 + 0.22 * r * r), hide = indoors(e, sp) ? 0.001 : 1; walk(b, 0.3, step, w * (1 - q), 0.11, 0.09); b[1].position.y = 0.3 + (1 - q) * 0.04 * Math.abs(Math.sin(step)) * w + q * 0.05 * Math.abs(Math.sin(t * 27)); b[1].rotation.set(q * 0.16 * Math.sin(t * 61), 0, (1 - q) * 0.09 * Math.sin(step) * w + q * 0.1 * Math.sin(t * 53)); b[5].rotation.x = q * 0.5 * Math.sin(t * 80) + 0.05 * Math.sin(t * 3 + i); b[4].scale.setScalar(1 + q * 0.08 * Math.sin(t * 70)); b[0].scale.setScalar((1 + big) * hide);
    } };
  },
  /** A clothes stand in its Sunday coat. It cannot be hurt, only taken apart. */
  valet() {
    const out: Piece[] = [], w = wood(0x7a3a1e, 0xd88a48); for (let k = 0; k < 3; k++) { const a = (k / 3) * TAU + 0.5; out.push([gp(taper([[0, 0.16, 0], [Math.cos(a) * 0.17, 0.12, Math.sin(a) * 0.17], [Math.cos(a) * 0.32, 0.03, Math.sin(a) * 0.32]], () => 0.045, 8, 7), w, 0.1), k === 0 ? 2 : k === 1 ? 3 : 0]); } out.push([gp(taper([[0, 0.1, 0], [0, 0.55, 0], [0, 1.0, 0]], () => 0.05, 6, 9), w, 0.1), 1]);
    // The coat: shoulders of wood, two tails, brass buttons, and sleeves with nothing in them.
    const coat = sheet((u, v) => { const a = u * TAU, tail = smooth(v, 0.5, 1), slit = 1 - 0.6 * tail * Math.pow(Math.max(0, Math.cos(a)), 2), r = 0.12 + 0.17 * Math.sin(Math.min(1, v * 1.5) * 1.57) + 0.06 * tail; return [Math.cos(a) * r * 0.82, 1.0 - v * 0.62 * slit - 0.03 * Math.sin(a * 4) * tail, Math.sin(a) * r * 1.12] as V3; }, 28, 12); out.push([faces(coat, (x, y, z, _k, o) => { o.set(Math.abs(z) < 0.05 && x > 0 ? CREAM : y < 0.44 ? 0xffc850 : Math.abs(z) < 0.12 && x > 0 && y > 0.7 ? 0xe23a24 : 0x2440a8); }, 0.14), 4]); for (let k = 0; k < 3; k++) for (const s of [1, -1]) out.push([gp(ball(0.235, 0.84 - k * 0.12, s * 0.09, 0.025, 0.025, 0.025, 7), BRASS, 0.4), 4, true]);
    for (const s of [1, -1]) out.push([gp(taper([[0, 0.93, s * 0.26], [0.05, 0.76, s * 0.4], [0.17, 0.66, s * 0.36]], u => 0.085 - 0.015 * u, 10, 9), 0x2440a8, 0.14), 4], [gp(taper([[0.15, 0.68, s * 0.37], [0.2, 0.64, s * 0.35]], () => 0.088, 2, 9), 0xffc850, 0.2), 4]);
    out.push([gp(ball(0.0, 1.13, 0, 0.17, 0.15, 0.17, 18), w, 0.12), 5]); eyes(out, 5, 0.1, 1.15, 0.075, 0.066, 0.3, 0xa85a2c); out.push([gp(lathe([[0.3, 1.24], [0.31, 1.27], [0.19, 1.28], [0.17, 1.4], [0.18, 1.56], [0, 1.58]], 24), (_x, yy, _z, o) => { o.set(yy > 1.28 && yy < 1.35 ? RED : 0x30285a); }, 0.12), 5]);
    return { pieces: out, joints: [[-1, 0, 0, 0], [0, 0, 0.1, 0], [0, 0, 0.1, 0], [0, 0, 0.1, 0], [1, 0, 0.95, 0], [1, 0, 1.05, 0]], reach: 1.9, pose(b, _s, f, e, w, step, i) {
      const [over, rocks] = rolyLean(e), t = f.time * 3 + i, h = Math.abs(Math.sin(step * 0.75)) * 0.12 * w * (1 - over), shiver = rocks * Math.sin(f.time * 52) * 0.05, fall = over * over;
      // It hops on its three feet. Taken apart, the pole lies down, the coat drops in a heap, and the hat rolls off with whoever is in it.
      b[0].position.y = h; b[0].rotation.z = 0.09 * Math.sin(step * 0.75) * w * (1 - over); b[1].position.y = 0.1; b[1].rotation.z = -1.5 * over + shiver; b[2].rotation.y = 0.9 * over; b[3].rotation.y = -0.7 * over;
      b[4].position.set(-0.2 * fall, 0.85 - 0.32 * fall, 0.25 * fall); b[4].rotation.set(0, 0.5 * over, 1.5 * over * 0.86 + 0.05 * Math.sin(t) + shiver); b[4].scale.set(1 + 0.25 * over, 1 - 0.45 * over, 1 + 0.25 * over); b[5].position.set(0.02 * over, 0.95 - 0.1 * over + 0.1 * rocks * Math.abs(Math.sin(f.time * 13)), 0); b[5].rotation.set(0, 0, 1.15 * over + 0.06 * Math.sin(t * 0.8) - shiver * 3);
    } };
  },
  /** Somebody has left the tea-eggs to her. */
  pot() {
    const out: Piece[] = []; out.push([gp(lathe([[0, 0.14], [0.24, 0.14], [0.27, 0.18], [0.41, 0.34], [0.43, 0.48], [0.36, 0.64], [0.24, 0.72], [0.22, 0.75]], 28), (x, y, z, o) => { const a = Math.atan2(z, x), d = Math.hypot(((a * 2.55 + 10) % 1) - 0.5, (y - 0.46) * 3.2); o.set(d < 0.13 ? 0xffc030 : d < 0.36 && Math.cos(Math.atan2((y - 0.46) * 3.2, ((a * 2.55 + 10) % 1) - 0.5) * 5) > -0.2 ? 0xf0504a : 0xfff4e4); if (y < 0.2 || y > 0.71) o.set(0x2f7ae0); }, 0.12), 1]);
    out.push([gp(taper([[0.36, 0.4, 0], [0.54, 0.46, 0], [0.62, 0.66, 0], [0.74, 0.74, 0]], u => 0.105 - 0.05 * u, 14, 10), 0xfff4e4, 0.12), 1], [gp(new THREE.TorusGeometry(0.058, 0.02, 6, 14).rotateZ(0.3).rotateY(1.2).translate(0.745, 0.745, 0), 0x2f7ae0, 0.1), 1, true], [gp(taper([[-0.36, 0.6, 0], [-0.6, 0.66, 0], [-0.68, 0.46, 0], [-0.56, 0.3, 0], [-0.38, 0.3, 0]], () => 0.045, 18, 8), 0x2f7ae0, 0.12), 1]);
    out.push([gp(lathe([[0.27, 0.73], [0.26, 0.77], [0.16, 0.84], [0.05, 0.87], [0.035, 0.9], [0.07, 0.95], [0.05, 0.99], [0, 1.0]], 24), (_x, y, _z, o) => { o.set(y > 0.88 ? 0xffc030 : y < 0.765 ? 0x2f7ae0 : 0xfff4e4); }, 0.14), 4]); eyes(out, 1, 0.27, 0.56, 0.14, 0.085, 0.36, 0xd8e4ff); feet(out, 0.2, 0, 0.16, 0x2f7ae0, RED);
    return { pieces: out, joints: J([0, 0.2], [0, 0.72]), pose(b, _s, f, e, w, step, i) { const k = e.roam ? smooth(e.roam, 0, MOLE.lift * 0.6) : 0, t = f.time; walk(b, 0.2, step, w, 0.1, 0.08); b[1].position.y = 0.2 + 0.03 * Math.abs(Math.sin(step)) * w; b[1].rotation.z = 0.08 * Math.sin(step) * w + 0.16 * k; b[1].scale.set(1 + 0.05 * k, 1 - 0.06 * k, 1 + 0.05 * k); b[4].rotation.z = 0.5 * k + 0.05 * Math.sin(t * 9 + i) * w; b[4].position.y = 0.52 + 0.07 * k + 0.02 * Math.abs(Math.sin(t * 7)) * w; } };
  },
  /** It comes when nobody looks, and covers its face with its own sleeves when somebody does. */
  shirt() {
    const out: Piece[] = [], body = sheet((u, v) => { const a = u * TAU, r = 0.2 + 0.32 * smooth(v, 0, 0.9), fold = 1 + 0.12 * v * Math.sin(a * 7); return [Math.cos(a) * r * fold - 0.35 * v * v, 0.62 - v * 1.1 - 0.05 * Math.sin(a * 7) * v, Math.sin(a) * r * fold * 1.15] as V3; }, 42, 14); out.push([faces(body, (x, y, z, _k, o) => { o.set(Math.floor((Math.atan2(z, x + 0.35 * Math.pow((0.62 - y) / 1.1, 2)) / TAU) * 22 + 40) % 2 ? 0xbcd0ff : 0xffffff); if (y < -0.42) o.set(0x8fb0ff); }, 0.5), (_x, y) => [1, 2, smooth(-y, -0.35, 0.4)]]);
    out.push([gp(ball(0.0, 0.74, 0, 0.23, 0.23, 0.22, 18), 0xe8f0ff, 0.55), 1], [gp(taper([[-0.02, 0.88, 0], [-0.1, 1.1, 0], [-0.32, 1.2, 0], [-0.5, 1.06, 0]], u => 0.2 * (1 - u) + 0.03, 14, 12), 0xf0559a, 0.4), 1], [gp(ball(-0.52, 1.02, 0, 0.075, 0.075, 0.075, 9), 0xfff6d0, 1), 1]);
    for (const s of [1, -1]) out.push([gp(ball(0.19, 0.78, s * 0.09, 0.035, 0.07, 0.05, 10), 0x2a1a60), 1, true], [gp(taper([[0, 0.5, s * 0.18], [0.12, 0.42, s * 0.34], [0.3, 0.4, s * 0.38]], u => 0.075 + 0.05 * u, 10, 10), 0xe8f0ff, 0.5), s > 0 ? 4 : 5], [gp(new THREE.TorusGeometry(0.125, 0.022, 6, 16).rotateY(1.4).translate(0.31, 0.4, s * 0.38), 0x8fb0ff, 0.5), s > 0 ? 4 : 5, true]); out.push([gp(ball(0.215, 0.64, 0, 0.03, 0.05, 0.045, 9), 0x2a1a60), 3, true]);
    return { pieces: out, joints: [[-1, 0, 0, 0], [0, 0, 0.4, 0], [1, 0, 0.0, 0], [1, 0.21, 0.64, 0], [1, 0, 0.5, 0.18], [1, 0, 0.5, -0.18]], reach: 1.8, pose(b, _s, f, e, _w, _step, i) {
      const up = e.held ?? 0, t = f.time * 2 + i, go = e.roam ? 1 : 0; b[0].position.y = -0.3 + 0.08 * Math.sin(t); b[1].rotation.z = -0.22 * go * (1 - up) + 0.05 * Math.sin(t * 0.7); b[2].rotation.z = 0.3 * Math.sin(t * 1.3) * (1 - up) - 0.35 * go * (1 - up); b[3].scale.setScalar(up > 0.5 ? 0.3 : go ? 1.7 : 0.8);
      for (const [j, s] of [[4, 1], [5, -1]] as const) b[j].rotation.set(-s * 0.95 * up, s * 0.5 * up, 1.0 * up + (1 - up) * (0.5 * go + 0.12 * Math.sin(t * 2 + s)), 'XYZ'); b[1].scale.setScalar(1 - 0.1 * up);
    } };
  },
};
const AS: Partial<Record<CreatureKind, Kind>> = { gamp: 'gamp', bag: 'bag', alarm: 'alarm', roly: 'valet', mole: 'pot', shy: 'shirt' };

/** A bottle on its side. */
const bottle = (m: Mesher) => { m.add(lathe([[0, -0.75], [0.36, -0.75], [0.42, -0.68], [0.42, -0.1], [0.36, 0.12], [0.17, 0.42], [0.15, 0.78], [0.2, 0.8], [0.2, 0.9], [0.13, 0.9]], 24).rotateZ(-1.57).translate(-0.2, 0, 0), (x, y, z, o) => { o.set(0x0f6a4a).lerp(C.set(0x4fe0a0), 0.3 + 0.3 * noise(x * 3, y * 4, z * 4)); if (x > 0.42) o.set(BRASS); if (x > -0.82 && x < -0.38) o.set(Math.abs(x + 0.6) > 0.18 ? 0xd9483c : CREAM); }); for (const x of [-0.7, 0]) { m.add(new THREE.BoxGeometry(0.16, 0.4, 1).translate(x, -0.52, 0), wood(0x7a4424, 0xd89a5a)); } m.add(new THREE.BoxGeometry(1.1, 0.12, 0.9).translate(-0.35, -0.72, 0), wood(0x7a4424, 0xd89a5a)); };
const cork = (m: Mesher) => { m.add(lathe([[0, -0.42], [0.3, -0.42], [0.33, -0.36], [0.33, 0.05], [0.4, 0.12], [0.42, 0.26], [0.32, 0.38], [0, 0.42]], 20).rotateZ(-1.57), (x, y, z, o) => { o.set(0xc8884a).lerp(C.set(0xf4d49a), noise(x * 9, y * 9, z * 9)); if (x > -0.12 && x < 0) o.set(0xd9483c); }); for (const s of [1, -1]) { m.add(new THREE.SphereGeometry(0.1, 10, 8).translate(0.18, 0.12, s * 0.33), 0xfffaf0); m.add(new THREE.SphereGeometry(0.055, 8, 6).translate(0.24, 0.12, s * 0.4), DARK); } };
/** A house for one alarm clock: a cuckoo clock on a post, its door a little above what he throws out. */
const house = (tall: number) => merge1(m => {
  const w = wood(0x5a2a1a, 0xb8683a), W = 1.5, H = 1.7; m.add(new THREE.BoxGeometry(W, H, 0.7).translate(0, 0.7, -0.95), w); for (const s of [1, -1]) m.add(new THREE.BoxGeometry(1.35, 0.16, 1.1).rotateZ(-s * 0.7).translate(s * 0.46, 1.9, -0.95), 0x2a50b8); m.add(new THREE.CylinderGeometry(0.02, 0.62, 0.5, 4).rotateY(0.785).scale(1.6, 1, 0.8).translate(0, 1.75, -0.95), w);
  m.add(new THREE.CircleGeometry(0.44, 24).translate(0, 0.42, -0.585), 0x1c0e18); m.add(new THREE.TorusGeometry(0.46, 0.06, 7, 26).translate(0, 0.42, -0.58), BRASS); m.add(new THREE.CylinderGeometry(0.26, 0.26, 0.05, 22).rotateX(1.57).translate(0, 1.25, -0.58), 0xfff6dc); for (const [a, l] of [[0.6, 0.18], [2.6, 0.12]]) m.add(new THREE.BoxGeometry(0.03, l, 0.02).translate(0, l / 2, 0).rotateZ(a).translate(0, 1.25, -0.54), 0x5a1c1c);
  for (let k = 0; k < 5; k++) for (const s of [1, -1]) m.add(new THREE.SphereGeometry(0.12, 8, 6).scale(1.5, 0.6, 0.5).rotateZ(s * (0.6 + k * 0.2)).translate(s * (0.25 + k * 0.16), 2.18 - k * 0.2, -0.45), k % 2 ? 0x2fa06a : 0x6ad08a); m.add(new THREE.SphereGeometry(0.13, 10, 8).translate(0, 2.32, -0.5), 0xf0504a);
  m.add(new THREE.BoxGeometry(0.24, tall + 0.3, 0.24).translate(0, -tall / 2 - 0.1, -1), w); m.add(new THREE.BoxGeometry(1.0, 0.16, 0.9).translate(0, -0.12, -0.7), 0x2a50b8);
});
/** The Aunt's pincushion: a felt tomato on two feet, all its needles up. */
const cushion = () => { const out: Piece[] = [[faces(new THREE.SphereGeometry(1, 26, 14).scale(0.36, 0.27, 0.36).translate(0, 0.36, 0), (x, y, z, _k, o) => { o.set(Math.abs(Math.sin(Math.atan2(z, x) * 4)) < 0.16 ? 0x8a1c2c : RED); if (y > 0.56) o.set(0x3fa05a); }, 0.16), 1]]; for (let k = 0; k < 11; k++) { const a = k * 2.4, r = 0.05 + 0.021 * k, x = Math.cos(a) * r, z = Math.sin(a) * r; out.push([gp(new THREE.CylinderGeometry(0.011, 0.011, 0.36, 4).translate(0, 0.18, 0).rotateZ(-x * 1.6).rotateX(z * 1.6).translate(x, 0.56, z), 0xdfe8f8, 0.5), 1], [gp(ball(x + x * 0.55, 0.92, z + z * 0.55, 0.042, 0.042, 0.042, 7), [0xffd060, 0x7fc4ff, 0xffffff][k % 3], 0.9), 1, true]); } eyes(out, 1, 0.24, 0.42, 0.12, 0.08, 0.44, 0xa81c2c); for (const s of [1, -1]) out.push([gp(ball(0.06, 0.06, s * 0.16, 0.14, 0.07, 0.09, 10), NAVY, 0.1), 1]); return sew(out); };

function seaFixtures(group: THREE.Group) {
  const airy = createFixtures(group, cork, { box: bottle }), has = (k: CreatureKind) => level.spawns.filter(p => p.kind === k), lots: Lot[] = [], lot = (...a: ConstructorParameters<typeof Lot>) => { const l = new Lot(...a); lots.push(l); return l; }, firm = rimmed(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, side: THREE.DoubleSide }), { rim: 0xffd8a0, power: 2.6, fill: 0.14, edge: 0.3 }), hot = (c: number, k: number, o = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), transparent: o < 1, opacity: o, depthWrite: o >= 1, blending: o < 1 ? THREE.AdditiveBlending : THREE.NormalBlending, side: THREE.DoubleSide });
  const eggs = has('mole').length ? lot(merge1(m => { m.add(new THREE.SphereGeometry(0.3, 18, 12), (_x, y, _z, o) => o.set(Math.abs(y) < 0.035 ? 0x8a5a2a : 0xd8dff0)); const P = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), Q = new THREE.Quaternion(); for (let k = 0; k < 24; k++) { const Y = 1 - (2 * k + 1) / 24, a = k * 2.39996, r = Math.sqrt(1 - Y * Y); P.set(Math.cos(a) * r, Y, Math.sin(a) * r); m.add(new THREE.ConeGeometry(0.055, 0.19, 5).applyQuaternion(Q.setFromUnitVectors(up, P)).translate(P.x * 0.36, P.y * 0.36, P.z * 0.36), BRASS); } for (let k = 0; k < 4; k++) m.add(new THREE.TorusGeometry(0.05, 0.014, 5, 10).rotateY(k % 2 * 1.57).translate(0, 0.42 + k * 0.07, 0), 0x8a5a2a); }), firm, has('mole').length * 2, group) : null;
  const homes = level.spawns.flatMap((sp, i) => { if (sp.kind !== 'alarm' || !sp.every) return []; let top = sp.y - 3; for (const o of level.solids) if (o.kind === 'ground' && sp.x > o.x && sp.x < o.x + o.w && o.y + o.h <= sp.y + 0.1) top = Math.max(top, o.y + o.h); const o = new THREE.Mesh(house(Math.max(0.1, sp.y - top)), firm); o.position.set(sp.x, sp.y, 0); o.castShadow = true; group.add(o); return [{ i, o }]; });
  const bang = has('alarm').length ? { ring: lot(new THREE.RingGeometry(0.86, 1, 48), hot(0xffd070, 1.6, 0.8), 3, group, false), ball: lot(new THREE.SphereGeometry(1, 22, 14), hot(0xff8a3a, 0.9, 0.4), 3, group, false) } : null;
  const swell = has('bag').length ? lot(new THREE.RingGeometry(0.84, 1, 40).rotateX(-1.45), hot(0xff9ab0, 1.2, 0.7), has('bag').length * 3, group, false) : null, pins = level.pillows?.pins ? { it: lot(cushion(), glowMat({ life: false }, { roughness: 0.6 }), 4, group), at: lot(new THREE.RingGeometry(0.5, 0.62, 32).rotateX(-1.45), hot(0xffb060, 1.2, 0.7), 4, group, false) } : null;
  return (s: State, f: Frame) => {
    airy(s, f);
    level.spawns.forEach((sp: Spawn, i) => {
      if (Math.abs(sp.x - f.hx) > 30 + sp.range) return; const e = s.enemies[i];
      if (sp.kind === 'mole' && eggs) { if (e.roam && e.alive) { const k = smooth(e.roam, 0, MOLE.lift * 0.6); eggs.put(e.x + e.vx * 0.5 * (1 - k), e.y + 0.55 + 0.85 * k, 0, 0.3 + 0.8 * k, 0, 0, 0.1 * Math.sin(f.time * 40) * k); } if (e.shot) eggs.put(e.shot[0], e.shot[1], 0, 1.1, 0, 0, -e.shot[0] * 2.6); }
      if (sp.kind === 'alarm' && bang) { const k = blast(e); if (k >= 0) { const r = ALARM.blast * Math.sqrt(k); bang.ring.put(e.x, e.y + 0.45, 0.4, [r, r, 1]); bang.ball.put(e.x, e.y + 0.45, 0, r * 0.8 * (1 - k * 0.6)); } }
      if (sp.kind === 'bag' && swell) { const g = bagOf(e); if (g.swell > 0) for (let q = 0; q < 3; q++) { const u = (g.swell * 1.6 + q / 3) % 1; swell.put(e.x, sp.y + 0.06, 0.3, [0.5 + u * 1.3, 1, 0.5 + u * 1.3]); } }
    });
    for (const { i, o } of homes) { const sp = level.spawns[i], e = s.enemies[i], left = (sp.every ?? 0) - (e.clock ?? 0), k = e.held && left < 0.7 ? 1 - left / 0.7 : 0; o.visible = Math.abs(sp.x - f.hx) < 28; o.rotation.z = k * 0.045 * Math.sin(f.time * 48); o.scale.set(1 + 0.05 * k, 1 - 0.04 * k, 1); }
    if (pins) for (const q of s.noon?.aunt?.pins ?? []) { const d = q.vx < 0 || !q.vx && q.x > f.hx ? -1 : 1, k = q.out ? Math.max(0, 1 - q.out / 0.35) : 1, w = q.vx ? Math.sin(f.time * 9 + q.t) : 0; pins.it.put(q.x, q.y + (q.out ? q.out * 3 : 0) + Math.abs(w) * 0.06, 0, [k, k * (q.vx ? 1 : 1.08), k], 0, d > 0 ? -0.42 : Math.PI + 0.42, 0.1 * w * d + (q.out ? q.out * 9 : 0)); if (!q.vx && !q.out) { let top = -99; for (const o of level.solids) if ((o.kind === 'ground' || o.kind === 'leaf') && q.x > o.x && q.x < o.x + o.w && o.y + o.h < q.y + 0.1) top = Math.max(top, o.y + o.h); if (top > -90) pins.at.put(q.x, top + 0.05, 0.3, 1.3 - 0.5 * Math.min(1, q.t)); } }
    for (const l of lots) l.done();
  };
}
/** Whether anybody of these lives here. */
export const hasSeaFolk = () => !!level.pillows?.pins || level.spawns.some(p => AS[p.kind] || p.kind === 'gun');
export const createSeaFolk = (): Actors => createFolk('seafolk', MAKE, sp => AS[sp.kind], { front: ['gamp', 'bag'], flies: ['gamp', 'bag', 'shirt'] }, seaFixtures);

