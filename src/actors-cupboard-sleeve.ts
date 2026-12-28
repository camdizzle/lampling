/** Coats with one sleeve that reaches. Nobody is in them: the cuff is open, and lined with light. docs/world3/plan.md 6.5 and 11.
 * `createSleeve` is for whoever needs a sleeve of his own (Old Buttonby's eight): one mesh, one draw call. Call `pose` once a frame with where the cuff is, and `drench` (sea.ts) its material if it is made after its place was built. */
import * as THREE from 'three';
import { lathe } from './art';
import { clamp, damp, smooth } from './actors-kit';
import { light, rig, sew, sheet, type Joint, type Piece, type V3 } from './actors-cupboard-kit';
import type { Make } from './actors-cupboard-walkers';
import type { Frame } from './contracts';
import { METAL, glowMat, gp, taper, type Mat } from './props-kit';
import { CUFF, cuffHome, cuffNear, cuffWet, isChild } from './sim-cuff';
import type { State } from './sim';

const TAU = Math.PI * 2;
/** Velvet, and what the cuff is turned back in. */
export const COATS: [cloth: number, cuff: number][] = [[0xc81c40, 0xffb648], [0x0c8a90, 0xff7a4a], [0xe89a1c, 0xd83048], [0x6a30b8, 0xffa040], [0x1c8a44, 0xffc060], [0xe0541c, 0x2858c8], [0x2c50c8, 0xff8a40], [0xa82080, 0xffb840]];
export const LINING = 0xffb070, BUTTON = 0xffc850;
export interface SleeveOpts { /** number in `COATS` */ look?: number; /** 'hangs' from a hook, 'sits' on the floor, or null: a sleeve and nothing else */ coat?: 'hangs' | 'sits' | null; /** 1: a grown-up's */ size?: number }
export interface SleevePose { /** where it is sewn on, and where its opening is */ x: number; y: number; z?: number; cx: number; cy: number; cz?: number; /** where the opening looks (radians, 0: to the right, straight up: PI / 2) */ aim: number; /** 0 to 1: how much it trembles; how brightly its lining burns; how much of a light it holds */ tremble?: number; lit?: number; holds?: number; /** the coat breathes, and what it is lit with */ time: number }
export interface Sleeve { mesh: THREE.SkinnedMesh; mat: Mat; pose(p: SleevePose): void }

const N = 10, SEG = 0.3, LAST = N - 1, HAND = N, ROOT = N + 1;
/** The coat, seen from the front; 0 is where its hook is, or the floor it sits on. Returns where its reaching shoulder is. */
function coat(out: Piece[], kind: 'hangs' | 'sits', cloth: number, cuff: number): V3 {
  const sits = kind === 'sits', top = sits ? 1.52 : -0.42, rows: [y: number, w: number, d: number, fold: number][] = sits ? [[1.62, 0.13, 0.12, 0], [1.54, 0.36, 0.16, 0], [1.4, 0.56, 0.22, 0], [1.12, 0.54, 0.26, 0.01], [0.86, 0.47, 0.25, 0.02], [0.66, 0.53, 0.29, 0.05], [0.46, 0.63, 0.33, 0.08], [0.3, 0.7, 0.36, 0.11]] : [[-0.3, 0.13, 0.12, 0], [-0.4, 0.38, 0.16, 0], [-0.56, 0.58, 0.22, 0], [-0.95, 0.55, 0.26, 0.01], [-1.42, 0.45, 0.25, 0.02], [-1.75, 0.52, 0.29, 0.05], [-2.3, 0.7, 0.35, 0.09], [-2.85, 0.86, 0.4, 0.13]];
  const at = (u: number, v: number, up = 0): V3 => { const q = v * (rows.length - 1), i = Math.min(rows.length - 2, Math.floor(q)), k = q - i, m = (a: number) => rows[i][a] + (rows[i + 1][a] - rows[i][a]) * k, a = u * TAU, f = 1 + m(3) * Math.cos(a * 11) + up; return [Math.sin(a) * m(1) * f, m(0) - m(3) * 0.35 * Math.cos(a * 11), Math.cos(a) * m(2) * f - 0.62]; };
  const c = new THREE.Color(cloth), d = c.clone().multiplyScalar(0.55), l = c.clone().lerp(new THREE.Color(0xfff0d0), 0.16);
  out.push([gp(sheet(at, 66, 14), (_x, y, z, o) => { o.copy(d).lerp(c, smooth(z, -0.7, -0.3)).lerp(l, smooth(y, top - 0.5, top) * 0.4); }, 0.1), ROOT]);
  const on = (x: number, v: number, up: number): V3 => { const q = v * (rows.length - 1), i = Math.min(rows.length - 2, Math.floor(q)), w = rows[i][1] + (rows[i + 1][1] - rows[i][1]) * (q - i); return at(Math.asin(clamp(x / w, -0.95, 0.95)) / TAU, v, up); }, belt = sits ? 0.52 : 0.58, trim = new THREE.Color(cloth).lerp(new THREE.Color(cuff), 0.35);
  // Lapels, a collar that stands up, the edge down the front, two rows of buttons.
  for (const s of [1, -1]) {
    out.push([gp(sheet((u, v) => on(s * (0.02 + (0.05 + 0.24 * Math.sin(Math.min(1, v * 1.25) * Math.PI * 0.62)) * u * (1 - v * 0.75)), 0.1 + v * (belt - 0.1), 0.09 - 0.04 * u), 4, 8), cuff, 0.12), ROOT, true]);
    out.push([gp(sheet((u, v) => { const a = s * (0.16 + u * 2.5), r = 0.15 + v * 0.07; return [Math.sin(a) * r * 1.15, top + 0.02 + v * 0.2 * (1 - 0.25 * u), Math.cos(a) * r - 0.6]; }, 10, 3), trim, 0.12), ROOT, true]);
    for (let i = 0; i < 4; i++) { const v = belt - 0.1 + i * 0.12, [x, y, z] = on(s * (0.13 + i * 0.012), v, 0.12); out.push([light(x, y, z, 0.042, BUTTON, 0.95), ROOT, true]); }
  }
  out.push([gp(taper([0, 0.3, 0.6, 1].map(k => on(0.01, belt + k * (0.98 - belt), 0.05)) as V3[], () => 0.013, 12, 4), d.getHex()), ROOT, true]);
  // The other sleeve hangs, and dreams.
  const sx = 0.52, arm: V3[] = sits ? [[sx, 1.38, -0.62], [sx + 0.14, 1.05, -0.55], [sx + 0.18, 0.6, -0.5], [sx + 0.14, 0.26, -0.44]] : [[sx, -0.56, -0.62], [sx + 0.14, -0.95, -0.55], [sx + 0.17, -1.5, -0.5], [sx + 0.12, -1.95, -0.44]], q = arm[3], p = arm[2]; out.push([gp(taper(arm, u => 0.19 - 0.04 * u + 0.012 * Math.sin(u * 40), 22, 10), (_x, _y, z, o) => { o.copy(d).lerp(c, smooth(z, -0.66, -0.3)); }, 0.1), ROOT]); out.push([gp(taper([[p[0] + (q[0] - p[0]) * 0.72, p[1] + (q[1] - p[1]) * 0.72, p[2] + (q[2] - p[2]) * 0.72], [q[0] + (q[0] - p[0]) * 0.05, q[1] + (q[1] - p[1]) * 0.05, q[2]]], () => 0.182, 3, 12), cuff, 0.14), ROOT, true], [light(q[0] - 0.02, q[1] + 0.12, q[2] + 0.18, 0.035, BUTTON, 0.95), ROOT, true]);
  if (!sits) out.push([gp(taper([[0, -0.36, -0.62], [0, -0.16, -0.62], [0.05, -0.08, -0.62], [0.09, 0, -0.62], [0.02, 0.07, -0.62], [-0.06, 0.02, -0.62]], () => 0.022, 18, 6), BUTTON, METAL * 0.7), ROOT, true]);
  // On the floor it hangs on a coat stand: a turned post, a knob, two hooks, three feet. So one sees at once that nobody is in it.
  else { const wood = 0xa85a2c; out.push([gp(lathe([[0.001, 2.06], [0.07, 2.03], [0.1, 1.96], [0.07, 1.89], [0.045, 1.86], [0.075, 1.83], [0.045, 1.79], [0.05, 1.5], [0.055, 0.4], [0.08, 0.34], [0.055, 0.28], [0.075, 0.2], [0.05, 0.14], [0.001, 0.12]], 14).translate(0, 0, -0.62), wood, 0.14), ROOT]);
    for (const s of [1, -1]) out.push([gp(taper([[0, 1.78, -0.6], [s * 0.16, 1.74, -0.56], [s * 0.26, 1.82, -0.54], [s * 0.28, 1.93, -0.54]], u => 0.026 - 0.006 * u, 10, 6), BUTTON, METAL * 0.7), ROOT, true], [light(s * 0.28, 1.95, -0.54, 0.042, BUTTON, 0.7), ROOT, true]); for (const a of [-1.15, 1.15, Math.PI]) out.push([gp(taper([[0, 0.22, -0.62], [Math.sin(a) * 0.2, 0.2, -0.62 + Math.cos(a) * 0.16], [Math.sin(a) * 0.42, 0.05, -0.62 + Math.cos(a) * 0.34], [Math.sin(a) * 0.5, 0.05, -0.62 + Math.cos(a) * 0.4]], () => 0.045, 10, 7), wood, 0.14), ROOT]); }
  return [-0.44, top - 0.16, -0.56];
}
function geometry(o: SleeveOpts) {
  const [cloth, cuff] = COATS[(o.look ?? 0) % COATS.length], out: Piece[] = [], c = new THREE.Color(cloth), d = c.clone().multiplyScalar(0.5), l = c.clone().lerp(new THREE.Color(0xfff0d0), 0.14), shoulder: V3 = o.coat ? coat(out, o.coat, cloth, cuff) : [0, 0, 0];
  // The sleeve: velvet in soft rolls. The rolls are drawn up when it is short and smooth out when it stretches.
  const long = LAST * SEG, hold = (_x: number, y: number): [number, number, number] => { const f = clamp(y / SEG, 0, LAST - 0.001), k = Math.floor(f); return [k, k + 1, smooth(f - k, 0, 1)]; }, roll = (v: number, a = 0) => { const w = v * 17 + 0.9 * Math.sin(a + v * 5) + 0.5 * Math.sin(2 * a - v * 11); return 0.5 + 0.5 * Math.sin(w * 2.1) * (0.55 + 0.45 * Math.sin(v * 23 + 1)); };
  out.push([gp(sheet((u, v) => { const a = -u * TAU, r = (0.29 - 0.075 * smooth(v, 0, 0.55)) * (0.95 + 0.09 * roll(v, a)); return [Math.sin(a) * r, v * long, Math.cos(a) * r]; }, 20, LAST * 7), (x, y, z, q) => { q.copy(d).lerp(c, smooth(roll(y / long, Math.atan2(x, z)), 0.1, 0.55)).lerp(l, smooth(z - Math.abs(x) * 0.4, 0.08, 0.2) * 0.55); }, 0.1), hold]);
  // The cuff, turned back and wide, with a corded edge; inside it is all light; nobody's hand.
  const flare = (v: number): [number, number] => ([[0.21, -0.04], [0.262, -0.02], [0.285, 0.12], [0.31, 0.3], [0.322, 0.36], [0.3, 0.385]] as [number, number][])[v];
  const ring = (rows: [number, number][], side: number) => sheet((u, v) => { const [r, y] = rows[Math.round(v * (rows.length - 1))], a = -u * TAU * side; return [Math.sin(a) * r, y, Math.cos(a) * r]; }, 26, rows.length - 1), h = (g: THREE.BufferGeometry, p: THREE.ColorRepresentation | ((x: number, y: number, z: number, o: THREE.Color) => void), gl: number | ((x: number, y: number, z: number) => number), fine = false) => out.push([gp(g.translate(0, long, 0), p, gl), HAND, fine]);
  h(ring([0, 1, 2, 3, 4, 5].map(flare), 1), cuff, 0.2); h(ring([[0.3, 0.385], [0.27, 0.3], [0.235, 0.12], [0.19, -0.05], [0.1, -0.16], [0.001, -0.18]], -1), (_x, y, _z, o) => { o.set(0xff7a30).lerp(new THREE.Color(0xffd090), smooth(y - long, -0.2, 0.34)); }, (_x, y) => 1.15 - 0.55 * smooth(y - long, 0, 0.38));
  h(new THREE.TorusGeometry(0.313, 0.021, 6, 28).rotateX(Math.PI / 2).translate(0, 0.375, 0), BUTTON, 0.75, true); h(new THREE.TorusGeometry(0.262, 0.014, 6, 28).rotateX(Math.PI / 2).translate(0, 0, 0), BUTTON, 0.55, true);
  // Two buttons side by side: they catch the light before anything else moves.
  for (const s of [1, -1]) { const a = s * 0.36, r = 0.312; h(new THREE.CylinderGeometry(0.056, 0.062, 0.03, 14).rotateX(Math.PI / 2).rotateY(a).translate(Math.sin(a) * r, 0.19, Math.cos(a) * r), BUTTON, 2.1, true); h(new THREE.CylinderGeometry(0.026, 0.026, 0.034, 8).rotateX(Math.PI / 2).rotateY(a).translate(Math.sin(a) * (r + 0.003), 0.19, Math.cos(a) * (r + 0.003)), 0xfff2c0, 3, true); }
  // What it holds once somebody has shaken it.
  out.push([gp(new THREE.SphereGeometry(0.17, 14, 10).translate(0, long + 0.5, 0), 0xffc868, 2.8), ROOT + 1, true]);
  const g = sew(out); g.userData.shoulder = shoulder; return g;
}
const JOINTS: Joint[] = [...Array.from({ length: N }, (_, i): Joint => [-1, 0, i * SEG, 0]), [LAST, 0, LAST * SEG, 0], [-1, 0, 0, 0], [HAND, 0, LAST * SEG + 0.5, 0]];
const kept = new Map<string, THREE.BufferGeometry>(), A = new THREE.Vector3(), T = new THREE.Vector3(), X = new THREE.Vector3(), Z = new THREE.Vector3(), F = new THREE.Vector3(0, 0, 1), M = new THREE.Matrix4(), P = [0, 1, 2, 3].map(() => new THREE.Vector3());
const curve = (u: number, o: THREE.Vector3) => { const w = 1 - u; return o.set(0, 0, 0).addScaledVector(P[0], w * w * w).addScaledVector(P[1], 3 * w * w * u).addScaledVector(P[2], 3 * w * u * u).addScaledVector(P[3], u * u * u); };
const slope = (u: number, o: THREE.Vector3) => { const w = 1 - u; return o.set(0, 0, 0).addScaledVector(P[0], -3 * w * w).addScaledVector(P[1], 3 * w * w - 6 * w * u).addScaledVector(P[2], 6 * w * u - 3 * u * u).addScaledVector(P[3], 3 * u * u).normalize(); };
export function createSleeve(o: SleeveOpts = {}): Sleeve {
  const key = JSON.stringify([(o.look ?? 0) % COATS.length, o.coat ?? null]); let g = kept.get(key); if (!g) { g = geometry(o); kept.set(key, g); g.addEventListener('dispose', () => kept.delete(key)); }
  const mat = glowMat({ min: 1, rim: 0.75 }, { roughness: 0.82, side: THREE.DoubleSide }), { m, b } = rig(g, mat, JOINTS, 9), size = o.size ?? 1, sh = g.userData.shoulder as V3; m.scale.setScalar(size);
  return {
    mesh: m, mat,
    pose({ x, y, z = 0, cx, cy, cz = 0, aim, tremble = 0, lit = 1, holds = 0, time: t }) {
      m.position.set(x, y, z); const q = tremble * 0.035, ex = (cx - x) / size + Math.sin(t * 47) * q, ey = (cy - y) / size + Math.sin(t * 53 + 1) * q, ez = (cz - z) / size + 0.12, a = aim + Math.sin(t * 39) * tremble * 0.09;
      // The opening is where the rule says; the arm comes to it from its shoulder in one easy bend.
      T.set(Math.cos(a), Math.sin(a), 0.32).normalize(); P[0].set(...sh); P[3].set(ex, ey, ez).addScaledVector(T, -0.3); const far = P[0].distanceTo(P[3]); P[2].copy(P[3]).addScaledVector(T, -clamp(far * 0.42, 0.25, 1.9)); P[1].copy(P[0]).add(A.set(-0.55, o.coat === 'sits' ? 0.12 : -0.35, 0.3).multiplyScalar(clamp(far * 0.35, 0.4, 1.4)));
      let last = far / LAST; for (let i = 0; i < N; i++) {
        const u = i / LAST; curve(u, b[i].position); slope(u, T); X.crossVectors(T, F).normalize(); if (X.x < 0 && Math.abs(T.y) > 0.98) X.negate(); Z.crossVectors(X, T); b[i].quaternion.setFromRotationMatrix(M.makeBasis(X, T, Z)); if (i < LAST) last = curve(u + 1 / LAST, A).distanceTo(b[i].position);
        const wave = Math.sin(t * 2 - i * 0.7) * 0.02 * Math.sin(u * Math.PI); b[i].position.x += X.x * wave; b[i].position.y += X.y * wave; const long = last / SEG, thin = clamp(Math.pow(long, -0.28), 0.72, 1.18); b[i].scale.set(thin, clamp(long, 0.25, 4), thin);
      }
      const e = b[LAST].scale; b[HAND].scale.set(1 / e.x, 1 / e.y, 1 / e.z); b[HAND].position.set(0, 0, 0); b[ROOT].scale.set(1, 1 + Math.sin(t * 1.3) * 0.006, 1 + Math.sin(t * 1.3) * 0.03); b[ROOT + 1].scale.setScalar(Math.max(0.001, holds * (1 + Math.sin(t * 5) * 0.05))); mat.glow.value = lit;
    },
  };
}
export const makeSleeve: Make = (i, sp, air) => {
  const child = isChild(sp), o = createSleeve({ look: i, coat: sp.down ? 'hangs' : 'sits', size: child ? 0.62 : 1 }); let aim = 0, first = true, tremble = 0, lit = 0, holds = 0, warm = false, x = 0, y = 0, hangs = 1;
  return {
    mesh: o.mesh,
    reset() { first = true; warm = false; holds = tremble = lit = 0; hangs = 1; },
    update(s: State, f: Frame) {
      const c = s.noon?.cuff?.find(q => q.i === i); if (!c) return; const dt = Math.min(f.dt, 0.04), t = f.time + i * 2.1, [hx, hy] = cuffHome(sp), home = Math.hypot(c.x - hx, c.y - hy) < 0.4, wet = cuffWet(s, sp), rest = c.rest > 0;
      if (c.warm && !warm) for (let q = 0; q < 14; q++) air.drops.add(x, y, 0.4, (Math.random() - 0.5) * 4, 1 + Math.random() * 3, 0.035, q % 3 ? 0xffc870 : 0xfff2c8, 2, 1.1, 2, 1.5); warm = c.warm;
      const reach = Math.atan2(c.y - sp.y, c.x - sp.x), him = Math.atan2(f.hy + 0.6 - c.y, f.hx - c.x), idle = -Math.PI / 2 - 0.12 + Math.sin(t * 0.7) * 0.12;
      // It looks after him while it reaches. Trembling, it turns its opening up, like a hand held out. Offended, it curls away.
      const want = c.still > 0 ? (child ? Math.PI - 0.55 : reach + clamp(turn(Math.PI / 2, reach), -0.55, 0.55)) : c.warm ? idle + Math.sin(t * 3.2) * 0.32 : rest ? idle - 0.7 : home && !c.on ? idle : reach + clamp(turn(him, reach), -1, 1) * 0.7; if (first) { aim = want; x = c.x; y = c.y; first = false; lit = 0.5; } aim += turn(want, aim) * (1 - Math.exp(-(rest ? 14 : 6) * dt)); x = damp(x, c.x, 22, dt); y = damp(y, c.y, 22, dt);
      tremble = damp(tremble, c.still > 0 ? 0.35 + 0.65 * smooth(CUFF.still - c.still, 0, CUFF.still) * (child ? 0 : 1) : 0, 9, dt); holds = damp(holds, c.warm ? 1 : 0, 4, dt);
      // At home it hangs down as any sleeve does, lower than the rule has it: there it touches nobody.
      const low = child ? 0 : (hangs = damp(hangs, home && !c.on ? 1 : 0, c.on ? 11 : 3, dt)), dx = low * (sp.x - 0.72 - x), dy = low * (sp.y + (sp.down ? -1.85 : 0.42) - y);
      // Dry, it is a coat and nothing more. Its buttons never quite go out.
      lit = damp(lit, c.warm || cuffNear(s, sp) ? 1.25 : !wet ? 0.45 : c.still > 0 ? 1.35 : c.on ? 1.1 : rest ? 0.55 : 0.8, 5, dt);
      o.pose({ x: sp.x, y: sp.y, cx: x + dx, cy: y + dy + (wet && home ? Math.sin(t * 1.4) * 0.07 : 0), aim, tremble, lit: lit * (1 + Math.sin(t * 7) * 0.05 * (c.still > 0 ? 1 : 0)), holds, time: t });
    },
  };
};
/** The shorter way round from `b` to `a`. */
const turn = (a: number, b: number) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
