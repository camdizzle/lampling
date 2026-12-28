/** What both worlds' maps are built with: shader noise, camera-facing cards, and small lights that glow by a state number. */
import * as THREE from 'three';

export const NOISE = /* glsl */ `
float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(h21(i), h21(i+vec2(1,0)), f.x), mix(h21(i+vec2(0,1)), h21(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 4; i++) { s += a * vn(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 3.1; a *= 0.5; } return s; }`;
export const TAIL = `\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n`;

export const card = () => { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); return g; };
export const inst = (g: THREE.InstancedBufferGeometry, k: string, a: number[], n: number) => { g.instanceCount = a.length / n; g.setAttribute(k, new THREE.InstancedBufferAttribute(new Float32Array(a), n)); };
export const fixed = (g: THREE.BufferGeometry, m: THREE.Material, order: number) => { const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = order; return o; };

/** Halos and little flames, each tied to a state slot. */
export class Lights {
  private hp: number[] = []; private hc: number[] = []; private hy: number[] = []; private fp: number[] = []; private fc: number[] = [];
  halo(p: THREE.Vector3, size: number, c: THREE.ColorRepresentation, power: number, slot: number, tall = 1) { const q = new THREE.Color(c); this.hp.push(p.x, p.y, p.z, size); this.hc.push(q.r * power, q.g * power, q.b * power, slot); this.hy.push(tall); return this; }
  flame(p: THREE.Vector3, size: number, c: THREE.ColorRepresentation, slot: number) { const q = new THREE.Color(c); this.fp.push(p.x, p.y, p.z, size); this.fc.push(q.r, q.g, q.b, slot); return this; }
  /** `uniforms`: the map's own state, with `uS`, `uTime` and `uDay`. */
  build(into: THREE.Object3D, uniforms: { [k: string]: THREE.IUniform }) {
    const size = (uniforms.uS.value as Float32Array).length, h = card(), f = card(); inst(h, 'aP', this.hp, 4); inst(h, 'aC', this.hc, 4); inst(h, 'aY', this.hy, 1); inst(f, 'aP', this.fp, 4); inst(f, 'aC', this.fc, 4);
    const both = { uniforms, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending };
    into.add(fixed(h, new THREE.ShaderMaterial({ ...both,
      vertexShader: `attribute vec4 aP, aC; attribute float aY; varying vec2 vU; varying vec3 vC; uniform float uTime, uS[${size}], uDay; void main(){ vU = position.xy; float l = uS[int(aC.w + 0.5)]; vC = aC.rgb * l * (0.9 + 0.1 * sin(uTime * 2.3 + aP.x * 5.0)) * (1.0 - uDay * 0.35);
        vec4 mv = viewMatrix * vec4(aP.xyz, 1.0); mv.xy += position.xy * vec2(1.0, aY) * aP.w; mv.z += 0.25; gl_Position = l < 0.01 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * mv; }`,
      fragmentShader: `varying vec2 vU; varying vec3 vC; void main(){ float a = max(0.0, 1.0 - length(vU)); gl_FragColor = vec4(vC * (a * a * 0.45 + pow(a, 5.0) * 0.6), 1.0); ${TAIL} }` }), 12));
    into.add(fixed(f, new THREE.ShaderMaterial({ ...both, blending: THREE.NormalBlending,
      vertexShader: `attribute vec4 aP, aC; varying vec2 vU; varying vec3 vC; varying float vS, vL; uniform float uTime, uS[${size}]; void main(){ vU = position.xy; vL = uS[int(aC.w + 0.5)]; vS = aP.x * 3.7 + aP.z; vC = aC.rgb;
        vec4 mv = viewMatrix * vec4(aP.xyz, 1.0); mv.xy += (position.xy * vec2(0.62, 1.0) + vec2(0.0, 0.8)) * aP.w * (0.4 + 0.6 * vL); mv.z += 0.05; gl_Position = vL < 0.01 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * mv; }`,
      fragmentShader: `varying vec2 vU; varying vec3 vC; varying float vS, vL; uniform float uTime; ${NOISE}
        void main(){ vec2 p = vU; float y = p.y * 0.5 + 0.5; p.x += (vn(vec2(vS, y * 2.6 - uTime * 2.6)) - 0.5) * 0.75 * y * y + 0.12 * sin(uTime * 3.0 + vS) * y; float w = 0.86 * pow(y, 0.42) * pow(max(0.0, 1.0 - y), 0.78) * 1.55, k = 1.0 - abs(p.x) / max(w, 0.001); float a = smoothstep(0.0, 0.22, k) * smoothstep(0.0, 0.06, y);
          float hot = smoothstep(0.25, 0.95, k * (1.15 - y * 0.75)); gl_FragColor = vec4(mix(vC * 1.7, mix(vC, vec3(1.0), 0.72) * 2.7, hot), a * min(1.0, vL * 1.5)); ${TAIL} }` }), 11));
  }
}
