/** What moves in Kite Harbor: winds you can see, and the kitefish. */
import * as THREE from 'three';
import type { Extras, Frame } from '../contracts';
import { U, halo, merge, paint, rng, std, once } from '../art';
import { level, type Wind } from '../level';
import { windOn, type GameEvent, type State } from '../sim';
import { at, clamp, damp, mesh, rimmed, smooth } from '../actors-kit';
import { C, Mesher } from '../scenery-kit';
import { Builder, CLOTH, HP } from './harbor-kit';
import { pinGeometry } from './harbor-kites';
import { NOISE, TAIL, card, fixed, inst } from './harbor-sky';

/** Seconds of notice before a gust. */
const NOTICE = 0.9;
/** 0..1 on the way to starting, or 0. */
const warning = (w: Wind, t: number) => { if (!w.period || windOn(w, t)) return 0; const k = t / w.period + (w.phase ?? 0), left = (1 - (k - Math.floor(k))) * w.period; return left < NOTICE ? 1 - left / NOTICE : 0; };
const ending = (w: Wind, t: number) => { if (!w.period || !windOn(w, t)) return 0; const k = t / w.period + (w.phase ?? 0); return clamp(1 - ((w.on ?? 0.5) - (k - Math.floor(k))) * w.period / 0.8, 0, 1); };

function createWinds() {
  const group = new THREE.Group(), W = level.winds, N = Math.max(1, W.length), R = rng(808), arr = (v = 0) => new Float32Array(N).fill(v);
  const un = { uTime: U.uTime, uDawn: U.uDawn, uOn: { value: arr() }, uWarn: { value: arr() }, uTrav: { value: arr() }, uFront: { value: arr(9) }, uBox: { value: W.map(w => new THREE.Vector4(w.x, w.y, w.w, w.h)) }, uVel: { value: W.map(w => new THREE.Vector2(w.vx ?? 0, w.vy ?? 0)) } };
  const HEAD = `uniform float uTime, uDawn; uniform float uOn[${N}], uWarn[${N}], uTrav[${N}], uFront[${N}]; uniform vec4 uBox[${N}]; uniform vec2 uVel[${N}];`;
  { // Broad, soft streaks fill the whole stream, so its edges are plain.
    const g = card(); inst(g, 'aW', W.map((_, i) => i), 1);
    group.add(fixed(g, new THREE.ShaderMaterial({ uniforms: un, transparent: true, depthWrite: false, side: THREE.DoubleSide,
      vertexShader: `attribute float aW; ${HEAD} varying vec2 vU, vL; varying float vA, vG, vT, vF, vW; void main(){ int i = int(aW + 0.5); vU = position.xy * 0.5 + 0.5; vec4 b = uBox[i]; bool up = uVel[i].y > 0.0; vL = up ? vec2(vU.y, vU.x) : vec2(uVel[i].x < 0.0 ? 1.0 - vU.x : vU.x, vU.y); vG = up ? b.w : b.z; vW = up ? b.z : b.w; vA = uOn[i]; vF = uFront[i]; vT = uTrav[i]; vA += 0.16 * uWarn[i]; gl_Position = projectionMatrix * viewMatrix * vec4(b.xy + vU * b.zw + vec2(0.0, up ? 0.0 : 0.0), -0.45, 1.0); }`,
      fragmentShader: `varying vec2 vU, vL; varying float vA, vG, vT, vF, vW; uniform float uDawn; ${NOISE} void main(){ float x = vL.x * vG - vT * 1.25, y = vL.y * vW; float n = vn(vec2(x * 0.22, y * 3.1 + 7.0)) * 0.6 + vn(vec2(x * 0.5, y * 8.0)) * 0.4, s = smoothstep(0.46, 0.86, n), e = smoothstep(0.0, 0.10, vL.y) * smoothstep(1.0, 0.90, vL.y), ends = smoothstep(0.0, 0.07, vL.x) * smoothstep(1.0, 0.72, vL.x), edge = exp(-pow(min(vL.y, 1.0 - vL.y) * vW * 5.0 - 0.7, 2.0) * 3.0) * (vW < 5.0 ? 0.10 : 0.0);
        float a = (s * 0.17 + 0.04 + edge) * e * ends * vA * smoothstep(vF, vF - 0.18, vL.x); gl_FragColor = vec4(mix(vec3(0.86, 1.0, 0.98), vec3(1.0, 1.0, 0.96), uDawn), a); ${TAIL} }` }), 4));
  }
  { // Ribbons of air. In an updraft they wind round the column; in a side wind they run on and now and then loop.
    const SEG = 34, g = new THREE.InstancedBufferGeometry(), p: number[] = [], ix: number[] = [], A: number[] = [], B: number[] = [];
    for (let i = 0; i <= SEG; i++) p.push(i / SEG, -1, 0, i / SEG, 1, 0); for (let i = 0; i < SEG; i++) ix.push(i * 2, i * 2 + 1, i * 2 + 3, i * 2, i * 2 + 3, i * 2 + 2); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix);
    W.forEach((w, i) => { const up = !!w.vy, n = up ? Math.round(7 + w.h * 0.55) : Math.round(w.w * w.h * 0.115 + 4); for (let k = 0; k < n; k++) { A.push(i, (k + 0.5) / n, R(), R()); B.push(0.8 + R() * 0.6, up ? 1.7 + R() * 1.6 : 2 + R() * 2.4, 0.022 + R() * 0.026, up ? (k % 3 ? 1 : 0) : (R() < 0.5 ? 1 : 0)); } });
    inst(g, 'aA', A, 4); inst(g, 'aB', B, 4);
    group.add(fixed(g, new THREE.ShaderMaterial({ uniforms: un, transparent: true, depthWrite: false, side: THREE.DoubleSide,
      vertexShader: `attribute vec4 aA, aB; ${HEAD} varying float vA, vV, vK, vWarn;
        vec3 path(int i, float d, float len){ vec4 b = uBox[i]; if (uVel[i].y > 0.0) { float a = d * 1.75 + aA.z * 6.28, r = b.z * 0.5 * (0.5 + 0.4 * aA.w); vec3 q = aB.w > 0.5 ? vec3(sin(a) * r, 0.0, cos(a) * r * 0.65) : vec3((aA.y * 2.0 - 1.0) * b.z * 0.42 + sin(d * 1.4 + aA.z * 9.0) * 0.13, 0.0, (aA.w - 0.5) * 1.3); return vec3(b.x + b.z * 0.5, b.y + d, 0.0) + q; }
          float sgn = sign(uVel[i].x), y = b.y + b.w * (0.07 + 0.86 * aA.y) + sin(d * 0.55 + aA.z * 20.0) * 0.28, c = len * (0.25 + 0.5 * aA.w), q = clamp((d - c) / 2.6 + 0.5, 0.0, 1.0) * 6.2832, rr = 0.42 * aB.w; return vec3((sgn > 0.0 ? b.x : b.x + b.z) + sgn * (d - sin(q) * rr * 1.5), y + (1.0 - cos(q)) * rr, (aA.w - 0.6) * 1.9); }
        void main(){ int i = int(aA.x + 0.5); bool up = uVel[i].y > 0.0; float len = up ? uBox[i].w : uBox[i].z, L = aB.y, span = len + L, head = mod(aA.z * span + uTrav[i] * aB.x * 1.15, span), k = position.x, d = head - L * (1.0 - k), h = d / len;
          vec3 a = path(i, d, len), b = path(i, d + 0.06, len); vA = uOn[i] * smoothstep(0.0, 0.10, h) * smoothstep(1.02, 0.84, h) * smoothstep(uFront[i], uFront[i] - 0.15, h) * sin(3.14159 * pow(k, 1.6)); vWarn = 0.0; vA = clamp(vA, 0.0, 1.0);
          vec4 va = viewMatrix * vec4(a, 1.0), vb = viewMatrix * vec4(b, 1.0); vec2 t = normalize(vb.xy - va.xy + 1e-5); va.xy += vec2(-t.y, t.x) * position.y * aB.z * (0.35 + 1.1 * sin(3.14159 * k)); vV = position.y; vK = a.z; gl_Position = vA < 0.004 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * va; }`,
      fragmentShader: `varying float vA, vV, vK, vWarn; uniform float uDawn; void main(){ float e = 1.0 - vV * vV; vec3 c = mix(vec3(0.72, 1.0, 0.94), vec3(1.0, 0.98, 0.92), smoothstep(-1.0, 1.0, vK)); gl_FragColor = vec4(c * mix(0.92, 1.1, uDawn), vA * e * 0.8 * smoothstep(-1.6, 0.3, vK + 0.6)); ${TAIL} }` }), 6));
  }
  { // Leaves and scraps. They hang still when a gust sleeps, and shiver before it wakes.
    const g = card(), A: number[] = [], B: number[] = []; W.forEach((w, i) => { const n = w.vy ? Math.round(9 + w.h * 1.1) : Math.round(w.w * w.h * 0.16 + 5); for (let k = 0; k < n; k++) { A.push(i, R(), R(), R()); B.push(0.7 + R() * 0.7, R(), R(), 0.8 + R() * 0.7); } }); inst(g, 'aA', A, 4); inst(g, 'aB', B, 4);
    group.add(fixed(g, new THREE.ShaderMaterial({ uniforms: un, side: THREE.DoubleSide, transparent: true, depthWrite: false,
      vertexShader: `attribute vec4 aA, aB; ${HEAD} varying vec2 vU; varying vec3 vC; varying float vA; void main(){ int i = int(aA.x + 0.5); vec4 b = uBox[i]; bool up = uVel[i].y > 0.0; float len = up ? b.w : b.z, tr = uTrav[i] * aB.x, h = fract(aA.y + tr / len), d = h * len, on = uOn[i], idle = uTime * 0.9 + aA.z * 40.0, sh = uWarn[i] * 0.07;
          vec3 p; if (up) { float a = tr * 0.9 + aA.z * 6.28; p = vec3(b.x + b.z * 0.5 + sin(a) * b.z * 0.40 * (0.4 + 0.6 * aA.w), b.y + d, cos(a) * 0.8); } else { float s = sign(uVel[i].x); p = vec3((s > 0.0 ? b.x : b.x + b.z) + s * d, b.y + b.w * (0.05 + 0.9 * aA.z) + sin(tr * 0.7 + aA.w * 20.0) * 0.35, (aA.w - 0.6) * 2.0); }
          p += (1.0 - on) * vec3(sin(idle) * 0.10, cos(idle * 0.8) * 0.12, 0.0) + sh * vec3(sin(uTime * 47.0 + aA.z * 30.0), cos(uTime * 53.0 + aA.w * 30.0), 0.0);
          float r = tr * 1.7 + aA.w * 30.0 + idle * 0.3, f = tr * 2.3 + aB.y * 20.0 + idle * 0.4; vec2 q = position.xy * vec2(0.145, 0.078) * aB.w; q = vec2(q.x * cos(r) - q.y * sin(r), q.x * sin(r) + q.y * cos(r)); vU = position.xy;
          vC = (aB.z < 0.3 ? vec3(0.55, 0.92, 0.55) : aB.z < 0.55 ? vec3(1.0, 0.72, 0.25) : aB.z < 0.8 ? vec3(0.95, 0.36, 0.24) : vec3(1.0, 0.92, 0.75)) * (0.7 + 0.4 * abs(cos(f))); vA = (0.34 + 0.61 * on + 0.3 * uWarn[i]) * smoothstep(0.0, 0.08, h) * smoothstep(1.0, 0.9, h); gl_Position = projectionMatrix * viewMatrix * vec4(p + vec3(q.x, q.y * cos(f), q.y * sin(f)), 1.0); }`,
      fragmentShader: `varying vec2 vU; varying vec3 vC; varying float vA; void main(){ vec2 u = vU; u.y *= 1.0 + 0.45 * u.x; if (dot(u, u) > 0.95) discard; gl_FragColor = vec4(vC * (abs(u.y) < 0.09 ? 0.72 : 1.0), vA); ${TAIL} }` }), 6));
  }

  // ---- things the wind turns
  const wood = rimmed(std(0xffffff, { vertexColors: true, roughness: 0.75 }), { rim: 0xffb27a, fill: 0.16, edge: 0.35 }), fans: { i: number; rotor: THREE.Mesh; mat: THREE.MeshStandardMaterial; a: number; v: number; dir: number }[] = [], lamps: { i: number; m: THREE.MeshBasicMaterial; h: THREE.Sprite }[] = [];
  const { p, k } = pinGeometry(8), pc = new Float32Array(p.length), q = new THREE.Color(), rotorG = new THREE.BufferGeometry(); for (let j = 0; j < k.length; j++) { const b = Math.floor(j / 9); if (k[j] === 2) q.copy(HP.saffron); else q.copy(k[j] === 1 ? HP.cream : [HP.red, HP.saffron, HP.sea, HP.rose][b % 4]); pc.set([q.r, q.g, q.b], j * 3); }
  rotorG.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); rotorG.setAttribute('color', new THREE.BufferAttribute(pc, 3)); rotorG.computeVertexNormals();
  const lampG = new THREE.SphereGeometry(0.17, 14, 10), rotorMat = () => rimmed(std(0xffffff, { vertexColors: true, roughness: 0.7, side: THREE.DoubleSide }), { rim: 0xffe0b0, fill: 0.2, edge: 0.3 });
  const beacon = (i: number, x: number, y: number, z: number, into: THREE.Object3D) => { const m = new THREE.MeshBasicMaterial(), o = mesh(lampG, m, false), h = halo(0xffffff, 2.4, 0); o.position.set(x, y, z); h.position.set(x, y, z + 0.12); into.add(o, h); lamps.push({ i, m, h }); };
  const cage = (B: Builder, x: number, y: number, z: number) => { B.put(new THREE.ConeGeometry(0.27, 0.2, 8), HP.red, x, y + 0.27, z); B.put(new THREE.CylinderGeometry(0.15, 0.19, 0.08, 8), HP.timberDark, x, y - 0.2, z); for (let j = 0; j < 4; j++) { const a = j * 1.571 + 0.78; B.beam([x + Math.cos(a) * 0.2, y - 0.2, z + Math.sin(a) * 0.2], [x + Math.cos(a) * 0.2, y + 0.2, z + Math.sin(a) * 0.2], 0.018, HP.timberDark, 4); } };
  const socks: number[] = [], sockI: number[] = [], pins = (i: number, x: number, y: number, z: number, s: number, tilt: number, dir: number, into: THREE.Object3D) => { const mat = rotorMat(), rotor = mesh(rotorG, mat), hub = new THREE.Group(); hub.position.set(x, y, z); hub.rotation.x = tilt; rotor.scale.setScalar(s); hub.add(rotor); into.add(hub); fans.push({ i, rotor, mat, a: R() * 6, v: 0, dir }); };
  const solidUnder = (x: number) => level.solids.filter(o => o.kind === 'ground' && x > o.x + 0.15 && x < o.x + o.w - 0.15).map(o => o.y + o.h);
  W.forEach((w, i) => {
    const m = new Mesher(), B = new Builder(m), root = new THREE.Group(); const cx = w.x + w.w / 2, done = () => { const o = mesh(m.build(), wood); root.add(o); group.add(root); };
    if (w.vy) { // A tilted fan in a round tub: on the ground, or afloat on two paper fins.
      const grounded = solidUnder(cx).some(t => Math.abs(t - w.y) < 0.2), r = w.w * 0.5, y = grounded ? w.y + 0.62 : w.y - 0.15, z = grounded ? -1.55 : -0.9, tilt = -0.72, ring = new THREE.Matrix4().makeRotationX(tilt).setPosition(cx, y, z), T = new Builder(m, ring);
      T.put(new THREE.TorusGeometry(r, 0.13, 9, 44), HP.red); T.put(new THREE.TorusGeometry(r + 0.05, 0.07, 7, 44), HP.saffron, 0, 0, 0.12); T.put(new THREE.CylinderGeometry(r - 0.02, r * 0.72, 0.62, 30, 1, true), (X, Y, Z, o) => { const a = Math.atan2(Y - y, X - cx); o.copy(Math.floor(a * 6) % 2 ? HP.timber : HP.timberLight).multiplyScalar(0.8); }, 0, 0, -0.36, Math.PI / 2); T.put(new THREE.CircleGeometry(r * 0.95, 30), C(0x2b2550), 0, 0, -0.3); for (let j = 0; j < 3; j++) T.box(r * 1.96, 0.07, 0.06, HP.timberDark, 0, 0, -0.1, 0, 0, (j * Math.PI) / 3);
      pins(i, cx, y, z, r * 0.86, tilt, 1, root);
      if (grounded) for (const s of [-1, 1]) { B.beam([cx + s * r * 0.8, w.y - 0.05, z + 0.1], [cx + s * r * 0.86, y + 0.1, z], 0.11, HP.timberDark, 7); } else { for (const s of [-1, 1]) { const sh = new THREE.Shape(); sh.moveTo(0, 0.1); sh.lineTo(0.95, 0.5); sh.lineTo(0.72, 0.02); sh.lineTo(0.98, -0.4); sh.lineTo(0, -0.22); const f = new THREE.ShapeGeometry(sh); const f2 = new THREE.ExtrudeGeometry(sh, { depth: 0.04, bevelEnabled: false }); f.dispose(); f2.scale(s, 1, 1); if (s < 0) { const ix = f2, P = ix.attributes.position; for (let v = 0; v < P.count; v += 3) { const a = [P.getX(v), P.getY(v), P.getZ(v)]; P.setXYZ(v, P.getX(v + 1), P.getY(v + 1), P.getZ(v + 1)); P.setXYZ(v + 1, a[0], a[1], a[2]); } ix.deleteAttribute('normal'); B.put(ix, HP.sea, cx + s * (r + 0.05), y - 0.1, z); } else B.put(f2, HP.sea, cx + s * (r + 0.05), y - 0.1, z); }
        // three little ballast bags
        for (const s of [-0.7, 0, 0.7]) { B.beam([cx + s * r, y - 0.55, z], [cx + s * r * 1.05, y - 1.15 - (s ? 0 : 0.25), z], 0.018, HP.rope, 4); B.put(new THREE.SphereGeometry(0.17, 10, 8), HP.rope, cx + s * r * 1.05, y - 1.3 - (s ? 0 : 0.25), z); } }
      if (w.period) { const lx = cx - r - 0.32, ly = y + 1.35; B.beam([lx + 0.1, grounded ? w.y : y - 0.2, z], [lx, ly - 0.2, z], 0.06, HP.timberDark, 6); cage(B, lx, ly, z); beacon(i, lx, ly, z, root); }
      done(); return;
    }
    const dir = Math.sign(w.vx!); // A mast with a sock at each end that has something to stand on.
    [w.x, w.x + w.w].forEach((x, e) => { const side = e ? 1 : -1, tries = [0.7, 1.2, 1.9].map(d => x + d * side), px = tries.find(X => solidUnder(X).length), y = px === undefined ? 0 : Math.max(...solidUnder(px).filter(t => t > w.y - 4 && t < w.y + w.h)); if (px === undefined || !isFinite(y)) return;
      const H = 3.1; B.beam([px, y - 0.05, -1.25], [px + 0.05, y + H, -1.25], 0.07, HP.timberDark, 7); for (let j = 0; j < 5; j++) B.put(new THREE.CylinderGeometry(0.082, 0.082, 0.22, 8), j % 2 ? HP.cream : HP.red, px + 0.02 + j * 0.008, y + 0.6 + j * 0.44, -1.25); B.put(new THREE.TorusGeometry(0.31, 0.03, 6, 18), HP.saffron, px + dir * 0.12, y + H - 0.1, -1.25, 0, Math.PI / 2, 0);
      socks.push(px + dir * 0.12, y + H - 0.1, -1.25, dir); sockI.push(i); pins(i, px, y + H - 1.15, -1.02, 0.42, 0, dir, root); if (w.period) { B.beam([px, y + 1.25, -1.25], [px - side * -0.38, y + 1.42, -1.1], 0.035, HP.timberDark, 5); cage(B, px + side * 0.4, y + 1.05, -1.05); beacon(i, px + side * 0.4, y + 1.05, -1.05, root); } });
    done();
  });
  if (sockI.length) { // Socks: a cone whose spine droops as an arc when the air is still.
    const g = new THREE.InstancedBufferGeometry(), p: number[] = [], c: number[] = [], ix: number[] = [], NU = 14, NA = 12; for (let i = 0; i <= NU; i++) for (let j = 0; j <= NA; j++) { const a = (j / NA) * 6.2832; p.push(i / NU, Math.cos(a), Math.sin(a)); const s = Math.floor((i / NU) * 4.99) % 2 ? HP.cream : HP.red; c.push(s.r, s.g, s.b); } for (let i = 0; i < NU; i++) for (let j = 0; j < NA; j++) { const a = i * (NA + 1) + j, b = a + NA + 1; ix.push(a, a + 1, b, a + 1, b + 1, b); }
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('aC', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(ix); inst(g, 'aS', socks, 4); inst(g, 'aI', sockI, 1);
    group.add(fixed(g, new THREE.ShaderMaterial({ uniforms: un, side: THREE.DoubleSide, vertexShader: `attribute vec3 aC; attribute vec4 aS; attribute float aI; ${HEAD} varying vec3 vC; varying float vS; void main(){ int i = int(aI + 0.5); float on = clamp(uOn[i] + uWarn[i] * 0.35 * (0.5 + 0.5 * sin(uTime * 14.0)), 0.0, 1.0), u = position.x, L = 1.75, w = uTime * 9.0 + aS.x, B = mix(0.50, 0.08, on), a0 = mix(1.0, 0.02, on); float an = -(a0 + B * u) + sin(w - u * 5.0) * 0.13 * on * u, x = 0.0, y = 0.0; for (int k = 0; k < 6; k++) { float s = u * (float(k) + 0.5) / 6.0, q = -(a0 + B * s) + sin(w - s * 5.0) * 0.16 * on * s; x += cos(q) * u * L / 6.0; y += sin(q) * u * L / 6.0; }
        float r = mix(0.31, 0.15, u) * mix(0.72 + 0.28 * (1.0 - u), 1.0, on); vec3 o = vec3(x - sin(an) * position.y * r, y + cos(an) * position.y * r, position.z * r); o.x *= aS.w; vC = aC; vS = 0.72 + 0.34 * position.y + 0.14 * position.z; vec4 mv = viewMatrix * vec4(aS.xyz + o, 1.0); gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `varying vec3 vC; varying float vS; uniform float uDawn; void main(){ gl_FragColor = vec4(vC * (gl_FrontFacing ? 1.0 : 0.6) * vS * mix(vec3(0.86, 0.80, 0.95), vec3(1.1, 1.04, 0.95), uDawn), 1.0); ${TAIL} }` }), 0));
  }
  const since = arr(9), OFF = C(0x4a4684), AMBER = C(0xffa030), MINT = C(0x63f2c4);
  return { group, update(s: State, dt: number) {
    for (let i = 0; i < W.length; i++) { const w = W[i], on = windOn(w, s.t), wn = warning(w, s.t), sp = Math.hypot(w.vx ?? 0, w.vy ?? 0), L = w.vy ? w.h : w.w; since[i] = on ? since[i] + dt : 0; if (!w.period) since[i] = 9; un.uOn.value[i] = damp(un.uOn.value[i], on ? 1 - 0.55 * ending(w, s.t) : 0, on ? 22 : 9, dt); un.uWarn.value[i] = wn; un.uTrav.value[i] += dt * sp * un.uOn.value[i]; if (on) un.uFront.value[i] = (since[i] * sp * 2.4) / L + 0.12; }
    for (const f of fans) { const on = un.uOn.value[f.i], wn = un.uWarn.value[f.i]; f.v = damp(f.v, on * 15 + wn * wn * 6, on > 0.3 ? 9 : 2.6, dt); f.a -= f.v * f.dir * dt; f.rotor.rotation.z = f.a; f.mat.emissiveIntensity = 1; const b = 0.62 + 0.42 * on + 0.14 * wn; f.mat.color.setRGB(b, b, b + (1 - on) * 0.12); }
    for (const l of lamps) { const on = windOn(level.winds[l.i], s.t), wn = un.uWarn.value[l.i], end = ending(level.winds[l.i], s.t), blink = wn > 0 && Math.sin(wn * 22) > -0.2 ? 1 : 0, dim = end > 0 && Math.sin(end * 22) > 0 ? 0.25 : 1; l.m.color.copy(on ? MINT : wn > 0 ? AMBER : OFF).multiplyScalar(on ? 1.7 * dim : wn > 0 ? 0.5 + 2.2 * blink : 0.6); l.h.material.color.copy(on ? MINT : AMBER); l.h.material.opacity = on ? 0.5 * dim : 0.85 * blink; }
  }, reset() { un.uOn.value.fill(0); since.fill(9); } };
}

// ---------------------------------------------------------------- the kitefish
const TOP: [number, number] = [0.1, 0.66], NOSE: [number, number] = [0.74, 0.02], LOW: [number, number] = [0.06, -0.54], END: [number, number] = [-0.82, 0.02];
/** Its painted paper: patches, brush-stroke scales, stitched hems and a sulky mouth. */
const skinTexture = once(() => {
  const S = 512, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d')!, X = (v: number) => ((v + 1) / 2) * S, Y = (v: number) => ((1 - v) / 2) * S, tri = (a: number[], b: number[], d: number[], col: string) => { x.fillStyle = col; x.beginPath(); x.moveTo(X(a[0]), Y(a[1])); x.lineTo(X(b[0]), Y(b[1])); x.lineTo(X(d[0]), Y(d[1])); x.fill(); }, O = [0.08, 0.03], out = (p: number[]) => [p[0] * 1.15, p[1] * 1.2];
  x.fillStyle = '#d8432f'; x.fillRect(0, 0, S, S); tri(O, out(NOSE), out(TOP), '#ffe9c2'); tri(O, out(TOP), out(END), '#e0452f'); tri(O, out(END), out(LOW), '#f7a52e'); tri(O, out(LOW), out(NOSE), '#fff1d2');
  // scales, larger towards the gills
  for (let i = 0; i < 9; i++) for (let j = -5; j <= 6; j++) { const px = -0.02 - i * 0.092, py = j * 0.115 + (i % 2) * 0.057; if (Math.abs(py) > 0.66 * (1 + px / 0.84)) continue; const r = 0.066 - i * 0.003; x.lineWidth = 5; x.strokeStyle = py > 0 ? '#ffc46a' : '#c33f2a'; x.beginPath(); x.arc(X(px + 0.02), Y(py), r * S * 0.5, Math.PI * 0.55, Math.PI * 1.45); x.stroke(); x.fillStyle = py > 0 ? 'rgba(120,16,40,.22)' : 'rgba(255,240,190,.35)'; x.beginPath(); x.arc(X(px + 0.03), Y(py), r * S * 0.36, 0, 7); x.fill(); }
  x.strokeStyle = '#7b2436'; x.lineCap = 'round'; for (const [r, w] of [[0.3, 12], [0.375, 7]]) { x.lineWidth = w; x.beginPath(); x.arc(X(0.42), Y(0.03), r * S * 0.5 * 1.4, Math.PI * 0.74, Math.PI * 1.26); x.stroke(); }
  x.lineWidth = 11; x.strokeStyle = '#6d2036'; x.beginPath(); x.moveTo(X(0.78), Y(-0.03)); x.quadraticCurveTo(X(0.58), Y(-0.05), X(0.45), Y(-0.17)); x.stroke(); x.fillStyle = 'rgba(232,96,110,.6)'; x.beginPath(); x.ellipse(X(0.4), Y(-0.1), 17, 12, 0, 0, 7); x.fill();
  // hems with stitches
  const P = [TOP, NOSE, LOW, END]; for (let i = 0; i < 4; i++) { const a = P[i], b = P[(i + 1) % 4], k = 0.955; x.setLineDash([]); x.lineWidth = 20; x.strokeStyle = '#43305f'; x.beginPath(); x.moveTo(X(a[0]), Y(a[1])); x.lineTo(X(b[0]), Y(b[1])); x.stroke(); x.setLineDash([11, 9]); x.lineWidth = 4; x.strokeStyle = '#ffe2a8'; x.beginPath(); x.moveTo(X(a[0] * k), Y(a[1] * k)); x.lineTo(X(b[0] * k), Y(b[1] * k)); x.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
});
/** Two bowed paper sheets sewn at the hem, creased along the spars. */
function bodyGeometry() {
  const pos: number[] = [], uv: number[] = [], ix: number[] = [], N = 12, P = [TOP, NOSE, LOW, END], O = [0.08, 0.03];
  for (const s of [1, -1]) for (let q = 0; q < 4; q++) { const A = P[q], B = P[(q + 1) % 4], base = pos.length / 3; for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) { const r = i / N, k = j / N, x = O[0] + r * ((A[0] - O[0]) * (1 - k) + (B[0] - O[0]) * k), y = O[1] + r * ((A[1] - O[1]) * (1 - k) + (B[1] - O[1]) * k), crease = 1 - 0.32 * Math.sin(k * Math.PI) * Math.sin(r * Math.PI * 0.9), z = 0.235 * Math.pow(1 - r * r, 0.75) * crease; pos.push(x, y, s * z); uv.push((x + 1) / 2, (y + 1) / 2); if (i < N && j < N) { const a = base + i * (N + 1) + j, b = a + N + 1; if (s > 0) ix.push(a, b + 1, b, a, a + 1, b + 1); else ix.push(a, b, b + 1, a, b + 1, a + 1); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return g;
}
/** A pleated paper fan from the origin. */
function fan(a0: number, a1: number, r: (k: number) => number, n: number, c0: THREE.Color, c1: THREE.Color, depth = 0.05) {
  const p: number[] = [], c: number[] = []; for (let i = 0; i < n; i++) { const ka = i / n, kb = (i + 1) / n, A = a0 + (a1 - a0) * ka, B = a0 + (a1 - a0) * kb, za = i % 2 ? depth : -depth, zb = -za, q = i % 2 ? c0 : c1, e = C(q).lerp(HP.cream, 0.55); const pt = (a: number, l: number, z: number) => [Math.cos(a) * l, Math.sin(a) * l, z * l * 2]; const ra = r(ka), rb = r(kb), I = [0, 0, 0], a1p = pt(A, ra * 0.8, za), b1p = pt(B, rb * 0.8, zb), a2 = pt(A, ra, za), b2 = pt(B, rb, zb); for (const [v, k] of [[I, q], [a1p, q], [b1p, q], [a1p, e], [a2, e], [b2, e], [a1p, e], [b2, e], [b1p, e]] as [number[], THREE.Color][]) { p.push(...v); c.push(k.r, k.g, k.b); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.computeVertexNormals(); return g;
}
const NODES = 17, LINK = 0.15, BOWS = [4, 8, 12, 15];
class Tail { // a string of paper bows that remembers where the fish has been
  x = new Float32Array(NODES); y = new Float32Array(NODES); px = new Float32Array(NODES); py = new Float32Array(NODES); mesh: THREE.Mesh; private pos: Float32Array;
  constructor(mat: THREE.Material) { const n = (NODES - 1) * 6 + BOWS.length * 12, c = new Float32Array(n * 3), nor = new Float32Array(n * 3); this.pos = new Float32Array(n * 3); const q = C(0); for (let i = 0; i < n; i++) { if (i < (NODES - 1) * 6) q.set(0xf3d9a4); else q.copy(CLOTH[[0, 2, 1, 4][Math.floor((i - (NODES - 1) * 6) / 12)]]).multiplyScalar(i % 3 === 0 ? 0.7 : 1); c.set([q.r, q.g, q.b], i * 3); nor.set([0, 0.35, 0.94], i * 3); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); this.mesh = mesh(g, mat, false); this.mesh.frustumCulled = false; }
  snap(x: number, y: number) { for (let i = 0; i < NODES; i++) { this.x[i] = this.px[i] = x - i * 0.02; this.y[i] = this.py[i] = y - i * LINK; } }
  update(x: number, y: number, dt: number, t: number, k: number) {
    if (Math.hypot(this.x[0] - x, this.y[0] - y) > 3) this.snap(x, y); this.x[0] = x; this.y[0] = y; const h = Math.min(dt, 0.033);
    for (let i = 1; i < NODES; i++) { const vx = (this.x[i] - this.px[i]) * 0.94, vy = (this.y[i] - this.py[i]) * 0.94; this.px[i] = this.x[i]; this.py[i] = this.y[i]; this.x[i] += vx + (3.2 + 2.4 * Math.sin(t * 3.1 - i * 0.7)) * h * h; this.y[i] += vy + (-5.5 + 5 * Math.sin(t * 4.3 - i * 0.8)) * h * h; }
    for (let n = 0; n < 5; n++) for (let i = 1; i < NODES; i++) { const dx = this.x[i] - this.x[i - 1], dy = this.y[i] - this.y[i - 1], d = Math.hypot(dx, dy) || 1, f = (d - LINK) / d; if (i === 1) { this.x[1] -= dx * f; this.y[1] -= dy * f; } else { this.x[i] -= dx * f * 0.5; this.y[i] -= dy * f * 0.5; this.x[i - 1] += dx * f * 0.5; this.y[i - 1] += dy * f * 0.5; } }
    let o = 0; const P = this.pos, put = (X: number, Y: number, Z: number) => { P[o++] = X; P[o++] = Y; P[o++] = Z; };
    for (let i = 1; i < NODES; i++) { const ax = this.x[i - 1], ay = this.y[i - 1], bx = this.x[i], by = this.y[i], l = Math.hypot(bx - ax, by - ay) || 1, w = 0.022 * k, nx = (-(by - ay) / l) * w, ny = ((bx - ax) / l) * w; put(ax - nx, ay - ny, 0); put(bx - nx, by - ny, 0); put(bx + nx, by + ny, 0); put(ax - nx, ay - ny, 0); put(bx + nx, by + ny, 0); put(ax + nx, ay + ny, 0); }
    for (let b = 0; b < BOWS.length; b++) { const i = BOWS[b], X = this.x[i], Y = this.y[i], dx = X - this.x[i - 1], dy = Y - this.y[i - 1], l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, s = (0.23 - b * 0.02) * k, f = 0.75 + 0.25 * Math.sin(t * 7 + b * 2); for (const q of [1, -1]) { const ox = -uy * s * q * f, oy = ux * s * q * f, a = 0.55 * s; put(X, Y, 0.03); put(X + ox - ux * a, Y + oy - uy * a, 0.08); put(X + ox, Y + oy, 0.02); put(X, Y, 0.03); put(X + ox, Y + oy, 0.02); put(X + ox + ux * a, Y + oy + uy * a, 0.08); } }
    this.mesh.geometry.attributes.position.needsUpdate = true;
  }
}
interface Fish { i: number; root: THREE.Group; tilt: THREE.Group; fins: THREE.Mesh[]; tailFin: THREE.Mesh; eyes: THREE.Mesh; tail: Tail; x: number; y: number; vy: number; yaw: number; dir: number; mode: 0 | 1 | 2; dead: number }

export function createFish() {
  const group = new THREE.Group(), skin = rimmed(std(0xffffff, { map: skinTexture(), roughness: 0.85 }), { rim: 0xffc08a, power: 2.6, fill: 0.3, edge: 0.45 }), paperM = rimmed(std(0xffffff, { vertexColors: true, roughness: 0.85, side: THREE.DoubleSide }), { rim: 0xffb48a, power: 3, fill: 0.3, edge: 0.4 }), hot = new THREE.MeshBasicMaterial({ color: C(0xffb030).multiplyScalar(1.7) });
  const body = bodyGeometry(), stick = C(0x6a3b34), knob = HP.saffron, rod = (a: [number, number, number], b: [number, number, number], r: number) => { const m = new Mesher(); new Builder(m).beam(a, b, r, stick, 6); const g = m.build(); g.deleteAttribute('aSway'); return g; }, plain = (g: THREE.BufferGeometry, c: THREE.ColorRepresentation) => paint(g, c);
  const parts = [rod([-0.98, 0.02, 0], [0.84, 0.02, 0], 0.028), rod([0.08, -0.68, 0], [0.1, 0.82, 0], 0.028), ...[[0.84, 0.02], [0.1, 0.84], [0.08, -0.7]].map(([x, y]) => plain(at(new THREE.SphereGeometry(0.055, 10, 8), x, y, 0), knob))];
  const dorsal = fan(1.05, 2.5, k2 => 0.52 - 0.16 * k2, 6, HP.sea, C(0x1d7f76)); at(dorsal, -0.02, 0.42, 0); parts.push(dorsal); const keel = fan(-2.4, -1.5, k2 => 0.34 + 0.05 * k2, 4, HP.sea, C(0x1d7f76)); at(keel, -0.12, -0.32, 0); parts.push(keel);
  for (const s of [-1, 1]) { parts.push(plain(at(new THREE.SphereGeometry(1, 18, 14), 0.36, 0.17, s * 0.165, 0.158, 0.165, 0.09), 0xfff3da), plain(at(new THREE.TorusGeometry(0.155, 0.024, 7, 22), 0.36, 0.17, s * 0.2), 0x43305f), plain(at(new THREE.SphereGeometry(1, 12, 8), 0.365, 0.285, s * 0.225, 0.19, 0.045, 0.055, 0, 0, -0.42), 0x43305f)); }
  parts.push(plain(at(new THREE.TorusGeometry(0.075, 0.03, 7, 16), 0.72, -0.02, 0, 1, 1.1, 1.3, 0, Math.PI / 2), 0xe8717a)); for (const s of [-1, 1]) parts.push(plain(at(new THREE.CylinderGeometry(0.008, 0.02, 0.42, 5), 0.68, -0.22, s * 0.05, 1, 1, 1, 0.25 * s, 0, 0.42), 0x43305f)); // whiskers
  const frame = merge(parts.map(g => { const n = g.index ? g.toNonIndexed() : g; for (const k2 of Object.keys(n.attributes)) if (!['position', 'normal', 'color'].includes(k2)) n.deleteAttribute(k2); return n; }));
  const eyeG = merge([-1, 1].flatMap(s => [paint(at(new THREE.SphereGeometry(1, 14, 10), 0.4, 0.155, s * 0.232, 0.078, 0.088, 0.035), 0xffffff)])), pupG = merge([-1, 1].map(s => paint(at(new THREE.SphereGeometry(1, 12, 8), 0.418, 0.15, s * 0.258, 0.034, 0.05, 0.02), 0x231537)));
  const pect = fan(-0.75, 0.62, k2 => 0.56 + 0.12 * Math.sin(k2 * 3.1), 6, HP.saffron, C(0xe8842a)); pect.rotateZ(Math.PI); const fork = fan(Math.PI - 0.95, Math.PI + 0.95, k2 => 0.5 + 0.34 * Math.pow(Math.abs(k2 * 2 - 1), 1.1), 8, HP.red, C(0xb32f35));
  const ink = new THREE.MeshBasicMaterial({ color: 0x24143a, side: THREE.BackSide, fog: false }), shell = body.clone().translate(-0.02, -0.03, 0).scale(1.085, 1.1, 1.18).translate(0.02, 0.03, 0);
  const list: Fish[] = []; level.spawns.forEach((sp, i) => { if (sp.kind !== 'kitefish') return; const root = new THREE.Group(), tilt = new THREE.Group(), eyes = mesh(eyeG, hot, false), tf = mesh(fork, paperM), fins = [1, -1].map(s => { const f = mesh(pect, paperM); f.position.set(0.02, -0.06, s * 0.2); tilt.add(f); return f; }); tf.position.set(-0.86, 0.02, 0); tilt.add(mesh(shell, ink, false), mesh(body, skin), mesh(frame, paperM), eyes, mesh(pupG, paperM, false), tf); tilt.position.y = 0.48; root.add(tilt); const tail = new Tail(paperM); group.add(root, tail.mesh); tail.snap(sp.x, sp.y); list.push({ i, root, tilt, fins, tailFin: tf, eyes, tail, x: sp.x, y: sp.y, vy: 0, yaw: Math.PI, dir: -1, mode: 0, dead: 0 }); });
  let last: State | null = null; const kill = (a: Fish, mode: 1 | 2, dir: number) => { if (!a.mode) { a.mode = mode; a.dead = 0; a.dir = dir; } };
  return { group,
    update(s: State, f: Frame) { last = s; const dt = Math.min(f.dt, 0.05);
      for (const a of list) { const e = s.enemies[a.i]; if (e.alive && a.mode) { a.mode = 0; a.dead = 0; a.x = e.x; a.y = e.y; a.root.scale.setScalar(1); a.tilt.position.set(0, 0.48, 0); a.root.rotation.set(0, 0, 0); a.tail.snap(e.x, e.y); } if (!e.alive && !a.mode) kill(a, 1, s.face);
        const T = a.mode === 1 ? 1.15 : 0.9; a.root.visible = a.tail.mesh.visible = Math.abs(e.x - f.hx) < 26 && Math.abs(e.y - f.hy) < 18 && a.dead < T; if (!a.root.visible) { if (a.mode) a.dead += dt; else { a.x = e.x; a.y = e.y; } continue; }
        let k = 1; const fl = f.time * (a.mode ? 30 : 7 + clamp(a.vy, -1, 3) * 2.2) + a.i;
        if (!a.mode) { const oy = a.y; a.x = damp(a.x, e.x, 24, dt); a.y = Math.abs(e.y - a.y) > 1.5 ? e.y : damp(a.y, e.y, 24, dt); if (dt > 0) a.vy = damp(a.vy, clamp((a.y - oy) / dt, -5, 5), 8, dt); if (e.vx) a.dir = e.vx > 0 ? 1 : -1; a.yaw = damp(a.yaw, a.dir > 0 ? -0.42 : Math.PI + 0.42, 6, dt); a.root.position.set(a.x, a.y, 0); a.root.rotation.set(0, a.yaw, 0); a.tilt.rotation.set(Math.sin(f.time * 1.9 + a.i) * 0.1, 0, a.vy * 0.13 + Math.sin(f.time * 2.6 + a.i) * 0.06); a.tilt.scale.set(1, 1 + 0.02 * Math.sin(fl), 1); }
        else { a.dead += dt; const t = a.dead, out = 1 - smooth(t, T - 0.25, T); k = out;
          if (a.mode === 1) { // the air goes out of it, and it see-saws down like a dropped letter
            const flat = smooth(t, 0, 0.09), sw = Math.sin(t * 7.5); a.root.position.set(a.x + sw * 0.55 * flat, a.y - 0.2 * flat - t * t * 3.4 + Math.abs(sw) * 0.22, 0.2); a.tilt.rotation.set(-1.2 * flat, 0, sw * 0.5); a.tilt.scale.set(1.12, 1, 1 - 0.82 * flat); a.root.scale.setScalar(out); }
          else { a.root.position.set(a.x + a.dir * (t * 12 - t * t * 4), a.y + 6.5 * t - 5 * t * t, t * 1.4); a.root.rotation.set(t * 4, a.yaw, -a.dir * t * 17); a.root.scale.setScalar(out * (1 + 0.12 * Math.sin(t * 20))); } }
        a.fins.forEach((m, j) => { const sd = j ? -1 : 1; m.rotation.set(sd * (0.7 + 0.45 * Math.sin(fl)), sd * -0.5, 0.25 + 0.12 * Math.sin(fl + 1)); }); a.tailFin.rotation.y = 0.5 * Math.sin(fl * 0.8 - 1); a.eyes.visible = a.mode === 0; a.eyes.scale.y = (f.time + a.i) % 3.3 < 0.12 ? 0.2 : 1; a.eyes.position.y = (1 - a.eyes.scale.y) * 0.155;
        const cy = Math.cos(a.root.rotation.y), cz = Math.cos(a.root.rotation.z + a.tilt.rotation.z * cy), sz = Math.sin(a.root.rotation.z + a.tilt.rotation.z * cy); a.tail.update(a.root.position.x - 0.92 * cy * cz * a.root.scale.x, a.root.position.y + 0.48 - 0.92 * cy * sz * a.root.scale.x, dt, f.time + a.i * 3, k); a.tail.mesh.position.z = a.root.position.z - Math.sin(a.root.rotation.y) * -0.35; } },
    onEvent(e: GameEvent) { if (e.type !== 'stomp') return; const a = list.find(q => q.i === e.i); if (!a) return; const dash = !!last && (last.dashT > 0 || Math.abs(last.vx) > 12); kill(a, dash ? 2 : 1, last ? (dash ? last.dashDir : last.face) : 1); },
    reset() { last = null; for (const a of list) { a.mode = 1; a.dead = 9; a.root.visible = a.tail.mesh.visible = false; } } };
}

export function createExtras(): Extras {
  const group = new THREE.Group(), winds = createWinds(), fish = createFish(); group.name = 'harbor extras'; group.add(winds.group, fish.group);
  return { group, update(s, f) { winds.update(s, Math.min(f.dt, 0.05)); fish.update(s, f); }, onEvent(e) { fish.onEvent(e); }, reset() { winds.reset(); fish.reset(); } };
}
