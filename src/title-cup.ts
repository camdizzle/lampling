/** The small cup from the Cup (P of World 3): what he saw from up there is painted round it, and it steams. It stands by him on the title, the right way up. Two draw calls, and nothing is made before he has it. */
import * as THREE from 'three';
import { U, rng } from './art';
import { NOISE } from './worlds/noon-kit';

/** His view, once round: green night, the rim, the rose sea, islands, and he himself in the air with a very large cup far behind. */
function view(g: CanvasRenderingContext2D, w: number, h: number) {
  const R = rng(9), band = (y0: number, y1: number, c: string) => { g.fillStyle = c; g.fillRect(0, y0 * h, w, (y1 - y0) * h + 1); }; g.fillStyle = '#fdf6e8'; g.fillRect(0, 0, w, h);
  const T = 0.17, B = 0.80; band(T, 0.46, '#0c5a50'); band(T, 0.26, '#083f42'); band(0.42, 0.48, '#6aa860'); band(0.46, B, '#e04c66'); g.fillStyle = '#fff2c8'; for (let i = 0; i < 90; i++) { g.beginPath(); g.arc(R() * w, (T + 0.03 + 0.2 * R()) * h, 1 + 1.8 * R(), 0, 7); g.fill(); }
  // The hills of the rim, and gaps in them where one looks out.
  g.fillStyle = '#0f7a52'; g.beginPath(); g.moveTo(0, 0.52 * h); for (let i = 0; i <= 64; i++) { const u = i / 64; g.lineTo(u * w, (0.45 + 0.028 * Math.sin(u * 6.283 * 5) + 0.02 * Math.sin(u * 6.283 * 9 + 1)) * h); } g.lineTo(w, 0.52 * h); g.fill();
  g.strokeStyle = '#ffc0a4'; g.lineWidth = 3; g.lineCap = 'round'; for (let i = 0; i < 60; i++) { const x = R() * w, y = (0.55 + 0.23 * R()) * h, l = 20 + 40 * R(); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y - 7, x + l, y); g.stroke(); }
  for (let i = 0; i < 13; i++) { const x = ((i + 0.2 + 0.4 * R()) / 13) * w, y = (0.60 + 0.15 * R()) * h, s = 17 + 11 * R(); g.fillStyle = '#ffd8b8'; g.beginPath(); g.ellipse(x, y + 1, s * 1.5, s * 0.34, 0, 0, 7); g.fill(); g.fillStyle = '#12614a'; g.beginPath(); g.ellipse(x, y, s * 1.2, s * 0.9, 0, Math.PI, 0); g.fill(); g.fillStyle = '#fff0d0'; g.fillRect(x - 5, y - s * 1.35, 11, s * 0.6); g.fillStyle = '#e8452e'; g.beginPath(); g.moveTo(x - 9, y - s * 1.33); g.lineTo(x + 0.5, y - s * 1.8); g.lineTo(x + 10, y - s * 1.33); g.fill(); g.fillStyle = '#ffb030'; g.fillRect(x - 2, y - s * 1.12, 5, 6); }
  // Far off and large, twice round it, so that one of them always faces us: the other cup, and he.
  for (const at of [0.25, 0.75]) { const x = at * w + 44, y = 0.45 * h; g.fillStyle = '#fff8ea'; g.beginPath(); g.moveTo(x - 46, y - 62); g.lineTo(x + 46, y - 62); g.quadraticCurveTo(x + 42, y - 8, x + 18, y); g.lineTo(x - 18, y); g.quadraticCurveTo(x - 42, y - 8, x - 46, y - 62); g.fill(); g.strokeStyle = '#fff8ea'; g.lineWidth = 8; g.beginPath(); g.ellipse(x + 50, y - 38, 16, 17, 0, -1.6, 1.6); g.stroke(); g.fillStyle = '#1c48a8'; g.fillRect(x - 45, y - 52, 90, 5); g.fillRect(x - 40, y - 26, 80, 4); g.strokeStyle = 'rgba(255,240,214,0.8)'; g.lineWidth = 4; for (const e of [-14, 6]) { g.beginPath(); g.moveTo(x + e, y - 68); g.bezierCurveTo(x + e - 12, y - 82, x + e + 14, y - 92, x + e, y - 106); g.stroke(); }
    const a = x - 104, b = y - 40; g.fillStyle = 'rgba(255,190,80,0.4)'; g.beginPath(); g.arc(a, b, 26, 0, 7); g.fill(); g.fillStyle = '#ffd060'; g.beginPath(); g.ellipse(a, b, 14, 15, 0, 0, 7); g.fill(); g.strokeStyle = '#e83a28'; g.lineWidth = 6; g.beginPath(); g.moveTo(a - 6, b + 14); g.quadraticCurveTo(a - 22, b + 14, a - 34, b + 26); g.stroke(); g.fillStyle = '#3a1c18'; for (const e of [2, 9]) { g.beginPath(); g.arc(a + e, b - 2, 2.2, 0, 7); g.fill(); } }
  // Blue lines, as on the big one.
  g.fillStyle = '#1c48a8'; for (const [y, d] of [[0.055, 0.022], [0.145, 0.028], [0.80, 0.028], [0.955, 0.02]]) g.fillRect(0, y * h, w, d * h); for (let i = 0; i < 40; i++) { g.beginPath(); g.arc(((i + 0.5) / 40) * w, 0.885 * h, 7, 0, 7); g.fill(); g.beginPath(); g.arc(((i + 0.5) / 40) * w, 0.112 * h, 4, 0, 7); g.fill(); }
}
export function createTitleCup() {
  const group = new THREE.Group(), at = new THREE.Vector3(); group.name = 'his cup'; group.visible = false; let made = false, here = false, steam: THREE.ShaderMaterial;
  const make = () => {
    made = true; const c = document.createElement('canvas'); c.width = 2048; c.height = 512; view(c.getContext('2d')!, 2048, 512); const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4;
    const P: number[] = [], N: number[] = [], T: number[] = [], C: number[] = [], add = (g: THREE.BufferGeometry, col: number, uv?: (x: number, y: number, z: number, u: number) => [number, number]) => { const q = g.toNonIndexed(), p = q.attributes.position, k = new THREE.Color(col), t = q.attributes.uv; P.push(...p.array); N.push(...q.attributes.normal.array); for (let i = 0; i < p.count; i++) { C.push(k.r, k.g, k.b); T.push(...(uv ? uv(p.getX(i), p.getY(i), p.getZ(i), t.getX(i)) : [0.5, 0.99] as [number, number])); } g.dispose(); q.dispose(); };
    const lathe = (p: [number, number][]) => new THREE.LatheGeometry(p.map(([a, b]) => new THREE.Vector2(a, b)), 40), white = 0xffffff;
    add(lathe([[0, 0.02], [0.34, 0.02], [0.56, 0.075], [0.58, 0.095], [0.55, 0.10], [0.33, 0.05], [0, 0.05]]), white); add(lathe([[0.19, 0.05], [0.20, 0.10], [0.30, 0.17], [0.375, 0.30], [0.405, 0.46], [0.415, 0.62]]), white, (_x, y, _z, u) => [u * 2 + 0.25, (y - 0.05) / 0.57]); add(lathe([[0.415, 0.62], [0.40, 0.635], [0.385, 0.62], [0.37, 0.50]]), white); add(new THREE.CircleGeometry(0.378, 32).rotateX(-Math.PI / 2).translate(0, 0.545, 0), 0x8a3a18);
    add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0.39, 0.52], [0.50, 0.56], [0.585, 0.49], [0.57, 0.36], [0.47, 0.26], [0.35, 0.25]].map(([x, y]) => new THREE.Vector3(x, y, 0))), 20, 0.032, 8), white);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); map.wrapS = THREE.RepeatWrapping;
    const cup = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map, vertexColors: true, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: 0.16, roughness: 0.35, side: THREE.DoubleSide })); cup.castShadow = true;
    steam = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, uniforms: { uTime: U.uTime, uShow: { value: 0 } }, vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `varying vec2 vU; uniform float uTime, uShow; ${NOISE} float wisp(float x, float w, float s){ float y = vU.y, c = x + (0.14 * sin(y * 5.0 - uTime * 0.9 + s) + 0.05 * sin(y * 11.0 - uTime * 1.3 + s)) * y, d = (vU.x - c) / (w * (0.4 + y)); return exp(-d * d) * (0.4 + 0.8 * vn(vec2(d + s, y * 4.0 - uTime * 0.6))); } void main(){ float a = (wisp(0.4, 0.07, 0.0) + 0.8 * wisp(0.6, 0.08, 2.1)) * smoothstep(0.0, 0.12, vU.y) * smoothstep(1.0, 0.3, vU.y); gl_FragColor = vec4(1.0, 0.86, 0.72, a * 0.55 * uShow); }` });
    const veil = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.9).translate(0, 1.03, 0), steam); veil.renderOrder = 4; group.add(cup, veil);
  };
  return { group, /** `show`: 1 on the title, 0 away from it. */ update(show: number, camera: THREE.PerspectiveCamera) {
    group.visible = show > 0.02; if (!group.visible) { here = false; return; } if (!made) make();
    // It stands where he stood when the title came, not where he runs to.
    if (!here || show > 0.98) { here = true; at.copy(U.uHero.value); } const tall = camera.aspect < 0.8; group.position.set(at.x + (tall ? 1.25 : 1.45), at.y, at.z + 0.15); group.scale.setScalar(1.15 * Math.min(1, show * 1.2)); steam.uniforms.uShow.value = show;
  } };
}
