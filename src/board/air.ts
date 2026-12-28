/** What hangs in the air over the places of a board once they are awake: small lights everywhere, and here and there leaves that fall or letters that rise. */
import * as THREE from 'three';
import { rng } from '../art';
import { TAIL, card, fixed, inst } from '../map-kit';
import type { Ground } from './space';

export interface Drifting { /** the place it hangs over */ at: string; kind: 'leaf' | 'letter'; n: number; /** how wide, how deep, and how high it goes */ w: number; h: number; up: number }
export interface AirPaint { /** most lights, and every fifth */ light?: string; other?: string; leaf?: [string, string] }
const KIND = { light: 0, leaf: 1, letter: 2 };
export function createAir(sp: Ground, things: Drifting[], o: AirPaint = {}) {
  const R = rng(12), g = card(), a: number[] = [], k: number[] = []; const add = (id: string, n: number, kind: number, w: number, h: number, up: number) => { const [c, r] = sp.FOOT[id]; for (let i = 0; i < n; i++) { a.push(sp.X(c) + (R() - 0.5) * w, sp.land(c, r) + R() * up, sp.Z(r) + (R() - 0.35) * h, up); k.push(kind, sp.lit(id), R() * 50, R()); } };
  for (const t of things) add(t.at, t.n, KIND[t.kind], t.w, t.h, t.up); for (const id of sp.web.played) add(id, 12, KIND.light, 3.0, 2.4, 1.4); inst(g, 'aP', a, 4); inst(g, 'aK', k, 4);
  return fixed(g, new THREE.ShaderMaterial({ uniforms: sp.B, transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: /* glsl */ `attribute vec4 aP, aK; varying vec2 vU; varying vec3 vC; varying float vK, vA; uniform float uTime, uS[${sp.size}]; void main(){ vU = position.xy; vK = aK.x; float l = uS[int(aK.y + 0.5)], t = uTime * (0.25 + aK.w * 0.2) + aK.z; vec3 p = aP.xyz; vec2 q = position.xy; float s; vA = l;
      if (vK < 0.5) { p += vec3(sin(t) * 0.35, sin(t * 0.8 + 2.0) * 0.2, cos(t * 0.6) * 0.3); float b = pow(0.5 + 0.5 * sin(t * 5.0), 2.0); vC = (aK.w > 0.8 ? ${o.other ?? 'vec3(0.5, 1.6, 1.2)'} : ${o.light ?? 'vec3(1.9, 1.1, 0.4)'}); vA *= b; s = 0.055; }
      else { float v = fract(t * (vK < 1.5 ? 0.45 : 0.30)); p.y += (vK < 1.5 ? 1.0 - v : v) * aP.w - fract(aP.y) * 0.4; p.x += 0.28 * sin(v * 9.0 + aK.z) + (vK < 1.5 ? 0.0 : v * 0.5); vA *= smoothstep(0.0, 0.12, v) * smoothstep(1.0, 0.85, v); float r = t * 4.0, f = 0.35 + 0.65 * abs(cos(t * 6.0 + aK.z)); q = vec2(q.x, q.y * (vK < 1.5 ? 0.55 : 0.66) * f); q = mat2(cos(r), sin(r), -sin(r), cos(r)) * q; vC = vK < 1.5 ? mix(${o.leaf?.[0] ?? 'vec3(1.0, 0.45, 0.08)'}, ${o.leaf?.[1] ?? 'vec3(1.25, 0.80, 0.22)'}, aK.w) : vec3(1.15, 1.05, 0.88) * (0.75 + 0.35 * f); s = vK < 1.5 ? 0.075 : 0.085; }
      vec4 m = viewMatrix * vec4(p, 1.0); m.xy += q * s; gl_Position = vA < 0.01 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * m; }`,
    fragmentShader: `varying vec2 vU; varying vec3 vC; varying float vK, vA; void main(){ float a = vK < 0.5 ? smoothstep(1.0, 0.1, length(vU)) : vK < 1.5 ? smoothstep(0.0, 0.12, 1.0 - abs(vU.y) - vU.x * vU.x) : 1.0; vec3 c = vC; if (vK > 1.5) c *= 1.0 - 0.35 * smoothstep(0.12, 0.0, abs(abs(vU.x) - vU.y - 0.1)); gl_FragColor = vec4(c, a * vA); ${TAIL} }` }), 13);
}
