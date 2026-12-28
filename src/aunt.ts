/** Aunt Wakeful: a brass bed that hangs from the sea by its feet, and in it, bolt upright and upside down, somebody who has waited years for this night and now cannot sleep in it, because it is too quiet. She hears with a brass trumpet, which turns to every noise before she throws.
 * Made the right way up, feet of the bed at the origin, 5 long; whoever shows her turns the whole group over (`pose.turn` pi). One material for all of her. docs/world3/plan.md 7.5. */
import * as THREE from 'three';
import { clamp } from './sim-base';
import { BRASS, Build, CLOTH, GLASS, mixed, type P3 } from './worlds/ferry-kit';
import { LINEN, ridgeStuff } from './worlds/upstairs-kit';

const SKIN = 0xf2b896, GOWN = 0xf6e2ff, STRIPES = 0x8a5ae0, HAIR = 0xc8c0f0, ROLLS = [0xff6a9a, 0x3ad0b8, 0xffc040], BRASSY = 0xffb648, QUILT = [0xe8503a, 0xffc24a, 0x18a898, 0xf6ecff, 0x7a4ad8, 0xf078a8];
export interface AuntPose { time: number; dt: number; /** 0: the right way up; pi: hanging */ turn: number; /** where the noise was, as an angle in the picture, 0 straight at us along +x, and how sure she is */ hears: number; keen: number; /** 1 just as she throws, falling to 0 */ throws: number; /** 0 wide awake, 1 fast asleep */ sleep: number; /** which way she looks, -1 to 1 */ look: number }

export function createAunt() {
  const group = new THREE.Group(), mat = ridgeStuff({ roughness: 0.62 }), eyes = ridgeStuff({ roughness: 0.3 }), all: THREE.Mesh[] = [];
  const part = (parent: THREE.Object3D, at: P3, make: (b: Build) => void, m: THREE.Material = mat, cast = false) => { const b = new Build(); b.behind = true; make(b); const q = b.mesh(m, cast); q.position.set(...at); q.frustumCulled = false; parent.add(q); all.push(q); return q; };
  // The bed: brass, with a high round head and a low foot, a valance with a frill, and more pillows than anybody needs.
  part(group, [0, 0, 0], b => {
    for (const [X, h] of [[2.5, 2.7], [-2.5, 1.65]] as const) {
      for (const z of [0.95, -0.95]) { b.turn(BRASSY, [[0.13, 0], [0.13, 0.08], [0.07, 0.16], [0.075, h * 0.5], [0.105, h * 0.52], [0.075, h * 0.55], [0.07, h - 0.1], [0.12, h - 0.06], [0.05, h]], X, 0, z, 10, BRASS, 0.12); b.ball(BRASSY, 0.17, X, h + 0.12, z, BRASS, 0.2, 1, 12); }
      const arch = (y: number, up: number): P3[] => [0, 1, 2, 3, 4, 5, 6].map(i => { const a = i / 6; return [X, y + up * Math.sin(a * Math.PI), 0.95 - 1.9 * a]; });
      b.rope(BRASSY, arch(h - 0.35, 0.62), 0.055, 14, 7, BRASS, 0.12); b.rope(BRASSY, arch(h - 0.62, 0.3), 0.035, 12, 6, BRASS, 0.12); b.beam(BRASSY, [X, 0.72, 0.95], [X, 0.72, -0.95], 0.05, 0.05, 6, BRASS, 0.1);
      for (const z of [-0.6, -0.3, 0, 0.3, 0.6]) { b.beam(BRASSY, [X, 0.72, z], [X, h - 0.62 + 0.3 * Math.sin((0.5 - z / 1.9) * Math.PI), z], 0.026, 0.026, 5, BRASS, 0.1); b.ball(BRASSY, 0.065, X, 0.72 + (h - 1.3) * 0.55, z, BRASS, 0.15, 1, 8); }
    }
    for (const z of [0.95, -0.95]) b.beam(BRASSY, [-2.5, 0.62, z], [2.5, 0.62, z], 0.06, 0.06, 6, BRASS, 0.1);
    // Mattress, its buttons, and the frill below it.
    b.skin((u, v) => { const X = -2.42 + 4.84 * u, a = v * Math.PI * 2; return [X, 0.88 + 0.26 * Math.sign(Math.sin(a)) * Math.pow(Math.abs(Math.sin(a)), 0.45), -Math.sign(Math.cos(a)) * 0.98 * Math.pow(Math.abs(Math.cos(a)), 0.35)]; }, 8, 16, (X, _y, _z, c) => c.set(Math.floor(X * 3.2 + 60) % 2 ? 0xf6ecff : 0x9ab8f8), LINEN, 0.08);
    b.skin((u, v) => { const X = -2.45 + 4.9 * u, w = Math.sin(u * 74) * 0.5 + 0.5; return [X, 0.68 - v * (0.42 + 0.03 * w), 1.0 + 0.1 * v * w]; }, 74, 2, (_x, y, _z, c) => c.set(y < 0.35 ? 0xff9ac0 : 0xf4e8ff), LINEN, 0.08);
    // The quilt, squares of everything she ever wore, over her knees and down at the side, and one corner that hangs.
    const hill = (u: number, z: number) => 1.16 + (0.62 * Math.exp(-((u - 0.6) ** 2) / 0.02) + 0.2 * Math.exp(-((u - 0.15) ** 2) / 0.012) + 0.1) * Math.pow(Math.max(0, Math.cos(z * 1.45)), 0.7), nu = 14, nv = 10;
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const at = (u: number, v: number): P3 => { const X = -2.36 + u * 3.3, side = v < 0.34 ? 1 - v / 0.34 : 0, z = side ? 0.98 : 0.98 - ((v - 0.34) / 0.66) * 1.96; return [X, side ? hill(u, 1) - side * (0.62 + 0.1 * Math.sin(u * 9) + (u < 0.25 ? 0.3 * (1 - u / 0.25) : 0)) : hill(u, z), side ? 1.02 + 0.06 * side * (1 + Math.sin(u * 34)) : z]; }; const col = QUILT[(i * 5 + j * 3 + ((i * j) % 3)) % 6]; b.skin((u, v) => at((i + 0.03 + u * 0.94) / nu, (j + 0.04 + v * 0.92) / nv), 2, 2, col, CLOTH, 0.12); }
    b.skin((u, v) => { const U = u, V = v, X = -2.38 + U * 3.34, side = V < 0.34 ? 1 - V / 0.34 : 0, z = side ? 0.97 : 0.97 - ((V - 0.34) / 0.66) * 1.94; return [X, (side ? hill(U, 1) - side * (0.64 + 0.1 * Math.sin(U * 9) + (U < 0.25 ? 0.3 * (1 - U / 0.25) : 0)) : hill(U, z)) - 0.018, side ? 1.0 + 0.06 * side * (1 + Math.sin(U * 34)) : z]; }, 28, 14, 0xfff0e0, LINEN, 0.1);
    // What she leans against.
    for (const [x, y, z, rz, s, c] of [[2.02, 1.5, -0.25, 1.25, 0.95, 0xf8f0ff], [1.98, 1.7, 0.42, 1.35, 0.8, 0xffd0e4], [1.7, 1.36, -0.62, 0.6, 0.8, 0xe4ecff], [2.1, 2.2, -0.1, 1.5, 0.72, 0xfff6e0]] as const) { b.push(x, y, z, 0.1, s, Math.PI / 2, rz); cushion(b, c, 1.5, 1.15, 0.62, 0.12); b.pop(); }
    // A lamp on the post at her feet, and a small shelf with a cup of milk that has long gone cold.
    b.beam(BRASSY, [-2.5, 1.8, 0.95], [-2.95, 2.05, 1.05], 0.03, 0.03, 5, BRASS, 0.1); b.lamp(-2.98, 1.42, 1.05, 0xffb040, 1.25, 0x5a3040, 2.1); b.beam(BRASSY, [-2.98, 2.03, 1.05], [-2.98, 2.1, 1.05], 0.02);
  });
  // She: a gown with a frill, sitting up. Everything above her hips leans with her.
  const body = new THREE.Group(); body.position.set(1.0, 1.25, 0.12); group.add(body);
  part(body, [0, 0, 0], b => {
    b.turn((_x, y, z, c) => { c.set(Math.floor((Math.atan2(_x, z) + 9) * 3.2) % 2 && y > -0.1 ? GOWN : mixed(STRIPES, GOWN, 0.35)); }, [[0.62, -0.25], [0.66, 0.1], [0.6, 0.5], [0.47, 0.85], [0.36, 1.02], [0.2, 1.12]], 0, 0, 0, 20, LINEN, 0.14, 0.82);
    b.skin((u, v) => { const a = u * Math.PI * 2, w = Math.sin(a * 11) * 0.5 + 0.5; return [Math.sin(a) * (0.26 + v * (0.3 + 0.05 * w)), 1.06 - 0.1 * v + 0.07 * w * v, Math.cos(a) * (0.26 + v * (0.28 + 0.05 * w))]; }, 66, 2, 0xffffff, LINEN, 0.16, true);
    // Her left hand holds the quilt.
    b.rope(GOWN, [[-0.38, 0.84, 0.25], [-0.62, 0.45, 0.5], [-0.78, 0.18, 0.62]], t => 0.17 + 0.05 * t, 8, 10, LINEN, 0.14); b.ball(SKIN, 0.15, -0.84, 0.1, 0.66, 0, 0.14, 0.9, 10); for (const k of [0, 1, 2]) b.ball(SKIN, 0.055, -0.92 + k * 0.07, 0.04, 0.78, 0, 0.14, 1.2, 7);
  });
  const head = new THREE.Group(); head.position.set(0, 1.42, 0.12); body.add(head);
  part(head, [0, 0, 0], b => {
    b.ball(SKIN, 0.52, 0, 0, 0, 0, 0.16, 0.94, 22); for (const s of [1, -1]) { b.ball(0xff8a8a, 0.13, s * 0.3, -0.16, 0.36, 0, 0.14, 0.75, 10); b.ball(SKIN, 0.1, s * 0.53, -0.02, 0, 0, 0.14, 1.3, 8); }
    b.ball(0xf8a488, 0.115, 0, -0.08, 0.52, 0, 0.16, 0.95, 12); b.rope(0xa84a5a, [[-0.09, -0.29, 0.44], [0, -0.265, 0.465], [0.09, -0.29, 0.44]], 0.02, 6, 5);
    for (const s of [1, -1]) b.rope(0x9a90d0, [[s * 0.33, 0.2, 0.4], [s * 0.22, 0.27, 0.455], [s * 0.1, 0.235, 0.485]], 0.03, 6, 5);
    // Hair, and seven curlers in it, each with its pin.
    b.skin((u, v) => { const a = u * Math.PI * 2, t = 0.12 + v * (Math.PI / 2 - 0.12), low = 0.18 * Math.max(0, Math.cos(a)); const y = Math.sin(t) * 0.58 + low * (1 - v) * 1.5; return [Math.sin(a) * Math.cos(t) * 0.575, y, Math.cos(a) * Math.cos(t) * 0.56 - 0.045]; }, 24, 8, HAIR, 12, 0.14, true); b.ball(HAIR, 0.5, 0, 0.02, -0.14, 12, 0.12, 0.98, 14);
    const roll = (x: number, y: number, z: number, rz: number, ry: number, i: number) => { b.push(x, y, z, ry, 1, 0, rz); b.turn(HAIR, [[0.001, -0.14], [0.13, -0.13], [0.15, 0], [0.13, 0.13], [0.001, 0.14]], 0, 0, 0, 12, 12, 0.14); for (const e of [1, -1]) b.turn(ROLLS[i % 3], e > 0 ? [[0.145, 0.1], [0.165, 0.12], [0.165, 0.17], [0.09, 0.18], [0.08, 0.13]] : [[0.08, -0.13], [0.09, -0.18], [0.165, -0.17], [0.165, -0.12], [0.145, -0.1]], 0, 0, 0, 12, 0, 0.3); b.pop(); };
    ([[0, 0.55, 0.16, Math.PI / 2, 0], [0, 0.62, -0.14, Math.PI / 2, 0], [0.36, 0.45, 0.12, 0.95, 0], [-0.36, 0.45, 0.12, -0.95, 0], [0.52, 0.2, -0.02, 0.25, 0], [-0.52, 0.2, -0.02, -0.25, 0], [0.02, 0.4, -0.48, Math.PI / 2, 0]] as const).forEach((q, i) => roll(q[0], q[1], q[2], q[3], q[4], i));
    // Spectacles: the rims. What shines in them is a part of its own.
    for (const s of [1, -1]) { b.push(s * 0.2, 0.04, 0.5, s * 0.22); b.geo(new THREE.TorusGeometry(0.168, 0.026, 7, 20), BRASSY, BRASS, 0.25); b.pop(); b.beam(BRASSY, [s * 0.37, 0.06, 0.44], [s * 0.52, 0.06, 0.05], 0.018, 0.018, 5, BRASS, 0.2); } b.rope(BRASSY, [[-0.05, 0.05, 0.54], [0, 0.085, 0.56], [0.05, 0.05, 0.54]], 0.022, 5, 5, BRASS, 0.2);
  });
  const lens = part(head, [0, 0, 0], b => { for (const s of [1, -1]) { b.push(s * 0.2, 0.04, 0.485, s * 0.22, [1, 1, 0.28]); b.ball(0xffd890, 0.16, 0, 0, 0, GLASS, 1.15, 1, 14); b.pop(); } }, eyes), pupils = part(head, [0, 0, 0], b => { for (const s of [1, -1]) { b.push(s * 0.19, 0.03, 0.53, s * 0.22, [1, 1, 0.3]); b.ball(0x3a1a50, 0.068, 0, 0, 0, 0, 0, 1.1, 10); b.ball(0xffffff, 0.022, 0.02, 0.03, 0.05, 0, 0.8, 1, 6); b.pop(); } }, mat), lids = part(head, [0, 0.04, 0], b => { for (const s of [1, -1]) { b.push(s * 0.2, 0, 0.5, s * 0.22, [1, 1, 0.32]); b.ball(mixed(SKIN, 0xc87ab0, 0.35), 0.172, 0, 0, 0, 0, 0.14, 1, 14); b.rope(0x6a3a6a, [[-0.13, -0.05, 0.36], [0, -0.09, 0.47], [0.13, -0.05, 0.36]], 0.018, 6, 5); b.pop(); } }, mat);
  // The trumpet, held at her ear by an arm of its own.
  const horn = new THREE.Group(); horn.position.set(0.5, -0.02, 0.1); head.add(horn);
  part(horn, [0, 0, 0], b => { b.push(0, 0, 0, 0, 1, 0, -Math.PI / 2); b.rope(BRASSY, [[0, 0, 0], [0, 0.35, 0.02], [0.03, 0.8, 0]], t => 0.045 + 0.05 * t, 8, 12, BRASS, 0.2); b.turn(BRASSY, [[0.095, 0.78], [0.12, 0.95], [0.19, 1.1], [0.33, 1.23], [0.52, 1.31], [0.55, 1.33], [0.5, 1.32], [0.3, 1.22], [0.15, 1.05], [0.08, 0.85]], 0.03, 0, 0, 22, BRASS, 0.22); b.turn(0xff6a9a, [[0.1, 0.5], [0.13, 0.52], [0.13, 0.58], [0.1, 0.6]], 0.02, 0, 0, 12, 0, 0.2); b.pop(); b.ball(SKIN, 0.135, 0.42, -0.09, 0.05, 0, 0.14, 0.9, 10); for (const k of [0, 1, 2]) b.ball(SKIN, 0.05, 0.35 + k * 0.075, 0.03, 0.12, 0, 0.14, 0.9, 7); b.rope(GOWN, [[0.42, -0.14, 0], [0.3, -0.5, -0.02], [-0.1, -0.72, -0.05]], t => 0.12 + 0.07 * t, 8, 10, LINEN, 0.14); });
  // The arm that throws.
  const arm = new THREE.Group(); arm.position.set(-0.3, 0.86, 0.18); body.add(arm); part(arm, [0, 0, 0], b => { b.rope(GOWN, [[0, 0, 0], [-0.32, 0.12, 0.18], [-0.62, 0.34, 0.26]], t => 0.16 + 0.07 * t, 8, 10, LINEN, 0.14); b.skin((u, v) => { const a = u * Math.PI * 2; return [-0.62 - 0.07 * v + 0.1 * Math.sin(a), 0.34 + 0.05 * v + Math.sin(a) * (0.22 + 0.05 * Math.sin(a * 9) * v), 0.26 + Math.cos(a) * (0.22 + 0.05 * Math.sin(a * 9) * v)]; }, 36, 1, 0xffffff, LINEN, 0.14, true); b.ball(SKIN, 0.15, -0.82, 0.46, 0.3, 0, 0.14, 1, 10); for (const k of [-1, 0, 1]) b.ball(SKIN, 0.055, -0.94, 0.52 + k * 0.07, 0.32, 0, 0.14, 1, 7); });
  // Sheets, knotted together, by which she lets herself down where the sea lies too high for throwing.
  const ropes = part(group, [0, 0, 0], b => { for (const X of [2.5, -2.5]) for (let i = 0; i < 9; i++) { const y = -i * 1.3; b.rope(i % 3 === 1 ? 0xffb0d0 : i % 3 ? 0xa8c0ff : 0xffffff, [[X, y, 0], [X + 0.05 * (i & 1 ? 1 : -1), y - 0.65, 0.03], [X, y - 1.3, 0]], t => 0.07 + 0.11 * Math.sin(t * Math.PI), 6, 7, LINEN, 0.12); b.ball(i % 3 ? 0xffb0d0 : 0xa8c0ff, 0.15, X, y - 1.3, 0, LINEN, 0.12, 0.8, 9); } });
  let turn = 0, shut = 0, blink = 2, nod = 0;
  return {
    group, ropes,
    pose(p: AuntPose) {
      const ease = (k: number) => 1 - Math.exp(-k * p.dt); group.rotation.z = p.turn; turn += (p.hears - turn) * ease(9); blink -= p.dt; if (blink < 0) blink = 2.4 + 2 * Math.abs(Math.sin(p.time * 7)); const wink = blink < 0.14 ? 1 : 0; shut += (Math.max(p.sleep, wink) - shut) * ease(wink ? 40 : p.sleep ? 2.2 : 24); nod += (p.sleep - nod) * ease(1.6);
      const breath = Math.sin(p.time * (1.5 - 0.6 * nod)) * (0.4 + 0.6 * nod); body.rotation.z = -0.1 - 0.5 * nod + 0.05 * Math.sin(p.time * 0.6) * (1 - nod) + 0.3 * p.throws; body.rotation.x = 0.06 * p.keen; body.scale.y = 1 + 0.02 * breath;
      head.rotation.set(0.12 * p.keen, 0.55 * p.look * (1 - nod), (-0.35 * nod + 0.16 * p.look * (1 - nod)) - 0.06 * Math.sin(p.time * 0.9) * (1 - nod)); horn.rotation.z = clamp(turn, -1.2, 1.5) * (1 - nod) - 0.9 * nod; horn.rotation.y = -0.45 + 0.3 * nod; horn.scale.setScalar(1 + 0.08 * p.keen * Math.sin(p.time * 26));
      arm.rotation.z = 0.35 - 1.7 * p.throws + 0.1 * Math.sin(p.time * 1.3) * (1 - nod) + 0.9 * nod; eyes.shine.value = 1 - 0.95 * shut; lens.visible = shut < 0.6; pupils.visible = shut < 0.5; pupils.position.set(0.05 * p.look, -0.02, 0); lids.visible = shut > 0.35; lids.scale.y = clamp(shut * 1.15, 0.1, 1);
    },
  };
}
/** A pillow, plump, with an ear at each corner: `w` long, `h` high, `d` thick, its middle at the origin, its face towards us. `cord`: the colour of the piping, and of what is stitched on it. */
export function cushion(b: Build, col: number, w: number, h: number, d: number, glow = 0, cord = -1, n = 18, stitched = false) {
  const f = (u: number, v: number, side: number): P3 => {
    const x = u * 2 - 1, y = v * 2 - 1, ear = Math.pow(Math.abs(x * y), 4), X = x * (1 - 0.075 * (1 - y * y) + 0.05 * ear), Y = y * (1 - 0.085 * (1 - x * x) + 0.08 * ear), fat = Math.pow(Math.max(0, (1 - Math.pow(Math.abs(x), 3)) * (1 - Math.pow(Math.abs(y), 3))), 0.5), fold = 0.07 * Math.sin(Math.atan2(y, x) * 11 + 1) * (1 - fat) * fat * 4;
    return [(X * w) / 2, (Y * h) / 2, side * (d / 2) * (fat + fold * 0.6)];
  };
  b.skin((u, v) => f(u, v, 1), n, Math.round(n * 0.7), col, LINEN, glow); b.skin((u, v) => f(1 - u, v, -1), n, Math.round(n * 0.6), col, LINEN, glow);
  if (cord < 0) return; for (const s of [0, 1]) { b.rope(cord, Array.from({ length: 9 }, (_, i) => f(i / 8, s, 1)), 0.04, 12, 5, 0, 0.25); b.rope(cord, Array.from({ length: 9 }, (_, i) => f(s, i / 8, 1)), 0.04, 10, 5, 0, 0.25); }
  // A shut eye, as somebody stitches it who would like to have one.
  if (stitched) { const on = (X: number, Y: number): P3 => { const q = f(0.5 + X / w, 0.5 + Y / h, 1); return [q[0], q[1], q[2] + 0.015]; }, lid = (a: number): [number, number] => [Math.cos(a) * 0.4, 0.16 + Math.sin(a) * 0.3]; b.rope(cord, Array.from({ length: 7 }, (_, i) => on(...lid(Math.PI * (1.08 + (0.84 * i) / 6)))), 0.032, 10, 5, 0, 0.25); for (const a of [1.2, 1.36, 1.5, 1.64, 1.8]) { const [X, Y] = lid(Math.PI * a); b.rope(cord, [on(X, Y), on(X * 1.3, Y - 0.14)], 0.026, 1, 4, 0, 0.25); } }
}
