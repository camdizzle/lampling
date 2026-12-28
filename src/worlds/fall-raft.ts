/** Leaves as big as rafts, and the streams of small leaves that show where they come from, which way they go and where they end. */
import * as THREE from 'three';
import { U, rng } from '../art';
import { level, type Solid } from '../level';
import { DRIFT, driftAt, driftSeen, type State } from '../sim';
import { driftPhase } from '../sim-drift';
import { HAZE, lerp, sceneMat, smoothstep } from '../scenery-kit';
import { NOISE, TAIL, leafGeometry } from './fall-kit';

const VEINS = 5;
/** One leaf, one unit wide: level along the line he walks, a scalloped rim that curls down towards us, the far half a little raised so that its face can be seen. aV: along, across, how near the rim. */
function raftGeometry() {
  const NX = 18, NZ = 8, p: number[] = [], v: number[] = [], ix: number[] = [], S0 = -0.015, S1 = 1.075;
  for (let i = 0; i <= NX; i++) for (let j = 0; j <= NZ; j++) {
    const s = lerp(S0, S1, i / NX), t = (j / NZ) * 2 - 1, a = Math.abs(t), q = s * VEINS, near = Math.abs(q - Math.round(q)) * 2, on = 1 - near, e = Math.max(0, a - 0.3) / 0.7, past = Math.max(0, s - 0.97);
    const half = (0.18 + 1.12 * Math.pow(smoothstep(s, -0.09, 0.3), 0.8) * Math.pow(1 - smoothstep(s, 0.45, 1.1), 0.85)) * (1 - 0.26 * near * e), z = t * half * (1 - 0.13 * e * e);
    let y = t > 0 ? -(0.44 + 0.22 * on) * e * e * Math.min(1, half * 1.4) : 0.17 * e * Math.min(1, half * 1.6) - 0.10 * e * e * e; y -= 0.025 * near * smoothstep(a, 0.12, 0.4) + 16 * past * past; p.push(s - 0.5 + 0.075 * a * Math.sin(Math.PI * Math.min(1, Math.max(0, s))) - 0.05 * a * a * smoothstep(0.25 - s, 0, 0.25), y, z); v.push(s, t, e);
  }
  for (let i = 0; i < NX; i++) for (let j = 0; j < NZ; j++) { const a = i * (NZ + 1) + j, b = a + 1, c = a + NZ + 1, d = c + 1; ix.push(a, b, c, b, d, c); }
  // The stalk, curling up and away behind.
  const base = p.length / 3, N = 9; for (let i = 0; i <= N; i++) { const t = i / N, x = -0.5 + 0.03 - 0.16 * Math.sin(t * 1.9), y = -0.03 + 0.5 * t * t, z = -0.1 - 0.35 * t, r = 0.05 * (1 - 0.55 * t); for (let k = 0; k < 4; k++) { p.push(x + (k === 0 ? 0.012 : k === 2 ? -0.012 : 0), y + (k === 1 ? r : k === 3 ? -r : 0), z + (k === 0 || k === 2 ? 0 : 0.02)); v.push(0, 0, -1); } }
  for (let i = 0; i < N; i++) for (let k = 0; k < 4; k++) { const a = base + i * 4 + k, b = base + i * 4 + ((k + 1) % 4); ix.push(a, a + 4, b, b, a + 4, b + 4); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('aV', new THREE.Float32BufferAttribute(v, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(new Array(p.length).fill(1), 3)); g.setIndex(ix); g.computeVertexNormals(); return g;
}
/** iA: how much of it is there, how brightly its veins shine, colour, own number. iB: withering, flutter. */
function raftMat() {
  const m = sceneMat({ side: THREE.DoubleSide, roughness: 0.9 }, { rim: 0.35, noFlip: true }), prev = m.onBeforeCompile;
  m.onBeforeCompile = (sh, r) => {
    prev.call(m, sh, r);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aV; attribute vec4 iA; attribute vec2 iB; varying vec3 vV; varying vec4 vA; varying float vDry;')
      
      .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nobjectNormal.x *= sign(iA.w);').replace('#include <begin_vertex>', /* glsl */ `#include <begin_vertex>
        transformed.x *= sign(iA.w); vV = aV; vA = iA; vDry = iB.x; { float open = smoothstep(0.0, 0.55, iA.x), e = max(0.0, aV.z), sd = abs(iA.w) * 7.0; float all = mix(0.12, 1.0, smoothstep(0.0, 0.36, iA.x)); transformed.x *= mix(0.86, 1.0, open) * all; transformed.z *= mix(0.3, 1.0, open) * all; transformed.y += (1.0 - open) * 0.62 * all * aV.y * aV.y;
          float roll = 0.075 * sin(uTime * 1.3 + sd) + iB.y * 0.10 * sin(uTime * 17.0); transformed.y += transformed.z * roll + e * e * sin(uTime * 3.2 + aV.x * 7.0 + sd) * (0.022 + 0.09 * iB.y); transformed.y -= iB.x * e * e * 0.22; }`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vV; varying vec4 vA; varying float vDry; float gVein; uniform float uTime; ${NOISE}`)
      .replace('gLife = lifeAt(vWP.xy);', 'gLife = 1.0;')
      .replace('#include <color_fragment>', /* glsl */ `{ float a = abs(vV.y), q = vV.x * ${VEINS.toFixed(1)} - a * 0.55, d = abs(fract(q + 0.5) - 0.5), w = 0.030 * (1.0 - 0.5 * a) + fwidth(q) * 0.4, side = (1.0 - smoothstep(w * 0.4, w * 1.5, d)) * smoothstep(1.0, 0.85, a), mid = 1.0 - smoothstep(0.02, 0.055, a);
          float fine = (1.0 - smoothstep(0.0, 0.16, abs(fract(q * 4.0 + a * 3.0) - 0.5))) * 0.10 * smoothstep(0.1, 0.3, a); gVein = vV.z < -0.5 ? 0.35 : max(max(side, mid), fine);
          vec3 c = vA.z < 0.5 ? mix(vec3(0.86, 0.38, 0.030), vec3(0.62, 0.135, 0.022), vA.z * 2.0) : mix(vec3(0.90, 0.50, 0.055), vec3(0.95, 0.30, 0.07), vA.z * 2.0 - 1.0);
          c *= 0.80 + 0.35 * vn(vV.xy * vec2(7.0, 3.0) + vA.w * 5.0); c = mix(c, c * vec3(1.05, 0.55, 0.42), smoothstep(0.55, 1.0, a) * 0.55); c = mix(c, vec3(1.0, 0.70, 0.22), max(gVein * 0.7, smoothstep(0.90, 0.97, a) * 0.6)); c *= mix(0.66, 1.0, lifeAt(vWP.xy));
          if (vV.z < -0.5) c = vec3(0.55, 0.26, 0.10); c = mix(c, vec3(0.30, 0.15, 0.13), vDry * 0.62); diffuseColor.rgb = c; }
        #include <color_fragment>`)
      .replace('#include <emissivemap_fragment>', /* glsl */ `#include <emissivemap_fragment>
        { float beat = 0.88 + 0.12 * sin(uTime * 5.0), live = lifeAt(vWP.xy) * (1.0 - vDry * 0.7); totalEmissiveRadiance += diffuseColor.rgb * (0.10 + 0.24 * live + 0.30 * vA.y) + vec3(1.0, 0.50, 0.10) * gVein * (0.06 + 0.34 * live + 2.3 * vA.y * beat); }`);
  };
  m.customProgramCacheKey = () => 'fallraft'; return m;
}

const COLUMNS = () => { const seen = new Map<number, Solid>(); level.solids.forEach(o => { if (o.kind === 'drift' && o.sways === undefined && !seen.has(o.x)) seen.set(o.x, o); }); return [...seen.values()]; };
export { COLUMNS as columns };

export class Rafts {
  group = new THREE.Group(); private mesh: THREE.InstancedMesh; private a: THREE.InstancedBufferAttribute; private b: THREE.InstancedBufferAttribute; private list: { i: number; o: Solid; hue: number; glow: number; kick: number }[] = [];
  private m = new THREE.Matrix4(); private time = { value: 0 };
  constructor() {
    level.solids.forEach((o, i) => { if (o.kind === 'drift') this.list.push({ i, o, hue: o.sways !== undefined ? 0.94 : ((i * 0.618) % 1) * 0.86, glow: 0, kick: 0 }); }); const n = this.list.length, g = raftGeometry();
    this.a = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); this.b = new THREE.InstancedBufferAttribute(new Float32Array(n * 2), 2); g.setAttribute('iA', this.a); g.setAttribute('iB', this.b); this.mesh = new THREE.InstancedMesh(g, raftMat(), n);
    for (const q of [this.a, this.b, this.mesh.instanceMatrix]) q.setUsage(THREE.DynamicDrawUsage); this.mesh.frustumCulled = false; this.mesh.castShadow = this.mesh.receiveShadow = true; this.group.add(this.mesh, this.streams(), this.ribbons());
  }
  /** Small leaves that fall down each column exactly as fast as the great ones. */
  private streams() {
    const g = new THREE.InstancedBufferGeometry(), R = rng(17), c: number[] = [], d: number[] = []; g.setAttribute('position', leafGeometry().attributes.position);
    for (const o of COLUMNS()) for (let k = 0; k < Math.round(o.my! * 2.3); k++) { c.push(o.x + o.w / 2 + (R() - 0.5) * o.w * 1.25, o.y + o.h + 0.6, o.my! + 0.8, o.my! / o.period!); d.push(R(), R(), R(), R()); }
    g.instanceCount = c.length / 4; g.setAttribute('aC', new THREE.InstancedBufferAttribute(new Float32Array(c), 4)); g.setAttribute('aR', new THREE.InstancedBufferAttribute(new Float32Array(d), 4));
    const m = new THREE.ShaderMaterial({ uniforms: { uT: this.time, uTime: U.uTime, uDawn: U.uDawn, uLife: U.uLife }, side: THREE.DoubleSide,
      vertexShader: /* glsl */ `attribute vec4 aC, aR; varying vec3 vC; uniform float uT, uTime; uniform sampler2D uLife; void main(){ float d = mod(aR.x * aC.z + uT * aC.w, aC.z), k = smoothstep(0.0, 1.2, d) * smoothstep(0.0, 2.2, aC.z - d), q = uTime * (1.2 + aR.y) + aR.z * 40.0, r = sin(q * 0.8) * 0.8;
          vec3 p = vec3(aC.x + sin(q * 0.7) * 0.22, aC.y - d, -0.35 - aR.w * 1.7), v = position * (0.17 + 0.13 * aR.y) * k; v = vec3(v.x * cos(q) - v.z * sin(q), v.y, v.x * sin(q) + v.z * cos(q)); v.yz = mat2(cos(r + 0.6), sin(r + 0.6), -sin(r + 0.6), cos(r + 0.6)) * v.yz; float l = texture2D(uLife, vec2((p.x + 30.0) / 250.0, (p.y + 12.0) / 60.0)).r;
          vC = mix(vec3(1.0, 0.62, 0.16), vec3(0.95, 0.36, 0.08), aR.z) * (0.42 + 0.75 * l) * (0.6 + 0.4 * abs(sin(q + r))) * mix(1.0, 0.5, smoothstep(aC.z * 0.7, aC.z, d)); gl_Position = projectionMatrix * viewMatrix * vec4(p + v, 1.0); }`,
      fragmentShader: `varying vec3 vC; void main(){ gl_FragColor = vec4(vC, 1.0); ${TAIL} }` }), o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 9; return o;
  }
  /** The faint gold air of each column: streaks that run down it, thinning out where the leaves end. */
  private ribbons() {
    const g = new THREE.InstancedBufferGeometry(), a: number[] = []; g.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    for (const o of COLUMNS()) a.push(o.x + o.w / 2, o.y + o.h - o.my! - 0.4, o.w * 0.62, o.my! + 1.8, o.my! / o.period!, o.x); g.instanceCount = a.length / 6; const buf = new THREE.InstancedInterleavedBuffer(new Float32Array(a), 6); g.setAttribute('aP', new THREE.InterleavedBufferAttribute(buf, 4, 0)); g.setAttribute('aS', new THREE.InterleavedBufferAttribute(buf, 2, 4));
    const m = new THREE.ShaderMaterial({ uniforms: { uT: this.time, uDawn: U.uDawn, uHor: HAZE }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: 'attribute vec4 aP; attribute vec2 aS; varying vec2 vU, vP, vS; void main(){ vU = position.xy; vS = aS; vP = vec2(position.x * aP.z, position.y * aP.w); gl_Position = projectionMatrix * viewMatrix * vec4(aP.x + vP.x, aP.y + vP.y, -2.1, 1.0); }',
      fragmentShader: `varying vec2 vU, vP, vS; uniform float uT, uDawn; ${NOISE} void main(){ float y = vP.y + uT * vS.x, s = smoothstep(0.55, 0.95, vn(vec2(vP.x * 5.0 + vS.y, y * 0.42))) * 0.8 + smoothstep(0.62, 0.95, vn(vec2(vP.x * 11.0 - vS.y, y * 0.8))) * 0.5, e = 1.0 - vU.x * vU.x; float a = e * (0.028 + 0.085 * s) * smoothstep(0.0, 0.22, vU.y) * smoothstep(1.0, 0.86, vU.y); gl_FragColor = vec4(mix(vec3(0.90, 0.58, 0.26), vec3(1.0, 0.70, 0.36), uDawn) * a, 1.0); ${TAIL} }` }), o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 7; return o;
  }
  /** Where the great leaf is now, for what hangs from it: middle x, top y, how much of it is there. */
  great = { x: 0, y: 0, k: 1, i: -1 };
  update(s: State, hy: number, dt: number) {
    this.time.value = s.t; let n = 0; const A = this.a.array as Float32Array, B = this.b.array as Float32Array;
    for (const r of this.list) {
      const { o, i } = r; if (o.sways === undefined && Math.abs(o.x + o.w / 2 - U.uHero.value.x) > 22) { r.glow = r.kick = 0; continue; }
      const since = s.sunk[i], [dx, dy] = driftAt(o, s.t, since), k = driftSeen(o, s.t, since), on = s.ride === i, x = o.x + o.w / 2 + dx, y = on ? hy : o.y + o.h + dy, great = o.sways !== undefined; r.glow += ((on ? 1 : 0) - r.glow) * (1 - Math.exp(-(on ? 14 : 3) * dt)); r.kick = on && r.glow < 0.5 ? 1 : Math.max(0, r.kick - dt * 2.4);
      if (great) { this.great.x = x; this.great.y = y; this.great.k = k; this.great.i = i; } if (k < 0.01) continue;
      this.mesh.setMatrixAt(n, this.m.makeScale(o.w, 1, o.w > 3.6 ? 1.18 : 1).setPosition(x, y, 0)); const d = great ? 0 : (driftPhase(o, s.t) - 1) * o.my! + 2.6 * DRIFT.fade, wait = great && !since ? 0.32 + 0.22 * Math.sin(s.t * 2.4) : 0;
      A[n * 4] = k; A[n * 4 + 1] = Math.max(r.glow * (great ? 0.3 : 1), wait); /* the great leaf stays soft, or he would drown in its light */ A[n * 4 + 2] = r.hue; A[n * 4 + 3] = great || i % 3 !== 1 ? 1 + (i % 17) : -1 - (i % 17); B[n * 2] = Math.min(1, Math.max(0, d / (2.2 * DRIFT.fade))); B[n * 2 + 1] = r.kick; n++;
    }
    this.mesh.count = n; this.mesh.instanceMatrix.needsUpdate = this.a.needsUpdate = this.b.needsUpdate = true;
  }
  reset() { for (const r of this.list) r.glow = r.kick = 0; }
}
