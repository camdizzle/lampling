/** What is only there in the dark: the sea's own stars, fish made of light, and the great creature, swimming again. */
import * as THREE from 'three';
import { NIGHT_GLSL, rng } from '../art';
import { NOISE, TAIL, base, noonSky } from './noon-kit';
import { HUE, REEF_SKY, TAU, clamp, lerp } from './reef-kit';

/** White noon with a faint round of plumes high in the glare; at night the stars go all the way down, for past the edge there is no ground. */
export function sky() {
  const o = noonSky(/* glsl */ `float h = max(0.0, raw), low = max(0.0, -raw); c = mix(uHor, vec3(0.74, 0.80, 0.92), smoothstep(0.02, 0.5, h)); c = mix(c, vec3(1.0, 0.95, 0.87), 0.5 * smoothstep(0.0, 0.22, low) + 0.25 * exp(-h * 16.0));
    vec2 s = vec2(az - 0.16, raw - 0.34); float r = length(s), a = atan(s.x, -s.y), v = 0.0; for (int k = 0; k < 3; k++) { float fk = float(k), R = 0.13 + 0.10 * fk, n = 22.0 + 12.0 * fk, w = abs(fract(a * n / 6.2832 + fk * 0.5) - 0.5) * 2.0; v += smoothstep(0.052, 0.0, abs(r - R) + 0.030 * w * w) * (0.9 - 0.2 * fk); } c += vec3(0.10, 0.085, 0.05) * v + vec3(0.16, 0.13, 0.08) * exp(-r * 6.0);`);
  const m = o.material as THREE.ShaderMaterial; m.fragmentShader = m.fragmentShader.replace('void main()', `${REEF_SKY}\nvoid main()`).replace('e = max(0.0, e);', 'float raw = e; e = abs(e);').replace('nightSky(az, e, t), n)', 'reefSky(az, raw, t), n)'); return o;
}

/** A fish of light, one unit long, nose towards +x: a leaf of a body, a forked tail and two long trailing fins. */
export function fishGeometry() {
  const p: number[] = [], prof = [[0.5, 0.0], [0.4, 0.085], [0.24, 0.14], [0.05, 0.145], [-0.14, 0.09], [-0.28, 0.035]], ring = (i: number, k: number): [number, number, number] => { const a = (k / 6) * TAU, [x, r] = prof[i]; return [x, Math.cos(a) * r * 1.15, Math.sin(a) * r * 0.5]; };
  const tri = (...v: [number, number, number][]) => { for (const q of v) p.push(...q); };
  for (let i = 0; i < 5; i++) for (let k = 0; k < 6; k++) { const a = ring(i, k), b = ring(i, k + 1), c = ring(i + 1, k), d = ring(i + 1, k + 1); if (i) tri(a, b, d); tri(a, d, c); }
  tri([-0.24, 0.03, 0], [-0.52, 0.2, 0], [-0.38, 0.0, 0]); tri([-0.24, -0.03, 0], [-0.38, 0, 0], [-0.52, -0.2, 0]); tri([0.14, 0.14, 0], [-0.14, 0.27, 0], [-0.1, 0.1, 0]); tri([0.1, -0.13, 0], [-0.08, -0.12, 0], [-0.2, -0.25, 0]);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(p), 3)); g.computeVertexNormals(); return g;
}
/** Bends a fish as it swims. */
export const SWIM = /* glsl */ `vec3 swim(vec3 p, float beat){ float k = 0.5 - p.x; p.z += sin(beat - k * 4.2) * 0.16 * k * k; return p; }`;
export const FISH_LIGHT = /* glsl */ `vec3 fishLight(vec3 p, vec3 hue, float f){ float scale = 0.5 + 0.5 * sin(p.x * 46.0) * sin(p.y * 40.0 + p.x * 9.0), eye = smoothstep(0.035, 0.02, length(p.xy - vec2(0.36, 0.025))); return hue * (0.75 + 0.55 * scale + 1.3 * f) + vec3(0.8, 0.9, 1.0) * (0.25 * smoothstep(0.0, 0.14, p.y) + 1.6 * f * f) - eye * hue * 1.4; }`;

/** Small schools that cross the pools and are cut off at their rims. */
export function wanderers() {
  const schools = 7, each = 11, n = schools * each, g = new THREE.InstancedBufferGeometry(), f = fishGeometry(), r = rng(14), a = new Float32Array(n * 4), b = new Float32Array(n * 4), hues = [HUE.cyan, HUE.pink, HUE.mint, HUE.violet, HUE.blue]; g.setAttribute('position', f.attributes.position); g.setAttribute('normal', f.attributes.normal);
  for (let s = 0; s < schools; s++) { const x = r(), y = r(), z = lerp(-2.6, -15, (s + r()) / schools), dir = s % 2 ? 1 : -1, size = lerp(0.42, 0.95, r()) * (1 + -z * 0.05), hue = hues[s % 5]; for (let i = 0; i < each; i++) { const k = s * each + i, q = i * 2.4; a.set([x * 46 + Math.sin(q) * Math.sqrt(i) * size * 0.85, y * 22 + Math.cos(q) * Math.sqrt(i) * size * 0.5, z + (r() - 0.5) * 1.6, dir * (0.75 + 0.25 * r())], k * 4); b.set([hue.r, hue.g, hue.b, size * (0.7 + 0.5 * r())], k * 4); } }
  g.setAttribute('aWay', new THREE.InstancedBufferAttribute(a, 4)); g.setAttribute('aHue', new THREE.InstancedBufferAttribute(b, 4)); g.instanceCount = n; const eye = { value: new THREE.Vector2() };
  const mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { ...base(), uEye: eye }, side: THREE.DoubleSide,
    vertexShader: /* glsl */ `attribute vec4 aWay, aHue; uniform float uTime; uniform vec2 uEye; varying vec3 vW, vP, vH, vN, vV; ${SWIM}
      void main(){ float t = uTime, d = sign(aWay.w); vec3 c = aWay.xyz; c.x += t * aWay.w * 0.9; c.y += 0.9 * sin(t * 0.23 + aWay.z + aWay.x * 0.11) + 0.12 * sin(t * 1.1 + aWay.x * 2.0);
        c.xy = mod(c.xy - uEye, vec2(46.0, 22.0)) - vec2(23.0, 11.0) + uEye; vec3 p = swim(position, t * 5.0 + aWay.x * 3.0) * aHue.w; float up = 0.21 * cos(t * 0.23 + aWay.z + aWay.x * 0.11) * 0.6; p.xy = vec2(p.x - p.y * up * d, p.y + p.x * up * d); p.x *= d;
        vP = position; vH = aHue.rgb; vec4 w = vec4(c + p, 1.0), m = viewMatrix * w; vW = w.xyz; vN = mat3(viewMatrix) * (normal * vec3(d, 1.0, 1.0)); vV = -m.xyz; gl_Position = projectionMatrix * m; }`,
    fragmentShader: /* glsl */ `varying vec3 vW, vP, vH, vN, vV; ${NIGHT_GLSL} ${FISH_LIGHT} void main(){ float n = nightField(vW); if (n > -0.06) discard; float f = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 2.0); gl_FragColor = vec4(mix(fishLight(vP, vH, f), uInk, 0.15 + 0.5 * smoothstep(24.0, 42.0, vV.z)), 1.0); ${TAIL} }` }));
  mesh.frustumCulled = false; return { mesh, update(_t: number, c: THREE.Camera) { eye.value.set(c.position.x, c.position.y); } };
}

/** Soft points of light on small cards. `place` sets vec3 w (world), float s (size) and vec4 vC. */
function cards(n: number, attrs: Record<string, [Float32Array, number]>, head: string, place: string, uniforms: Record<string, THREE.IUniform>) {
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); for (const k in attrs) g.setAttribute(k, new THREE.InstancedBufferAttribute(...attrs[k])); g.instanceCount = n;
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { ...base(), ...uniforms },
    vertexShader: `uniform float uTime; varying vec2 vQ; varying vec4 vC; ${head} ${NOISE} ${NIGHT_GLSL} void main(){ vec3 w; float s = 1.0; vC = vec4(1.0); vQ = position.xy; ${place} vC.a *= night01(nightField(w) + 0.12); if (vC.a < 0.004) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; } vec4 mv = viewMatrix * vec4(w, 1.0); mv.xy += position.xy * s; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `varying vec2 vQ; varying vec4 vC; void main(){ float d = length(vQ), k = smoothstep(1.0, 0.0, d); gl_FragColor = vec4(vC.rgb * vC.a * (k * k * 0.45 + smoothstep(0.42, 0.18, d)), 1.0); ${TAIL} }` })); m.frustumCulled = false; m.renderOrder = 101; return m;
}
/** Specks that drift where the water was. */
export function drift() {
  const n = 240, a = new Float32Array(n * 4), r = rng(3); for (let i = 0; i < n; i++) a.set([r() * 40, r() * 20, lerp(3.5, -13, r()), r()], i * 4); const eye = { value: new THREE.Vector2() };
  const mesh = cards(n, { aS: [a, 4] }, 'attribute vec4 aS; uniform vec2 uEye;', `float t = uTime; w = aS.xyz; w.xy += vec2(sin(t * 0.21 + aS.w * 40.0) * 1.2 + t * 0.12, sin(t * 0.33 + aS.w * 70.0) * 0.8 + t * (0.08 + 0.12 * aS.w)); w.xy = mod(w.xy - uEye, vec2(40.0, 20.0)) - vec2(20.0, 10.0) + uEye; s = 0.03 + 0.055 * aS.w * aS.w; vC = vec4(mix(vec3(0.25, 0.95, 1.0), vec3(0.9, 0.55, 1.0), step(0.7, fract(aS.w * 7.0))), (0.35 + 0.65 * pow(0.5 + 0.5 * sin(t * (0.6 + aS.w) + aS.w * 90.0), 2.0)) * 1.3);`, { uEye: eye });
  return { mesh, update(c: THREE.Camera) { eye.value.set(c.position.x, c.position.y); } };
}

/** The creature whose bones lie in the street. Its light still swims, slowly, far out, and only the pools show it. */
export function ghost() {
  const pts: number[] = [], inf: number[] = [], r = rng(8), put = (x: number, y: number, z: number, size: number, flap: number, hue: number) => { pts.push(x, y, z); inf.push(size, flap, hue, r()); };
  // Body along x: nose at -9, tail tip at +20.
  const girth = (x: number) => (x < -4 ? lerp(0.5, 1.75, Math.pow(clamp((x + 9) / 5, 0, 1), 0.55)) : x < 1 ? lerp(1.75, 2.5, Math.sin(((x + 4) / 5) * 1.57)) : 2.5 * Math.pow(1 - clamp((x - 1) / 19.5, 0, 1), 1.25) + 0.08), back = (x: number) => 0.35 * Math.sin((x + 9) * 0.17);
  for (let i = 0; i < 230; i++) { const x = lerp(-3.6, 20, i / 229); put(x, back(x) + girth(x) * 0.55, 0, 0.17 * (1 - 0.6 * (i / 229)), 0, 0.15); }
  for (let k = 0; k < 13; k++) { const x = -2.8 + k * 0.92, g = girth(x); for (let i = 0; i < 17; i++) { const a = (i / 16) * 2.75 - 0.1; for (const s of [1, -1]) put(x + 0.35 * Math.sin(a), back(x) + Math.cos(a) * g * 0.98 * (Math.cos(a) > 0 ? 0.58 : 1), s * Math.sin(a) * g * 0.9, 0.125, 0, 0.35 + 0.02 * k); } }
  for (let i = 0; i < 190; i++) { const a = (i / 190) * TAU, up = Math.sin(a), x = -6.4 + Math.cos(a) * 2.75; put(x, 0.3 + up * (up > 0 ? 1.35 : 0.85) * Math.pow(Math.abs(Math.sin(a)) + 0.02, -0.12), 0.2 * r(), 0.13, 0, 0.1); } for (let i = 0; i < 40; i++) { const a = (i / 40) * TAU; put(-5.5 + Math.cos(a) * 0.52, 0.72 + Math.sin(a) * 0.46, 0.4, 0.15, 0, 0.8); } put(-5.5, 0.7, 0.4, 0.5, 0, 0.8); for (let i = 0; i < 46; i++) { const u = i / 45; put(lerp(-8.9, -5.2, u), -0.1 - 0.5 * Math.sin(u * 2.6), 0.4, 0.1, 0, 0.6); }
  for (const [x0, len, w] of [[-1.8, 7.2, 1], [6.2, 4.2, 0.62]]) for (const s of [1, -1]) for (let k = 0; k < 6; k++) for (let i = 0; i < 24; i++) { const u = i / 23, e = (k - 2.5) / 2.5; put(x0 + u * len * 0.5 + e * (0.35 + 1.25 * Math.sin(Math.PI * Math.min(1, u * 0.86 + 0.12))) * w, back(x0) - girth(x0) * 0.35 - u * 0.4, s * (1.1 + u * len), 0.13 * (1 - 0.4 * u) * (1.1 - 0.2 * Math.abs(e)), u * s, 0.55 + 0.35 * u); }
  for (let i = 0; i < 420; i++) { const x = lerp(-8.6, 17, Math.pow(r(), 1.2)), a = r() * TAU, g = girth(x) * (0.9 + 0.1 * r()); put(x, back(x) + Math.cos(a) * g * (Math.cos(a) > 0 ? 0.6 : 0.95), Math.sin(a) * g * 0.9, 0.05 + 0.06 * r(), 0, r()); }
  for (const s of [1, -1]) for (let i = 0; i < 40; i++) { const u = i / 39; put(17.8 + u * 3.6, back(19) + 0.2, s * (0.1 + 2.6 * Math.pow(u, 1.5)), 0.12, 0, 0.7); }
  const n = pts.length / 3, at = { value: new THREE.Vector3() }, mesh = cards(n, { aP: [new Float32Array(pts), 3], aK: [new Float32Array(inf), 4] }, 'attribute vec3 aP; attribute vec4 aK; uniform vec3 uAt;', /* glsl */ `
    float t = uTime * 0.55, x = aP.x; vec3 p = aP; float bend = 0.02 + 0.045 * smoothstep(-6.0, 20.0, x); p.y += sin(x * 0.27 - t * 1.6) * bend * (x + 11.0); p.z += 0.4 * sin(x * 0.2 - t);
    float f = abs(aK.y); p.y += sin(t * 1.6 - f * 1.4) * f * f * 3.4; p.z -= sign(aK.y) * f * f * 0.9 * (1.0 - cos(t * 1.6 - f)); 
    // Seen a little from below and from the front.
    float a = 0.42, b = 0.30; p.xz = vec2(p.x * cos(a) + p.z * sin(a), -p.x * sin(a) + p.z * cos(a)); p.yz = vec2(p.y * cos(b) + p.z * sin(b), -p.y * sin(b) + p.z * cos(b)); w = uAt + p;
    s = aK.x * (1.0 + 0.25 * sin(uTime * 2.0 + aK.w * 60.0)); float run = 0.5 + 0.5 * sin(x * 0.55 - uTime * 0.9); vC = vec4(mix(vec3(0.18, 0.85, 1.0), vec3(0.72, 0.42, 1.0), smoothstep(0.2, 0.9, aK.z)) * (0.55 + 1.5 * pow(run, 5.0)), 0.75);`, { uAt: at });
  return { mesh, update(t: number, c: THREE.Camera) { const T = 84, u = (((t + 58) % T) / T) * 2 - 1; at.value.set(c.position.x - u * 52, c.position.y * 0.93 + 0.5 + 2.6 * Math.sin(t * 0.07), -31); } };
}
