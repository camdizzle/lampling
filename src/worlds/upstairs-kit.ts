/** What the Sea Upstairs is made of: the shape of its ridge and of the sea that hangs over it, its own surfaces (slate on edge, turf, linen, heather), and the ceiling of water itself. Shapes are gathered with `Build` (ferry-kit.ts). */
import * as THREE from 'three';
import { U, noise } from '../art';
import { level } from '../level';
import { SEA as SHARED, SEA_GLSL } from '../sea';
import { SEAS } from '../levels/upstairs';
import { stuff, type Stuff } from './ferry-kit';
import { SEA } from './upstairs-look';

export const SLATE = 13, TURF = 14, LINEN = 15, BELLS = 16, /** sailcloth: broad stripes, white and its own colour */ SAIL = 17;
const ease = (a: number, b: number, v: number) => THREE.MathUtils.smoothstep(v, a, b);
/** How high the underside of the sea hangs over `x`, smoothly from piece to piece. */
export function ceil(x: number) { for (let i = 0; i < SEAS.length; i++) { const a = SEAS[i], b = SEAS[i + 1]; if (x <= a.x + a.w || !b) return a.y; if (x < b.x) return a.y + (b.y - a.y) * ease(a.x + a.w, b.x, x); } return SEAS[0].y; }
/** The highest stone at `x`; far below where the ridge is broken. */
export const topAt = (x: number) => { let y = -30; for (const o of level.solids) if (o.kind === 'ground' && x >= o.x && x <= o.x + o.w) y = Math.max(y, o.y + o.h); return y; };
/** The heather behind the path: the same heights, worn round, and gone where the ridge is broken. */
export function heath(x: number) { let s = 0, n = 0, low = 99; for (let d = -2.8; d <= 2.81; d += 0.7) { const y = topAt(x + d), w = 1 - Math.abs(d) / 3.6; low = Math.min(low, y); s += Math.max(y, -12) * w; n += w; } return low < -20 ? Math.min(s / n, topAt(x)) - 1.2 : s / n; }

/** `stuff`, and four surfaces more. */
export function ridgeStuff(o: THREE.MeshStandardMaterialParameters = {}): Stuff {
  const m = stuff({ side: THREE.DoubleSide, roughness: 0.78, ...o }), first = m.onBeforeCompile;
  m.onBeforeCompile = (sh, r) => {
    first.call(m, sh, r);
    sh.fragmentShader = sh.fragmentShader.replace('#include <roughnessmap_fragment>', `
      if (kd == 13.0) { float lay = vv(vec2(q.x * 5.0 + vWq.x * 0.3, q.y * 0.35)), fine = vv(vec2(q.x * 19.0, q.y * 1.3)), big = vv(vWq.xy * 0.5 + vWq.z); vec3 d = diffuseColor.rgb * (0.62 + 0.55 * lay + 0.22 * fine) * (0.8 + 0.4 * big);
        float hue = hh(floor(vec2(vWq.x * 1.3 + 0.4 * big, vWq.z))); d *= mix(vec3(0.86, 0.94, 1.0), vec3(1.25, 0.98, 1.12), hue); float moss = vv(vWq.xy * vec2(2.6, 0.9) + 9.0) * 0.75 + 0.25 * vv(vWq.xy * 9.0); d = mix(d, vec3(0.20, 0.46, 0.36), smoothstep(0.76, 0.86, moss) * 0.45); diffuseColor.rgb = mix(d, diffuseColor.rgb * 0.95, away); shiny = 0.45 * lay; }
      else if (kd == 14.0) { vec2 g = vWq.xz + vWq.y * vec2(0.3, 0.6); float s = vv(g * 0.5) * 0.5 + vv(g * 2.1) * 0.3 + vv(g * vec2(11.0, 6.0)) * 0.2, h = vv(g * 0.8 + 31.0); vec3 d = diffuseColor.rgb * (0.55 + 0.95 * s); d = mix(d, d.brg * vec3(1.5, 0.75, 1.1), smoothstep(0.55, 0.75, h) * 0.55); d = mix(d, vec3(0.34, 0.46, 0.68) * (0.6 + 0.7 * vv(g * vec2(1.3, 5.0))), smoothstep(0.62, 0.68, vv(g * vec2(0.9, 1.5) + 3.0)) * 0.75); diffuseColor.rgb = d; }
      else if (kd == 15.0) { float s = vv(q * 30.0), f = vv(vec2(q.x * 1.3, q.y * 2.6) + 5.0); diffuseColor.rgb *= (0.92 + 0.12 * s) * (0.84 + 0.26 * f); }
      else if (kd == 17.0) { float e = 0.02 + away * 0.05, f = abs(fract(q.y * 0.92) - 0.5); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.95, 0.90, 1.0), smoothstep(0.25 - e, 0.25 + e, f)) * (0.9 + 0.12 * vv(q * 7.0)); }
      else if (kd == 16.0) { diffuseColor.rgb *= 0.7 + 0.6 * vv(vWq.xy * 9.0 + vWq.z * 7.0); }
#include <roughnessmap_fragment>`);
  };
  m.customProgramCacheKey = () => 'upstairs-stuff'; return m;
}

/** The sea overhead, far away: behind the pieces that hang close by it goes on as one, and always lies above whoever looks. Near, it follows the pieces; far off it follows `eye`. */
export function vault() {
  const uEye = { value: 11 }, x0 = -90, x1 = 330, z0 = -15.6, z1 = -230, nx = 210, nz = 26, p: number[] = [], h: number[] = [], id: number[] = [];
  // Behind the pieces its steps are long slopes.
  const calm = Array.from({ length: nx + 1 }, (_, i) => { let a = 0, n = 0; for (let d = -13; d <= 13; d++) { const w = 1 + Math.cos((d / 14) * Math.PI); a += w * ceil(x0 + ((x1 - x0) * i) / nx + d); n += w; } return a / n; });
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = x0 + ((x1 - x0) * i) / nx, k = j / nz; p.push(x, 0, z0 + (z1 - z0) * k * k); h.push(calm[i]); }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + nx + 1; id.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('aH', new THREE.Float32BufferAttribute(h, 1)); g.setIndex(id);
  const c = (v: number) => ({ value: new THREE.Color(v) }), m = new THREE.Mesh(g, new THREE.ShaderMaterial({ side: THREE.DoubleSide, transparent: true, depthWrite: false, uniforms: { ...SHARED, uEye, uVoid: c(SEA.fog) },
    vertexShader: 'attribute float aH; uniform float uEye; varying vec3 vP; void main(){ vec3 q = position; float k = smoothstep(-20.0, -62.0, q.z); q.y = mix(aH, uEye + (aH - uEye) * 0.12, k) + 0.5 * k * sin(q.x * 0.11 + q.z * 0.07); vP = q; gl_Position = projectionMatrix * viewMatrix * vec4(q, 1.0); }',
    fragmentShader: `varying vec3 vP; uniform sampler2D uGrain; uniform vec3 uVoid; ${SEA_GLSL}
      void main(){ vec3 d = vP - cameraPosition; float L = length(d), t = uSea[1].w, graze = abs(d.y) / L, day = max(seaDay(vP), smoothstep(0.35, 0.95, uSea[10].x)); vec2 p = vP.xz * vec2(0.045, 0.11);
        vec2 w = texture2D(uGrain, (p + vec2(t * 0.02, 0.0)) * 0.125).rg; w.y = texture2D(uGrain, (p * 1.3 + vec2(5.2, t * 0.015)) * 0.125).g; float n = texture2D(uGrain, (p * 0.8 + w * 2.6 + vec2(-t * 0.03, 0.0)) * 0.125).r;
        float far = smoothstep(18.0, 120.0, L), f = n * 6.0 + w.x * 2.0, thread = pow(0.5 + 0.5 * sin(f * 3.4557), 6.0), fine = pow(0.5 + 0.5 * sin(f * 10.367 + 1.0), 14.0) * (1.0 - far);
        vec3 pearl = mix(uSea[2].rgb, uSea[7].rgb, smoothstep(0.32, 0.62, n)); pearl = mix(pearl, uSea[8].rgb, smoothstep(0.52, 0.78, w.y + n * 0.2));
        vec3 c = mix(mix(uSea[6].rgb, vec3(0.05, 0.42, 0.52), day), mix(pearl, vec3(0.2, 0.8, 0.75), day) * 0.85, smoothstep(0.30, 0.68, n)) * (0.55 + 0.45 * smoothstep(0.0, 0.3, graze)) + uSea[5].rgb * (thread * 0.45 + fine * 0.22);
        float off = smoothstep(52.0, 200.0, L); c = mix(c, mix(uSea[6].rgb * 0.42, vec3(0.5, 0.8, 0.8), uSea[10].x), off * 0.8); float a = smoothstep(-15.6, -20.0, vP.z) * (1.0 - smoothstep(130.0, 225.0, L)) * 0.95; gl_FragColor = vec4(c, a); }` }));
  m.renderOrder = -2; m.frustumCulled = false; return { mesh: m, /** how high it lies over whoever looks */ eye: uEye };
}

/** Soft clouds that lie in the dark under the ridge, in one call: x, y, z, how wide, how high, how strong. */
export function mist(at: [number, number, number, number, number, number][], low: number, high: number) {
  const g = new THREE.InstancedBufferGeometry(), P = new THREE.PlaneGeometry(2, 2); g.index = P.index; g.setAttribute('position', P.attributes.position); g.setAttribute('aP', new THREE.InstancedBufferAttribute(new Float32Array(at.flatMap(a => a.slice(0, 3))), 3)); g.setAttribute('aS', new THREE.InstancedBufferAttribute(new Float32Array(at.flatMap(a => a.slice(3))), 3)); g.instanceCount = at.length;
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: true, uniforms: { ...THREE.UniformsLib.fog, uTime: U.uTime, uGrain: SHARED.uGrain, uA: { value: new THREE.Color(low) }, uB: { value: new THREE.Color(high) } },
    vertexShader: 'attribute vec3 aP, aS; varying vec3 vQ; varying float vN; uniform float uTime;\n#include <fog_pars_vertex>\nvoid main(){ vQ = vec3(position.xy, aS.z); vN = aP.x * 0.013 + aP.z * 0.031; vec4 mvPosition = modelViewMatrix * vec4(aP + vec3(position.x * aS.x + 1.5 * sin(uTime * 0.05 + vN * 9.0), position.y * aS.y, 0.0), 1.0); gl_Position = projectionMatrix * mvPosition;\n#include <fog_vertex>\n}',
    fragmentShader: `varying vec3 vQ; varying float vN; uniform vec3 uA, uB; uniform float uTime; uniform sampler2D uGrain;\n#include <fog_pars_fragment>\nvoid main(){ vec2 q = vQ.xy; float n = texture2D(uGrain, q * vec2(0.16, 0.05) + vN + vec2(uTime * 0.0016, 0.0)).r, m = texture2D(uGrain, q * vec2(0.33, 0.12) - vN + vec2(uTime * 0.0024, n * 0.2)).g, a = smoothstep(1.0, 0.25, length(q)) * smoothstep(0.30, 0.72, n * 0.65 + m * 0.35 + 0.15 * (1.0 - abs(q.y))); gl_FragColor = vec4(mix(uA, uB, smoothstep(-0.3, 0.7, q.y + n - 0.4)), a * vQ.z);\n#include <fog_fragment>\n}` })); m.frustumCulled = false; m.renderOrder = 1; return m;
}

/** Dew: from every blade it rises, up into the sea. One call. */
export function dew(n: number, color: number) {
  const p = new Float32Array(n * 3), k = new Float32Array(n * 2); for (let i = 0; i < n; i++) { const x = -14 + ((i * 0.6180339) % 1) * 262, y = topAt(x); p.set([x, Math.max(-6, y), -3.6 + ((i * 0.7548776) % 1) * 5], i * 3); k.set([(i * 0.5698402) % 1, ceil(x)], i * 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('aK', new THREE.BufferAttribute(k, 2));
  const m = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uTime: U.uTime, uC: { value: new THREE.Color(color) }, uPx: { value: 300 } },
    vertexShader: 'attribute vec2 aK; varying float vA; uniform float uTime, uPx; void main(){ float k = fract(uTime * (0.045 + 0.03 * aK.x) + aK.x * 7.0), e = k * k; vec3 q = position; q.y = mix(q.y, aK.y, e); q.x += 0.25 * sin(uTime * 0.7 + aK.x * 40.0) * k; vA = smoothstep(0.0, 0.08, k) * (1.0 - smoothstep(0.93, 1.0, k)); vec4 mv = modelViewMatrix * vec4(q, 1.0); gl_Position = projectionMatrix * mv; gl_PointSize = uPx * (0.07 + 0.05 * aK.x) / -mv.z * 6.0; }',
    fragmentShader: 'varying float vA; uniform vec3 uC; void main(){ vec2 q = gl_PointCoord * 2.0 - 1.0; float r = dot(q, q); if (r > 1.0) discard; gl_FragColor = vec4(uC * (0.25 + 1.3 * pow(1.0 - r, 3.0)) * vA * 0.7, 1.0); }' })); m.frustumCulled = false; m.renderOrder = 5; return m;
}
export const wander = (x: number, k = 1) => noise(x * k, 3.7) - 0.5;
