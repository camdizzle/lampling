/** The House with Too Many Front Doors: the doors one can use. They stand a little turned, so that one sees from both sides whether they are open and what light lies under them. The light comes from the rule itself (`lightOf`): honey lies still, rose moves like the sea and drips, and where nothing shines there is a cupboard. */
import * as THREE from 'three';
import { level } from '../level';
import { CUPBOARD2, DOOR, END, ROOF2, WALL } from '../levels/doors';
import { lightOf, sillOpen, type GameEvent, type State } from '../sim';
import { GLASS, Kit, PLANK, light, many, put } from './doors-kit';
import { C } from './doors-look';

const TURN = 0.8, HALF = 0.76, LEAF = 1.78, damp = THREE.MathUtils.damp, col = new THREE.Color(), rgb = (h: number, by = 1) => { col.set(h).multiplyScalar(by); return `vec3(${col.r.toFixed(4)}, ${col.g.toFixed(4)}, ${col.b.toFixed(4)})`; };
function frame() {
  const k = new Kit(); for (const s of [-1, 1]) { k.box(C.frame, 0.2, DOOR - 0.06, 0.34, s * (HALF + 0.1), 0, 0); k.box(C.brass, 0.24, 0.1, 0.38, s * (HALF + 0.1), 1.96, 0); } k.box(C.frame, HALF * 2 + 0.4, 0.14, 0.38, 0, DOOR - 0.18, 0); k.box(C.frame, HALF * 2, 0.08, 0.2, 0, LEAF + 0.18, 0);
  for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI, b = ((i + 1) / 7) * Math.PI, R = HALF - 0.05, H = 0.4; k.quad([[0, 2.04, 0], [R * Math.cos(a), 2.04 + H * Math.sin(a), 0], [R * Math.cos(b), 2.04 + H * Math.sin(b), 0], [0, 2.04, 0]], 0x16424e, GLASS, 0.1); }
  k.box(C.mat, 1.2, 0.05, 0.62, 0, 0, 0.62); k.box(0x8a6428, 1.02, 0.055, 0.46, 0, 0, 0.62); return k.geometry();
}
/** Its hinge is at the origin. */
function leaf() {
  const k = new Kit(), w = HALF * 2 - 0.04, m = w / 2; k.box(C.door, w, LEAF - 0.04, 0.1, m, 0.2, 0, PLANK); for (const z of [0.05, -0.09]) for (const [x, y, h] of [[m - 0.35, 0.36, 0.55], [m + 0.35, 0.36, 0.55], [m - 0.35, 1.06, 0.78], [m + 0.35, 1.06, 0.78]]) k.box(0xc02a1c, 0.5, h, 0.04, x, y, z + 0.02, 0, 0, 0.9);
  k.ball(C.brass, 0.1, w - 0.16, 0.98, 0.14, 0, 0.6, 1, 8); k.ball(C.brass, 0.1, w - 0.16, 0.98, -0.14, 0, 0.6, 1, 8); k.box(C.brass, 0.4, 0.07, 0.03, m, 0.93, 0.07, 0, 0.4); return k.geometry();
}
const N = 12;
export class Live {
  group = new THREE.Group(); private doors: { i: number; x: number; y: number; side: number; a: number; v: number; honey: number; rose: number; ring: number }[]; private leaves: THREE.InstancedMesh; private u = { uDoor: { value: Array.from({ length: N }, () => new THREE.Vector4()) }, uTime: { value: 0 }, uSpark: { value: 0 } }; private M = new THREE.Matrix4();
  constructor(mat: THREE.Material) {
    this.doors = level.solids.flatMap((o, i) => (o.kind === 'sill' && o.x < END ? [{ i, x: o.x + WALL / 2, y: o.y, side: i === ROOF2 ? -1 : 1, a: 0, v: 0, honey: 0, rose: 0, ring: 0 }] : [])); const D = this.doors;
    this.group.add(many(frame(), mat, D.map(d => put(d.x, d.y, 0, -TURN * d.side)))); this.leaves = many(leaf(), mat, D.map(() => new THREE.Matrix4()), true); this.leaves.frustumCulled = false; this.group.add(this.leaves);
    // All their light in one mesh: which door, which part of it, and where in that part.
    const p: number[] = [], a: number[] = [], m = new THREE.Matrix4(), v = new THREE.Vector3(), part = (n: number, k: number, q: number[][], uv = [[0, 0], [1, 0], [1, 1], [0, 1]]) => { for (const j of [0, 1, 2, 0, 2, 3]) { v.set(q[j][0], q[j][1], q[j][2]).applyMatrix4(m); p.push(v.x, v.y, v.z); a.push(n, k, uv[j][0], uv[j][1]); } };
    D.forEach((d, n) => { m.copy(put(d.x, d.y, 0, -TURN * d.side)); const w = HALF, r = (x0: number, x1: number, y0: number, y1: number, z: number) => [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]];
      part(n, 0, r(-w, w, 0, 0.26, 0.1)); part(n, 1, r(-w, w, 2.02, 2.46, 0.03)); part(n, 2, r(-w, w, 0.02, 1.98, -0.02)); part(n, 3, [[-w - 1, 0.035, 3.2], [w + 1, 0.035, 3.2], [w, 0.035, 0.08], [-w, 0.035, 0.08]], [[0, 1], [1, 1], [1, 0], [0, 0]]); part(n, 4, r(-0.26, 0.26, 1.5, 2.1, 0.32)); part(n, 5, r(-2.1, 2.1, -0.4, 3, 0.4)); });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('aD', new THREE.Float32BufferAttribute(a, 4));
    const mesh = new THREE.Mesh(g, light(`attribute vec4 aD; varying vec4 vD, vS; varying vec3 vW; uniform vec4 uDoor[${N}];`, 'vD = aD; vS = uDoor[int(aD.x + 0.5)]; vW = position; vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);', `varying vec4 vD, vS; varying vec3 vW; uniform float uTime, uSpark;`, /* glsl */ `
      float k = floor(vD.y + 0.5), H = vS.x, R = vS.y, open = vS.z, nearby = vS.w; vec2 u = vD.zw; float t = uTime + vD.x * 1.7; vec3 honey = ${rgb(C.honey)}, rose = ${rgb(C.rose)}, c = vec3(0.0);
      float wave = 0.5 + 0.22 * sin(u.x * 9.0 + t * 2.3) + 0.14 * sin(u.x * 17.0 - t * 3.1);
      if (k == 0.0) { float edge = smoothstep(0.0, 0.05, u.x) * smoothstep(1.0, 0.95, u.x); c = honey * H * 4.6 * edge * smoothstep(0.78, 0.6, u.y) + rose * R * 4.2 * edge * smoothstep(wave + 0.18, wave - 0.1, u.y);
        ${/* the one cupboard that is not quite dark */''} float sp = length(vec2((u.x - 0.7) * 5.0, u.y - 0.42)); c += vec3(0.4, 1.0, 0.85) * uSpark * step(abs(vD.x - ${D.findIndex(d => d.i === CUPBOARD2)}.0), 0.1) * 5.0 * smoothstep(0.34, 0.0, sp) * (0.6 + 0.4 * sin(uTime * 5.0) * sin(uTime * 2.3)); }
      else if (k == 1.0) { vec2 q = vec2((u.x - 0.5) * 2.0, u.y); float in1 = smoothstep(1.0, 0.94, length(q)), a = atan(q.y, q.x), ray = smoothstep(0.02, 0.10, abs(fract(a / 3.14159 * 7.0 + 0.5) - 0.5)); float lev = 0.42 + 0.10 * sin(u.x * 6.0 + t * 1.8) + 0.05 * sin(u.x * 13.0 - t * 2.6);
        c = in1 * ray * (honey * H * 2.1 * (1.15 - 0.45 * length(q)) + rose * R * (2.0 * smoothstep(lev + 0.05, lev - 0.05, u.y) + 1.6 * smoothstep(0.07, 0.0, abs(u.y - lev)))); }
      else if (k == 2.0) { float side = smoothstep(0.0, 0.12, u.x) * smoothstep(1.0, 0.88, u.x); float swim = 0.65 + 0.35 * sin(u.y * 9.0 + sin(u.x * 7.0 + t) * 1.5 - t * 1.4); c = open * (1.0 - nearby) * mix(0.55, 1.0, side) * (honey * H * (0.95 - 0.35 * u.y) + rose * R * swim * (0.95 - 0.5 * u.y)); }
      else if (k == 3.0) { float w = smoothstep(0.0, 0.26, u.x) * smoothstep(1.0, 0.74, u.x), f = pow(1.0 - u.y, 1.5) * w; float n = sin(vW.x * 5.0 + sin(vW.z * 4.0 + t * 1.3) * 1.4) * sin(vW.z * 5.5 + sin(vW.x * 3.5 - t) * 1.6); c = f * (0.55 + 0.6 * open) * (honey * H * 1.25 + rose * R * (0.25 + 2.2 * pow(1.0 - abs(n), 5.0))); }
      else if (k == 4.0) { float cyc = fract(t * 0.42), grow = smoothstep(0.0, 0.62, cyc), fall = max(0.0, cyc - 0.62) * 3.2; vec2 q = vec2((u.x - 0.5) * 0.52, (u.y - 0.86) * 0.6 + 0.12 * grow + fall * fall * 1.2); float r = 0.085 * (0.45 + 0.55 * grow), e = length(vec2(q.x * (1.0 + 2.4 * smoothstep(0.0, r * 2.4, q.y)), q.y * (q.y > 0.0 ? 0.55 : 1.0))); c = rose * R * 3.4 * smoothstep(r, r * 0.7, e) * smoothstep(0.0, 0.06, u.y); }
      else { vec2 q = (u - vec2(0.5, 0.3)) * 2.0; float a = max(0.0, 1.0 - length(q)); c = (honey * H + rose * R * (0.8 + 0.2 * sin(t * 1.7))) * a * a * (0.42 + 0.3 * open); }
      gl_FragColor = vec4(c, 1.0);`, this.u, { side: THREE.DoubleSide })); mesh.frustumCulled = false; mesh.renderOrder = 5; this.group.add(mesh);
  }
  reset() { this.doors.forEach(d => { d.a = -1; }); }
  update(s: State, dt: number, time: number) {
    this.u.uTime.value = time; this.u.uSpark.value = s.relics[1] ? 0 : 1; const h = s.noon!.tide!.h;
    this.doors.forEach((d, n) => { const o = level.solids[d.i], open = sillOpen(s, d.i) ? 1 : 0, l = lightOf(o, h); if (d.a < 0) { d.a = open; d.v = 0; d.honey = l === 'honey' ? 1 : 0; d.rose = l === 'rose' ? 1 : 0; }
      d.v += ((open - d.a) * 46 - d.v * 8.5) * dt; d.a += d.v * dt; if (d.a < 0) { d.a = 0; d.v *= -0.3; } d.honey = damp(d.honey, l === 'honey' ? 1 : 0, 5, dt); d.rose = damp(d.rose, l === 'rose' ? 1 : 0, 5, dt); d.ring = Math.max(0, d.ring - dt);
      const near = THREE.MathUtils.smoothstep(2.4 - Math.abs(s.x - d.x) - (Math.abs(s.y - d.y) > 2.4 ? 9 : 0), 0, 1.5); this.u.uDoor.value[n].set(d.honey * (1 + d.ring), d.rose * (1 + d.ring), Math.min(1, d.a), near);
      this.M.copy(put(d.x, d.y, 0, -TURN * d.side)).multiply(put(-HALF * d.side, 0, 0.02, 1.62 * d.a * d.side + (d.side < 0 ? 0 : 0))); if (d.side < 0) this.M.multiply(put(0, 0, 0, Math.PI)); this.leaves.setMatrixAt(n, this.M); }); this.leaves.instanceMatrix.needsUpdate = true;
  }
  onEvent(e: GameEvent) { if (e.type === 'door') { const d = this.doors.find(q => q.i === e.i); if (d) d.ring = 0.7; } }
}
