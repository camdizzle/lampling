/** What lies round the box: the strip of night under the curled corner. A deep sky with large stars, and the layers of the paper land seen from below, blue in the dark. When the box folds open, all of this comes in. */
import * as THREE from 'three';
import { U, noise } from '../art';
import { NOISE } from './house-two-kit';

const Z = -48;
const sky = () => { const o = new THREE.Mesh(new THREE.PlaneGeometry(330, 210).translate(7, 6, Z), new THREE.ShaderMaterial({ depthWrite: false, fog: false, uniforms: { uTime: U.uTime }, vertexShader: 'varying vec3 vW; void main(){ vW = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.0); }',
  fragmentShader: /* glsl */ `varying vec3 vW; uniform float uTime; ${NOISE} float fb(vec2 p){ return 0.55 * vn(p) + 0.3 * vn(p * 2.1 + 3.0) + 0.15 * vn(p * 4.3); }
    vec3 stars(vec2 p, float s, float many, float size){ vec2 g = p * s, id = floor(g), q = fract(g) - 0.5; float r = h21(id + s); q -= 0.62 * (vec2(h21(id + 3.1), h21(id + 8.7)) - 0.5); float d = length(q), on = step(1.0 - many, r), tw = 0.65 + 0.35 * sin(uTime * (0.7 + r * 1.6) + r * 50.0);
      float a = max(0.0, 1.0 - abs(q.x * q.y) * 900.0) * exp(-d * 16.0); return mix(vec3(1.0, 0.86, 0.62), vec3(0.80, 0.86, 1.0), h21(id + 5.0)) * on * tw * (smoothstep(size, size * 0.3, d) + 0.55 * a * step(0.93, r) + 0.18 * exp(-d * 9.0)); }
    void main(){ vec2 p = vW.xy; float h = clamp((p.y + 16.0) / 60.0, 0.0, 1.0); vec3 c = mix(vec3(0.50, 0.17, 0.36), vec3(0.13, 0.055, 0.32), smoothstep(0.0, 0.26, h)); c = mix(c, vec3(0.022, 0.024, 0.15), smoothstep(0.14, 0.52, h)); c = mix(c, vec3(0.008, 0.012, 0.07), smoothstep(0.5, 1.0, h));
      vec2 b = mat2(0.86, 0.5, -0.5, 0.86) * (p - vec2(6.0, 24.0)); float band = exp(-b.y * b.y * 0.010), dust = fb(b * vec2(0.09, 0.15) + 4.0); c += band * (0.05 * vec3(0.45, 0.35, 1.0) + 0.16 * vec3(0.62, 0.45, 0.95) * smoothstep(0.42, 0.85, dust)) * smoothstep(0.1, 0.5, h); c *= 1.0 - 0.45 * band * smoothstep(0.55, 0.78, fb(b * vec2(0.13, 0.30) + 11.0));
      float up = smoothstep(0.08, 0.26, h); c += (stars(p, 0.42, 0.30, 0.075) + stars(p + 40.0, 0.95, 0.34, 0.07) * 0.8 + stars(p + 90.0, 2.1, 0.30 + 0.3 * band, 0.075) * 0.5) * up;
      gl_FragColor = vec4(c, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` })); o.renderOrder = -10; return o; };

/** One sheet of the land, torn along its upper edge, which catches the light of the stars. */
function layer(z: number, y: number, wave: number, seed: number, deep: number, edge: number) {
  const N = 160, w = 170, P: number[] = [], A: number[] = [], I: number[] = []; for (let i = 0; i <= N; i++) { const x = -78 + (w * i) / N, t = y + wave * (noise(x * 0.055 + seed, seed) * 2 - 1) + wave * 0.35 * (noise(x * 0.21 + seed * 2, seed) * 2 - 1) + 0.12 * noise(x * 1.9, seed); P.push(x, t, z, x, t - 0.34, z + 0.05, x, -60, z); A.push(0, 1, 2); if (i < N) { const q = i * 3; I.push(q, q + 1, q + 3, q + 3, q + 1, q + 4, q + 1, q + 2, q + 4, q + 4, q + 2, q + 5); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aE', new THREE.Float32BufferAttribute(A, 1)); g.setIndex(I);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ fog: false, side: THREE.DoubleSide, uniforms: { uDeep: { value: new THREE.Color(deep) }, uEdge: { value: new THREE.Color(edge) } }, vertexShader: 'attribute float aE; varying float vE; varying vec3 vW; void main(){ vE = aE; vW = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: /* glsl */ `varying float vE; varying vec3 vW; uniform vec3 uDeep, uEdge; ${NOISE} void main(){ float k = smoothstep(1.0, 0.0, vE); vec3 c = mix(uDeep, uEdge, k * k * 0.9 + 0.10); c *= 0.80 + 0.26 * vn(vW.xy * vec2(0.5, 5.0)) + 0.12 * vn(vW.xy * 0.25); c = mix(c, uDeep * 0.45, smoothstep(0.0, 26.0, -vW.y));
      gl_FragColor = vec4(c, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` })); return m;
}
export function outside() {
  const g = new THREE.Group(); g.add(sky(), layer(-40, -1.5, 3.2, 3, 0x3a2a78, 0x8f74c8), layer(-32, -3.6, 2.6, 9, 0x2c2470, 0x7f7ad0), layer(-24, -5.0, 2.0, 15, 0x231f63, 0x6f7cd6), layer(-16.5, -5.6, 1.5, 22, 0x1b1a55, 0x6485d8), layer(-12, -9.2, 1.3, 31, 0x2a1a5e, 0x9a72d0), layer(-9, -12.6, 1.2, 40, 0x18225e, 0x5f8fd6), layer(-6, -15.8, 1.0, 52, 0x2c1650, 0xb06ab0), layer(-3, -18.6, 0.9, 61, 0x141a4a, 0x5a7cc8)); return g;
}
