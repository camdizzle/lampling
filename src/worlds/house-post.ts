/** A of World 4, The Doorpost: he stands on a doorstep, and the post beside him goes up out of sight. A child was measured here, every day for a week. Pegs with what the child had in its pockets are the way up; at each peg a pencil line lights up. The rule is in sim-marks.ts. */
import * as THREE from 'three';
import { POST_AT } from '../levels/houses-four';
import { extras } from './house-kit';
import { EARTH, LEAF, PAINT, door, flower, garden, leafy, material, scenery, stem } from './house-four-kit';
import { C, CLOTH, GRAIN_X, GRAIN_Y, Lamps, PLAIN, Stuff, clamp01, ease, painting, rbox, sheet, spring, taper, type V3 } from './house-two-kit';

export const createScenery = scenery;
const lamps = new Lamps(3), Z = -0.75, HIGH = 15.5, DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
/** The door frame, the wall beside it, the step, and the door that stands open into the garden. */
function frame(s: Stuff) {
  s.add(rbox(7, -0.6, Z - 0.35, 2.1, HIGH + 1, 0.7, 0.08), 0xe6d8b6, PLAIN); for (const x of [6.02, 7.98]) s.add(taper([[x, 0.4, Z + 0.02], [x, HIGH, Z + 0.02]], () => 0.07, 2, 8), 0xe0cfa8, PAINT);
  s.add(rbox(7, -0.02, Z - 0.25, 2.5, 0.75, 0.75, 0.06), 0xeadcb8, PAINT);
  // The wall on the left: boards, one over the other.
  for (let i = 0; i < 17; i++) s.add(rbox(1.2, -0.4 + i * 1.0, Z - 0.55 + 0.02 * (i % 2), 9.6, 1.06, 0.18, 0.05), [0x7fa06a, 0x88aa70, 0x769862][i % 3], PAINT); s.add(rbox(2.4, -0.02, Z - 0.3, 6.8, 0.55, 0.3, 0.05), 0xf2e6c8, PAINT);
  // The step, worn in the middle, and moss in its joints.
  s.add(sheet(40, 10, (u, v) => { const x = -4 + 22 * u, z = Z - 4.5 + (6.4 - Z) * v; return [x, z > 1.2 ? -Math.pow(z - 1.2, 1.6) * 0.5 - 0.01 : -0.01 - 0.03 * Math.exp(-Math.pow((x - 9.4) / 2, 2)) * (z < -0.8 ? 1 : 0), z]; }), (x, _y, z, c) => { c.set(0xb9a486).lerp(C(0x8a7458), 0.5 + 0.5 * Math.sin(x * 0.7 + z)); }, EARTH);
  s.add(rbox(7, -5, 0.6, 24, 4.98, 2.2, 0.2), 0x9a866a, EARTH); for (let i = 0; i < 26; i++) { const x = -1 + i * 0.62 + 0.2 * Math.sin(i * 7); s.add(new THREE.SphereGeometry(0.16 + 0.08 * Math.sin(i * 3), 9, 6).scale(1.5, 0.6, 0.8).translate(x, 0, Z + 0.35 + 0.05 * Math.sin(i * 5)), i % 3 ? 0x7a9a34 : 0xa8bc4a, LEAF); }
  // The door itself, half open, on the right.
  s.within(13.7, 0, Z - 0.3, () => { for (let i = 0; i < 4; i++) s.add(rbox(-0.52 - i * 1.02, 0.12, 0, 1.0, HIGH, 0.2, 0.05), [0x3f6fa8, 0x3a68a0, 0x4676b0, 0x3f6fa8][i], PAINT); for (const y of [2.2, 7.2, 12.2]) { s.add(rbox(-2, y, 0.14, 4.0, 0.62, 0.14, 0.04), 0x365f94, PAINT); s.add(taper([[-0.1, y + 0.3, 0.26], [-2.6, y + 0.3, 0.26]], u => 0.14 * (1 - 0.6 * u), 10, 8), 0x3a3230, PLAIN, -0.6); } }, 0.92);
}
/** What he climbs on: a short board on a bent nail each, with a treasure at its far end. */
function pegs(s: Stuff) {
  POST_AT.forEach(([a, b, y], i) => {
    const e = i % 2 ? -1 : 1, far = e > 0 ? b - 0.38 : a + 0.38, near = e > 0 ? a : b; s.add(rbox((a + b) / 2, y - 0.2, -0.1, b - a, 0.2, 1.25, 0.05), [0xc98a4a, 0xb87a3e, 0xd69a58][i % 3], GRAIN_X); s.add(taper([[7 + e * 0.7, y - 0.95, Z], [near + e * 0.5, y - 0.85, Z + 0.25], [near + e * 1.2, y - 0.2, -0.2]], () => 0.065, 18, 7), 0x5a4a44, PLAIN, -0.6); s.add(rbox((7 + e * 0.9 + near) / 2, y - 0.17, -0.35, Math.abs(near - 7) - 0.5, 0.13, 0.4, 0.03), 0x9a6232, GRAIN_X);
    s.within(far, y, -0.36, () => {
      if (i === 0) { s.add(new THREE.SphereGeometry(0.24, 18, 12).translate(0, 0.24, 0), 0x3f9ad0, PLAIN, 0.12); s.add(taper([[-0.1, 0.1, 0.18], [0, 0.26, 0.22], [0.12, 0.38, 0.14]], () => 0.035, 10, 5), 0xfff0c0, PLAIN, 0.5); }
      else if (i === 1) { for (let k = 0; k < 46; k++) { const t = k / 46, r = 0.05 + 0.2 * t, g = t * 15; s.add(new THREE.SphereGeometry(0.035 + 0.085 * t, 7, 5).translate(Math.cos(g) * r, 0.3 + Math.sin(g) * r, 0.1 * (1 - t)), C(0xf0c890).lerp(C(0xa85a3a), 0.5 + 0.5 * Math.sin(t * 46)).getHex()); } }
      else if (i === 2) { s.add(new THREE.CylinderGeometry(0.15, 0.2, 0.36, 18, 1, true).translate(0, 0.18, 0), 0xd8dce8, PLAIN, -0.9); s.add(new THREE.SphereGeometry(0.15, 16, 6, 0, 6.3, 0, 1.6).scale(1, 0.4, 1).translate(0, 0.36, 0), 0xd8dce8, PLAIN, -0.9); }
      else if (i === 3) { s.add(new THREE.SphereGeometry(0.2, 14, 10).scale(1, 1.25, 1).translate(0, 0.24, 0), 0xc98a3a, GRAIN_Y); s.add(new THREE.SphereGeometry(0.23, 14, 6, 0, 6.3, 0, 1.5).scale(1, 0.75, 1).translate(0, 0.36, 0), 0x7a4a24, EARTH); s.add(taper([[0, 0.5, 0], [0.05, 0.62, 0]], () => 0.03, 4, 5), 0x7a4a24); }
      else if (i === 4) { s.add(new THREE.TorusGeometry(0.17, 0.045, 8, 20).translate(0, 0.52, 0), 0xe8b04a, PLAIN, -0.85); s.add(rbox(0, 0.02, 0, 0.08, 0.36, 0.07, 0.02), 0xe8b04a, PLAIN, -0.85); for (const y2 of [0.04, 0.16]) s.add(rbox(0.09, y2, 0, 0.13, 0.06, 0.06, 0.02), 0xe8b04a, PLAIN, -0.85); }
      else if (i === 5) { s.add(new THREE.CylinderGeometry(0.28, 0.28, 0.09, 22).rotateX(Math.PI / 2 - 0.25).translate(0, 0.27, 0), 0xe0483a, PLAIN, 0.04); for (const [x, q] of [[-0.08, 0.2], [0.08, 0.2], [-0.08, 0.35], [0.08, 0.35]]) s.add(new THREE.SphereGeometry(0.035, 7, 5).translate(x, q, 0.07), 0x5a1410); }
      else { s.add(new THREE.CylinderGeometry(0.17, 0.12, 0.34, 14).translate(0, 0.17, 0), 0xc8653a, EARTH); stem(s, [[0, 0.3, 0], [0.03, 0.7, 0], [0, 1.0, 0.05]], 0.03); leafy(s, 0, 0.35, 0, [0.35, 0.22, 0], 0.09); s.within(0, 1.05, 0.08, () => flower(s, 0.26, 12, 0xffffff, 0xffc22a)); }
    });
  });
}
/** Plants that look round the frame. */
function green(s: Stuff) { for (const [x, h, z, c, r] of [[11.6, 3.4, -2.2, 0xf0442c, 0.62], [12.7, 5.2, -2.6, 0xffffff, 0.75], [10.3, 2.3, -2.4, 0xffc83a, 0.5], [11.2, 7.6, -3.0, 0xf2a0b8, 0.85]] as const) { stem(s, [[x + 0.3, -0.4, z], [x - 0.12, h * 0.5, z], [x, h, z]], 0.09); leafy(s, x + 0.1, h * 0.25, z, [1.1, 0.7, 0.1], 0.24); leafy(s, x, h * 0.45, z, [-1.0, 0.7, 0.1], 0.22); s.within(x, h, z + 0.12, () => flower(s, r, 13, c, c === 0xffc83a ? 0x9a4a14 : 0xffb82a), 0, 1, 0, -0.1); } }

/** The writing: a line for every day, each with its own strip of light. They shine in the order he reaches them. */
function lines() {
  const W = 512, H = 136, rows = 8, tex = painting(W, H * rows, g => { g.clearRect(0, 0, W, H * rows); for (let i = 0; i < rows; i++) { const y = H * i; g.strokeStyle = g.fillStyle = '#3a2c3c'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(14, y + 118); for (let x = 60; x < W - 20; x += 40) g.lineTo(x, y + 118 + 4 * Math.sin(x * 0.03 + i * 2)); g.stroke(); g.font = `92px Salsa, Georgia, serif`; g.textBaseline = 'alphabetic'; g.fillText(i < 7 ? DAYS[i] : 'you, today', 36, y + 88); } });
  const P: number[] = [], T: number[] = [], A: number[] = [], I: number[] = []; for (let i = 0; i < rows; i++) { const y = i < 7 ? POST_AT[i][2] : 1.02, x0 = 6.1, w = i < 7 ? 1.84 : 1.4, h = w * (H / W), n = P.length / 3; for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { P.push(x0 + u * w, y - h * 0.19 + v * h + (i < 7 ? 0.35 : 0), Z + 0.035); T.push(u, 1 - (i + 1 - v) / rows); A.push(i); } I.push(n, n + 1, n + 2, n, n + 2, n + 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); g.setAttribute('aI', new THREE.Float32BufferAttribute(A, 1)); g.setIndex(I); const u = { uMap: { value: tex }, uN: { value: 0 }, uSince: { value: 9 }, uOwn: { value: 0 } };
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: u, vertexShader: 'attribute float aI; varying float vI; varying vec2 vU; varying float vX; void main(){ vI = aI; vU = uv; vX = uv.x; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying float vI; varying vec2 vU; varying float vX; uniform sampler2D uMap; uniform float uN, uSince, uOwn; void main(){ float a = texture2D(uMap, vU).a, i = floor(vI + 0.5), own = step(6.5, i), on = mix(step(i + 0.5, uN), 1.0, own), run = own > 0.5 ? clamp(uOwn * 1.1, 0.0, 1.0) : (i > uN - 1.5 ? clamp(uSince * 3.0, 0.0, 1.0) : 1.0); float lit = on * step(vX, run); if (own > 0.5) a *= step(vX, run) * step(0.001, uOwn); vec3 c = mix(vec3(0.16, 0.12, 0.18), vec3(0.80, 0.07, 0.01), lit); gl_FragColor = vec4(c, a * mix(0.6, 1.0, lit)); if (gl_FragColor.a < 0.01) discard;\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` })); m.renderOrder = 2; return { mesh: m, u };
}
/** The pencil, longer than he is. */
function pencil(mat: THREE.Material) { const s = new Stuff(); s.add(new THREE.CylinderGeometry(0.13, 0.13, 2.4, 6).translate(0, 1.75, 0), 0xe0483a, PLAIN); s.add(new THREE.CylinderGeometry(0.13, 0.035, 0.42, 12).translate(0, 0.34, 0), 0xf0cf9a, GRAIN_Y); s.add(new THREE.CylinderGeometry(0.035, 0.004, 0.13, 8).translate(0, 0.065, 0), 0x2a2030); s.add(new THREE.CylinderGeometry(0.14, 0.14, 0.2, 12).translate(0, 3.0, 0), 0xe8b04a, PLAIN, -0.85); s.add(new THREE.SphereGeometry(0.135, 12, 8).translate(0, 3.12, 0), 0xf2a0b8, CLOTH); return s.mesh(mat); }

export function createExtras() {
  const group = new THREE.Group(), mat = material(lamps, 'post'), s = new Stuff(), p = new Stuff(); frame(s); green(s); pegs(p); const way = door(mat, -0.85), text = lines(), pen = pencil(mat); group.add(garden(24, 34, 14, 9, Z - 6), s.mesh(mat), p.mesh(mat), way.group, text.mesh, pen);
  const warm = C(0xffa040), sun = C(0xffe08a), REST: V3 = [5.2, 0.02, -0.42]; return extras(group, (st, f) => {
    const q = st.house!.post!, h = st.house!; text.u.uN.value = q.n; text.u.uSince.value = q.since; text.u.uOwn.value = q.own; way.update(h.gift > 0 ? clamp01(h.gift * 1.6) : 0, h.push);
    // It leans by the post until it is wanted; then it comes and writes his line.
    const go = q.own ? ease(q.own / 0.35) * (1 - ease((q.own - 1.3) / 0.8)) : 0, run = clamp01(q.own * 1.1), nod = q.top && !q.own ? 0.06 * Math.sin(f.time * 9) * spring(q.top) : 0;
    pen.position.set(REST[0] + (6.1 + 1.4 * run - REST[0]) * go, REST[1] + (1.05 - REST[1]) * go + 0.03 * Math.sin(f.time * 50) * go * (run < 1 ? 1 : 0), REST[2] + (Z + 0.06 - REST[2]) * go); pen.rotation.set(0.5 * go - 0.14 * (1 - go), 0, -0.18 * (1 - go) - 0.35 * go + nod);
    const last = q.n ? POST_AT[q.n - 1][2] : 0; lamps.set(0, 7, last + 0.6, 0.2, q.n ? 0.5 + 1.5 * Math.exp(-q.since * 2) : 0, warm); lamps.set(1, 7, 1.2, 0.5, q.top ? (q.own ? 1.2 : 0.7 + 0.4 * Math.sin(f.time * 4)) : 0, warm); lamps.set(2, 12, 3 + Math.max(0, st.y), -1, 2.2, sun);
  });
}

