/** Light and breath over The Still Flats: halos round lamps, smoke from chimneys, salt on the wind and sparks over the water. Each is one draw. */
import * as THREE from 'three';
import { NIGHT_GLSL } from '../art';
import { NOISE, base } from './noon-kit';
import { POOLS_GLSL, WATER } from './flats-water';

const card = () => { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); return g; };
const mesh = (g: THREE.BufferGeometry, m: THREE.ShaderMaterial) => { const o = new THREE.Mesh(g, m); o.frustumCulled = false; return o; };
/** Soft light round every lamp and window. x, y, z, size, then colour. */
export function halos(list: number[]) {
  const n = list.length / 7, g = card(), a = new Float32Array(n * 4), b = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a.set(list.slice(i * 7, i * 7 + 4), i * 4); b.set(list.slice(i * 7 + 4, i * 7 + 7), i * 3); }
  g.setAttribute('iA', new THREE.InstancedBufferAttribute(a, 4)); g.setAttribute('iB', new THREE.InstancedBufferAttribute(b, 3)); g.instanceCount = n;
  return mesh(g, new THREE.ShaderMaterial({ uniforms: base(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute vec4 iA; attribute vec3 iB; varying vec2 vQ; varying vec3 vC; uniform float uTime; void main(){ vQ = position.xy; vec4 w = modelMatrix * vec4(iA.xyz, 1.0), m = viewMatrix * w; vC = iB * (0.90 + 0.10 * sin(uTime * 1.4 + iA.x * 3.0)) * smoothstep(110.0, 18.0, -m.z); m.xy += position.xy * iA.w * 0.5; m.z += 0.3; gl_Position = projectionMatrix * m; }`,
    fragmentShader: 'varying vec2 vQ; varying vec3 vC; void main(){ float d = length(vQ), k = max(0.0, 1.0 - d); gl_FragColor = vec4(vC * (k * k * 0.75 + 0.6 * exp(-d * d * 22.0) * step(d, 1.0)), 1.0); }' }));
}
/** Slow round puffs that lean together. x, y, z, size. */
export function smoke(list: number[], puffs = 9) {
  const n = list.length / 4, g = card(), a = new Float32Array(n * puffs * 4), b = new Float32Array(n * puffs); for (let i = 0; i < n; i++) for (let k = 0; k < puffs; k++) { a.set(list.slice(i * 4, i * 4 + 4), (i * puffs + k) * 4); b[i * puffs + k] = k / puffs + i * 7; }
  g.setAttribute('iA', new THREE.InstancedBufferAttribute(a, 4)); g.setAttribute('iB', new THREE.InstancedBufferAttribute(b, 1)); g.instanceCount = n * puffs;
  return mesh(g, new THREE.ShaderMaterial({ uniforms: base(), transparent: true, depthWrite: false,
    vertexShader: `attribute vec4 iA; attribute float iB; varying vec2 vQ; varying float vT, vS; uniform float uTime; void main(){ vQ = position.xy; float s = floor(iB / 7.0 + 0.001), t = fract(iB - s * 7.0 + uTime * 0.055 + s * 0.37); vT = t; vS = s + floor(iB * 9.0);
      vec3 p = iA.xyz + vec3(0.35 * t * t * 3.2 + 0.22 * sin(t * 7.0 + uTime * 0.5 + s) * t, t * 2.9, 0.0) * iA.w; vec4 m = viewMatrix * modelMatrix * vec4(p, 1.0); m.xy += position.xy * vec2(1.0, sign(modelMatrix[1][1])) * iA.w * mix(0.13, 0.62, t); gl_Position = projectionMatrix * m; }`,
    fragmentShader: `varying vec2 vQ; varying float vT, vS; ${NOISE} void main(){ float d = length(vQ) + 0.34 * (vn(vQ * 2.2 + vS) - 0.5), a = smoothstep(0.86, 0.66, d) * smoothstep(0.0, 0.08, vT) * smoothstep(1.0, 0.45, vT) * 0.42; float up = smoothstep(-0.7, 0.8, vQ.y - vQ.x * 0.5); vec3 c = mix(vec3(0.10, 0.09, 0.30), vec3(0.42, 0.40, 0.86), up); c = mix(vec3(0.95, 0.42, 0.18), c, smoothstep(0.0, 0.16, vT)); gl_FragColor = vec4(c, a); }` }));
}
/** Salt dust that crosses the day, and sparks that hang over the night water. Both halves at once: each speck knows its side. */
export function specks(count = 260) {
  const g = card(), a = new Float32Array(count * 4); for (let i = 0; i < count; i++) a.set([Math.random(), Math.random(), Math.random(), Math.random()], i * 4); g.setAttribute('iA', new THREE.InstancedBufferAttribute(a, 4)); g.instanceCount = count;
  return mesh(g, new THREE.ShaderMaterial({ uniforms: { ...base(), ...WATER }, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    vertexShader: `attribute vec4 iA; varying vec2 vQ; varying float vF, vN; uniform float uTime; ${NIGHT_GLSL} void main(){ vQ = position.xy; float up = step(iA.w, 0.62), t = uTime * (0.25 + 0.5 * iA.z); vec3 p; p.x = mod(iA.x * 44.0 + t * 1.1 - cameraPosition.x, 44.0) - 22.0 + cameraPosition.x; p.z = 4.0 - iA.z * 16.0; float h = pow(iA.y, 1.5) * 7.0 + 0.15 + 0.35 * sin(t * 1.6 + iA.x * 40.0); p.y = up > 0.5 ? h : -h;
      vN = night01(nightField(p)); vF = 0.45 + 0.55 * sin(t * 2.6 + iA.y * 60.0); vec4 m = viewMatrix * vec4(p, 1.0); m.xy += position.xy * mix(vec2(0.10, 0.012), vec2(0.075), vN) * (0.6 + iA.w); gl_Position = projectionMatrix * m; }`,
    fragmentShader: 'varying vec2 vQ; varying float vF, vN; void main(){ float k = max(0.0, 1.0 - length(vQ)); vec3 n = vec3(0.45, 1.0, 1.15) * k * k * max(0.0, vF) * 1.5; gl_FragColor = mix(vec4(vec3(1.0, 0.97, 0.90), 1.0) * smoothstep(0.0, 0.5, k) * 0.5 * max(0.0, vF), vec4(n, 0.0), vN); }' }));
}
/** Every light of the night drawn out over the water behind the walk, long and broken, each straight under its own lamp. Never on the pools: noon shows there. Takes the list of the halos. */
export function glints(list: number[]) {
  const a: number[] = [], b: number[] = []; for (let i = 0; i < list.length; i += 7) { const [x, y, z, s, r, g, l] = list.slice(i, i + 7); if (z > -2.6 || y < 0.2 || y > 13 || s < 0.9) continue; a.push(x, y, z, s); b.push(r, g, l); }
  const g = card(), n = a.length / 4; g.setAttribute('iA', new THREE.InstancedBufferAttribute(new Float32Array(a), 4)); g.setAttribute('iB', new THREE.InstancedBufferAttribute(new Float32Array(b), 3)); g.instanceCount = n;
  const o = mesh(g, new THREE.ShaderMaterial({ uniforms: { ...base(), ...WATER }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
    vertexShader: `attribute vec4 iA; attribute vec3 iB; varying vec2 vQ; varying vec3 vC, vW; varying float vS; uniform float uDay; void main(){ vQ = position.xy; vS = iA.x * 1.7 + iA.y; vec3 c = cameraPosition; float k = c.y / (c.y + iA.y); vec3 p = c + (vec3(iA.x, -iA.y, iA.z) - c) * k; vec2 d = p.xz - c.xz; float D = length(d); d /= D; float l = D * (0.10 + 0.012 * iA.y), w = 0.12 + 0.085 * iA.w;
      p.xz += d * l * position.y + vec2(-d.y, d.x) * w * position.x; p.y = 0.012; vW = p; float on = step(uDay, 0.0) * step(0.0, c.y) * abs(uDay); vC = iB * on * smoothstep(120.0, 30.0, D); gl_Position = on > 0.0 ? projectionMatrix * viewMatrix * vec4(p, 1.0) : vec4(2.0, 2.0, 2.0, 1.0); }`,
    fragmentShader: `varying vec2 vQ; varying vec3 vC, vW; varying float vS; uniform float uTime; ${NOISE} ${NIGHT_GLSL} ${POOLS_GLSL} void main(){ float r = vn(vec2(vS * 9.0 + vQ.x * 0.7, vW.z * 2.6 - uTime * 0.5)), x = vQ.x + 0.55 * (vn(vec2(vS, vW.z * 1.7 - uTime * 0.4)) - 0.5), a = exp(-x * x * 5.0) * smoothstep(1.0, 0.35, abs(vQ.y)) * smoothstep(0.30, 0.62, r) * smoothstep(1.0, 0.7, abs(vQ.x));
      a *= smoothstep(-1.25, -1.9, vW.z) * smoothstep(0.0, 0.3, poolEdge(vW.xz)) * night01(nightField(vec3(vW.x, 0.0, vW.z))); gl_FragColor = vec4(vC * a * 3.4, 1.0); }` })); o.renderOrder = 0; return o;
}
