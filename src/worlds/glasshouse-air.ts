/** Sky, cloud, glass, still water, rain and light of the Drowned Glasshouse. */
import * as THREE from 'three';
import { rng } from '../art';
import { cloudSea as orchardSea, mist as orchardMist, shafts as orchardShafts, waterfalls as orchardFalls } from '../scenery-sky';
import { LIFE_GLSL, NOISE, TAIL, base, type Pane } from './glasshouse-kit';
import { NAVE } from './glasshouse-house';

const card = () => { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); return g; };
const inst = (g: THREE.InstancedBufferGeometry, k: string, a: number[], n: number) => { g.instanceCount = a.length / n; g.setAttribute(k, new THREE.InstancedBufferAttribute(new Float32Array(a), n)); };
const fixed = (g: THREE.BufferGeometry, m: THREE.Material, order: number) => { const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = order; return o; };
/** Same moving air as the orchard's, mixed from other paints. */
const repaint = (o: THREE.Mesh, swaps: [string, string][]) => { const m = o.material as THREE.ShaderMaterial; for (const [a, b] of swaps) m.fragmentShader = m.fragmentShader.replace(a, b); return o; };

export function sky() {
  const m = new THREE.ShaderMaterial({ uniforms: base(), depthWrite: false, side: THREE.BackSide, fog: false,
    vertexShader: `varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.0); gl_Position = p.xyww; gl_Position.z *= 0.999999; }`,
    fragmentShader: /* glsl */ `varying vec3 vD; uniform float uTime, uDawn; uniform vec3 uHor; ${NOISE}
      vec3 ramp(float e, vec3 a, vec3 b, vec3 c, vec3 d, vec3 f){ vec3 k = mix(a, b, smoothstep(0.0, 0.09, e)); k = mix(k, c, smoothstep(0.06, 0.18, e)); k = mix(k, d, smoothstep(0.15, 0.33, e)); return mix(k, f, smoothstep(0.30, 0.70, e)); }
      void main(){
        vec3 d = normalize(vD); float fl = max(0.05, length(d.xz)), az = atan(d.x, -d.z) + cameraPosition.x * 0.0009, e = d.y / fl + (cameraPosition.y + 9.0) / 230.0;
        vec3 dusk = ramp(e, uHor, vec3(0.52, 0.30, 0.11), vec3(0.16, 0.27, 0.17), vec3(0.012, 0.115, 0.155), vec3(0.005, 0.040, 0.085));
        vec3 dawn = ramp(e, uHor, vec3(0.92, 0.50, 0.24), vec3(0.58, 0.50, 0.34), vec3(0.16, 0.44, 0.46), vec3(0.03, 0.23, 0.36));
        vec3 col = mix(dusk, dawn, uDawn); float up = smoothstep(-0.01, 0.05, e), night = (1.0 - uDawn) * smoothstep(0.12, 0.30, e);
        for (int k = 0; k < 2; k++) { vec2 g = vec2(az, e) * (k == 0 ? 38.0 : 80.0), i = floor(g), f = fract(g) - 0.5; float h = h21(i + float(k) * 17.0); vec2 o = vec2(h21(i + 3.0), h21(i + 9.0)) - 0.5;
          col += smoothstep(k == 0 ? 0.075 : 0.10, 0.0, length(f - o * 0.8)) * step(0.72, h) * night * (0.55 + 0.45 * sin(uTime * (1.0 + h * 2.0) + h * 90.0)) * (k == 0 ? 1.4 : 0.7) * mix(vec3(0.6, 1.0, 0.95), vec3(1.0, 0.95, 0.7), h21(i + 5.0)); }
        // A great low moon with a ring of ice round it.
        vec2 mp = vec2(az + 0.20, e - 0.225); float ml = length(mp), disc = smoothstep(0.0475, 0.0455, ml), mk = 1.0 - uDawn; float sea = fbm(mp * 42.0 + 7.0);
        col += mk * (vec3(0.86, 0.90, 0.70) * disc * (0.50 + 0.42 * smoothstep(0.35, 0.65, sea)) + vec3(0.30, 0.48, 0.38) * exp(-ml * 13.0) * 0.42 + vec3(0.22, 0.36, 0.30) * smoothstep(0.012, 0.0, abs(ml - 0.125)) * 0.35);
        // sun
        vec2 sp = vec2(az + 0.05, e - 0.095); float sl = length(sp), an = atan(sp.y, sp.x), rays = 0.5 + 0.5 * vn(vec2(an * 6.0 + 3.0, uTime * 0.07)) + 0.3 * vn(vec2(an * 17.0, 4.0 - uTime * 0.1));
        col += uDawn * up * (vec3(1.9, 1.5, 0.85) * smoothstep(0.042, 0.038, sl) + vec3(1.0, 0.72, 0.30) * (exp(-sl * 17.0) * 0.55 + exp(-sl * 5.0) * 0.22 * rays));
        // Ragged rain-cloud, lit gold from beneath, with veils of rain hanging out of it.
        vec2 q = vec2(az * 3.0 - uTime * 0.004, e * 11.0); q += 0.6 * vec2(vn(q * 1.7), vn(q * 1.3 + 8.0)); float n = fbm(q), n2 = fbm(q + vec2(0.08, -0.45));
        float cov = smoothstep(0.46, 0.68, n) * smoothstep(0.02, 0.10, e) * (1.0 - smoothstep(0.30, 0.60, e) * 0.7), lit = clamp((n - n2) * 3.4 + 0.4, 0.0, 1.0);
        vec3 cs = mix(mix(vec3(0.16, 0.22, 0.15), vec3(0.03, 0.10, 0.14), smoothstep(0.05, 0.28, e)), mix(vec3(0.62, 0.50, 0.32), vec3(0.28, 0.46, 0.46), smoothstep(0.05, 0.28, e)), uDawn);
        vec3 cl = mix(mix(vec3(0.95, 0.78, 0.30), vec3(0.22, 0.42, 0.34), smoothstep(0.03, 0.27, e)), mix(vec3(1.05, 0.80, 0.46), vec3(0.85, 0.78, 0.60), smoothstep(0.04, 0.28, e)), uDawn);
        col = mix(col, mix(cs, cl, lit), cov * 0.85);
        float veil = vn(vec2(az * 26.0 + e * 7.0, 3.0)) * vn(vec2(az * 5.0, 1.0)); col = mix(col, mix(vec3(0.20, 0.36, 0.28), vec3(0.90, 0.78, 0.52), uDawn), smoothstep(0.30, 0.62, veil) * smoothstep(0.24, 0.10, e) * smoothstep(0.0, 0.06, e) * 0.5);
        col = mix(uHor, col, up); gl_FragColor = vec4(col, 1.0); ${TAIL} }` });
  const o = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), m); o.frustumCulled = false; o.renderOrder = 100; return o;
}
export const cloudSea = () => repaint(orchardSea(), [
  ['mix(vec3(0.04, 0.065, 0.17), vec3(0.27, 0.16, 0.28), uDawn)', 'mix(vec3(0.015, 0.075, 0.10), vec3(0.16, 0.30, 0.32), uDawn)'], ['mix(vec3(0.17, 0.12, 0.27), vec3(0.60, 0.33, 0.32), uDawn)', 'mix(vec3(0.06, 0.21, 0.21), vec3(0.52, 0.52, 0.40), uDawn)'], ['mix(vec3(0.78, 0.35, 0.29), vec3(0.98, 0.64, 0.38), uDawn)', 'mix(vec3(0.62, 0.62, 0.27), vec3(1.0, 0.82, 0.50), uDawn)']]);
export const mist = () => repaint(orchardMist(), [['mix(vec3(0.24, 0.16, 0.32), vec3(0.62, 0.30, 0.32), smoothstep(-0.5, 0.6, vU.y + n - 0.5))', 'mix(vec3(0.05, 0.18, 0.19), vec3(0.42, 0.47, 0.24), smoothstep(-0.5, 0.6, vU.y + n - 0.5))'], ['mix(vec3(0.55, 0.32, 0.33), vec3(0.88, 0.57, 0.38), n)', 'mix(vec3(0.40, 0.48, 0.40), vec3(0.95, 0.80, 0.52), n)']]);
export const shafts = (at: [number, number, number, number][]) => repaint(orchardShafts(at), [['mix(vec3(0.85, 0.52, 0.42), vec3(1.0, 0.74, 0.42), uDawn)', 'mix(vec3(0.60, 0.86, 0.62), vec3(1.0, 0.86, 0.50), uDawn) * 1.5']]);
export const waterfalls = (at: { x: number; y: number; z: number; w: number; h: number }[]) => repaint(orchardFalls(at), [['mix(mix(vec3(0.22, 0.34, 0.50), vec3(0.50, 0.62, 0.76), n), mix(vec3(0.75, 0.55, 0.55), vec3(1.1, 0.95, 0.82), n), uDawn)', 'mix(mix(vec3(0.10, 0.36, 0.38), vec3(0.50, 0.85, 0.76), n), mix(vec3(0.55, 0.70, 0.62), vec3(1.1, 1.05, 0.85), n), uDawn)']]);

/** Glazing: faint, streaked with sky, some panes tinted, some smashed. */
export function glazing(list: Pane[]) {
  const g = card(); inst(g, 'aP', list.flatMap(p => [p.x, p.y, p.z, p.seed]), 4); inst(g, 'aS', list.flatMap(p => [p.w / 2, p.h / 2, p.tint]), 3);
  return fixed(g, new THREE.ShaderMaterial({ uniforms: base(), transparent: true, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: `attribute vec4 aP; attribute vec3 aS; varying vec2 vU, vP; flat varying float vK, vT; varying float vL; ${LIFE_GLSL} void main(){ vU = position.xy; vP = position.xy * aS.xy; vK = aP.w; vT = aS.z; vec3 p = aP.xyz + vec3(vP, 0.0); vL = lifeAt(p.xy); vP += aP.xy; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }`,
    fragmentShader: `varying vec2 vU, vP; flat varying float vK, vT; varying float vL; uniform float uTime, uDawn; uniform vec3 uHor; ${NOISE}
      void main(){ float edge = 0.0; if (vK > 0.62) { vec2 c = vec2(h21(vec2(vK, 1.0)) - 0.5, h21(vec2(vK, 2.0)) - 0.5) * 0.9, d = vU - c; float a = atan(d.y, d.x) * 1.6 + vK * 40.0, i = floor(a), r = mix(0.35 + 0.75 * h21(vec2(i, vK)), 0.35 + 0.75 * h21(vec2(i + 1.0, vK)), abs(fract(a) * 2.0 - 1.0)) * smoothstep(0.6, 0.9, vK) * 1.35; float l = length(d); if (l < r) discard; edge = smoothstep(r + 0.07, r, l); }
        float sheen = smoothstep(0.55, 0.8, vn(vec2(vP.x * 0.35 + vP.y * 0.55 + vK * 0.7, vK * 2.0 + uTime * 0.02))) + 0.4 * smoothstep(0.6, 0.75, vn(vec2(vP.x * 1.6 + vP.y * 2.3, vK * 9.0))), grime = fbm(vP * 1.3) * smoothstep(0.2, -1.0, vU.y);
        vec3 stain = vT > 0.88 ? vec3(1.0, 0.50, 0.32) : vT > 0.76 ? vec3(1.0, 0.76, 0.30) : vT > 0.6 ? vec3(0.25, 0.85, 0.55) : vec3(0.42, 0.78, 0.66); vec3 cold = vec3(0.22, 0.42, 0.55), c = mix(cold * 0.6, stain * mix(vT > 0.6 ? 0.62 : 0.34, 0.9, uDawn), max(vL * 0.85, 0.25)) + uHor * 0.10;
        gl_FragColor = vec4(c * (0.75 + sheen * 0.7) + edge * vec3(0.10, 0.16, 0.13), 0.10 + (vT > 0.6 ? 0.16 : 0.0) + sheen * 0.10 + grime * 0.16 + edge * 0.10); ${TAIL} }` }), 1);
}

/** Still water of the nave, mirroring the evening. */
export function mirror() {
  const p: number[] = [], ix: number[] = []; NAVE.forEach((n, i) => { p.push(n.x0, n.y, -3.62, n.x1, n.y, -3.62, n.x1, n.y, -17.6, n.x0, n.y, -17.6); ix.push(...[0, 1, 2, 0, 2, 3].map(k => k + i * 4)); }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix);
  return fixed(g, new THREE.ShaderMaterial({ uniforms: base(), transparent: true, side: THREE.DoubleSide,
    vertexShader: `varying vec3 vW; void main(){ vW = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `varying vec3 vW; uniform float uTime; uniform vec3 uHor; ${NOISE} ${LIFE_GLSL}
      void main(){ vec3 v = normalize(vW - cameraPosition); float l = lifeAt(vec2(vW.x, vW.y + 1.0)), rip = vn(vec2(vW.x * 1.3 + uTime * 0.25, vW.z * 4.5)) + 0.6 * vn(vec2(vW.x * 3.1 - uTime * 0.4, vW.z * 10.0)) - 0.8, fr = pow(1.0 - abs(v.y), 2.2);
        float bars = smoothstep(0.42, 0.5, abs(fract(vW.x / 4.6 + rip * 0.10) - 0.5)); vec3 deep = mix(vec3(0.03, 0.09, 0.16), vec3(0.01, 0.26, 0.24), l), sky = mix(uHor * 0.85, uHor, uDawn) * (0.55 + 0.45 * rip) + vec3(0.02, 0.10, 0.09);
        vec3 c = mix(deep, sky, fr * 0.72) * (1.0 - bars * 0.42); float sp = smoothstep(0.80, 1.0, vn(vec2(vW.x * 1.6 + uTime * 0.4, vW.z * 11.0 + uTime * 0.2))); c += sp * mix(vec3(0.16, 0.26, 0.30), vec3(0.95, 0.85, 0.45), max(l * 0.7, uDawn)) * 0.4; gl_FragColor = vec4(c, 0.93); ${TAIL} }` }), 0);
}

/** Rain that comes through the broken roof, and motes of gold in the wet air. */
export function weather() {
  const mk = (n: number, seed: number) => { const g = card(), R = rng(seed); inst(g, 'aR', Array.from({ length: n * 4 }, R), 4); return g; }, wrap = `attribute vec4 aR; uniform float uTime; vec3 box(vec3 p, vec3 s, vec3 c){ return c + mod(p - c, s) - 0.5 * s; }`;
  const rain = fixed(mk(260, 31), new THREE.ShaderMaterial({ uniforms: base(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `${wrap} ${LIFE_GLSL} varying vec2 vU; varying float vA; varying float vL; void main(){ vU = position.xy; vec3 p = box(aR.xyz * vec3(36.0, 20.0, 15.0) + vec3(0.0, -uTime * (9.0 + aR.w * 5.0), 0.0), vec3(36.0, 20.0, 15.0), vec3(cameraPosition.x, cameraPosition.y - 1.0, -9.2)); vL = lifeAt(p.xy);
      // Showers fall where the roof is open.
      float open = sin(p.x * 0.33 + 1.0) * 0.5 + 0.5 + 0.35 * sin(p.x * 0.9 + 4.0); vA = smoothstep(0.55, 0.95, open) * (0.5 + 0.5 * aR.w); vec4 mv = viewMatrix * vec4(p, 1.0); mv.xy += position.xy * vec2(0.012, 0.34 + aR.w * 0.25); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `varying vec2 vU; varying float vA, vL; uniform float uDawn; void main(){ float a = max(0.0, 1.0 - vU.x * vU.x) * smoothstep(-1.0, 0.4, vU.y) * smoothstep(1.0, 0.6, vU.y); gl_FragColor = vec4(mix(vec3(0.35, 0.55, 0.68), vec3(0.75, 0.95, 0.70), vL) * a * vA * 0.42, 1.0); ${TAIL} }` }), 4);
  const spores = fixed(mk(170, 32), new THREE.ShaderMaterial({ uniforms: base(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `${wrap} ${LIFE_GLSL} varying vec2 vU; varying vec3 vC; void main(){ vU = position.xy; float t = uTime * (0.3 + aR.w * 0.4) + aR.x * 60.0; vec3 p = box(aR.xyz * vec3(34.0, 17.0, 12.0) + vec3(sin(t) * 1.3, uTime * 0.12 + sin(t * 0.8 + 2.0) * 0.7, cos(t * 0.6)), vec3(34.0, 17.0, 12.0), vec3(cameraPosition.x, cameraPosition.y - 1.5, -5.0)); float l = lifeAt(p.xy);
      vC = mix(vec3(0.30, 0.62, 0.95), aR.w > 0.7 ? vec3(0.55, 1.0, 0.45) : vec3(1.0, 0.80, 0.34), l) * pow(0.5 + 0.5 * sin(t * 2.3 + aR.y * 40.0), 3.0) * mix(0.25, 1.0, l) * (1.0 - uDawn * 0.5) * 2.0; vec4 mv = viewMatrix * vec4(p, 1.0); mv.xy += position.xy * (0.08 + aR.z * 0.10); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `varying vec2 vU; varying vec3 vC; void main(){ float a = max(0.0, 1.0 - length(vU)); gl_FragColor = vec4(vC * (a * a * 0.35 + smoothstep(0.62, 0.8, a)), 1.0); ${TAIL} }` }), 7);
  const petals = fixed(mk(110, 33), new THREE.ShaderMaterial({ uniforms: base(), side: THREE.DoubleSide, transparent: true, depthWrite: false,
    vertexShader: `${wrap} ${LIFE_GLSL} varying vec2 vU; varying vec3 vC; varying float vA; void main(){ vU = position.xy; float t = uTime * (0.7 + aR.w * 0.5) + aR.y * 50.0; vec3 p = box(aR.xyz * vec3(36.0, 18.0, 9.0) + vec3(sin(t) * 0.8, -uTime * (0.45 + aR.z * 0.4) + sin(t * 1.3) * 0.2, sin(t * 0.7) * 0.5), vec3(36.0, 18.0, 9.0), vec3(cameraPosition.x, cameraPosition.y - 1.5, -4.4)); float l = lifeAt(p.xy), a = t * 1.5, b = t; vec2 s = position.xy * vec2(0.11, 0.07) * (0.7 + aR.w * 0.6); vec3 q = vec3(s.x * cos(a) - s.y * sin(a), (s.x * sin(a) + s.y * cos(a)) * cos(b), (s.x * sin(a) + s.y * cos(a)) * sin(b));
      vC = mix(vec3(1.0, 0.42, 0.34), vec3(1.0, 0.86, 0.66), step(0.55, aR.w)) * (0.62 + 0.38 * abs(cos(b))); vA = smoothstep(0.05, 0.6, l) * step(aR.w * 0.75, l); gl_Position = vA < 0.01 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * viewMatrix * vec4(p + q, 1.0); }`,
    fragmentShader: `varying vec2 vU; varying vec3 vC; varying float vA; void main(){ if (dot(vU, vU) > 0.95) discard; gl_FragColor = vec4(vC * (0.8 + 0.3 * vU.x), vA * 0.95); ${TAIL} }` }), 7);
  return { rain, spores, petals };
}
