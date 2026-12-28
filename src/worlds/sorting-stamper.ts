/** The Stamper: a heavy, solemn brass postmark on two feet. Its hat is a cushion on a spring, in the colours of the drum-blossoms because it does the same; its mouth is a letter slot; its sides are studded iron. Model front is +z. */
import * as THREE from 'three';
import { U, lathe, merge, paint, tube } from '../art';
import { at, damp, mesh, rimmed } from '../actors-kit';
import type { Frame } from '../contracts';
import { level } from '../level';
import { STAMPER, toppled, type GameEvent, type State } from '../sim';
import { TAIL, fixed, inst, quad } from './sorting-air';

const TAU = Math.PI * 2, BRASS = 0xc07f2a, DEEP = 0x7d4a1e, IRON = 0x3d3a5c, CREAM = 0xfff0d2;
/** paint() plus how much of it is metal. */
const pm = (g: THREE.BufferGeometry, c: Parameters<typeof paint>[1], metal = 1) => { const n = paint(g, c); n.setAttribute('aM', new THREE.BufferAttribute(new Float32Array(n.attributes.position.count).fill(metal), 1)); return n; };
function brassMat() {
  const m = rimmed(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62 }), { rim: 0x34567c, power: 3.0, edge: 0.5, fill: 0.13 }), prev = m.onBeforeCompile, key = m.customProgramCacheKey();
  m.onBeforeCompile = (sh, r) => { prev.call(m, sh, r); sh.vertexShader = sh.vertexShader.replace('void main() {', 'attribute float aM; varying float vM;\nvoid main() { vM = aM;'); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vM;').replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor = 0.5 * vM; roughnessFactor = mix(0.8, 0.52, vM);'); };
  m.customProgramCacheKey = () => 'stamper' + key; return m;
}
const HIP = 0.6, SEAT = 0.68, HAT = 1.02;
function bodyGeo() {
  const out: THREE.BufferGeometry[] = [], prof: [number, number][] = [[0.001, 0.13], [0.42, 0.13], [0.585, 0.17], [0.62, 0.225], [0.62, 0.315], [0.575, 0.35], [0.52, 0.37], [0.485, 0.44], [0.47, 0.52], [0.485, 0.595], [0.525, 0.615], [0.53, 0.65], [0.49, 0.675], [0.36, 0.7], [0.2, 0.71], [0.001, 0.715]];
  out.push(pm(lathe(prof, 34), (_x, y, _z, c) => { c.set(y < 0.36 && y > 0.15 ? IRON : y > 0.6 && y < 0.66 ? 0xd29a3c : y > 0.66 ? DEEP : BRASS); }));
  for (let i = 0; i < 16; i++) { const a = ((i + 0.5) / 16) * TAU; out.push(pm(at(new THREE.ConeGeometry(0.052, 0.07, 6).rotateX(Math.PI / 2), Math.sin(a) * 0.625, 0.27, Math.cos(a) * 0.625, 1, 1, 1, 0, a), 0xf0c878)); }
  // Face: heavy brows, tired eyes.
  for (const s of [-1, 1]) { out.push(pm(at(new THREE.SphereGeometry(1, 18, 12), s * 0.165, 0.525, 0.44, 0.118, 0.112, 0.07, 0, s * 0.33), CREAM, 0), pm(at(new THREE.SphereGeometry(1, 12, 9), s * 0.15, 0.505, 0.502, 0.05, 0.056, 0.02, 0, s * 0.33), 0x241a38, 0)); out.push(pm(at(new THREE.SphereGeometry(1, 6, 5), s * 0.15 + 0.018, 0.526, 0.523, 0.015, 0.015, 0.008), 0xffffff, 0)); }
  // His mouth: a brass letter slot, with somebody's letter still in it.
  const slot = (a: number, y: number, r: number): [number, number, number] => [Math.sin(a) * r, y, Math.cos(a) * r], ring: [number, number, number][] = []; for (let i = 0; i <= 8; i++) ring.push(slot(-0.42 + i * 0.105, 0.462 - 0.012 * Math.sin((i / 8) * Math.PI), 0.505)); for (let i = 0; i <= 8; i++) ring.push(slot(0.42 - i * 0.105, 0.378, 0.52)); ring.push(ring[0]);
  out.push(pm(tube(ring, 0.021, 60, 7), 0xf0b85a)); out.push(pm(at(new THREE.SphereGeometry(1, 16, 8), 0, 0.42, 0.44, 0.2, 0.038, 0.09), 0x1c1230, 0));
  const letter = (w: number, h: number, d: number, x: number, y: number, z: number, c: number) => out.push(pm(new THREE.BoxGeometry(w, h, d).translate(x, y, z).rotateX(0.5).rotateY(0.12).translate(0.03, 0.415, 0.5), c, 0)); letter(0.25, 0.016, 0.2, 0, 0, 0.07, 0xfff3dc); letter(0.05, 0.02, 0.05, 0, 0.004, 0.12, 0xe8a13c); for (const k of [-1, 1]) { out.push(pm(new THREE.BoxGeometry(0.15, 0.006, 0.01).rotateY(k * 0.72).translate(k * 0.063, 0.011, 0.115).rotateX(0.5).rotateY(0.12).translate(0.03, 0.415, 0.5), 0xc9a883, 0)); }
  // A round plate on his back, and a chain of office.
  out.push(pm(at(new THREE.CylinderGeometry(0.2, 0.2, 0.05, 20).rotateX(Math.PI / 2), 0, 0.55, -0.48), 0xe9b456)); return merge(out.map(g => (g.index ? g.toNonIndexed() : g)));
}
/** Upper lids, hinged at the brow. At rest they already hang half down. */
const lidGeo = () => merge([-1, 1].flatMap(s => [pm(at(new THREE.SphereGeometry(1, 16, 8, 0, TAU, 0, Math.PI / 2), s * 0.165, 0, 0, 0.13, 0.125, 0.085, 0, s * 0.33), 0xb87c30), pm(at(new THREE.CapsuleGeometry(0.02, 0.2, 3, 8).rotateZ(Math.PI / 2), s * 0.165, 0.004, 0.072, 1, 1, 1, 0, s * 0.33, s * 0.1), 0x4a2a3c, 0)]).map(g => (g.index ? g.toNonIndexed() : g)));
/** Foot at y 0, top at y 1. */
function coilGeo() { const P: [number, number, number][] = [], n = 3.1, N = 52; for (let i = 0; i <= N; i++) { const u = i / N, a = u * n * TAU; P.push([Math.cos(a) * 0.27, u, Math.sin(a) * 0.27]); } return pm(tube(P, 0.05, 96, 7), 0x8a90a6, 0.9); }
/** The hat: top exactly 0.18 above its foot. */
function hatGeo() {
  const g = lathe([[0.001, 0], [0.36, 0], [0.455, 0.025], [0.49, 0.075], [0.48, 0.125], [0.42, 0.163], [0.25, 0.18], [0.07, 0.172], [0.001, 0.168]], 34), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), r = Math.hypot(x, z), a = Math.atan2(z, x), k = 1 - 0.045 * Math.pow(Math.abs(Math.cos(a * 4)), 8) * Math.min(1, r * 3); p.setXYZ(i, x * k, y, z * k); } g.computeVertexNormals(); const out = [pm(g, (x, y, z, c) => { const r = Math.hypot(x, z); c.set(0xffcf96).lerp(new THREE.Color(0xf4694f), Math.min(1, Math.max(0, r * 2.9 - 0.25))); if (y < 0.1) c.set(0xe8566a); if (r < 0.09 && y > 0.12) c.set(0xf2496f); }, 0)];
  out.push(pm(at(new THREE.TorusGeometry(0.474, 0.026, 6, 34).rotateX(Math.PI / 2), 0, 0.045, 0), 0xe8b45c, 0)); out.push(pm(at(new THREE.CylinderGeometry(0.33, 0.36, 0.05, 22), 0, -0.02, 0), BRASS)); out.push(pm(at(new THREE.SphereGeometry(0.06, 10, 6), 0, 0.158, 0, 1, 0.36, 1), 0xf4c45e)); return merge(out.map(q => (q.index ? q.toNonIndexed() : q)));
}
const footGeo = () => merge([pm(lathe([[0.001, 0], [0.2, 0], [0.215, 0.03], [0.205, 0.07], [0.001, 0.07]], 18), 0x7a2438, 0), pm(at(lathe([[0.19, 0], [0.2, 0.05], [0.15, 0.12], [0.075, 0.15], [0.07, 0.24], [0.001, 0.24]], 16), 0, 0.068, 0), BRASS)].map(g => (g.index ? g.toNonIndexed() : g)));

const MARKS = 56;
/** Little round postmarks left on the floor, each a ring of flowers in violet ink that dries and fades. */
function postmarks() {
  const g = quad(), P = inst(g, 'aP', new Float32Array(MARKS * 4).fill(-99), 4), m = fixed(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uTime: U.uTime, uLife: U.uLife, uDawn: U.uDawn }, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    vertexShader: `attribute vec4 aP; varying vec2 vU; varying float vA; uniform float uTime; void main(){ vU = position.xy; float t = uTime - aP.w; vA = smoothstep(9.0, 5.0, t) * step(0.0, t); float a = fract(aP.x * 3.7) - 0.5, r = 0.21; vec2 q = mat2(cos(a), sin(a), -sin(a), cos(a)) * position.xy * r; gl_Position = vA <= 0.0 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * viewMatrix * vec4(aP.x + q.x, aP.y + 0.014, aP.z - q.y, 1.0); }`,
    fragmentShader: `varying vec2 vU; varying float vA; void main(){ float r = length(vU), an = atan(vU.y, vU.x), e = fwidth(r) * 1.2 + 0.01; float k = smoothstep(0.085 + e, 0.085 - e, abs(r - 0.86)); k = max(k, smoothstep(0.045 + e, 0.045 - e, abs(r - 0.66))); k = max(k, smoothstep(e, -e, r - 0.40 * (0.62 + 0.38 * abs(cos(an * 3.0))))); k *= 1.0 - smoothstep(e, -e, r - 0.12); k *= 0.75 + 0.25 * sin(vU.x * 23.0 + sin(vU.y * 17.0) * 2.0); gl_FragColor = vec4(mix(vec3(0.16, 0.03, 0.22), vec3(0.30, 0.04, 0.16), 0.5), k * vA * 0.85); ${TAIL} }` }), 2);
  let n = 0; return { mesh: m, add(x: number, y: number, z: number) { P.setXYZW(n, x, y, z, U.uTime.value); n = (n + 1) % MARKS; P.needsUpdate = true; }, clear() { (P.array as Float32Array).fill(-99); P.needsUpdate = true; } };
}

interface Folk { i: number; g: THREE.Group; hip: THREE.Group; hat: THREE.Mesh; coil: THREE.Mesh; lids: THREE.Mesh; feet: THREE.Mesh[]; ph: number; px: number; turn: number; tilt: number; tv: number; sq: number; sv: number; open: number; hop: number; side: number }
export function createStampers() {
  const group = new THREE.Group(), mat = brassMat(), gs = { body: bodyGeo(), lid: lidGeo(), coil: coilGeo(), hat: hatGeo(), foot: footGeo() }, marks = postmarks(); group.add(marks.mesh);
  const folk: Folk[] = level.spawns.flatMap((sp, i) => { if (sp.kind !== 'stamper') return []; const g = new THREE.Group(), hip = new THREE.Group(), body = mesh(gs.body, mat), coil = mesh(gs.coil, mat, false), hat = mesh(gs.hat, mat), lids = mesh(gs.lid, mat, false), feet = [mesh(gs.foot, mat), mesh(gs.foot, mat)]; for (const m of [body, coil, hat, lids, ...feet]) hip.add(m); g.add(hip); group.add(g); return [{ i, g, hip, hat, coil, lids, feet, ph: 0, px: sp.x, turn: 0, tilt: 0, tv: 0, sq: 0, sv: 0, open: 0.5, hop: 0, side: 1 }]; });
  return {
    group,
    update(s: State, f: Frame) {
      const dt = Math.min(f.dt, 0.05);
      for (const k of folk) {
        const e = s.enemies[k.i], sp = level.spawns[k.i], d = toppled(e), near = Math.abs(e.x - f.hx) < 26; k.g.visible = near; if (!near) { k.px = e.x; continue; }
        const move = e.x - k.px; k.px = e.x; const dozing = !!sp.roams && !e.roam, walking = !d && !dozing && Math.abs(move) > 1e-5 && Math.abs(move) < 1;
        // Steps go by the ground he covers, so that no foot slides.
        const was = Math.sin(k.ph); if (walking) k.ph += Math.abs(move) * 6.4; const now = Math.sin(k.ph), step = walking || d === 0 ? 1 : 0;
        if (walking && Math.sign(was) !== Math.sign(now)) { const foot = was > 0 ? 1 : -1; marks.add(e.x + foot * 0.2 * Math.cos(k.turn), e.y, 0.12 - foot * 0.2 * Math.sin(k.turn)); k.sv -= 1.1; }
        const lift = dozing || d ? 0 : now; k.feet[0].position.set(-0.24, step * Math.max(0, -lift) * 0.17, 0.05); k.feet[1].position.set(0.24, step * Math.max(0, lift) * 0.17, 0.05);
        if (d) for (let j = 0; j < 2; j++) k.feet[j].position.y = 0.02 - 0.05 * Math.sin(f.time * 9 + j * 3) * (d > 1 ? 1.4 : 0.7);
        // Lying down, up again: a stiff spring that rocks before it rises.
        if (d) k.side = -Math.sign(e.vx || 1); const to = d ? k.side * (1.5 - (d > 1 ? 0.42 * Math.abs(Math.sin((e.down! - STAMPER.lies) * 10)) * (d - 1 + 0.3) : 0)) : 0; for (let n = 0; n < 3; n++) { const h = dt / 3; k.tv += ((to - k.tilt) * 190 - k.tv * 15) * h; k.tilt += k.tv * h; } if (d && Math.abs(k.tilt) > 1.58) { k.tilt = Math.sign(k.tilt) * 1.58; k.tv *= -0.35; }
        for (let n = 0; n < 4; n++) { const h = dt / 4; k.sv += (-k.sq * 420 - k.sv * 9.5) * h; k.sq += k.sv * h; } k.hop = Math.max(0, k.hop - dt * 3.2); const jump = Math.sin(k.hop * Math.PI) * 0.16;
        k.turn = damp(k.turn, d || dozing ? 0 : Math.sign(e.vx || 1) * 0.62, 7, dt);
        const roll = walking ? 0.07 * now : 0; k.g.position.set(e.x, e.y + HIP + jump, 0); k.g.rotation.z = k.tilt; k.hip.position.y = -HIP; k.hip.rotation.set(0, k.turn, roll * (d ? 0 : 1));
        const breath = dozing ? 0.018 * Math.sin(f.time * 1.9 + k.i) : 0, up = Math.max(-0.17, Math.min(0.42, k.sq)) + breath, stand = up; k.hat.position.y = HAT + stand; k.hat.scale.set(1 - stand * 0.35, 1 + stand * 0.5, 1 - stand * 0.35); k.coil.position.y = SEAT; k.coil.scale.set(1, Math.max(0.06, HAT - SEAT + stand - 0.02), 1); k.hat.rotation.z = -roll * 0.8;
        const blink = !dozing && !d && (f.time * 0.37 + k.i * 0.31) % 1 < 0.035; k.open = damp(k.open, dozing || blink ? 0 : d ? 1.15 : 0.62, dozing ? 6 : 22, dt); k.lids.position.set(0, 0.49 + 0.075 * k.open, 0.44); k.lids.scale.y = 1.02 - 0.45 * k.open; k.lids.rotation.x = 0.5 - 0.5 * Math.min(1, k.open);
      }
    },
    onEvent(e: GameEvent) { const k = folk.find(q => q.i === e.i); if (!k) return; if (e.type === 'spring') { k.sq = -0.17; k.sv = 9; } if (e.type === 'stir') { k.hop = 1; k.open = 1.3; k.sv = 3; } if (e.type === 'topple') { k.sv = 5; } if (e.type === 'upright') { k.sv = -4; for (const o of [-0.24, 0.24]) marks.add(e.x + o, e.y, 0.1); } },
    reset() { marks.clear(); for (const k of folk) Object.assign(k, { ph: 0, px: level.spawns[k.i].x, turn: 0, tilt: 0, tv: 0, sq: 0, sv: 0, open: 0, hop: 0 }); },
  };
}
