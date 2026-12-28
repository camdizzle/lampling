/** The sea by night as one sees it from the two islets of World 3: rose, slow, with pearly threads in it, and dark islands with lamps in their windows. The Sail Loft looks down on it through its great door, the Cup looks out over all of it. */
import * as THREE from 'three';
import { U, noise, rng } from '../art';
import { K, NOISE, PLAIN, Stuff, rbox } from './house-two-kit';

export interface Isle { x: number; z: number; /** how wide */ r: number; /** how high its hill */ h: number; /** houses on it */ homes: number; seed: number }
/** A flat sea at height `y`. `near`: how large its threads are. It fades into `haze` far away; round each island it is shallow and bright. */
export function nightSea(y: number, isles: Isle[], o: { near?: number; haze?: THREE.Color; far?: [number, number]; size?: number; swirl?: [number, number]; /** how bright, 1 as from the loft */ tone?: number } = {}) {
  const n = Math.max(1, isles.length), size = o.size ?? 900, haze = o.haze ?? new THREE.Color(0xd86a5a), at = isles.map(i => new THREE.Vector3(i.x, i.z, i.r)); if (!at.length) at.push(new THREE.Vector3(0, 0, -99));
  const m = new THREE.ShaderMaterial({ fog: false, uniforms: { uTime: U.uTime, uIsle: { value: at }, uHaze: { value: haze }, uFar: { value: new THREE.Vector2(...(o.far ?? [40, 260])) }, uNear: { value: o.near ?? 1 }, uTone: { value: o.tone ?? 1 }, uSwirl: { value: new THREE.Vector2(...(o.swirl ?? [0, -40])) } },
    vertexShader: 'varying vec3 vW; varying vec3 vP; void main(){ vP = position; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: /* glsl */ `varying vec3 vW, vP; uniform float uTime, uNear, uTone; uniform vec3 uIsle[${n}]; uniform vec3 uHaze; uniform vec2 uFar, uSwirl; ${NOISE}
      float fb(vec2 p){ return 0.55 * vn(p) + 0.3 * vn(p * 2.1 + 3.0) + 0.15 * vn(p * 4.3); }
      void main(){ vec2 p = vP.xz, q = p * uNear; float d = 99.0; for (int i = 0; i < ${n}; i++) { vec2 v = p - uIsle[i].xy; d = min(d, (length(v) - uIsle[i].z * (1.0 + 0.10 * sin(atan(v.y, v.x) * 3.0 + float(i)))) ); }
        // Long slow threads that go round the middle of it all, as the sea does.
        vec2 c = p - uSwirl; float r = length(c), a = atan(c.y, c.x); vec2 w = vec2(fb(q * 0.10 + uTime * 0.012), fb(q * 0.10 + 7.0 - uTime * 0.010)) - 0.5; float f = fb(q * 0.16 + w * 3.0 + vec2(uTime * 0.02, 0.0)), arm = sin(a * 2.0 - log(r + 8.0) * 5.0 + w.x * 5.0 - uTime * 0.05);
        float line = pow(1.0 - abs(sin(f * 13.0 + w.y * 6.0 + arm * 0.8)), 9.0), shore = d * uNear, near = exp(-max(0.0, shore) * 0.55), ring = pow(1.0 - abs(sin(shore * 1.1 - uTime * 0.35 + w.x * 4.0)), 8.0) * exp(-max(0.0, shore) * 0.30);
        vec3 deep = vec3(0.105, 0.012, 0.075), mid = vec3(0.50, 0.055, 0.115), pale = vec3(1.0, 0.36, 0.27); vec3 col = mix(deep, mid, smoothstep(0.22, 0.78, f + 0.22 * arm)); col = mix(col, pale, 0.75 * near + 0.30 * smoothstep(0.62, 0.9, f)); col += vec3(1.0, 0.62, 0.48) * (0.34 * line * smoothstep(0.35, 0.7, f) + 0.5 * ring) + vec3(1.0, 0.86, 0.74) * smoothstep(0.35, 0.0, abs(shore)) * 0.55;
        float L = length(vW - cameraPosition); col = mix(col, uHaze, smoothstep(uFar.x, uFar.y, L)); gl_FragColor = vec4(col * uTone, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
  const g = new THREE.PlaneGeometry(size, size).rotateX(-Math.PI / 2).translate(0, y, 0), sea = new THREE.Mesh(g, m); sea.name = 'sea'; sea.renderOrder = -8; return sea;
}
/** The dark islands, all in one bag: a mossy hill on a wet rock, round trees, and houses with somebody asleep behind a lit window. */
export function isles(s: Stuff, all: Isle[], y: number, glow = 1) {
  for (const o of all) {
    const R = rng(o.seed), top = (x: number, z: number) => { const d = Math.min(1, Math.hypot(x, z) / o.r); return o.h * Math.pow(Math.max(0, 1 - d * d), 0.7) * (0.72 + 0.5 * noise(x / o.r * 2 + o.seed, z / o.r * 2)); };
    const N = 34, M = 12, P: number[] = [], I: number[] = []; for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) { const a = (i / N) * 6.2832, k = j / M, r = o.r * k * (1 + 0.10 * Math.sin(a * 3 + o.seed)), x = Math.cos(a) * r, z = Math.sin(a) * r; P.push(o.x + x, y + (j === M ? -0.8 : top(x, z) + 0.05), o.z + z); if (j < M && i < N) { const q = j * (N + 1) + i; I.push(q, q + N + 1, q + 1, q + 1, q + N + 1, q + N + 2); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); { const nn = g.attributes.normal; if (nn.getY(0) < 0) for (let i = 0; i < nn.count; i++) nn.setXYZ(i, -nn.getX(i), -nn.getY(i), -nn.getZ(i)); }
    s.add(g, (x, h, z, c) => { const k = (h - y) / o.h; c.set(0x0a4a42).lerp(K(0x46a05a), Math.max(0, k) * 1.3 * noise(x * 14 / o.r, z * 14 / o.r) ** 1.5); if (k < 0.12) c.set(0x7a2438); }, PLAIN, 0.10 * glow);
    for (let i = 0; i < 5 + o.r * 1.8; i++) { const a = R() * 6.28, r = o.r * (0.25 + 0.55 * R()), x = Math.cos(a) * r, z = Math.sin(a) * r, h = o.r * (0.05 + 0.12 * R() * R()); s.add(new THREE.IcosahedronGeometry(h, 1).translate(o.x + x, y + top(x, z) + h * 1.3, o.z + z), (_a, b, _c, c) => c.set(0x0a4a44).lerp(K(0x3aa060), Math.max(0, (b - y - top(x, z)) / (h * 2.6)) * 0.7), PLAIN, 0.12 * glow); }
    for (let i = 0; i < o.homes; i++) { const a = 0.4 + 2.3 * ((i + 0.5) / o.homes) + (R() - 0.5) * 0.3, r = o.r * (0.32 + 0.28 * R()), x = o.x + Math.cos(a) * r, z = o.z + Math.sin(a) * r, b = y + top(Math.cos(a) * r, Math.sin(a) * r) - 0.1, w = o.r * (0.17 + 0.06 * R()), h = w * (1.1 + 0.9 * R());
      s.add(rbox(x, b, z, w, h, w * 0.9, 0.02), [0xf6dcc0, 0xf2a08a, 0x8ac8c0][i % 3], PLAIN, 0.16 * glow); s.add(new THREE.ConeGeometry(w * 0.86, w * 0.8, 4).rotateY(Math.PI / 4).translate(x, b + h + w * 0.36, z), [0xd8432e, 0x1c4a7c, 0xa02456][i % 3], PLAIN, 0.14 * glow); s.add(rbox(x + w * 0.05, b + h * 0.45, z + w * 0.46, w * 0.34, h * 0.30, 0.04 + w * 0.02, 0.01), 0xffc050, PLAIN, 2.1 * glow); if (R() < 0.6) s.add(rbox(x - w * 0.30, b + h * 0.12, z + w * 0.46, w * 0.18, h * 0.28, 0.04, 0.01), 0xffa040, PLAIN, 1.6 * glow); }
  }
}
