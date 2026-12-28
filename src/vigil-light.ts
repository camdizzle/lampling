/** The sunset Old Vigil holds up and slowly lets go: one table of light from white noon to night, the evening sky, the tail that is the sun, and the clouds it sinks behind. */
import * as THREE from 'three';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { NIGHT_GLSL, enliven, merge, noise, paint, rng } from './art';
import { clamp, damp, smooth } from './actors-kit';
import { NIGHT_SKY, NOISE, TAIL, base } from './worlds/noon-kit';

const C = (h: number, k = 1) => new THREE.Color(h).multiplyScalar(k), RGB = (r: number, g: number, b: number) => new THREE.Color(r, g, b);
/** Four hours of one evening, at sunDown 0, 1/3, 2/3 and 1. Powers are light intensities. */
const HOURS = {
  key: [C(0xfff0d6), C(0xffcb82), C(0xff8658), C(0x9fb4ff)], keyPower: [3.9, 3.4, 2.3, 1.15],
  back: [C(0xffe2b8), C(0xffae48), C(0xff4c2a), C(0x6f7dff)], backPower: [0.9, 2.2, 3.2, 1.1],
  sky: [C(0x6f95ff), C(0x8f9cf0), C(0x7a5fd0), C(0x3a4fae)], ground: [C(0xf2d9b8), C(0xf0b26c), C(0xb04a5c), C(0x2a2456)], hemiPower: [1.25, 1.1, 0.9, 0.85],
  fog: [C(0xf6dfc0), C(0xf7c583), C(0xd0483e), C(0x1b2358)],
  low: [C(0xf8e2c0), C(0xffc974), C(0xff5420), C(0x24408c)], mid: [C(0xf3e6cf), C(0xf6c79c), C(0xb02c3c), C(0x141c5c)], high: [C(0xdfe5ec), C(0xaab4de), C(0x47204f), C(0x060a2c)],
  heart: [RGB(1.9, 1.72, 1.36), RGB(2.1, 1.45, 0.62), RGB(2.4, 0.86, 0.26), RGB(0.5, 0.2, 0.3)], ray: [RGB(1.08, 0.74, 0.30), RGB(1.15, 0.52, 0.12), RGB(1.05, 0.22, 0.09), RGB(0.2, 0.1, 0.25)],
  rim: [RGB(0.35, 0.28, 0.18), RGB(1.1, 0.62, 0.2), RGB(1.5, 0.36, 0.14), RGB(0, 0, 0)],
};
type Tone = 'key' | 'back' | 'sky' | 'ground' | 'fog' | 'low' | 'mid' | 'high' | 'heart' | 'ray' | 'rim';
type Power = 'keyPower' | 'backPower' | 'hemiPower';
const hour = (k: number) => Math.min(2, Math.floor(clamp(k, 0, 1) * 3));
export const tone = (n: Tone, k: number, out: THREE.Color) => { const i = hour(k), a = HOURS[n]; return out.copy(a[i]).lerp(a[i + 1], clamp(k, 0, 1) * 3 - i); };
const power = (n: Power, k: number) => { const i = hour(k), a = HOURS[n]; return a[i] + (a[i + 1] - a[i]) * (clamp(k, 0, 1) * 3 - i); };

/** How far the sun has gone down, eased, so a touch or a missed yawn never makes the light jump. */
export const DUSK = { value: 0 };
/** What the land needs to know about him. `peep`: 0..1, the lantern has reached the bank and he has not noticed yet, so the picture draws back to show him. `close`: 0..1, the closing scene is running. */
export const STAGING = { peep: 0, close: 0 };
export const SUN = { uRim: { value: new THREE.Color() }, uMoon: { value: 1 }, /** the lantern beside him: place, and strength on his feathers at night */ uLamp: { value: new THREE.Vector4() }, /** how far he stands in his own shadow by day */ uShade: { value: new THREE.Color(0.70, 0.74, 0.92) } };
const T = new THREE.Color();
/**
 * The stage's lights over the fight. Call it once a frame after `stage.update`; it leaves everything alone while the sun is up,
 * and hands the lights back to the level's own night as `dawn` (the bell) rises. The fog stays dark, or far props would fade to noon.
 */
export function duskLight(scene: THREE.Scene, dawn = 0) {
  const k = DUSK.value, w = smooth(k, 0, 0.12) * (1 - dawn); if (k <= 0) return;
  for (const o of scene.children) {
    if (o instanceof THREE.DirectionalLight) { const key = o.castShadow; o.color.lerp(tone(key ? 'key' : 'back', k, T), w); o.intensity += (power(key ? 'keyPower' : 'backPower', k) - o.intensity) * w; }
    else if (o instanceof THREE.HemisphereLight) { o.color.lerp(tone('sky', k, T), w); o.groundColor.lerp(tone('ground', k, T), w); o.intensity += (power('hemiPower', k) - o.intensity) * w; }
  }
  scene.fog?.color.lerp(tone('fog', k, T), smooth(k, 0, 0.12));
}

const WORLD = 'varying vec3 vW;';
/** Laid over the level's noon sky. Round holes of night stay as they are. */
export class EveningSky {
  private u = { ...base(), uK: { value: 0 }, uLow: { value: new THREE.Color() }, uMid: { value: new THREE.Color() }, uHigh: { value: new THREE.Color() }, uSun: { value: new THREE.Vector3() }, uAll: { value: 0 }, uDrop: { value: 0 } };
  mesh: THREE.Mesh;
  constructor() {
    const m = new THREE.ShaderMaterial({ uniforms: this.u, transparent: true, depthWrite: false, side: THREE.BackSide, fog: false,
      vertexShader: 'varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.0); gl_Position = p.xyww; gl_Position.z *= 0.999998; }',
      fragmentShader: /* glsl */ `varying vec3 vD; uniform float uTime, uDawn, uK, uAll, uDrop; uniform vec3 uLow, uMid, uHigh, uSun; ${NOISE} ${NIGHT_GLSL} ${NIGHT_SKY}
        // The last sky reaches down behind the land, however high the camera climbs.
        vec3 deep(float az, float e){ vec3 c = nightSky(az, max(0.0, e + uDrop), uTime); return mix(c, c * vec3(0.75, 0.62, 0.86) + vec3(0.012, 0.006, 0.030), uAll); }
        void main(){ vec3 d = normalize(vD); float n = night01(nightField(cameraPosition + d * 900.0)), a = max(smoothstep(0.0, 0.14, uK) * (1.0 - n), uAll); if (a < 0.004) discard;
          float fl = max(0.05, length(d.xz)), az = atan(d.x, -d.z), e = d.y / fl + 0.13, h = max(0.0, e); vec3 s = normalize(uSun - cameraPosition); float near = acos(clamp(dot(d, s), -1.0, 1.0));
          vec3 c = mix(uLow, uMid, smoothstep(0.0, 0.20, h)); c = mix(c, uHigh, smoothstep(0.12, 0.52, h));
          // Long torn strips of cloud, lit from under.
          float w1 = fbm(vec2(az * 3.0 + uTime * 0.004, h * 17.0)), w2 = fbm(vec2(az * 6.0 - uTime * 0.006 + 7.0, h * 30.0 + 3.0)), strip = smoothstep(0.50, 0.60, w1) * smoothstep(0.02, 0.09, h) * smoothstep(0.62, 0.2, h), thin = smoothstep(0.56, 0.62, w2) * 0.5 * smoothstep(0.5, 0.1, h);
          float hot = exp(-near * 3.2), late = smoothstep(0.15, 0.6, uK) * (1.0 - smoothstep(0.86, 1.0, uK));
          c = mix(c, mix(uHigh * 0.8 + uMid * 0.25, uLow * 1.25, hot * 1.2), (strip * 0.7 + thin) * late); c += uLow * (exp(-near * 5.5) * 0.55 + exp(-near * 1.8) * 0.12) * (1.0 - smoothstep(0.82, 1.0, uK));
          float stars = smoothstep(0.80, 1.0, uK); if (stars > 0.0) c = mix(c, deep(az + cameraPosition.x * 0.0009, d.y / fl), stars * smoothstep(-0.05 , 0.35 , h + stars * 0.4 - 0.1));
          gl_FragColor = vec4(c, a); ${TAIL} }` });
    this.mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), m); this.mesh.frustumCulled = false; this.mesh.renderOrder = -20;
  }
  /** `all`: the whole sky is night, its foot `drop` below the horizon. */
  update(sun: THREE.Vector3, all = 0, drop = 0) { const k = DUSK.value, u = this.u; u.uAll.value = all; u.uDrop.value = drop; u.uK.value = k; u.uSun.value.copy(sun); tone('low', k, u.uLow.value); tone('mid', k, u.uMid.value); tone('high', k, u.uHigh.value); this.mesh.visible = k > 0.002; }
}

/** [start, length, width, count] of each ring, inner to outer. */
const RINGS = [[1.7, 6.2, 1.9, 22], [5.6, 6.6, 2.15, 30], [10.2, 8.4, 2.3, 36]] as const;
/** Three rings of white-gold feathers round a white heart. A folded ring swings down behind him like a closing fan. */
export class SunTail {
  group = new THREE.Group(); /** 0 open .. 1 folded, per ring, inner first */ fold = [0, 0, 0]; private pop = [0, 0, 0];
  private u = { ...base(), uFold: { value: new THREE.Vector3() }, uPop: { value: new THREE.Vector3() }, uHang: { value: 2.05 }, uHeart: { value: new THREE.Color() }, uRay: { value: new THREE.Color() }, uK: { value: 0 }, uPaper: { value: new THREE.Color() }, uGlow: { value: 1 }, uCalm: { value: 0 } };
  constructor() {
    const pos: number[] = [], bl: number[] = [], ray: number[] = [], idx: number[] = [], R = rng(12), N = 16, W = 6;
    RINGS.forEach(([r0, len, wide, n], ring) => { for (let q = 0; q < n; q++) {
      const at = pos.length / 3, a = ((q + (ring % 2) * 0.5) / n) * Math.PI * 2 - Math.PI, long = len * (1 + (q % 2 ? -0.13 : 0.03) + (R() - 0.5) * 0.05), wd = wide * (q % 2 ? 0.86 : 1), seed = R();
      for (let i = 0; i <= N; i++) { const u = i / N, w = wd * 0.5 * (0.34 + 0.66 * Math.pow(u, 0.7)) * Math.sqrt(Math.max(0, 1 - Math.pow(Math.max(0, (u - 0.72) / 0.28), 2.4)));
        for (let j = 0; j <= W; j++) { const v = (j / W) * 2 - 1; pos.push(v * w, u * long, (1 - Math.abs(v)) * 0.16 * w - ring * 0.55 + (q % 2) * -0.18 - u * u * 0.5); bl.push(v, u, ring, seed); ray.push(a, r0); if (i < N && j < W) { const k = at + i * (W + 1) + j; idx.push(k, k + 1, k + W + 1, k + 1, k + W + 2, k + W + 1); } } }
    } });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('blade', new THREE.Float32BufferAttribute(bl, 4)); g.setAttribute('ray', new THREE.Float32BufferAttribute(ray, 2)); g.setIndex(idx);
    const feathers = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: this.u, side: THREE.DoubleSide, fog: false,
      vertexShader: /* glsl */ `attribute vec4 blade; attribute vec2 ray; varying vec4 vB; varying float vF, vR, vA; ${WORLD} uniform vec3 uFold, uPop; uniform float uHang, uTime;
        void main(){ int k = int(blade.z + 0.5); float all = k == 0 ? uFold.x : k == 1 ? uFold.y : uFold.z, pop = k == 0 ? uPop.x : k == 1 ? uPop.y : uPop.z;
          // Feathers farthest from where they will hang start first, so the ring shuts like a fan.
          float d = ray.x - uHang; d = d < -3.14159 ? d + 6.28318 : d; float o = 1.0 - abs(d) / 3.14159, f = smoothstep(o * 0.45, o * 0.45 + 0.55, all);
          float a = uHang + d * (1.0 - f * 0.93) + 0.012 * sin(uTime * 0.7 + ray.x * 3.0) * blade.y, r = ray.y * (1.0 - 0.72 * f), l = position.y * (1.0 + pop * 0.16 * sin(blade.w * 9.0 + 1.5) + 0.012 * sin(uTime * 1.1 + ray.x * 5.0)) * (1.0 - 0.1 * f);
          vec2 dir = vec2(sin(a), cos(a)), side = vec2(cos(a), -sin(a)); vec3 p = vec3(dir * (r + l) + side * position.x * (1.0 - 0.45 * f), position.z - f * 0.8 * blade.w); p.y -= f * l * l * 0.028; p.x += 0.06 * sin(uTime * 0.9 + ray.x * 7.0) * blade.y * blade.y;
          vec4 w = modelMatrix * vec4(p, 1.0); vW = w.xyz; vB = blade; vF = f; vR = (ray.y + position.y) / 18.6; vA = ray.x; gl_Position = projectionMatrix * viewMatrix * w; }`,
      fragmentShader: /* glsl */ `varying vec4 vB; varying float vF, vR, vA; ${WORLD} uniform float uTime, uK, uGlow; uniform vec3 uHeart, uRay, uPaper; ${NIGHT_GLSL}
        void main(){ float v = abs(vB.x), u = vB.y, q = u * 34.0 - v * 6.0 + vB.w * 7.0, fine = 1.0 - smoothstep(0.12, 0.45, fwidth(q)), barbs = (0.5 + 0.5 * sin(q * 6.2832)) * fine;
          float shaft = smoothstep(0.09, 0.03, v), edge = max(smoothstep(0.80, 0.97, v), smoothstep(0.95, 0.995, u)), root = smoothstep(0.0, 0.34, u);
          vec3 c = mix(uHeart, uRay, pow(clamp(vR * 1.15, 0.0, 1.0), 0.62)); c *= mix(0.62, 1.06, root) * (0.92 + 0.16 * vB.w) * (1.0 - 0.14 * barbs); c = mix(c, c * vec3(0.72, 0.50, 0.30), edge * 0.85); c = mix(c, uHeart * 0.8, shaft * 0.55 * (1.0 - u)); c *= uGlow;
          vec3 rest = uPaper * mix(vec3(0.40, 0.44, 0.72), vec3(1.0), root) * (1.0 - 0.2 * barbs) * (1.0 - 0.45 * edge) * (0.9 + 0.2 * vB.w); c = mix(c, rest, smoothstep(0.25, 0.95, vF));
          float d = nightField(vW), n = night01(d), tw = 0.75 + 0.25 * sin(uTime * 1.3 + vB.w * 40.0); float line = max(edge, shaft * 0.7 * (1.0 - 0.5 * u)) + barbs * 0.10;
          vec3 ink = mix(vec3(0.010, 0.018, 0.085), vec3(0.03, 0.05, 0.17), u) + line * tw * mix(vec3(1.05, 0.70, 0.28), vec3(0.32, 0.62, 1.05), clamp(vF + smoothstep(0.7, 1.0, uK), 0.0, 1.0)) * mix(0.75, 0.42, vF);
          c = mix(c, ink, n) + rimGlow(d); gl_FragColor = vec4(c, 1.0); ${TAIL} }` }));
    feathers.frustumCulled = false; this.group.add(feathers);
    // The heart of the sun and its breath of light, drawn over the inner ring.
    const heart = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShaderMaterial({ uniforms: this.u, transparent: true, depthWrite: false, fog: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      vertexShader: `varying vec2 vP; ${WORLD} void main(){ vP = position.xy; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
      fragmentShader: /* glsl */ `varying vec2 vP; ${WORLD} uniform float uTime, uK, uGlow, uCalm; uniform vec3 uHeart, uRay; ${NIGHT_GLSL}
        void main(){ float r = length(vP), a = atan(vP.y, vP.x), n = night01(nightField(vW)), up = 1.0 - smoothstep(0.80, 1.0, uK); float disc = smoothstep(2.55, 2.40, r), soft = exp(-max(0.0, r - 2.4) * 0.62), far = exp(-r * 0.115) * smoothstep(30.0, 14.0, r);
          vec3 c = uHeart * (disc * 1.15 + soft * 0.42) * uGlow * mix(1.0, 0.36, uCalm) + mix(uRay, uHeart, 0.25) * far * mix(0.10, 0.30, smoothstep(0.1, 0.5, uK)) * mix(1.0, 0.6, uCalm); float al = max(disc, soft * 0.35);
          vec3 moon = vec3(0.35, 0.60, 1.1) * smoothstep(0.10, 0.0, abs(r - 2.45)) * 0.8; gl_FragColor = vec4(mix(c * up, moon * up, n), al * up * (1.0 - n)); ${TAIL} }` }));
    heart.position.z = 0.6; heart.renderOrder = -5; heart.frustumCulled = false; this.group.add(heart); this.heart = heart;
  }
  private heart: THREE.Mesh;
  snap(hp: number) { for (let i = 0; i < 3; i++) { this.fold[i] = hp > i ? 0 : 1; this.pop[i] = 0; } }
  /** A ring shivers just before it folds. */
  touch(ring: number, how = 1) { this.pop[ring] = Math.max(this.pop[ring], how); }
  update(hp: number, dt: number, rest: number, calm = 0) {
    const k = DUSK.value, u = this.u; u.uCalm.value = calm; u.uK.value = k; tone('heart', k, u.uHeart.value); tone('ray', k, u.uRay.value); tone('low', k, u.uPaper.value).lerp(T.set(0xfff4e2), 0.55).multiplyScalar(1 - 0.45 * k);
    for (let i = 0; i < 3; i++) { this.pop[i] = damp(this.pop[i], 0, 3.2, dt); const to = hp > i ? 0 : 1; this.fold[i] += clamp(to - this.fold[i], -dt / 0.8, this.pop[i] > 0.35 ? 0 : dt / 1.5); }
    u.uFold.value.set(smooth(this.fold[0], 0, 1), smooth(this.fold[1], 0, 1), smooth(this.fold[2], 0, 1)); u.uPop.value.set(this.pop[0], this.pop[1], this.pop[2]); u.uHang.value = 2.05 - 0.3 * rest; this.heart.visible = k < 0.995 && rest < 0.5;
  }
}

/** Banks of folded paper cloud between him and his tail, so the sun has something to sink behind. */
export function clouds() {
  const g: THREE.BufferGeometry[] = [], R = rng(77), col = new THREE.Color(), blue = C(0x7d8fd0);
  const puff = (x: number, y: number, z: number, r: number) => {
    const ico = new THREE.IcosahedronGeometry(1, 6); ico.deleteAttribute('uv'); ico.deleteAttribute('normal'); const s = mergeVertices(ico, 1e-3), p = s.attributes.position, sy = 0.62 + R() * 0.16, o = R() * 50;
    for (let i = 0; i < p.count; i++) { const a = p.getX(i), b = p.getY(i), c = p.getZ(i), q = noise(a * 1.9 + o, b * 1.9, c * 1.9), e = noise(a * 4.3 + o, b * 4.3, c * 4.3), n = 0.80 + 0.42 * Math.abs(2 * q - 1) ** 0.7 * (q > 0.5 ? 1 : 0.4) + 0.17 * (1 - Math.abs(2 * e - 1)); p.setXYZ(i, x + a * n * r * 1.25, y + Math.max(b, -0.35) * n * r * sy, z + c * n * r * 0.8); }
    s.computeVertexNormals(); g.push(paint(s, (_x, yy, _z, out) => out.set(0xf6ead6).lerp(col.copy(blue), 0.72 * (1 - smooth(yy, y - r * 0.35, y + r * 0.5)))));
  };
  // Near bank: low in front of the sun's path, rolling away to both sides. Far bank: smaller and paler.
  for (let i = 0; i < 26; i++) { const x = 114 + i * 3.7 + R() * 2, k = Math.abs(x - 160) / 50, top = 33.6 - 5 * k * k + Math.sin(i * 1.7) * 1.3; const r = 3.4 + R() * 2.2; puff(x, top - r * 0.7, -40 - R() * 3, r); }
  for (let i = 0; i < 16; i++) { const x = 104 + i * 7.6 + R() * 3, r = 5 + R() * 3; puff(x, 24.5 + Math.sin(i * 2.3) * 1.4 - r * 0.4, -35 - R() * 2.5, r); }
  const m = enliven(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }), { rim: 0.5 }), b = m.onBeforeCompile, uLow = { value: new THREE.Color() }, uK = { value: 0 }, uSun = { value: new THREE.Vector3() };
  m.onBeforeCompile = (sh, r) => { b.call(m, sh, r); Object.assign(sh.uniforms, { uLowSun: uLow, uK, uSunAt: uSun });
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nuniform vec3 uLowSun, uSunAt; uniform float uK; ${NOISE}`).replace('#include <emissivemap_fragment>', /* glsl */ `#include <emissivemap_fragment>
      { vec3 L = normalize(mat3(viewMatrix) * (uSunAt - vWP)); float w = 0.5 + 0.5 * dot(normalize(normal), L), g = pow(1.0 - abs(dot(normalize(normal), normalize(vViewPosition))), 2.0), n = exp(-distance(uSunAt.xy, vWP.xy) * 0.075);
        totalEmissiveRadiance += uLowSun * (1.0 - gLife) * (pow(w, 2.5) * 0.34 + g * 0.55) * n * smoothstep(0.0, 0.25, uK) * (1.0 - smoothstep(0.85, 1.0, uK)) * 1.7; totalEmissiveRadiance += vec3(0.05, 0.10, 0.26) * gLife * (0.25 + 0.75 * max(0.0, normal.y)); }`)
      // At noon they are paper like the rest of the land, cobalt underneath and never so bright that they veil what stands before them. The sunset lights them its own way.
      .replace('#include <opaque_fragment>', /* glsl */ `{ float noon = (1.0 - gLife) * (1.0 - smoothstep(0.03, 0.30, uK)); if (noon > 0.0) {
          vec3 N = inverseTransformDirection(normalize(normal), viewMatrix); float side = dot(N, normalize(vec3(-0.46, 0.76, 0.46))), lit = smoothstep(0.16, 0.62, side + 0.10 * (vn(vWP.xy * 0.9) - 0.5)) * mix(0.40, 1.0, smoothstep(23.0, 31.0, vWP.y)), fold = smoothstep(0.50, 0.56, vn(vec2(vWP.x * 0.17 - vWP.y * 0.22, vWP.y * 0.46 + vWP.z * 0.3)) + 0.10 * vn(vWP.xy * 1.7)) * smoothstep(0.1, 0.4, side), edge = pow(1.0 - abs(dot(normalize(normal), normalize(vViewPosition))), 3.0);
          vec3 paper = mix(vec3(0.20, 0.31, 0.80), vec3(0.42, 0.51, 0.90), smoothstep(-0.45, 0.30, side)); paper = mix(paper, vec3(0.93, 0.86, 0.75), lit * (1.0 - 0.90 * fold)); outgoingLight = mix(outgoingLight, paper + vec3(0.07, 0.06, 0.03) * edge, noon); } }
        #include <opaque_fragment>`); };
  m.customProgramCacheKey = () => 'vigilcloud';
  const o = new THREE.Mesh(merge(g), m);
  return { mesh: o, update(sun: THREE.Vector3) { uK.value = DUSK.value; tone('low', DUSK.value, uLow.value); uSun.value.copy(sun); } };
}
