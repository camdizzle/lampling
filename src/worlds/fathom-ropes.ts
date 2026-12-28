/** Nana Fathom: every rope that can go tight. All of them are one mesh. A slack rope hangs down into the water; when somebody lands on its quay it is jerked straight, sings (one sees it shiver) and the water flies off it. Also the water itself: drops, and the white seam along each quay, which is wide while it moves. */
import * as THREE from 'three';
import { U } from '../art';
import { C } from './fathom-look';

export interface Rope { a: [number, number, number]; b: [number, number, number]; /** how far its middle hangs down */ sag: number; /** how much it shivers */ hum: number; /** how thick */ r: number; /** 0: rope, 1: wire */ wire?: boolean }
export function createRopes(max: number) {
  const N = 16, M = 6, g = new THREE.InstancedBufferGeometry(), p: number[] = [], nr: number[] = [], ix: number[] = [];
  for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) { p.push(i / N, (j / M) * 6.2832, 0); nr.push(0, 1, 0); if (i < N && j < M) { const a = i * (M + 1) + j, b = a + M + 1; ix.push(a, a + 1, b, b, a + 1, b + 1); } }
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nr, 3)); g.setIndex(ix);
  const at = (n: number) => new THREE.InstancedBufferAttribute(new Float32Array(max * n), n).setUsage(THREE.DynamicDrawUsage), A = at(3), B = at(3), K = at(4); g.setAttribute('iA', A); g.setAttribute('iB', B); g.setAttribute('iK', K); g.instanceCount = 0;
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85 }), rope = new THREE.Color(C.rope); m.customProgramCacheKey = () => 'harbour ropes';
  m.onBeforeCompile = sh => {
    sh.uniforms.uTime = U.uTime;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
      attribute vec3 iA, iB; attribute vec4 iK; uniform float uTime; varying vec3 vR;
      vec3 along(float t){ return mix(iA, iB, t) + vec3(0.0, -iK.x * 4.0 * t * (1.0 - t) + iK.y * 0.09 * sin(t * 3.1416) * sin(t * 12.566 + uTime * 71.0), iK.y * 0.05 * sin(t * 3.1416) * sin(uTime * 57.0)); }`)
      .replace('#include <beginnormal_vertex>', `float rt = position.x; vec3 rp = along(rt), rd = normalize(along(rt + 0.02) - along(rt - 0.02)), rs = normalize(cross(rd, abs(rd.y) > 0.9 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 1.0, 0.0))), ru = cross(rs, rd); vec3 objectNormal = ru * cos(position.y) + rs * sin(position.y); vR = vec3(rt * length(iB - iA), position.y, iK.w);`)
      .replace('#include <begin_vertex>', 'vec3 transformed = rp + objectNormal * iK.z;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vR;').replace('#include <color_fragment>', `#include <color_fragment>
      float lay = 0.5 + 0.5 * sin(vR.x * 26.0 + vR.y); diffuseColor.rgb = vR.z > 0.5 ? vec3(0.10, 0.12, 0.24) : vec3(${rope.r.toFixed(3)}, ${rope.g.toFixed(3)}, ${rope.b.toFixed(3)}) * mix(0.55, 1.05, smoothstep(0.15, 0.6, lay));`);
  };
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.name = 'ropes';
  return { mesh, set(all: Rope[]) { const n = Math.min(max, all.length); for (let i = 0; i < n; i++) { const r = all[i]; A.setXYZ(i, ...r.a); B.setXYZ(i, ...r.b); K.setXYZW(i, r.sag, r.hum, r.r, r.wire ? 1 : 0); } g.instanceCount = n; mesh.visible = n > 0; A.needsUpdate = B.needsUpdate = K.needsUpdate = true; } };
}
/** Drops of water that fly and fall back, all of them one draw call. */
export function createDrops(floor: number, max = 160) {
  const g = new THREE.BufferGeometry(), P = new Float32Array(max * 3), S = new Float32Array(max), v = new Float32Array(max * 3), life = new Float32Array(max); g.setAttribute('position', new THREE.BufferAttribute(P, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('aS', new THREE.BufferAttribute(S, 1).setUsage(THREE.DynamicDrawUsage)); let next = 0, some = false;
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uH: { value: 700 } }, vertexShader: 'attribute float aS; uniform float uH; varying float vS; void main(){ vS = aS; vec4 q = viewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * q; gl_PointSize = aS * uH / max(1.0, -q.z); }', fragmentShader: 'varying float vS; void main(){ if (vS < 0.001) discard; vec2 p = gl_PointCoord - 0.5; float d = length(p) * 2.0; if (d > 1.0) discard; float hi = smoothstep(0.45, 0.0, length(p - vec2(-0.12, -0.16)) * 2.0); gl_FragColor = vec4(mix(vec3(0.62, 0.72, 1.0), vec3(1.0, 0.97, 0.9), 0.35 + 0.65 * hi), smoothstep(1.0, 0.7, d) * 0.85); }' });
  const pts = new THREE.Points(g, m); pts.frustumCulled = false; pts.renderOrder = 4; pts.visible = false;
  return {
    points: pts, clear() { S.fill(0); life.fill(0); },
    add(x: number, y: number, z: number, vx: number, vy: number, vz: number, size: number) { const i = next; next = (next + 1) % max; P.set([x, y, z], i * 3); v.set([vx, vy, vz], i * 3); S[i] = size; life[i] = 1; some = true; },
    update(dt: number) { if (!some) return; some = false; for (let i = 0; i < max; i++) { if (!life[i]) continue; const k = i * 3; v[k + 1] -= 15 * dt; P[k] += v[k] * dt; P[k + 1] += v[k + 1] * dt; P[k + 2] += v[k + 2] * dt; if (P[k + 1] < floor && v[k + 1] < 0) { life[i] = 0; S[i] = 0; } else some = true; } pts.visible = some; g.attributes.position.needsUpdate = g.attributes.aS.needsUpdate = true; },
    size(h: number) { m.uniforms.uH.value = h; },
  };
}
/** The seam of foam where a quay lies in the water: a quiet white line, and a bow wave while it is being pulled. */
export function createFoam(max: number, y: number) {
  const g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(1, 1, 24, 1); g.index = q.index; g.setAttribute('position', q.attributes.position); const A = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4).setUsage(THREE.DynamicDrawUsage); g.setAttribute('iA', A); g.instanceCount = 0;
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uTime: U.uTime, uY: { value: y } }, vertexShader: `attribute vec4 iA; uniform float uTime, uY; varying vec2 u; varying float vK, vX; void main(){ u = position.xy + 0.5; vK = iA.z; float k = iA.z, front = smoothstep(0.55, 1.0, u.x), w = iA.y + 0.5 + 0.9 * k, x = iA.x + iA.y * 0.5 + position.x * w; vX = x; float h = 0.16 + 0.5 * k * (0.25 + front) + 0.05 * sin(x * 3.0 + uTime * 5.0);
      gl_Position = projectionMatrix * viewMatrix * vec4(x, uY - 0.06 + u.y * h, iA.w + 0.35 * u.y * k, 1.0); }`, fragmentShader: `uniform float uTime; varying vec2 u; varying float vK, vX; void main(){ float n = 0.5 + 0.5 * sin(vX * 7.0 - uTime * 6.0 + sin(vX * 2.3 + uTime * 3.0) * 2.0), n2 = 0.5 + 0.5 * sin(vX * 17.0 + uTime * 4.0 + u.y * 5.0), e = smoothstep(0.0, 0.05, u.x) * smoothstep(1.0, 0.96, u.x), a = e * smoothstep(1.0, 0.25, u.y + 0.45 * n * n2) * (0.16 + 0.72 * vK); gl_FragColor = vec4(mix(vec3(1.0, 0.92, 0.80), vec3(1.0), vK), a); }` });
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 3; return { mesh: o, set(all: [x: number, w: number, k: number, z: number][]) { const n = Math.min(max, all.length); for (let i = 0; i < n; i++) A.setXYZW(i, ...all[i]); g.instanceCount = n; o.visible = n > 0; A.needsUpdate = true; } };
}
