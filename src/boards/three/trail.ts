/** The trail (docs/world3/plan.md 4.10): after 9 the ground trembles, and Nana Fathom walks out of the lagoon and once round the seat, huge and quiet. On the water behind her lies a thin line that shines; between 9 and the seat it stays, broad and dry at both heights, and one can walk on it. In the last scene she draws a wake of clear blue after her, and there it is morning first. All of it is one mesh that follows the slots `walk`, `silver` and `homeward`. */
import * as THREE from 'three';
import { B, HEADER, LEVEL, MORNING, NOISE, SLOT, TAIL, V, X, Z, base, clamp, lerp, smoothstep } from './kit';
import { ROUTES, along } from './guests';
import { Clock, nearer, tall } from './clock';
import type { Land, Part } from './scene';

/** Seconds of it. When 9 is his eighth lamp she is not in the lagoon yet, and all of it comes that much later. */
const T = { tremble: 0.9, walk: 1.2, silver: 5.1, takes: 2.4, sea: 2.0, ends: 8.4, late: 2.3 };
const enum K { walk, silver, wake, pearl, drip }

/** The way of the silver road on the board: from the terrace of 9 out over the water, round one corner, to the seat. */
export const SILVER = (() => { const pts: THREE.Vector3[] = [], put = (c: number, r: number) => pts.push(V(X(c), base(r) + 0.03, Z(r))); for (let i = 0; i <= 14; i++) put(12, lerp(5.72, 4.5, i / 14)); for (let i = 1; i <= 10; i++) { const a = (i / 10) * (Math.PI / 2); put(11.5 + 0.5 * Math.cos(a), 4.5 - 0.5 * Math.sin(a)); } for (let i = 1; i <= 20; i++) put(lerp(11.5, 9.36, i / 20), 4); return pts; })();

function ribbon() {
  const P: number[] = [], A: number[] = [], ix: number[] = [], q = V(0, 0, 0), h = V(0, 0, 0);
  const strip = (kind: K, n: number, across: number, at: (u: number) => [THREE.Vector3, THREE.Vector3], wide: (u: number) => number) => { const o = P.length / 3; for (let i = 0; i <= n; i++) { const u = i / n, [p, d] = at(u), l = Math.hypot(d.x, d.z) || 1, w = wide(u); for (let j = 0; j <= across; j++) { const v = (j / across) * 2 - 1; P.push(p.x + (d.z / l) * v * w, p.y, p.z - (d.x / l) * v * w); A.push(kind, u, v, u * n); } } const m = across + 1; for (let i = 0; i < n; i++) for (let j = 0; j < across; j++) { const a = o + i * m + j; ix.push(a, a + 1, a + m, a + 1, a + m + 1, a + m); } };
  const way = (w: [number, number][]) => (u: number): [THREE.Vector3, THREE.Vector3] => { along(w, u, q, h); return [q.clone(), h.clone()]; }; strip(K.walk, 120, 1, way(ROUTES.walk), () => 0.30); strip(K.wake, 100, 3, way(ROUTES.home), u => lerp(1.15, 0.62, u));
  // the silver itself, and what drips from its two sides
  const n = SILVER.length - 1, len = [0]; for (let i = 1; i <= n; i++) len.push(len[i - 1] + SILVER[i].distanceTo(SILVER[i - 1])); const on = (u: number): [THREE.Vector3, THREE.Vector3] => { const s = u * len[n]; let i = 1; while (i < n && len[i] < s) i++; const k = (s - len[i - 1]) / (len[i] - len[i - 1]), d = SILVER[i].clone().sub(SILVER[i - 1]); return [SILVER[i - 1].clone().lerp(SILVER[i], k), d]; }; strip(K.silver, 60, 2, on, () => 0.31);
  for (const s of [-1, 1]) { const o = P.length / 3; for (let i = 0; i <= 60; i++) { const [p, d] = on(i / 60), l = Math.hypot(d.x, d.z) || 1; for (const v of [0, 1]) { P.push(p.x + (d.z / l) * s * (0.285 - 0.02 * v), p.y - v * 0.42 * clamp(0.3 - (d.x / l) * s * 1.4, 0, 1), p.z - (d.x / l) * s * (0.285 - 0.02 * v)); A.push(K.drip, i / 60, v, s * i * 0.21 + s); } } for (let i = 0; i < 60; i++) { const a = o + i * 2; ix.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } }
  // a disc of pearl for each square
  for (const [c, r] of [[12, 5], [12, 4.12], [11, 4], [10, 4]] as const) { const p = V(X(c - (r === 4.12 ? 0.12 : 0)), base(r) + 0.045, Z(r)); let best = 0, m = 9; for (let i = 0; i <= n; i++) { const d = SILVER[i].distanceTo(p); if (d < m) { m = d; best = len[i] / len[n]; } } const o = P.length / 3; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { P.push(p.x + a * 0.19, p.y, p.z + b * 0.17); A.push(K.pearl, best, a, b); } ix.push(o, o + 2, o + 1, o, o + 3, o + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aR', new THREE.Float32BufferAttribute(A, 4)); g.setIndex(ix);
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { ...B }, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    vertexShader: /* glsl */ `attribute vec4 aR; varying vec4 vR; varying vec3 vP; uniform float uS[${B.uS.value.length}], uTime; ${LEVEL} void main(){ vR = aR; vP = position; if (aR.x < 0.5 || abs(aR.x - 2.0) < 0.5) vP.y = seaLv(vP.xz, uTime) + 0.02; gl_Position = projectionMatrix * modelViewMatrix * vec4(vP, 1.0); }`,
    fragmentShader: /* glsl */ `varying vec4 vR; varying vec3 vP; ${NOISE} ${HEADER} ${LEVEL} ${MORNING}
      vec3 pearl(float a){ return 0.76 + 0.24 * cos(6.28318 * (a + vec3(0.0, 0.33, 0.62))); }
      void main(){ vec2 w = vP.xz; vec3 mo = mornAt(w), c; float day = mo.x, a = 0.0, n = fbm(w * 2.3 + 5.0), kind = floor(vR.x + 0.5), v = abs(vR.z);
        if (kind < 0.5) { float k = uS[${SLOT.walk}], e = k * k * (3.0 - 2.0 * k), u = vR.y, was = e - u, young = exp(-max(was, 0.0) * 9.0) * step(e, 0.999); float body = smoothstep(0.62, 0.38, v + (n - 0.5) * 0.35), core = smoothstep(0.26, 0.06, abs(v - 0.18 + (n - 0.5) * 0.4)); a = step(0.0, was) * (body * (0.20 + 0.45 * young) + core * 0.55) * smoothstep(0.0, 0.03, u) * smoothstep(0.0, 0.02, was + step(0.999, e)) * (1.0 - uS[${SLOT.homeward}]); float wink = smoothstep(0.86, 0.98, vn(w * 26.0 + uTime * 0.25)); c = pearl(u * 5.0 + n) * vec3(1.0, 1.02, 1.12) + wink * 1.2; }
        else if (kind < 1.5 || kind > 3.5) { float k = uS[${SLOT.silver}], e = k * 1.04, was = e - vR.y; a = smoothstep(0.0, 0.035, was); vec3 p = pearl(vR.y * 2.6 + vR.z * 0.22 + n * 0.55), nightly = mix(vec3(0.80, 0.90, 1.08), p * 1.25, 0.42) * (0.86 + 0.28 * n), daily = mix(vec3(1.0, 0.98, 1.0), p * 1.1, 0.34); c = mix(nightly, daily, day); 
          if (kind < 1.5) { float edge = 0.90 + (vn(vec2(vR.y * 13.0, vR.z > 0.0 ? 3.0 : 9.0)) - 0.5) * 0.18; a *= smoothstep(edge, edge - 0.10, v); float sheen = 0.5 + 0.5 * sin((vR.y * 9.0 - uTime * 0.12 + vR.z * 0.12) * 6.28318); c += vec3(0.9, 1.0, 1.1) * pow(sheen, 9.0) * 0.34 * (1.0 - 0.4 * day) ; float in_ = edge - 0.17; c = mix(c * vec3(0.70, 0.74, 0.98), c, smoothstep(in_ - 0.02, in_ - 0.14, v)); c = mix(c, vec3(0.045, 0.050, 0.18), smoothstep(in_ - 0.02, in_ + 0.03, v)); }
          else { float long_ = 0.22 + 0.78 * pow(vn(vec2(vR.w * 3.0, 2.0)), 1.6); a *= smoothstep(long_, long_ - 0.12, vR.z); c = mix(c * vec3(0.62, 0.66, 0.94), vec3(0.045, 0.050, 0.18), smoothstep(long_ - 0.30, long_ - 0.18, vR.z)); }
          c += vec3(1.0, 1.0, 1.1) * exp(-abs(was) * 24.0) * step(k, 0.995) * 1.1; }
        else if (kind < 2.5) { float h = uS[${SLOT.homeward}], e = h * h * (3.0 - 2.0 * h), was = e - vR.y, wide = 0.25 + 0.75 * smoothstep(0.0, 0.32, was); a = step(0.0, was) * smoothstep(wide, wide * 0.72, v + (n - 0.5) * 0.22 + smoothstep(0.16, 0.0, vR.y) * 0.9) * (1.0 - uDay); float rim = smoothstep(0.10, 0.02, abs(v - wide * 0.80 + (n - 0.5) * 0.18)), curl = smoothstep(0.62, 0.75, vn(vec2(vR.y * 60.0 - uTime * 0.8, vR.z * 4.0))) * smoothstep(0.5, 0.0, was); c = mix(vec3(0.10, 0.86, 0.78), vec3(0.01, 0.42, 0.62), n + 0.25 * (1.0 - v)) + rim * vec3(0.85, 0.80, 0.68) + curl * 0.45; a *= 0.92; }
        else { float l = length(vR.zw), e = uS[${SLOT.silver}] * 1.04 - vR.y; a = smoothstep(1.0, 0.94, l) * smoothstep(0.0, 0.04, e); c = mix(vec3(1.05), pearl(l * 0.55 + vR.y * 3.0 + 0.1), 0.45) + smoothstep(0.13, 0.03, length(vR.zw - vec2(-0.36, -0.38))) * 0.45; c = mix(c, vec3(0.045, 0.050, 0.18), smoothstep(0.76, 0.82, l)); }
        if (a < 0.004) discard; c += mo.y * vec3(1.0, 0.62, 0.28) * 0.2; gl_FragColor = vec4(c, 1.0); ${TAIL} gl_FragColor.a = min(a, 1.0); }` });
  const o = new THREE.Mesh(g, m); o.name = 'trail'; o.frustumCulled = false; o.renderOrder = 2; return o;
}

export function build({ group, guests }: Land): Part {
  const clock = new Clock(), mesh = ribbon(), MID = V(X(9.7), base(3.6) + 0.35, Z(3.75)); group.add(mesh); let late = 0;
  return {
    rest() { clock.stop(); },
    finish(n) {
      if (n.id !== '9' || !n.lit || n.last) return; late = B.uS.value[SLOT.lagoon] < 0.5 ? T.late : 0; if (late) n.wait(SLOT.lagoon, 0.2);
      n.cue(late + T.tremble, 'tremble'); n.cue(late + T.walk + 2.6, 'tremble', 1); n.wait(SLOT.walk, late + T.walk); n.wait(SLOT.silver, late + T.silver); n.road('9-K', late + T.silver, T.takes); n.turn(T.sea, 2.6); n.tell('tremble'); n.hold(late + T.ends); clock.start(late + T.ends + 0.6);
    },
    update({ S, dt }) { clock.tick(dt); mesh.visible = S[SLOT.walk] > 0; },
    // The picture trembles before anybody is to be seen; then it goes near, and looks after her.
    eye({ calm, S }, e) {
      const t = clock.t - late; if (clock.t < 0) return; const k = clock.bow(late + 0.7, late + 2.4, late + T.ends - 1.9, late + T.ends + 0.3), up = tall(), her = guests.nana.group.position, q = smoothstep(S[SLOT.walk], 0.02, 0.35) * (1 - smoothstep(S[SLOT.silver], 0.0, 0.7));
      nearer(e, k, { x: lerp(MID.x, her.x, 0.55 * q * (1 - 0.3 * up)), y: MID.y, z: lerp(MID.z, her.z, 0.50 * q) }, lerp(0.50, 0.74, up), lerp(e.tip, 0.72, 0.6));
      if (!calm && t > 0) { const s = 0.045 * smoothstep(t, 0.8, 1.05) * (1 - smoothstep(t, 1.7, 3.2)) + 0.012 * (S[SLOT.walk] > 0 && S[SLOT.walk] < 1 ? 1 : 0) * Math.max(0, Math.sin(t * 5.2)); e.x += s * Math.sin(t * 47); e.y += s * Math.sin(t * 61 + 1); }
    },
  };
}
