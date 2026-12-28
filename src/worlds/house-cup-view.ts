/** What he sees from the Cup, and more of it with each bounce: the sea at his feet, the islands in their spiral round the empty seat, the hills of the rim, the far shore, and behind that, very large, another cup, the right way up. The whole land tips a little towards him as he rises, as if he leaned over it, and the rim sinks away faster than it would by itself. */
import * as THREE from 'three';
import { U, noise, rng } from '../art';
import { CHINA_GLSL, SEA } from './house-cup-china';
import { isles, nightSea, type Isle } from './house-sail-outside';
import { K, NOISE, PLAIN, Stuff, clamp01, ease, mix } from './house-two-kit';

const SEAT = { x: 4, z: -118 };
/** Fifteen islands along a spiral, as on the board: from close by, round to the left, and in. */
const RING: Isle[] = Array.from({ length: 15 }, (_, i) => { const u = i / 14, a = 1.25 + u * 8.6, r = mix(66, 24, u); return { x: SEAT.x + Math.cos(a) * r * 1.18, z: SEAT.z + Math.sin(a) * r * 0.92, r: mix(8.6, 5.6, u) * (0.85 + 0.3 * ((i * 7) % 5) / 4), h: 3.2 + ((i * 5) % 4), homes: 2 + ((i * 3) % 4), seed: 50 + i * 3 }; }).filter(o => o.z < -34 || Math.abs(o.x - 7) > 22);
const HAZE = new THREE.Color(0xd05a78);
export const horizon = new THREE.Color(0x12423c);

/** The night: bottle green, a lime band low down, stars, and where the other cup stands a glow that comes with `uSee`. It hangs round the camera. */
const see = { value: 0 }, /** where the other cup stands, from side to side: on a narrow picture nearer to the middle */ side = { value: 66 };
function sky() {
  const m = new THREE.Mesh(new THREE.SphereGeometry(500, 32, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { uTime: U.uTime, uSee: see, uSide: side }, vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: /* glsl */ `varying vec3 vD; uniform float uTime, uSee, uSide; ${NOISE}
      vec3 stars(vec2 p, float many, float size){ vec2 id = floor(p), q = fract(p) - 0.5; float r = h21(id + 3.0); q -= 0.6 * (vec2(h21(id + 3.1), h21(id + 8.7)) - 0.5); float d = length(q), tw = 0.7 + 0.3 * sin(uTime * (0.6 + r * 1.5) + r * 50.0); return mix(vec3(1.0, 0.86, 0.62), vec3(0.78, 0.96, 0.92), h21(id + 5.0)) * step(1.0 - many, r) * tw * (smoothstep(size, size * 0.3, d) + 0.22 * exp(-d * 10.0)); }
      void main(){ vec3 d = normalize(vD); float h = d.y, a = atan(d.x, -d.z); vec3 c = mix(vec3(0.020, 0.115, 0.092), vec3(0.002, 0.036, 0.034), smoothstep(0.0, 0.17, h)); c = mix(c, vec3(0.001, 0.008, 0.014), smoothstep(0.10, 0.42, h)); c += vec3(0.16, 0.24, 0.05) * exp(-max(0.0, h) * 16.0) * 0.4; c = mix(c, vec3(0.36, 0.045, 0.10), smoothstep(0.03, -0.06, h));
        float cl = smoothstep(0.52, 0.80, 0.6 * vn(vec2(a * 5.0 + uTime * 0.004, h * 26.0)) + 0.4 * vn(vec2(a * 13.0, h * 60.0))); c += vec3(0.02, 0.07, 0.05) * cl * smoothstep(0.45, 0.02, h);
        c += (stars(vec2(a, h) * 16.0, 0.34, 0.06) + 0.8 * stars(vec2(a, h) * 34.0 + 9.0, 0.36, 0.07) + 0.5 * stars(vec2(a, h) * 70.0 + 4.0, 0.34, 0.09)) * smoothstep(0.04, 0.2, h);
        vec2 g = vec2((a - (uSide - 7.0) / 425.0) * 0.9, h - 0.08); c += uSee * (vec3(1.0, 0.62, 0.30) * 0.17 * exp(-dot(g, g) * 60.0) + vec3(0.9, 0.35, 0.28) * 0.035 * exp(-dot(g, g) * 9.0));
        gl_FragColor = vec4(c, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` })); m.renderOrder = -12; m.frustumCulled = false; return m;
}
/** A ridge of hills from left to right, with a bright edge of moss; dark towards its foot, where mist lies on it. */
function ridge(z: number, w: number, y: (x: number) => number, deep: number, edge: number, mist: number, lamps = 0) {
  const N = 150, P: number[] = [], A: number[] = [], I: number[] = []; for (let i = 0; i <= N; i++) { const x = 7 + (i / N - 0.5) * w, t = y(x); P.push(x, t, z, x, SEA - 26, z); A.push(1, 0); if (i < N) { const q = i * 2; I.push(q, q + 1, q + 2, q + 2, q + 1, q + 3); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aE', new THREE.Float32BufferAttribute(A, 1)); g.setIndex(I);
  return new THREE.Mesh(g, new THREE.ShaderMaterial({ fog: false, side: THREE.DoubleSide, uniforms: { uDeep: { value: K(deep).clone() }, uEdge: { value: K(edge).clone() }, uMist: { value: K(mist).clone() }, uLamps: { value: lamps }, uAt: { value: 0 } }, vertexShader: 'attribute float aE; varying float vE; varying vec3 vP; void main(){ vE = aE; vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: /* glsl */ `varying float vE; varying vec3 vP; uniform vec3 uDeep, uEdge, uMist; uniform float uLamps, uAt; ${NOISE} vec2 crowns(vec2 p, float size){ vec2 best = vec2(-9.0, 0.0); vec2 u = p / size; float row = floor(u.y); for (int j = 0; j < 2; j++) { float r = row - float(j), sh = h21(vec2(r, 3.0)); for (int i = -1; i <= 1; i++) { float x = floor(u.x + sh) + float(i); float w = h21(vec2(x, r + 7.0)); vec2 c = vec2(x + 0.5 - sh + (w - 0.5) * 0.4, r + 0.55 + (w - 0.5) * 0.3), d = (u - c) / (0.66 + 0.25 * w); float q = dot(d, d); if (q < 1.0 && -r > best.x) best = vec2(-r, 0.55 * sqrt(1.0 - q) + 0.45 * clamp(d.y * 0.8 - d.x * 0.3 + 0.35, 0.0, 1.0) + 0.16 * w); } } return best; }
    void main(){ float n = vn(vP.xy * 0.055 + 3.0), t = crowns(vP.xy + 3.0 * vec2(n), 4.6).y; vec3 c = mix(uDeep * 0.55, uEdge, t * t * (0.18 + 0.75 * smoothstep(0.72, 1.0, vE)) * (0.6 + 0.7 * n)); c = mix(uMist, c, smoothstep(${(SEA - 1).toFixed(1)}, ${(SEA + 17).toFixed(1)}, vP.y + uAt + n * 7.0));
      vec2 q = vP.xy * 0.16, id = floor(q), f = fract(q) - 0.5; float on = step(1.0 - uLamps, h21(id)) * step(0.45, vE) * step(vE, 0.93); c += vec3(1.0, 0.55, 0.18) * on * (smoothstep(0.10, 0.05, max(abs(f.x) * 1.3, abs(f.y))) * 1.6 + 0.25 * exp(-dot(f, f) * 20.0));
      gl_FragColor = vec4(c, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` }));
}
/** The other one: on its saucer, on a cloth, on something flat that has no end. */
const FAR = { x: 0, z: -400, y: SEA - 6 };
function other() {
  const g = new THREE.Group(), P = (pts: [number, number][]) => pts.map(([a, b]) => new THREE.Vector2(a, b));
  const parts: [THREE.BufferGeometry, number][] = [[new THREE.LatheGeometry(P([[0, 2], [30, 2], [33, 3], [52, 8], [76, 15], [78, 17], [76, 18], [52, 11], [32, 6], [0, 5]]), 80), 1], [new THREE.LatheGeometry(P([[0, 6], [25, 6], [26, 7], [25.5, 10], [28, 13], [36, 21], [44, 35], [49, 52], [51.5, 70], [52.5, 84], [51.6, 85.4], [50.4, 84], [49, 68], [47, 55]]), 90), 2], [new THREE.CircleGeometry(49.6, 60).rotateX(-Math.PI / 2).translate(0, 76, 0), 3], [new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[48, 70, 0], [62, 76, 3], [76, 70, 5], [77, 54, 5], [66, 40, 3], [43, 33, 0]].map(p => new THREE.Vector3(...(p as [number, number, number])))), 60, 4.0, 12), 4]];
  const pos: number[] = [], nor: number[] = [], id: number[] = []; for (const [q, k] of parts) { const n = q.toNonIndexed(); pos.push(...n.attributes.position.array); nor.push(...n.attributes.normal.array); for (let i = 0; i < n.attributes.position.count; i++) id.push(k); q.dispose(); n.dispose(); }
  const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); b.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); b.setAttribute('aI', new THREE.Float32BufferAttribute(id, 1));
  const cup = new THREE.Mesh(b, new THREE.ShaderMaterial({ fog: false, side: THREE.DoubleSide, uniforms: { uSee: see }, vertexShader: 'attribute float aI; varying float vI; varying vec3 vO, vN; void main(){ vI = aI; vO = position; vN = normal; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: /* glsl */ `varying float vI; varying vec3 vO, vN; uniform float uSee; ${NOISE} ${CHINA_GLSL}
      void main(){ vec3 n = normalize(vN); float a = atan(vO.z, vO.x) / 6.28318, b = 0.0, h = 85.0 - vO.y; vec3 c = vec3(0.94, 0.90, 0.84), blue = vec3(0.02, 0.10, 0.44);
        if (vI < 1.5) { float r = length(vO.xz); b = max(smoothstep(1.0, 0.5, abs(r - 73.0)), leaves(a, r, 48.0, 68.0, 34.0)); } else if (vI < 2.5) { b = max(b, smoothstep(0.7, 0.35, abs(h - 4.0))); b = max(b, waveBand(a, h, 8.0, 27.0, 14.0)); b = max(b, smoothstep(0.7, 0.35, abs(h - 31.0))); b = max(b, leaves(a, 80.0 - h, 6.0, 40.0, 22.0)); } else if (vI > 3.5) b = 0.12;
        c = mix(c, blue, b * 0.92); if (vI > 2.5 && vI < 3.5) c = vec3(0.50, 0.16, 0.04) * (0.8 + 0.5 * vn(vO.xz * 0.1));
        // A lamp somewhere above and to the left of it, and the rose of the sea from below.
        float key = max(0.0, dot(n, normalize(vec3(-0.62, 0.55, 0.62)))), under = max(0.0, 0.5 - 0.5 * n.y); vec3 l = vec3(1.0, 0.74, 0.46) * (0.10 + 1.05 * key) + vec3(0.55, 0.16, 0.22) * under * 0.55 + vec3(0.08, 0.20, 0.20); c *= l; c = mix(vec3(0.30, 0.17, 0.20), c, smoothstep(0.0, 26.0, vO.y) * 0.35 + 0.65); gl_FragColor = vec4(mix(vec3(0.035, 0.15, 0.125), c, uSee), 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` })); cup.position.set(FAR.x, FAR.y, FAR.z); cup.rotation.x = 0.10; cup.scale.setScalar(0.78);
  // Its steam: two slow veils that lean on each other.
  const steam = new THREE.Mesh(new THREE.PlaneGeometry(86, 92, 1, 1).translate(0, 46, 0), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, uniforms: { uTime: U.uTime, uSee: see }, vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: /* glsl */ `varying vec2 vU; uniform float uTime, uSee; ${NOISE} float fb(vec2 p){ return 0.55 * vn(p) + 0.3 * vn(p * 2.1 + 3.0) + 0.15 * vn(p * 4.3); }
      float wisp(float x, float w, float s){ float y = vU.y, c = x + 0.10 * sin(y * 5.0 - uTime * 0.45 + s) * y + 0.05 * sin(y * 11.0 - uTime * 0.7 + s * 2.0) * y, d = (vU.x - c) / (w * (0.35 + y)); return exp(-d * d) * (0.35 + 0.9 * fb(vec2(d * 1.4 + s, y * 4.0 - uTime * 0.28))); }
      void main(){ float a = (wisp(0.40, 0.055, 0.0) + 0.85 * wisp(0.55, 0.075, 2.1) + 0.6 * wisp(0.66, 0.045, 4.4)) * smoothstep(0.0, 0.10, vU.y) * smoothstep(1.0, 0.35, vU.y); vec3 c = mix(vec3(1.0, 0.80, 0.60), vec3(0.72, 0.86, 0.78), vU.y); gl_FragColor = vec4(c, clamp(a, 0.0, 1.0) * 0.72 * uSee);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` })); steam.position.set(FAR.x, FAR.y + 58, FAR.z + 4); steam.renderOrder = 2; cup.position.z = steam.position.z = 0; steam.position.z = 4; g.position.z = FAR.z; g.add(cup, steam); return g;
}
/** The far shore: an edge as straight as a table's, and a corner of cloth that hangs over it. */
function shore() {
  const g = new THREE.PlaneGeometry(760, 60).translate(7, SEA - 28 + 9, -340); return new THREE.Mesh(g, new THREE.ShaderMaterial({ fog: false, uniforms: { uSee: see, uSide: side }, vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: /* glsl */ `varying vec3 vP; uniform float uSee, uSide; ${NOISE} void main(){ float y = vP.y - ${(SEA + 11).toFixed(1)}, x = vP.x; vec3 c = mix(vec3(0.20, 0.075, 0.05), vec3(0.32, 0.13, 0.07), vn(vec2(x * 0.03, y * 0.9)) ) * (0.8 + 0.35 * vn(vec2(x * 0.012, y * 3.0))); c *= mix(0.55, 1.35, smoothstep(-3.6, -2.6, y)); c += vec3(0.85, 0.42, 0.22) * smoothstep(-0.9, -0.2, y) * 0.8;
      float hem = -15.0 - 5.0 * sin(x * 0.045 + 1.0) - 1.5 * sin(x * 0.4); if (abs(x - uSide) < 66.0 && y > hem) { vec2 w = vec2(x, y) / 7.0; float a = step(0.5, fract(w.x * 0.5)), b = step(0.5, fract(w.y * 0.5)); c = mix(vec3(0.62, 0.50, 0.40), vec3(0.42, 0.03, 0.03), 0.5 * (a + b)) * (0.75 + 0.35 * sin(x * 0.4 + 0.4 * sin(y * 0.3))); }
      c = mix(vec3(0.30, 0.055, 0.12), c, smoothstep(-24.0, -4.0, y)); gl_FragColor = vec4(mix(vec3(0.04, 0.15, 0.125), c, 0.25 + 0.75 * uSee), 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` }));
}
/** The seat in the middle, worn hollow, with nobody on it; and beyond the islands somebody the size of a hill, with a dark lighthouse on her back. The ferry has her windows on. */
function guests(s: Stuff) {
  s.add(new THREE.LatheGeometry([[0, 0.5], [6, 0.8], [9, 2.2], [10.6, 2.6], [12, 1.6], [13.4, -0.6]].map(([a, b]) => new THREE.Vector2(a, b)), 40).translate(SEAT.x, SEA, SEAT.z), (_x, y, _z, c) => c.set(y > SEA + 1.9 ? 0xe8d8c0 : 0x1c6a58), PLAIN, 0.14);
  s.within(-52, SEA - 2, -168, () => { const R = 13; for (let k = 0; k < 62; k++) { const u = k / 61, a = u * 18.5 + 0.4, r = R * Math.pow(1 - u, 0.85) + 1.2, q = 7.2 * Math.pow(1 - u, 0.7) + 1.2; s.add(new THREE.IcosahedronGeometry(q, 1).translate(Math.cos(a) * r * 0.9, 9 + u * 24, Math.sin(a) * r * 0.5), k % 6 < 2 ? 0xf08030 : 0x2c4a9c, PLAIN, 0.12); } s.add(new THREE.SphereGeometry(11, 16, 10).scale(2.1, 0.5, 0.8).translate(6, 3, 2), 0xff8f78, PLAIN, 0.10); s.add(new THREE.SphereGeometry(5, 14, 10).translate(25, 11, 3), 0xff9a80, PLAIN, 0.12); for (const e of [0, 4]) { s.add(new THREE.CylinderGeometry(0.7, 0.9, 9, 7).translate(26 + e, 18, 3 + e * 0.3), 0xff9a80, PLAIN, 0.12); s.add(new THREE.SphereGeometry(1.7, 9, 7).translate(26 + e, 23, 3 + e * 0.3), 0xfff6e8, PLAIN, 0.25); } for (let i = 0; i < 4; i++) s.add(new THREE.CylinderGeometry(3.0 - i * 0.3, 3.3 - i * 0.3, 3, 14).translate(0, 35 + i * 3, 0), i % 2 ? 0xff7a2a : 0xfff0d8, PLAIN, 0.14); s.add(new THREE.CylinderGeometry(1.5, 1.5, 3, 10).translate(0, 48, 0), 0x22304a, PLAIN, 0.05); s.add(new THREE.ConeGeometry(3, 3.4, 12).translate(0, 51.2, 0), 0xe8452e, PLAIN, 0.14); }, 0.15, 0.72);
  s.within(28, SEA, -72, () => { const deck = (w: number, y: number, d: number, n: number) => { s.add(new THREE.BoxGeometry(w, 1.5, d).translate(0, y, 0), 0xfff0d8, PLAIN, 0.14); s.add(new THREE.BoxGeometry(w + 0.7, 0.25, d + 0.6).translate(0, y + 0.85, 0), 0xf0452a, PLAIN, 0.2); for (let i = 0; i < n; i++) s.add(new THREE.BoxGeometry((w / n) * 0.55, 0.85, 0.1).translate(-w / 2 + ((i + 0.5) * w) / n, y, d / 2 + 0.05), 0xffb850, PLAIN, 1.3); }; s.add(new THREE.CylinderGeometry(1.7, 1.3, 13, 20, 1).rotateZ(Math.PI / 2).scale(1.15, 1, 1.1).translate(0, 0.5, 0), 0x1c3448, PLAIN, 0.1); deck(11.5, 2.6, 2.9, 15); deck(9, 4.5, 2.2, 12); deck(6, 6.3, 1.6, 8); for (const x of [-2, 1.4]) { s.add(new THREE.CylinderGeometry(0.62, 0.7, 3.4, 12).translate(x, 8.6, 0), 0xe03a24, PLAIN, 0.2); s.add(new THREE.CylinderGeometry(0.66, 0.66, 0.6, 12).translate(x, 10.4, 0), 0x1c2430, PLAIN, 0.05); } }, -0.25);
}
export function panorama(mat: THREE.Material) {
  const group = new THREE.Group(), tip = new THREE.Group(), land = new THREE.Group(), s = new Stuff(), heaven = sky(), R = rng(4), wild = Array.from({ length: 5 }, () => R() * 9);
  isles(s, RING, SEA, 1.15); guests(s); const all = s.mesh(mat, false, false); all.name = 'the islands'; const sea = nightSea(SEA, RING.map(o => ({ ...o })), { near: 0.42, haze: HAZE, far: [120, 330], size: 640, swirl: [SEAT.x, SEAT.z], tone: 0.62 });
  const hill = (seed: number, y: number, h: number, w: number) => (x: number) => y + h * (0.35 + 0.65 * noise(x * w + seed, seed)) + h * 0.30 * noise(x * w * 3.1, seed + 2) + 0.0006 * (x - 7) * (x - 7);
  const near = ridge(-215, 460, hill(wild[0], -3, 14, 0.030), 0x07362e, 0x2f8a54, 0xa03a58, 0.10), rim = ridge(-255, 560, hill(wild[1] + 7, 3, 21, 0.022), 0x062c30, 0x1f7a5c, 0x7a3050, 0.06), end = shore(), cup = other(); land.add(sea, all, near, rim, end, cup); tip.add(land); group.add(heaven, tip); const shown = { up: 0, see: 0 };
  return { group, reset() { shown.up = shown.see = 0; }, /** `high`: how high he is; `best`: how high he has been; `saw`: he has been at the top */ update(camera: THREE.PerspectiveCamera, high: number, saw: number, dt: number) {
    const k = 1 - Math.exp(-3.2 * dt); shown.up += (clamp01(high / 15.5) - shown.up) * k; shown.see += (Math.max(ease((high - 11.2) / 3.6), saw ? 0.35 : 0) - shown.see) * (1 - Math.exp(-2.6 * dt)); const u = shown.up; see.value = shown.see;
    const slim = camera.aspect < 0.8, tall = slim ? 0.6 : 1; side.value = slim ? 13 : 66; cup.position.x = side.value; cup.scale.setScalar(slim ? 0.8 : 1); tip.position.copy(camera.position); tip.rotation.x = (0.05 * Math.sin(Math.PI * Math.min(1, u * 1.3)) - 0.085 * ease((u - 0.45) / 0.5)) * tall; land.position.copy(camera.position).negate(); heaven.position.copy(camera.position); heaven.rotation.x = tip.rotation.x;
    near.position.y = mix(4, -12, ease(u * 1.15)); rim.position.y = mix(12, -26, ease((u - 0.10) / 0.86)); end.position.y = mix(-30, 0, ease((u - 0.4) / 0.5)); for (const r of [near, rim]) r.material.uniforms.uAt.value = r.position.y; cup.position.y = (slim ? 0.2 * FAR.y : 0) + mix(-46, 0, ease((u - 0.45) / 0.5)); cup.visible = u > 0.4; end.visible = u > 0.3;
  } };
}
