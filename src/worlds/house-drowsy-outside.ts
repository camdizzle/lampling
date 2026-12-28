/** What a tall window sees of the Drowsy House from outside: it wears a nightcap for a roof and sits in bed, with the quilts up to its floor. Over it the noon of this land, until the house sleeps. */
import * as THREE from 'three';
import { U } from '../art';
import { capMaterial } from '../nightcap';
import { NOISE, Stuff, cells, taper } from './house-two-kit';
import { FRONT, H, QUILT, ROOM } from './house-drowsy-room';

export const sky = () => { const o = new THREE.Mesh(new THREE.PlaneGeometry(330, 230).translate(7, 6, -48), new THREE.ShaderMaterial({ depthWrite: false, fog: false, uniforms: { uTime: U.uTime, uNight: ROOM.uNight }, vertexShader: 'varying vec3 vW; void main(){ vW = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.0); }',
  fragmentShader: /* glsl */ `varying vec3 vW; uniform float uTime, uNight; ${NOISE}
    float stars(vec2 p, float s, float many){ vec2 g = p * s, id = floor(g), q = fract(g) - 0.5; float r = h21(id + s); q -= 0.6 * (vec2(h21(id + 3.1), h21(id + 8.7)) - 0.5); return step(1.0 - many, r) * smoothstep(0.075, 0.02, length(q)) * (0.6 + 0.4 * sin(uTime * (0.7 + r) + r * 50.0)); }
    void main(){ vec2 p = vW.xy; float h = clamp((p.y + 14.0) / 62.0, 0.0, 1.0); vec2 c = p - vec2(-6.0, 34.0); float a = atan(c.x, c.y), r = length(c), ray = smoothstep(-0.2, 0.2, sin(a * 26.0)) * smoothstep(8.0, 26.0, r);
      vec3 day = mix(vec3(0.66, 0.17, 0.12), vec3(0.80, 0.36, 0.07), smoothstep(0.0, 0.5, h)); day += vec3(0.05, 0.035, 0.0) * ray; day = mix(day, vec3(1.0, 0.66, 0.18), smoothstep(9.0, 8.6, r) * 0.9);
      vec3 night = mix(vec3(0.24, 0.13, 0.42), vec3(0.035, 0.045, 0.22), smoothstep(0.0, 0.7, h)); night += (vec3(1.0, 0.9, 0.7) * stars(p, 0.45, 0.3) + vec3(0.7, 0.8, 1.0) * stars(p + 30.0, 1.0, 0.3) * 0.7) * smoothstep(0.1, 0.3, h); vec2 m = p - vec2(-1.0, 33.0); night = mix(night, vec3(1.0, 0.86, 0.56), smoothstep(5.0, 4.7, length(m)) * smoothstep(4.0, 4.4, length(m - vec2(2.2, 1.2))));
      vec3 o = mix(day, night, uNight) * (0.94 + 0.08 * vn(p * vec2(0.7, 4.0))); gl_FragColor = vec4(o, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` })); o.renderOrder = -10; return o; };
/** The bed: hills of quilts, one behind the other, and the big one that hangs down in front. */
export function bed(s: Stuff) {
  const fold = (x: number, z: number, i: number) => 0.55 * Math.sin(x * 0.32 + i * 2.1) + 0.28 * Math.sin(x * 0.83 + z + i) ;
  [[-34, -2.2, 90, 0.9], [-22, -3.4, 74, 1.0], [-12, -3.9, 60, 0.9], [-5.6, -4.4, 48, 0.8]].forEach(([z, y, w, amp], i) => { const g = new THREE.PlaneGeometry(w, 46, 90, 10).translate(7, -23, 0), p = g.attributes.position; for (let j = 0; j < p.count; j++) { const x = p.getX(j), down = -p.getY(j); p.setXYZ(j, x, y - down + amp * fold(x, z, i) * (1 + 0.6 * Math.exp(-down * 0.2)), z + 3.4 * (1 - Math.exp(-down * 0.35)) + 0.5 * Math.sin(x * 0.9 + down * 0.35 + i)); } g.computeVertexNormals(); s.add(g, 0xffffff, QUILT); });
  const g = new THREE.PlaneGeometry(46, 40, 120, 24).translate(7, -20, 0), p = g.attributes.position; for (let j = 0; j < p.count; j++) { const x = p.getX(j), down = -p.getY(j), out = Math.max(0, Math.abs(x - 7) - 7.8); p.setXYZ(j, x, -0.95 - down - 0.5 * Math.min(3, out) + 0.14 * Math.sin(x * 1.3) * Math.exp(-down * 0.3), FRONT - 0.35 + 1.5 * (1 - Math.exp(-down * 0.9)) + down * 0.05 + 0.32 * Math.sin(x * 1.5 + Math.sin(down * 0.3) * 2) * (1 - Math.exp(-down * 0.5))); } g.computeVertexNormals(); s.add(g, 0xffffff, QUILT);
  s.add(taper([[-16, -1.6, FRONT], [-4, -1.15, FRONT - 0.1], [-0.6, -0.86, FRONT], [7, -0.8, FRONT + 0.05], [14.6, -0.86, FRONT], [18, -1.15, FRONT - 0.1], [30, -1.6, FRONT]], u => 0.24 + 0.03 * Math.sin(u * 90), 120, 10), 0xfff0d6, 4);
}
/** The roof: the same cap that he will get, as large as a house. It goes up out of the picture of a wide window, and over to the right. */
export function roof() {
  const { m, tip } = capMaterial(), s = new Stuff(), blue = new THREE.Color(0x3a4aa8), cream = new THREE.Color(0xffe6bc);
  const cv = new THREE.CatmullRomCurve3([[7, H + 0.3, -1.6], [6.9, 13.2, -1.8], [8.2, 17.4, -1.6], [11.4, 19.2, -0.8], [14.2, 17.4, 0.2], [15.0, 14.6, 0.8]].map(p => new THREE.Vector3(...p as [number, number, number]))), r = (u: number) => 0.45 + 7.4 * Math.pow(1 - u, 1.25) * (1 + 0.02 * Math.sin(u * 40)), P = new THREE.Vector3(), T = new THREE.Vector3();
  const body = cells(40, 48, (v, u) => { cv.getPointAt(u, P); cv.getTangentAt(u, T); const a = v * Math.PI * 2, l = Math.hypot(T.x, T.y) || 1, q = r(u); return [P.x + (T.y / l) * Math.cos(a) * q, P.y - (T.x / l) * Math.cos(a) * q, P.z + Math.sin(a) * Math.min(2.7, q)]; }, (_i, j, c) => c.copy(Math.floor(j / 3) % 2 ? cream : blue)); s.add(...body); s.add(new THREE.IcosahedronGeometry(1.15, 4).translate(15.1, 13.6, 0.9), cream);
  const g = s.geometry(), p = g.attributes.position, w = new Float32Array(p.count); for (let i = 0; i < p.count; i++) w[i] = Math.max(0, Math.min(1, (p.getX(i) - 8) / 7)) * (p.getY(i) > 12 ? 1 : 0); g.setAttribute('aBend', new THREE.BufferAttribute(w, 1)); g.computeVertexNormals(); const o = new THREE.Mesh(g, m); m.color.set(0xffffff);
  return { mesh: o, tip };
}
