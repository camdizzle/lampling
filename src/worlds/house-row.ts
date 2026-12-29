/** The Lamplighter's Line: an attic with a rope across it, and on the rope every world, each in its paper lantern. The room is in levels/house-row.ts, the rule in sim-row.ts. */
import * as THREE from 'three';
import { halo } from '../art';
import { LANDS } from '../boards';
import type { Look, Scenery } from '../contracts';
import { hookGeo } from '../hook';
import { HANGS } from '../levels/house-row';
import { glowMat, mesh } from '../props-kit';
import { lanterns } from '../sim-row';
import { extras } from './house-kit';
import { material } from './house-four-kit';
import { CLOTH, GRAIN_X, GRAIN_Y, GRAIN_Z, Lamps, PLAIN, Stuff, clamp01, ease, painting, rbox, sheet, taper, type V3 } from './house-two-kit';

const LOOK: Partial<Look> = { key: [0x9a90e8, 0xb0a4ff], keyPower: [0.7, 0.8], back: [0x7a70e0, 0x9a8cf8], backPower: [0.5, 0.6], sky: [0x6a5ab8, 0x8078d0], ground: [0x5a3448, 0x6a4050], hemiPower: [0.5, 0.58], fog: [90, 260], bloom: 0.5, bloomAt: 0.95, corners: 0.66, exposure: 1.06 };
export const createScenery = (): Scenery => ({ group: new THREE.Group(), horizon: new THREE.Color(0x14102e), look: LOOK, update() {}, setQuality() {} });
const lamps = new Lamps(6), WALL = -4.4, R = 0.95, LOW = 6.15, WIN = { x: 11.5, y: 7.4, r: 2.15 };
const TONE = [0xffa24a, 0xffe9b0, 0x6fa8ff, 0xc8e860, 0xffc890, 0xa8dcff].map(c => new THREE.Color(c));
const tone = (world: number) => TONE[world % TONE.length];
/** How far the rope hangs through at x. */
const sag = (x: number, x0: number, x1: number, y: number, d: number) => { const u = (x - x0) / (x1 - x0); return y - d * 4 * u * (1 - u); };
const lowAt = (x: number) => sag(x, -2, 21, LOW, 0.5);

// ------------------------------------------------------------------ the worlds, painted on paper
type G = CanvasRenderingContext2D;
const S = 512, disc = (g: G, x: number, y: number, r: number, c: string) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }, wash = (g: G, ...cs: string[]) => { const w = g.createLinearGradient(0, 0, 0, S); cs.forEach((c, i) => w.addColorStop(i / (cs.length - 1), c)); g.fillStyle = w; g.fillRect(0, 0, S, S); };
const land = (g: G, y: number, a: number, k: number, c: string) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, S); for (let x = 0; x <= S; x += 8) g.lineTo(x, y + a * Math.sin(x * k + y)); g.lineTo(S, S); g.fill(); };
const line = (g: G, w: number, c: string, ...p: [number, number][]) => { g.lineWidth = w; g.strokeStyle = c; g.lineCap = g.lineJoin = 'round'; g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); };
const daisy = (g: G, x: number, y: number, r: number, c: string, heart: string, n = 10) => { g.fillStyle = c; for (let i = 0; i < n; i++) { g.save(); g.translate(x, y); g.rotate((i / n) * 6.283); g.beginPath(); g.ellipse(0, -r * 0.62, r * 0.2, r * 0.42, 0, 0, 7); g.fill(); g.restore(); } disc(g, x, y, r * 0.3, heart); };
const SCENES: ((g: G) => void)[] = [
  // Dusk over the orchard, and the first flower awake.
  g => { wash(g, '#3a2a78', '#a8487a', '#ff9a4c', '#ffc870'); disc(g, 372, 118, 34, '#ffe9b8'); land(g, 330, 26, 0.012, '#7a3a78'); land(g, 382, 20, 0.018, '#4a2a62'); for (const [x, y, r] of [[118, 292, 58], [400, 316, 48]]) { line(g, 15, '#2c1a40', [x, y + 120], [x + 4, y + 20]); disc(g, x, y, r, '#5a2a66'); disc(g, x - 24, y - 16, r * 0.6, '#7a3a7a'); for (let i = 0; i < 5; i++) disc(g, x - 34 + i * 17, y + 12 * Math.sin(i * 3), 7, '#ffb14a'); } line(g, 9, '#3a5a3a', [256, 440], [262, 350]); daisy(g, 262, 322, 62, '#ffd070', '#fff3c8', 8); },
  // Noon: white land, long legs, and a pool of night.
  g => { wash(g, '#ffd98a', '#fff0c4', '#fff8e4', '#f6e2b8'); disc(g, 256, 120, 64, '#ffffff'); for (let i = 0; i < 16; i++) { const a = (i / 16) * 6.283; line(g, 6, '#ffb84a', [256 + Math.cos(a) * 82, 120 + Math.sin(a) * 82], [256 + Math.cos(a) * 112, 120 + Math.sin(a) * 112]); } land(g, 370, 14, 0.014, '#f0cf94'); for (const x of [120, 176, 340, 396]) line(g, 8, '#5a4a9a', [x, 420], [x + 10, 320], [x - 2, 236]); for (const x of [148, 368]) { g.fillStyle = '#6a58b0'; g.beginPath(); g.ellipse(x, 228, 52, 26, 0, 0, 7); g.fill(); } g.fillStyle = '#2a2470'; g.beginPath(); g.ellipse(256, 442, 118, 34, 0, 0, 7); g.fill(); for (const [x, y] of [[210, 438], [256, 450], [300, 434]]) disc(g, x, y, 5, '#bfe8ff'); },
  // Night, a town, and the sea on its way home.
  g => { wash(g, '#0c1240', '#1c2c78', '#2f5aa8', '#4a90c8'); disc(g, 142, 110, 42, '#e8f2ff'); disc(g, 160, 100, 36, '#16205c'); for (let i = 0; i < 26; i++) disc(g, (i * 137) % S, (i * 71) % 230, 2 + (i % 3), '#cfe4ff'); const roofs = ['#33408a', '#3c4c9c', '#2c387c', '#40549f']; for (let i = 0; i < 5; i++) { const x = 60 + i * 84, h = 90 + 34 * ((i * 3) % 4); g.fillStyle = roofs[i % 4]; g.fillRect(x, 372 - h, 66, h); g.beginPath(); g.moveTo(x - 8, 374 - h); g.lineTo(x + 33, 330 - h); g.lineTo(x + 74, 374 - h); g.fill(); for (let j = 0; j < 3; j++) if ((i + j) % 2) { g.fillStyle = '#ffd070'; g.fillRect(x + 12 + 26 * (j % 2), 388 - h + 30 * j, 16, 20); } } for (let k = 0; k < 4; k++) { land(g, 372 + k * 30, 10, 0.045, ['#5ab0dc', '#3a88c4', '#2a68ac', '#1e4c90'][k]); g.strokeStyle = '#d8f4ff'; g.lineWidth = 4; g.beginPath(); for (let x = 0; x <= S; x += 8) { const y = 372 + k * 30 + 10 * Math.sin(x * 0.045 + 372 + k * 30); if (x) g.lineTo(x, y); else g.moveTo(x, y); } g.stroke(); } },
  // A morning that has grown over everything.
  g => { wash(g, '#ffe48a', '#e8f08a', '#a8d858', '#5aa838'); for (const [x, y, r, c, h] of [[120, 190, 92, '#ffffff', '#ffc02a'], [372, 132, 108, '#ff7a4a', '#7a2a1a'], [286, 292, 66, '#ffc8dc', '#e8588a']] as const) { line(g, 20, '#3f8a2c', [x + 20, S], [x - 8, (y + S) / 2], [x, y]); g.fillStyle = '#4c9c34'; g.beginPath(); g.ellipse(x + 40, (y + S) / 2 + 20, 56, 20, -0.5, 0, 7); g.fill(); daisy(g, x, y, r, c, h, 12); } land(g, 446, 12, 0.03, '#3a7a28'); g.fillStyle = '#e04a3a'; g.beginPath(); g.moveTo(196, 436); g.lineTo(222, 408); g.lineTo(248, 436); g.fill(); g.fillStyle = '#fff0cc'; g.fillRect(202, 436, 40, 30); disc(g, 256, 40, 26, '#fff8d8'); },
  // An afternoon with the sky hung out in it.
  g => { wash(g, '#3a78c8', '#7ab0e0', '#ffe0b0', '#ffb878'); for (const [x, y, r] of [[96, 150, 52], [150, 132, 66], [214, 152, 48], [356, 96, 44], [410, 104, 34]]) disc(g, x, y, r, '#fff6ea'); const at = (u: number): [number, number] => [20 + u * 472, 236 + 120 * u * (1 - u)]; line(g, 6, '#6a3a2a', ...Array.from({ length: 17 }, (_, i) => at(i / 16))); for (const [u, w, a, b] of [[0.14, 92, '#e0563c', '#fff4e2'], [0.39, 104, '#fff4e2', '#4f82bd'], [0.66, 82, '#f3bd48', '#fff4e2'], [0.86, 60, '#6aa79a', '#fff4e2']] as const) { const [x, y] = at(u); for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? b : a; g.fillRect(x - w / 2 + (i * w) / 6, y, w / 6 + 1, 118 + 6 * Math.sin(i * 1.4 + u * 9)); } for (const e of [-0.36, 0.36]) { g.fillStyle = '#b0703a'; g.fillRect(x + e * w - 5, y - 16, 10, 30); } } land(g, 430, 12, 0.016, '#6aa03c'); land(g, 466, 8, 0.03, '#3f7a34'); },
  // A blue hour that somebody kept, with the lights on.
  g => { wash(g, '#101a50', '#2c4a9c', '#6a6ac0', '#e8a0a8'); g.lineCap = 'butt'; for (let k = 0; k < 3; k++) for (let x = 0; x < S; x += 6) { g.fillStyle = ['rgba(90,240,190,.16)', 'rgba(120,200,255,.13)', 'rgba(200,130,255,.14)'][k]; const y = 80 + k * 26 + 30 * Math.sin(x * 0.013 + k * 1.4); g.fillRect(x, y, 6, 70 + 24 * Math.sin(x * 0.09 + k)); } disc(g, 392, 96, 34, '#f4f8ff'); land(g, 330, 24, 0.012, '#8fa4e0'); for (const [x, w, c] of [[96, 92, '#8a3a44'], [214, 74, '#3f5a94'], [392, 98, '#7a4a6a']] as const) { g.fillStyle = c; g.fillRect(x - w / 2, 300, w, 74); g.fillStyle = '#f4f8ff'; g.beginPath(); g.moveTo(x - w / 2 - 14, 306); g.lineTo(x, 244); g.lineTo(x + w / 2 + 14, 306); g.fill(); g.fillStyle = '#ffc860'; for (const e of [-0.24, 0.24]) g.fillRect(x + e * w - 9, 322, 18, 24); } land(g, 384, 14, 0.016, '#dfe8ff'); for (const [x, y, h] of [[52, 446, 120], [462, 440, 136], [310, 420, 84]]) for (let i = 0; i < 3; i++) { const q = y - h * (0.12 + i * 0.27), r = h * (0.34 - i * 0.08); g.fillStyle = '#1f5a5c'; g.beginPath(); g.moveTo(x - r, q); g.lineTo(x, q - h * 0.42); g.lineTo(x + r, q); g.fill(); g.fillStyle = '#f4f8ff'; g.beginPath(); g.moveTo(x - r * 0.45, q - h * 0.23); g.lineTo(x, q - h * 0.42); g.lineTo(x + r * 0.45, q - h * 0.23); g.fill(); } land(g, 446, 10, 0.024, '#f6f9ff'); for (let i = 0; i < 46; i++) disc(g, (i * 137.5) % S, (i * 83.1) % S, 2.5 + (i % 3) * 1.2, '#ffffff'); },
];
/** One world, by its number from 0. `lit`: 1 as always, above 1 as it takes him in. */
function lantern(i: number, x: number, y: number, mat: THREE.Material) {
  const group = new THREE.Group(), s = new Stuff(), up = lowAt(x) - y, tex = painting(S, S, g => { (SCENES[i] ?? SCENES[0])(g); const v = g.createRadialGradient(256, 256, 170, 256, 256, 300); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(20,6,30,.55)'); g.fillStyle = v; g.fillRect(0, 0, S, S); });
  const lit = { value: 1 }, paper = new THREE.Mesh(new THREE.SphereGeometry(R, 44, 30, 0, Math.PI), new THREE.ShaderMaterial({ fog: false, uniforms: { uMap: { value: tex }, uLit: lit }, vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'varying vec3 vP; uniform sampler2D uMap; uniform float uLit; void main(){ vec3 n = normalize(vP); vec3 c = texture2D(uMap, 0.5 + n.xy * 0.5).rgb; float rib = abs(fract(n.y * 7.0) - 0.5); c *= 0.82 + 0.18 * smoothstep(0.02, 0.10, rib); c *= mix(0.55, 1.15, pow(max(0.0, n.z), 0.7)); c = c * uLit + vec3(1.0, 0.85, 0.55) * max(0.0, uLit - 1.1) * 0.35; gl_FragColor = vec4(c, 1.0);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' }));
  s.add(new THREE.SphereGeometry(R, 24, 16, Math.PI, Math.PI), 0x8a6a4a, CLOTH); for (const [q, r] of [[0.94, 0.4], [-0.94, 0.34]]) { s.add(new THREE.CylinderGeometry(r * (q > 0 ? 0.8 : 1), r * (q > 0 ? 1 : 0.8), 0.16, 24).translate(0, q, 0), 0xd89a44, PLAIN, -0.85); s.add(new THREE.TorusGeometry(r, 0.035, 7, 26).rotateX(Math.PI / 2).translate(0, q, 0), 0xf2c060, PLAIN, -0.85); }
  s.add(new THREE.CylinderGeometry(0.02, 0.02, up - 1.35, 6).translate(0, 1.0 + (up - 1.35) / 2 + 0.02, 0), 0xd89a44, PLAIN, -0.8); s.add(new THREE.TorusGeometry(0.13, 0.035, 7, 18, 4.6).rotateZ(-0.7).translate(0, up - 0.1, 0), 0xf2c060, PLAIN, -0.85); s.add(new THREE.SphereGeometry(0.09, 12, 8).translate(0, -1.1, 0), 0xf2c060, PLAIN, -0.8); s.add(new THREE.CylinderGeometry(0.02, 0.1, 0.42, 10, 1, true).translate(0, -1.36, 0), 0xc8443c, CLOTH);
  // Its name, on a card that hangs from the rope beside the rod.
  const name = LANDS[i].name, card = painting(384, 144, g => { g.fillStyle = '#fbeccb'; g.fillRect(0, 0, 384, 144); g.strokeStyle = '#b8863c'; g.lineWidth = 6; g.strokeRect(9, 9, 366, 126); g.fillStyle = '#3a2438'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '62px Kavoon, Georgia, serif'; g.fillText(`World ${i + 1}`, 192, name ? 56 : 76); if (name) { g.font = '34px Salsa, Georgia, serif'; g.fillText(name, 192, 108); } }), sign = new THREE.Mesh(new THREE.PlaneGeometry(1.42, 0.53), new THREE.MeshBasicMaterial({ map: card, fog: false, color: 0xd8c8b8 })); sign.position.set(0, 1.33, 0.12); 
  const shine = halo(tone(i), 5, 0.3); shine.position.z = -0.6; const hang = new THREE.Group(); hang.position.set(0, -up, 0); hang.add(paper, s.mesh(mat), sign, shine); group.position.set(x, y + up, 0); group.add(hang);
  return { group, sway(a: number) { group.rotation.z = a; }, light(v: number) { lit.value = v; shine.material.opacity = 0.26 * Math.min(1.8, v * v); sign.material.color.setHex(0xd8c8b8).multiplyScalar(0.45 + 0.55 * Math.min(1, v)); }, grow(k: number) { hang.scale.setScalar(k); hang.position.y = -up; } };
}

// ------------------------------------------------------------------ the attic
function attic(s: Stuff) {
  const wood = [0x6a4238, 0x74493c, 0x5e3a34, 0x7c5040];
  // Boards on the wall, with a round hole for the window.
  for (let i = 0; i < 60; i++) { const x = -12 + i * 0.76, d = Math.abs(x - WIN.x), c = wood[(i * 7) % 4], put = (y0: number, y1: number) => { if (y1 - y0 > 0.05) s.add(rbox(x, y0, WALL + 0.02 * (i % 3), 0.74, y1 - y0, 0.16, 0.03), c, GRAIN_Y); }; if (d > WIN.r + 0.55) put(-1, 17); else for (let j = 0; j < 6; j++) { const q = x - 0.37 + (j + 0.5) * 0.1233, e = Math.abs(q - WIN.x), h = e < WIN.r + 0.1 ? Math.sqrt((WIN.r + 0.1) ** 2 - e * e) : 0; for (const [y0, y1] of h ? [[-1, WIN.y - h], [WIN.y + h, 17]] : [[-1, 17]]) s.add(rbox(q, y0, WALL + 0.02 * (i % 3), 0.124, y1 - y0, 0.16, 0.001), c, GRAIN_Y); } }
  const ring: V3[] = []; for (let i = 0; i <= 40; i++) { const a = (i / 40) * 6.2832; ring.push([WIN.x + Math.cos(a) * WIN.r, WIN.y + Math.sin(a) * WIN.r, WALL + 0.16]); } s.add(taper(ring, () => 0.2, 60, 8), 0x9a6244, GRAIN_X); s.add(rbox(WIN.x, WIN.y - WIN.r, WALL + 0.05, 0.13, WIN.r * 2, 0.1, 0.02), 0x8a563c, GRAIN_Y); s.add(rbox(WIN.x, WIN.y - 0.06, WALL + 0.05, WIN.r * 2, 0.13, 0.1, 0.02), 0x8a563c, GRAIN_X);
  // The floor, its edge, and what is under it.
  for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) s.add(rbox(-9 + j * 4.9 + (i % 2) * 2.3, -0.16, WALL + 0.5 + i * 0.72, 4.86, 0.16, 0.7, 0.03), wood[(i * 3 + j) % 4], GRAIN_X); s.add(rbox(10, -0.62, 2.1, 46, 0.46, 0.3, 0.06), 0x8a563c, GRAIN_X); s.add(rbox(10, -6, 1.7, 46, 5.5, 0.4, 0.05), 0x2e1c30, GRAIN_X);
  for (let j = 0; j < 12; j++) s.add(rbox(-8 + j * 3.4, -0.95, 2.05, 0.36, 0.36, 0.4, 0.05), 0x74493c, GRAIN_Z);
  // Posts and slanting beams.
  for (const x of [-1.6, 7.9, 12.6, 19.6]) { s.add(rbox(x, 0, WALL + 0.55, 0.42, 14, 0.42, 0.06), 0x865240, GRAIN_Y); for (const e of [-1, 1]) s.add(taper([[x, 7.2, WALL + 0.62], [x + e * 2.4, 10.6, WALL + 0.62]], () => 0.17, 4, 6), 0x7a4a3a, GRAIN_X); } s.add(rbox(10, 10.5, WALL + 0.6, 46, 0.46, 0.46, 0.06), 0x865240, GRAIN_X);
  // The line, and the wheel it runs over.
  const rope = (x0: number, x1: number, f: (x: number) => number) => { const p: V3[] = []; for (let i = 0; i <= 24; i++) { const x = x0 + ((x1 - x0) * i) / 24; p.push([x, f(x), 0]); } s.add(taper(p, () => 0.045, 90, 7), 0xe0c08a, CLOTH); }; rope(-2, 21, lowAt);
  { const x = 17.6, y = lowAt(x) - 0.24; s.add(rbox(x, y - 0.16, -1.6, 0.26, 0.3, 3.4, 0.05), 0x9a6244, GRAIN_Z); s.add(new THREE.TorusGeometry(0.24, 0.06, 8, 24).translate(x, y, 0.1), 0xf2c060, PLAIN, -0.85); s.add(new THREE.CylinderGeometry(0.07, 0.07, 0.3, 10).rotateX(Math.PI / 2).translate(x, y, 0.1), 0xd89a44, PLAIN, -0.85); }
}
function things(s: Stuff) {
  // His bench: oil, wicks, a pile of folded paper, and a stool.
  s.within(12.4, 0, -3.1, () => { s.add(rbox(0, 1.35, 0, 4.2, 0.16, 1.1, 0.04), 0xa86a44, GRAIN_X); for (const x of [-1.9, 1.9]) s.add(rbox(x, 0, 0, 0.2, 1.35, 0.9, 0.04), 0x865240, GRAIN_Y); s.add(rbox(0, 0.4, 0, 3.8, 0.1, 0.8, 0.03), 0x865240, GRAIN_X);
    s.add(new THREE.CylinderGeometry(0.16, 0.3, 0.5, 20).translate(-1.4, 1.76, 0), 0xd89a44, PLAIN, -0.85); s.add(taper([[-1.2, 1.8, 0], [-0.8, 2.0, 0], [-0.62, 2.28, 0]], u => 0.06 * (1.2 - 0.7 * u), 12, 7), 0xd89a44, PLAIN, -0.85); s.add(new THREE.TorusGeometry(0.17, 0.035, 7, 16).translate(-1.76, 1.8, 0), 0xd89a44, PLAIN, -0.85);
    for (const [x, c] of [[-0.1, 0xc8443c], [0.34, 0xe8d8b0], [0.78, 0x4a6ab8]] as const) { s.add(new THREE.CylinderGeometry(0.15, 0.15, 0.3, 14).translate(x, 1.68, 0.1), c, CLOTH); for (const y of [1.53, 1.84]) s.add(new THREE.CylinderGeometry(0.2, 0.2, 0.05, 16).translate(x, y, 0.1), 0xa86a44, GRAIN_Z); }
    for (let i = 0; i < 6; i++) s.add(rbox(1.5 + 0.03 * Math.sin(i * 5), 1.51 + i * 0.06, 0, 0.8, 0.05, 0.6, 0.01), [0xf4e6c8, 0xe8b0a0, 0xb8c8e8][i % 3], CLOTH); });
  s.within(8.7, 0, -2.6, () => { s.add(new THREE.CylinderGeometry(0.45, 0.45, 0.12, 22).translate(0, 0.95, 0), 0xa86a44, GRAIN_X); for (let i = 0; i < 3; i++) { const a = i * 2.1; s.add(taper([[Math.cos(a) * 0.22, 0.9, Math.sin(a) * 0.22], [Math.cos(a) * 0.42, 0, Math.sin(a) * 0.42]], () => 0.05, 3, 6), 0x865240, GRAIN_Y); } });
  // A ladder nobody needs, and a chest.
  s.within(3.9, 0, -3.5, () => { for (const x of [-0.4, 0.4]) s.add(rbox(x, 0, 0, 0.11, 7.2, 0.11, 0.02), 0x9a6244, GRAIN_Y); for (let i = 0; i < 12; i++) s.add(rbox(0, 0.4 + i * 0.56, 0, 0.8, 0.08, 0.08, 0.02), 0xa86a44, GRAIN_X); }, 0, 1, 0.09, -0.08);
  s.within(16.2, 0, -2.6, () => { s.add(rbox(0, 0, 0, 2.3, 1.0, 1.2, 0.06), 0x74493c, GRAIN_X); s.add(new THREE.CylinderGeometry(0.6, 0.6, 2.3, 24, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).rotateX(Math.PI / 2 * 0).translate(0, 1.0, 0), 0x865240, GRAIN_X); for (const x of [-0.8, 0.8]) s.add(rbox(x, 0, 0.6, 0.14, 1.05, 0.06, 0.02), 0xd89a44, PLAIN, -0.85); s.add(rbox(0, 0.82, 0.62, 0.3, 0.32, 0.08, 0.03), 0xf2c060, PLAIN, -0.85); });
  // Lanterns under dust sheets: worlds nobody has lit yet.
  for (const [x, y, k] of [[1.6, 8.5, 0.95], [5.3, 9.0, 0.8], [8.2, 8.4, 0.7], [16.4, 8.8, 0.9]] as const) { s.add(new THREE.CylinderGeometry(0.02, 0.02, 4, 5).translate(x, y + 2 + k, -2.9), 0xb09070, CLOTH); s.add(sheet(40, 14, (u, v) => { const a = u * 6.2832, e = Math.min(1, v * 1.6), r = k * (Math.sin(e * 1.57) * 1.02 + 0.16 * Math.max(0, v - 0.6) * (1 + Math.sin(a * 7 + x))), dn = k * (1.05 - 1.05 * (1 - Math.cos(e * 1.57)) - 1.9 * Math.max(0, v - 0.62) * (1 + 0.1 * Math.sin(a * 5 + x))); return [x + Math.cos(a) * r, y + dn, -2.9 + Math.sin(a) * r]; }), 0x9a94b8, CLOTH); }
}
/** The night outside, with the lamps of some other town in it. */
function night() { return new THREE.Mesh(new THREE.CircleGeometry(WIN.r + 0.3, 40).translate(WIN.x, WIN.y, WALL - 0.4), new THREE.MeshBasicMaterial({ fog: false, map: painting(S, S, g => { wash(g, '#141a52', '#2c3488', '#6a5ab8', '#c87a9a'); for (let i = 0; i < 60; i++) disc(g, (i * 137.5) % S, (i * 89.3) % 340, 1.5 + (i % 4) * 0.8, '#e8f0ff'); disc(g, 330, 160, 46, '#fff0c8'); disc(g, 312, 150, 40, '#222a78'); land(g, 430, 18, 0.02, '#2a2050'); for (let i = 0; i < 12; i++) disc(g, 30 + i * 41, 440 + 14 * Math.sin(i * 5), 5, '#ffc46a'); }) })); }

export function createExtras() {
  const group = new THREE.Group(), mat = material(lamps, 'row'), s = new Stuff(), p = new Stuff(), worlds = lanterns(); attic(s); things(p); const all = worlds.map(l => lantern(l.world, l.x, l.y, mat)); group.add(night(), s.mesh(mat), p.mesh(mat), ...all.map(l => l.group));
  // Where a world is still to come, only the hook for its lantern hangs.
  const bare = new Stuff(); HANGS.slice(worlds.length).forEach(({ x }) => bare.add(new THREE.TorusGeometry(0.13, 0.035, 7, 18, 4.6).rotateZ(-0.7).translate(x, lowAt(x) - 0.1, 0), 0xf2c060, PLAIN, -0.85)); if (worlds.length < HANGS.length) group.add(bare.mesh(mat));
  // The hook he came up by hangs over the place where he lands.
  const brass = glowMat({ life: false }), mine = mesh(hookGeo(), brass); mine.position.set(2, lowAt(2) - 0.42, 0); group.add(mine);
  const warm = new THREE.Color(0xffa850), swing = all.map(() => 0);
  return extras(group, (st, f) => {
    // The hook holds once: as the lantern takes him it lets go of the line.
    const h = st.house!, q = h.row!, off = q.into >= 0 ? q.t : 0; mine.rotation.z = 0.05 * Math.sin(f.time * 1.3) + 0.5 * Math.exp(-h.t * 1.2) * Math.sin(h.t * 6) + off * 3; mine.position.y = lowAt(2) - 0.42 - 9 * off * off; mine.visible = mine.position.y > 0.1;
    worlds.forEach(({ x, y, world }, i) => {
      const on = q.into === world, k = on ? ease(q.t / 0.5) : 0, d = Math.hypot(st.x - x, st.y + 0.5 - y), near = clamp01(1.6 - d / 2.2), base = 0.86 + 0.14 * near; if (on && swing[i] < 0.01) swing[i] = 1; swing[i] = Math.max(0, swing[i] - Math.min(f.dt, 0.05) * 0.5);
      all[i].light(base + 1.1 * k); all[i].grow(1 + 0.1 * Math.sin(k * Math.PI) + 0.12 * k); all[i].sway(0.022 * Math.sin(f.time * 0.9 + i * 1.7) + (on ? 0.12 * Math.sin(q.t * 9) * Math.exp(-q.t * 1.6) : 0)); lamps.set(i, x, y, 0.4, 1.5 * (1 + 1.6 * k), tone(world));
    });
    lamps.set(4, 12, 2.6, -2, 0.8, warm); lamps.set(5, WIN.x, WIN.y, WALL + 2, 0.7, TONE[2]);
  }, { reset() { swing.fill(0); } });
}
