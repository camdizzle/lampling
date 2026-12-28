/** Shoals: columns of light-fish. Asleep they hang where the water left them, pale as paper; awake they stream upwards and carry whoever steps in. */
import * as THREE from 'three';
import { NIGHT_GLSL, rng } from '../art';
import { level } from '../level';
import type { State } from '../sim';
import { NOISE, TAIL, base } from './noon-kit';
import { HUE, lerp } from './reef-kit';
import { FISH_LIGHT, SWIM, fishGeometry } from './reef-night';

export class Shoals {
  group = new THREE.Group(); private up = { value: [0, 0, 0, 0, 0, 0, 0, 0] }; private rise = { value: [0, 0, 0, 0, 0, 0, 0, 0] }; private far: THREE.Mesh[] = [];
  constructor() {
    const f = fishGeometry(), hues = [HUE.cyan, HUE.blue, HUE.violet, HUE.mint, HUE.pink];
    level.winds.forEach((w, k) => {
      if (w.wake === undefined || k > 7) return; const n = Math.round(9 + w.h * 6.5), g = new THREE.InstancedBufferGeometry(), r = rng(k * 9 + 2), a = new Float32Array(n * 4), b = new Float32Array(n * 4); g.setAttribute('position', f.attributes.position); g.setAttribute('normal', f.attributes.normal);
      for (let i = 0; i < n; i++) { a.set([(i + r()) / n, (i * 0.382) % 1, Math.sqrt(r()), 0.8 + 0.45 * r()], i * 4); const h = hues[Math.floor(Math.pow(r(), 1.4) * 5)]; b.set([h.r, h.g, h.b, lerp(0.42, 0.78, r() * r())], i * 4); } g.setAttribute('aLot', new THREE.InstancedBufferAttribute(a, 4)); g.setAttribute('aHue', new THREE.InstancedBufferAttribute(b, 4)); g.instanceCount = n;
      const u = { ...base(), uUp: this.up, uRise: this.rise, uBox: { value: new THREE.Vector4(w.x + w.w / 2, w.y - 0.2, w.w / 2 - 0.12, w.h + 0.9) } }, middle = new THREE.Sphere(new THREE.Vector3(w.x + w.w / 2, w.y + w.h / 2, 0), w.h / 2 + 3);
      const fish = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: u, side: THREE.DoubleSide,
        vertexShader: /* glsl */ `attribute vec4 aLot, aHue; uniform float uTime, uUp[8], uRise[8]; uniform vec4 uBox; varying vec3 vW, vP, vH, vN, vV; varying float vUp; ${SWIM}
          void main(){ float up = uUp[${k}], h = fract(aLot.x + uRise[${k}] * aLot.w), a = (aLot.y + h * 1.15 * aLot.w) * 6.28318 + 0.25 * sin(uTime * 0.5 + aLot.x * 30.0), R = uBox.z * (0.28 + 0.72 * aLot.z) * (0.92 + 0.08 * sin(h * 20.0));
            vec3 c = vec3(uBox.x + sin(a) * R, uBox.y + h * uBox.w + (1.0 - up) * 0.09 * sin(uTime * 0.8 + aLot.x * 50.0), cos(a) * R * 0.75);
            vec3 way = normalize(mix(vec3(sin(aLot.y * 40.0), 0.25 * sin(aLot.x * 60.0), 0.5 * cos(aLot.y * 40.0)), vec3(cos(a) * 0.62, 1.0, -sin(a) * 0.62), smoothstep(0.0, 0.7, up))), side = normalize(cross(way, vec3(0.15, 0.1, 1.0))), top = cross(side, way);
            float size = aHue.w * mix(0.5, 1.0, up) * smoothstep(0.0, 0.07, h) * smoothstep(1.0, 0.9, h); vec3 p = swim(position, uTime * mix(1.0, 13.0, up) + aLot.x * 90.0) * size, w = c + way * p.x + side * p.y + top * p.z;
            vP = position; vH = aHue.rgb; vUp = up; vW = w; vec3 n = way * normal.x + side * normal.y + top * normal.z; vN = mat3(viewMatrix) * n; vec4 m = viewMatrix * vec4(w, 1.0); vV = -m.xyz; gl_Position = projectionMatrix * m; }`,
        fragmentShader: /* glsl */ `varying vec3 vW, vP, vH, vN, vV; varying float vUp; ${NIGHT_GLSL} ${FISH_LIGHT} void main(){ float d = nightField(vW), n = night01(d), e = abs(dot(normalize(vN), normalize(vV))), f = pow(1.0 - e, 2.0);
          vec3 light = fishLight(vP, vH, f), ink = mix(vec3(0.80, 0.76, 0.82), vec3(0.40, 0.46, 0.80), f * 0.9), day = mix(ink, mix(vH * vec3(0.30, 0.55, 0.95) + vec3(0.02, 0.05, 0.22), vec3(0.05, 0.08, 0.42), f * 0.8), vUp); gl_FragColor = vec4(mix(day, mix(vec3(0.05, 0.10, 0.26) + vH * 0.16 * (0.4 + f), light, vUp), n) + rimGlow(d) * 0.4, 1.0); ${TAIL} }` }));
      // The current itself: thin rising threads, inked by day and lit at night.
      const sheet = new THREE.Mesh(new THREE.PlaneGeometry(w.w, w.h + 0.6, 1, 1).translate(w.x + w.w / 2, w.y + w.h / 2 + 0.2, 0.2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: u, vertexShader: 'varying vec3 vW; varying vec2 vQ; void main(){ vQ = uv; vW = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader: /* glsl */ `varying vec3 vW; varying vec2 vQ; uniform float uTime, uUp[8], uRise[8]; ${NOISE} ${NIGHT_GLSL} void main(){ float up = uUp[${k}], n = night01(nightField(vW)), x = vQ.x + 0.035 * sin(vW.y * 1.1 - uRise[${k}] * 9.0) + 0.02 * sin(vW.y * 2.7 + uRise[${k}] * 5.0), g = x * 11.0, i = floor(g), s = h21(vec2(i, ${k}.0));
          float line = smoothstep(0.10, 0.0, abs(fract(g) - 0.5) - 0.015), run = fract(vW.y * (0.10 + 0.07 * s) - uRise[${k}] * (1.6 + s) + s * 7.0), a = line * smoothstep(0.0, 0.5, run) * smoothstep(1.0, 0.86, run), edge = smoothstep(0.0, 0.12, vQ.x) * smoothstep(1.0, 0.88, vQ.x) * smoothstep(0.0, 0.10, vQ.y) * smoothstep(1.0, 0.78, vQ.y);
          a = (a * mix(0.10, 0.62, up) + mix(0.015, 0.10, up)) * edge; gl_FragColor = vec4(mix(vec3(0.16, 0.30, 0.82), vec3(0.35, 0.95, 1.0) * mix(0.35, 1.5, up), n), a); ${TAIL} }` })); sheet.renderOrder = 3;
      for (const m of [fish, sheet]) { m.geometry.boundingSphere = middle; m.matrixAutoUpdate = false; this.group.add(m); this.far.push(m); }
    });
  }
  update(s: State, dt: number) {
    level.winds.forEach((w, k) => { if (w.wake === undefined || k > 7) return; const on = s.glow[w.wake] > 0 && s.woke[w.wake] > 0.18, u = this.up.value; u[k] += ((on ? 1 : 0) - u[k]) * (1 - Math.exp(-(on ? 3.4 : 2) * dt)); this.rise.value[k] = (this.rise.value[k] + dt * (0.004 + 0.62 * u[k]) * (9 / (w.h + 1))) % 1000; });
  }
  reset() { this.up.value.fill(0); }
}
