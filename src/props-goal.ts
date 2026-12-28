/** The Great Lamp: a brass bud on an ornate stand. Winning opens its shutters and sets it ablaze. */
import * as THREE from 'three';
import { PAL, U, halo, lathe, merge, tube } from './art';
import type { Pt } from './level';
import { METAL, Spring, clamp01, facet, flame, glowMat, gp, mesh, smooth, taper } from './props-kit';

const N = 8, CY = 2.42, C = new THREE.Color(), D = new THREE.Object3D(), Y = new THREE.Vector3(0, 1, 0), Q = new THREE.Quaternion(), R = new THREE.Quaternion(), X = new THREE.Vector3(1, 0, 0);

function stand() {
  const brass = (_x: number, y: number, _z: number, o: THREE.Color) => { o.set(PAL.brass).lerp(C.set(0xf0c070), 0.35 + 0.3 * Math.sin(y * 14)); }, out: THREE.BufferGeometry[] = [];
  const foot = new THREE.CylinderGeometry(0.78, 0.86, 0.16, 8); foot.translate(0, 0.08, 0); out.push(gp(facet(foot), PAL.rock));
  out.push(gp(lathe([[0.7, 0.16], [0.7, 0.21], [0.62, 0.25], [0.6, 0.31], [0.44, 0.37], [0.27, 0.46], [0.17, 0.6], [0.14, 0.72], [0.22, 0.77], [0.22, 0.82], [0.13, 0.87], [0.11, 1.05], [0.13, 1.25], [0.23, 1.32], [0.23, 1.37], [0.14, 1.42], [0.16, 1.5], [0.34, 1.62], [0.46, 1.72], [0.48, 1.78], [0.42, 1.8], [0.001, 1.76]], 40), brass, METAL));
  for (let i = 0; i < 4; i++) { // scrolled feet and arms
    const a = i * Math.PI / 2 + Math.PI / 4, c = Math.cos(a), s = Math.sin(a), at = (r: number, y: number): [number, number, number] => [c * r, y, s * r];
    out.push(gp(taper([at(0.16, 0.66), at(0.36, 0.72), at(0.5, 0.58), at(0.56, 0.4), at(0.7, 0.32), at(0.78, 0.42), at(0.7, 0.5), at(0.64, 0.43)], u => 0.05 - 0.022 * u, 30, 7), brass, METAL));
    out.push(gp(taper([at(0.12, 0.95), at(0.34, 1.02), at(0.42, 1.24), at(0.3, 1.38), at(0.22, 1.27), at(0.3, 1.2)], u => 0.034 - 0.014 * u, 26, 6), brass, METAL));
    const gem = new THREE.OctahedronGeometry(0.06); gem.translate(c * 0.3, 1.2, s * 0.3); out.push(gp(facet(gem), PAL.rose, 1.8));
  }
  // Ember inlay: a helix up the column and beads around each collar. It lights from the bottom up.
  for (let k = 0; k < 2; k++) out.push(gp(tube(Array.from({ length: 34 }, (_, i) => { const u = i / 33, a = u * 12 + k * Math.PI; return [Math.cos(a) * 0.145, 0.84 + u * 0.46, Math.sin(a) * 0.145] as [number, number, number]; }), 0.017, 90, 5), 0xffa040, 3));
  for (const [y, r, n] of [[0.28, 0.62, 22], [0.795, 0.225, 12], [1.345, 0.235, 12], [1.75, 0.485, 22]]) for (let i = 0; i < n; i++) { const a = (i / n) * 6.283, b = new THREE.IcosahedronGeometry(0.024, 0); b.translate(Math.cos(a) * r, y, Math.sin(a) * r); out.push(gp(b, 0xffb050, 2.6)); }
  // The cage inside: slim ribs and a crown that stays put when the shutters fall open.
  for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.283, c = Math.cos(a), s = Math.sin(a); out.push(gp(tube([[c * 0.36, 1.78, s * 0.36], [c * 0.57, 2.1, s * 0.57], [c * 0.6, 2.5, s * 0.6], [c * 0.4, 2.9, s * 0.4], [c * 0.09, 3.08, s * 0.09]], 0.018, 20, 5), brass, METAL)); }
  out.push(gp(lathe([[0.001, 3.46], [0.02, 3.36], [0.05, 3.32], [0.025, 3.27], [0.09, 3.2], [0.05, 3.15], [0.17, 3.05], [0.17, 3.01], [0.001, 3.01]], 18), brass, METAL));
  return merge(out);
}
/** One brass petal, hinged at the origin and leaning over the globe. */
function shutter() {
  const g = new THREE.PlaneGeometry(2, 1, 12, 20), p = g.attributes.position; let r = 0, y = 0, last = 0;
  for (let i = 0; i <= 20; i++) { // rows run from the tip (first) to the hinge, so walk backwards
    const row = 20 - i, u = i / 20, phi = 0.95 - 1.75 * Math.pow(u, 0.9); if (i) { r += Math.sin(phi) * (u - last) * 1.62; y += Math.cos(phi) * (u - last) * 1.62; } last = u;
    const w = 0.35 * Math.pow(Math.sin(Math.PI * (0.16 + 0.835 * Math.pow(u, 0.8))), 0.85);
    for (let j = 0; j <= 12; j++) { const v = (j / 12) * 2 - 1, cup = 0.42 * v * v * w; p.setXYZ(row * 13 + j, v * w, y + Math.sin(phi) * cup, r - Math.cos(phi) * cup + 0.012 * Math.cos(v * 12)); }
  }
  g.computeVertexNormals();
  return merge([gp(g, (x, yy, _z, o) => { o.set(0xb57a35).lerp(C.set(0xf2c878), clamp01(yy * 0.6)); if (Math.abs(x) < 0.035) o.set(0xffd98c); }, -0.95)]);
}

export class Goal {
  group = new THREE.Group(); light = 0; readonly at = new THREE.Vector3();
  private body = glowMat({ min: 1, climb: true }); private sh: THREE.InstancedMesh; private open = new Spring(60, 6.2); private t = -1; private drawn = -9;
  private fire = flame(0xfff6d0, 0xff7a22, 0, 1); private glass: THREE.Mesh; private glassMat: THREE.MeshPhysicalMaterial; private h = halo(0xffb060, 4, 0); private big = halo(0xff8a50, 12, 0); private rays: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>; private ring: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>;
  constructor(p: Pt) {
    this.group.position.set(p.x, p.y, -0.6); this.at.set(p.x, p.y + CY, 0.1);
    this.sh = new THREE.InstancedMesh(shutter(), glowMat({ min: 1 }, { side: THREE.DoubleSide, roughness: 0.38 }), N); this.sh.castShadow = this.sh.receiveShadow = true; this.sh.frustumCulled = false;
    this.glassMat = new THREE.MeshPhysicalMaterial({ color: 0x9fb4d8, roughness: 0.08, transparent: true, opacity: 0.3, emissive: 0xff9a40, emissiveIntensity: 0, depthWrite: false, clearcoat: 1 });
    this.glass = mesh(lathe([[0.3, 1.79], [0.48, 1.98], [0.55, 2.25], [0.54, 2.5], [0.42, 2.78], [0.2, 2.98], [0.08, 3.03]], 36), this.glassMat, false, false); this.glass.renderOrder = 3;
    this.fire.position.y = 1.84; this.fire.renderOrder = 2; this.h.position.y = this.big.position.y = CY; this.big.position.z = -0.8;
    const quad = (frag: string, size: number) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uTime: U.uTime, uK: { value: 0 } }, vertexShader: 'varying vec2 p; void main(){ p = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: `varying vec2 p; uniform float uTime, uK; void main(){ float r = length(p), a = atan(p.y, p.x), v; ${frag} gl_FragColor = vec4(vec3(1.0, 0.62, 0.3) * v, 1.0);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` })); m.position.y = CY; return m; };
    this.rays = quad('float s = sin(a * 7.0 + uTime * 0.22) * 0.5 + 0.5, q = sin(a * 12.0 - uTime * 0.31 + 1.0) * 0.5 + 0.5; v = (pow(s, 3.0) * 0.6 + pow(q, 5.0) * 0.5) * pow(max(0.0, 1.0 - r), 2.0) * smoothstep(0.03, 0.14, r) * uK;', 15); this.rays.position.z = -0.9;
    this.ring = quad('v = (1.0 - smoothstep(0.0, 0.028, abs(r - uK * 0.92))) * (1.0 - uK) * 0.9;', 14); this.ring.position.z = 0.2;
    this.group.add(mesh(stand(), this.body), this.sh, this.glass, this.fire, this.h, this.big, this.rays, this.ring); this.reset();
  }
  private pose() {
    this.drawn = this.open.x;
    for (let i = 0; i < N; i++) { const a = (i / N) * Math.PI * 2 + Math.PI / N; Q.setFromAxisAngle(Y, a); R.setFromAxisAngle(X, 1.02 * this.open.x + (i % 2) * 0.14 * this.open.x); D.quaternion.copy(Q).multiply(R); D.position.set(Math.sin(a) * 0.36, 1.76, Math.cos(a) * 0.36); D.scale.setScalar(i % 2 ? 0.97 : 1); D.updateMatrix(); this.sh.setMatrixAt(i, D.matrix); }
    this.sh.instanceMatrix.needsUpdate = true;
  }
  update(won: boolean, dt: number, time: number) {
    if (!won) { if (this.t >= 0) this.reset(); return; }
    if (this.t < 0) this.t = 0; this.t += dt; const t = this.t;
    // 0..0.7 embers climb the stand; 0.6 a pilot flame; 1.05 the shutters burst open; by 2 s it blazes.
    this.body.climb.value = -0.3 + 2.6 * smooth(0, 0.85, t); this.body.glow.value = 1 + 1.2 * Math.exp(-Math.max(0, t - 1.1) * 2);
    this.open.to = t > 1.05 ? 1 : 0; if (t > 0.85 && t < 1.05) this.open.to = -0.07; this.open.tick(dt); if (Math.abs(this.open.x - this.drawn) > 0.0005) this.pose();
    const pilot = smooth(0.6, 0.85, t), roar = smooth(1.05, 1.5, t), flash = Math.exp(-Math.pow((t - 1.35) * 3.2, 2)), fl = 1 + 0.05 * Math.sin(time * 9) + 0.04 * Math.sin(time * 15.7);
    this.fire.visible = pilot > 0; this.fire.scale.set(0.3 * pilot + 0.95 * roar + flash * 0.3, 0.3 * pilot + 0.85 * roar + flash * 0.25, 0.3 * pilot + 0.95 * roar); this.fire.material.uniforms.uPow.value = pilot * 0.9 + roar * 0.4 + flash * 0.7;
    this.light = (pilot * 0.35 + roar * 1.3 + flash * 0.8) * fl; this.glassMat.emissiveIntensity = pilot * 0.4 + roar * 0.35 + flash * 0.6; this.glassMat.opacity = 0.3 - 0.1 * roar;
    this.h.material.opacity = Math.min(1, 0.2 * pilot + 0.14 * roar + flash * 0.25) * fl; this.h.scale.setScalar(1.6 + 2.6 * roar + flash * 3); this.big.material.opacity = 0.12 * roar + 0.14 * flash; this.rays.material.uniforms.uK.value = (roar * 0.42 + flash * 0.35) * fl;
    this.ring.material.uniforms.uK.value = clamp01((t - 1.08) / 1.1); this.h.visible = this.big.visible = this.rays.visible = pilot > 0; this.ring.visible = t > 1.08 && t < 2.18;
  }
  reset() { this.t = -1; this.light = 0; this.open.set(0); this.body.climb.value = -1; this.body.glow.value = 1; this.pose(); this.glassMat.emissiveIntensity = 0; this.glassMat.opacity = 0.3; this.fire.visible = this.h.visible = this.big.visible = this.rays.visible = this.ring.visible = false; }
}
