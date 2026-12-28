/**
 * The sea of World 3's board, at both its heights, and the night it thins out into. One sheet that leans with the board.
 * It is combed like raked sand: long threads of light run round the empty seat in the same spiral as the land, and round every island its own rings. High, it is a rose sea that glows; low, it is a deep wine-dark one between warm shores. Round every lit place it is real water in the first sun.
 */
import * as THREE from 'three';
import { B, CALM, SLOT, HEADER, LEVEL, MORNING, NOISE, SEA, TAIL, f2, vec, HIGH, LOW, X, Z } from './kit';
import { LOOKUP, NX, NZ, PER, STONES, type Maps } from './land';

export function buildSea(maps: Maps) {
  // close-meshed where the islands are, wide outside
  const g = new THREE.PlaneGeometry(2, 2, 96, 72).rotateX(-Math.PI / 2), at = g.attributes.position, spread = (u: number, near: number, far: number) => { const a = Math.abs(u); return Math.sign(u) * (a < 0.8 ? (a / 0.8) * near : near + ((a - 0.8) / 0.2) ** 2 * (far - near)); }; for (let i = 0; i < at.count; i++) at.setXYZ(i, spread(at.getX(i), 12, 37), 0, spread(at.getZ(i), 8.4, 27));
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...B, uMa: maps.a, uMb: maps.b, uMc: maps.c },
    vertexShader: /* glsl */ `varying vec3 vP; uniform float uS[${B.uS.value.length}], uTime; ${LEVEL} void main(){ vP = position; vP.y = seaLv(vP.xz, uTime); gl_Position = projectionMatrix * modelViewMatrix * vec4(vP, 1.0); }`,
    fragmentShader: /* glsl */ `varying vec3 vP; ${NOISE} ${HEADER} ${LEVEL} ${MORNING} ${LOOKUP}
      float edgeOf(vec2 w){ vec2 q = abs(w - vec2(0.0, -0.05)) - vec2(10.0, 6.5) + 3.2; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - 3.2; }
      float line(float f, float w){ float d = abs(fract(f) - 0.5), a = fwidth(f); return smoothstep(w + a, max(0.0, w - a * 0.5), d) * min(1.0, w * 2.5 / max(a, 1e-4)); }
      void main(){ vec2 w = vP.xz, uv = mapUv(w); float t = ${CALM ? '0.0' : 'uTime'}, high = seaUp(w), off = length((uv - clamp(uv, 0.0, 1.0)) * vec2(${f2(NX / PER)}, ${f2(NZ / PER)})); vec4 a = texture2D(uMa, uv); a.r = max(-2.5, a.r - off); a.g = off > 0.0 ? -1.6 : a.g;
        float depth = mix(${f2(LOW)}, ${f2(HIGH)}, high) - a.g, sd = max(0.0, -a.r - mix(0.30, 0.02, high)); vec3 mo = mornAt(w); float day = mo.x, out_ = edgeOf(w), night = smoothstep(-1.0, 2.2, out_ + (fbm(w * 0.35 + 4.0) - 0.5) * 2.4);
        // round the empty seat, in the way the land goes
        vec2 q = (w - vec2(0.0, -1.95)) / vec2(1.5, 1.0); float lr = log(length(q) + 0.22), an = atan(q.y, q.x) / 6.28318, n1 = fbm(w * 0.42 + vec2(t * 0.012, 0.0)), n2 = fbm(w * vec2(0.9, 1.2) + n1 * 3.0 - vec2(0.0, t * 0.015)), ph = an - lr * 1.45 + 0.050 * sin(w.x * 0.62 + 1.4 * sin(w.y * 0.55 + 1.0)) + 0.035 * sin(w.y * 0.95 - w.x * 0.41 + 2.0) + (n1 - 0.5) * 0.06 - t * 0.004;
        float arm = 0.5 + 0.5 * cos(6.28318 * ph * 2.0), sw = 0.5 + 0.5 * cos(6.28318 * (ph * 5.0 + n2 * 0.5));
        float comb = line(ph * 8.0, 0.035) * smoothstep(0.25, 0.65, n2) + line(ph * 32.0 + 0.3, 0.10) * 0.40 * smoothstep(0.36, 0.62, n1 * 0.5 + n2 * 0.5), breath = 0.5 + 0.5 * sin(t * 0.785), near = smoothstep(0.62, 0.22, sd);
        float ring = line(sd * 7.0 + (n2 - 0.5) * 0.7 - 0.10 * breath, 0.09) * smoothstep(0.62, 0.10, sd) * step(0.06, sd); comb = mix(comb, ring * 0.9, near);
        // the body: light where it is shallow and on the crowns of the arms, deep between
        float deepness = clamp(smoothstep(0.02, 1.0, sd) * 0.62 + (1.0 - arm) * 0.34 + (n2 - 0.5) * 0.9, 0.0, 1.0);
        vec3 hi = mix(${vec(SEA.shallow)}, ${vec(SEA.mid)}, smoothstep(0.12, 0.62, deepness)); hi = mix(hi, ${vec(0x3a0f42)}, smoothstep(0.42, 0.92, deepness) * 0.94); hi = mix(hi, ${vec(SEA.apricot)}, smoothstep(0.55, 0.9, sw) * smoothstep(0.5, 0.1, deepness) * 0.55); hi += ${vec(SEA.shallow)} * exp(-sd * 4.5) * 0.40; hi *= mix(1.0, 0.86, smoothstep(0.3, 1.2, sd));
        vec3 lo = mix(${vec(0x9a3466)}, ${vec(0x4c1450)}, smoothstep(0.05, 0.5, deepness)); lo = mix(lo, ${vec(0x16092c)}, smoothstep(0.45, 0.95, deepness)); lo += ${vec(0xff8a50)} * exp(-sd * 7.0) * 0.22; lo = mix(lo, ${vec(0x2a6a78)}, smoothstep(0.7, 1.0, sw) * 0.22);
        vec3 c = mix(lo, hi, high); c += ${vec(SEA.line)} * comb * mix(0.13, 0.24, high) * (0.45 + 0.9 * n1);
        // the stones towards 4 lie just under the high sea: the first shines up clearly, each one after it a little less, with a ring of ripples that comes and goes
        if (high > 0.02 && w.x > ${f2(X(14.4))} && w.x < ${f2(X(17))} && w.y > ${f2(Z(3.4))} && w.y < ${f2(Z(4.7))}) { vec2 P_[${STONES.length}] = vec2[${STONES.length}](${STONES.map(([x, y]) => `vec2(${f2(X(x))}, ${f2(Z(y))})`).join(', ')}); for (int i = 0; i < ${STONES.length}; i++) { float q = length((w - P_[i]) * vec2(1.0, 1.12)) + 0.012 * sin(w.x * 21.0 + t * 1.3) * high, e = high * (1.0 - 0.17 * float(i)); c = mix(c, vec3(0.36, 0.20, 0.42), smoothstep(0.215, 0.175, q) * e * 0.80); c = mix(c, vec3(1.0, 0.86, 0.66), smoothstep(0.165, 0.125, q) * e * 0.78); c += ${vec(SEA.line)} * smoothstep(0.022, 0.0, abs(q - 0.235 - 0.05 * breath)) * (1.0 - breath) * e * 0.55; } }
        // outside it is night: bottle green, a few of its threads, and stars lying on it
        { vec2 g = w * 1.7, id = floor(g), f = fract(g) - 0.5; float h = h21(id + 1.0); f -= (vec2(h21(id + 3.0), h21(id + 8.0)) - 0.5) * 0.7; float star = step(0.80, h) * smoothstep(0.075 * h, 0.0, length(f * vec2(1.0, 1.5))) * (0.55 + 0.45 * sin(t * (0.6 + h) + h * 70.0)); vec3 k = mix(${vec(0x0d5a4c)}, ${vec(SEA.dark)}, smoothstep(0.2, 7.0, out_)) * (0.62 + 0.75 * n2); k += ${vec(0x5fe0b0)} * comb * 0.075 * exp(-max(out_, 0.0) * 0.22) + vec3(0.85, 1.0, 0.80) * star * 1.3 * smoothstep(0.4, 1.0, night); k = mix(k, k + ${vec(0x7a8a2a)} * 0.14, smoothstep(0.55, 0.75, n1)); c = mix(c, k, night); }
        // the thin bright edge where it touches the land, and one small wave that comes after it
        float wob = (a.a - 0.5) * 0.05, foam = smoothstep(0.050, 0.018, sd + wob * 0.6) + 0.55 * smoothstep(0.022, 0.006, abs(sd - 0.10 - 0.035 * breath + wob)); c = mix(c, ${vec(SEA.line)} * mix(0.86, 1.05, high), clamp(foam, 0.0, 1.0) * mix(0.62, 0.85, high));
        // while it is on its way: a line of foam before it, and a comb of small ones behind
        if (uS[${SLOT.come}] > 0.0) { float rag = high + (fbm(w * 3.1 + t * 0.2) - 0.5) * 0.22 * smoothstep(0.0, 0.1, high) * smoothstep(1.0, 0.8, high), lead = smoothstep(0.03, 0.11, rag) * smoothstep(0.34, 0.13, rag), back = smoothstep(0.30, 0.5, rag) * smoothstep(0.98, 0.7, rag) * smoothstep(0.45, 0.72, vn(vec2(w.x * 6.0 + w.y * 2.0, rag * 26.0 + n2 * 3.0))); c = mix(c, ${vec(SEA.line)} * 1.12, clamp(lead * 0.95 + back * 0.42, 0.0, 1.0) * (1.0 - night * 0.55)); foam = max(foam, lead * (1.0 - night)); }
        // First Morning
        { float sunny = dawnAt(w), road = exp(-pow((w.x * 0.50 + w.y * 0.87 + 0.9 * sin(w.x * 0.45) + 0.4) / 2.6, 2.0)) * sunny;
          // glitter: small lenses of light that lie along the swell and wink, close together where the sun's road runs
          float g = 0.0; for (int k = 0; k < 2; k++) { float s = k == 0 ? 1.0 : 1.7; vec2 u = (w + vec2(0.10 * sin(w.y * 2.0), 0.16 * sin(w.x * 0.9 + 1.0))) * vec2(2.5, 6.2) * s + float(k) * 7.3, id = floor(u), f = fract(u) - 0.5; float h = h21(id + 5.0), z = 0.5 + 0.5 * sin(t * (0.7 + 0.9 * h) + h * 60.0); f.x -= (h21(id + 9.0) - 0.5) * 0.4; float r = 0.36 * z * (0.5 + 0.5 * h21(id + 2.0)); g = max(g, step(0.80 - 0.30 * road - 0.22 * smoothstep(0.5, 0.75, n1), h) * smoothstep(r, r * 0.55, abs(f.x) + 2.6 * f.y * f.y / max(r, 0.05) * 1.6)); }
          vec3 b = mix(vec3(0.16, 0.80, 0.70), vec3(0.015, 0.42, 0.58), smoothstep(0.04, 0.75, sd + (n2 - 0.5) * 0.5)); b = mix(b, vec3(0.01, 0.20, 0.42), smoothstep(0.7, 1.7, sd) * 0.8); b += vec3(0.6, 0.95, 0.85) * comb * 0.22 + vec3(1.0, 0.72, 0.30) * road * 0.21 * (0.6 + 0.8 * n2) + mix(vec3(0.75, 0.90, 0.80), vec3(1.0, 0.88, 0.60), road) * g * 0.75; b = mix(b, vec3(1.0, 0.99, 0.93), clamp(foam, 0.0, 1.0) * 0.85); b = mix(b, mix(vec3(0.03, 0.36, 0.50), vec3(0.75, 0.62, 0.42), smoothstep(2.0, 9.0, out_)), night * 0.65); c = mix(c, b, day); }
        c += mo.y * vec3(1.0, 0.62, 0.28) * 0.34; c += (c + 0.05) * lampLight(vP, vec3(0.0, 1.0, 0.0)) * 0.42 * (1.0 - 0.6 * day);
        float al = mix(0.42, 1.0, smoothstep(0.0, mix(0.34, 0.45, high), depth)); al = max(al, clamp(foam, 0.0, 1.0) * 0.9); gl_FragColor = vec4(c, al); ${TAIL} }` });
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 1; o.name = 'sea'; return o;
}
