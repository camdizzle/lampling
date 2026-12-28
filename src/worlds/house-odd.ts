/** The Odd Drawer (B of World 5): a machine as wide as the room with three drums in it, each with a third of three pictures, and a treadle under each. The rule is in sim-lost.ts. */
import * as THREE from 'three';
import { TREADLES_AT } from '../levels/houses-five';
import { ODD, shown } from '../sim-lost';
import { PAIR, frame, scenery, sky, wall, washing } from './house-five-kit';
import { door, material } from './house-four-kit';
import { extras } from './house-kit';
import { C, CLOTH, GRAIN_X, GRAIN_Y, Lamps, PLAIN, Stuff, clamp01, ease, painting, rbox, taper } from './house-two-kit';

export const createScenery = scenery;
const lamps = new Lamps(6), Z = -2.6, W = 2.7, H = 3.0, MID = 4.25, AX = -1.45, DEEP = W / (2 * Math.tan(Math.PI / 3)), xOf = (i: number) => 7.2 + (i - 1) * (W + 0.16);
type G = CanvasRenderingContext2D; const S = 384, SH = Math.round(S * (H / W));
const disc = (g: G, x: number, y: number, r: number, c: string) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }, line = (g: G, w: number, c: string, ...p: [number, number][]) => { g.lineWidth = w; g.strokeStyle = c; g.lineCap = g.lineJoin = 'round'; g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); };
/** Three pictures, each three drums wide. */
const PICTURES: ((g: G) => void)[] = [
  // A goose who flies south, with a scarf.
  g => { g.fillStyle = '#5f9ad8'; g.fillRect(0, 0, S * 3, SH); for (const [x, y, r] of [[130, 330, 70], [220, 350, 54], [900, 100, 60], [990, 120, 46]]) disc(g, x, y, r, '#fff4e6'); g.fillStyle = '#fffaf0'; g.beginPath(); g.ellipse(560, 230, 260, 74, 0.05, 0, 7); g.fill(); line(g, 46, '#fffaf0', [320, 220], [220, 170], [150, 130]); disc(g, 140, 124, 42, '#fffaf0'); g.fillStyle = '#f08030'; g.beginPath(); g.moveTo(106, 108); g.lineTo(26, 134); g.lineTo(106, 146); g.fill(); disc(g, 132, 114, 8, '#2a2030'); line(g, 26, '#d9523c', [238, 214], [268, 150]); line(g, 22, '#d9523c', [262, 180], [330, 110], [390, 124]); g.fillStyle = '#4f82bd'; g.beginPath(); g.moveTo(470, 214); g.quadraticCurveTo(620, 0, 800, 20); g.quadraticCurveTo(730, 140, 690, 236); g.fill(); line(g, 8, '#fff4e2', [560, 190], [700, 60]); line(g, 8, '#fff4e2', [620, 210], [740, 80]); g.fillStyle = '#e8dcc8'; g.beginPath(); g.moveTo(790, 214); g.lineTo(1010, 190); g.lineTo(980, 260); g.lineTo(1040, 300); g.lineTo(800, 264); g.fill(); },
  // The iron, with steam.
  g => { g.fillStyle = '#e8a04a'; g.fillRect(0, 0, S * 3, SH); for (let x = 0; x < S * 3; x += 96) { g.fillStyle = 'rgba(255,240,200,.25)'; g.fillRect(x, 0, 48, SH); } g.fillStyle = '#dfe8ee'; g.beginPath(); g.moveTo(90, 350); g.lineTo(1060, 350); g.lineTo(1060, 300); g.lineTo(190, 300); g.fill(); g.fillStyle = '#5a3c7a'; g.beginPath(); g.moveTo(190, 300); g.quadraticCurveTo(380, 170, 640, 170); g.lineTo(1040, 170); g.lineTo(1040, 300); g.fill(); line(g, 40, '#d9523c', [560, 160], [560, 76], [980, 76], [980, 160]); for (let i = 0; i < 5; i++) disc(g, 440 + i * 130, 240, 20, '#ffd070'); for (const [x, y, r] of [[150, 200, 40], [110, 150, 54], [180, 110, 44], [90, 80, 36]]) disc(g, x, y, r, '#fff8ee'); },
  // A cat asleep on the clean sheets.
  g => { g.fillStyle = '#6aa79a'; g.fillRect(0, 0, S * 3, SH); for (let k = 0; k < 3; k++) { g.fillStyle = ['#fff4e2', '#f0a48c', '#fff4e2'][k]; g.beginPath(); g.roundRect(60, 330 + k * 34 - 40, S * 3 - 120, 32, 14); g.fill(); } g.fillStyle = '#4a4068'; g.beginPath(); g.ellipse(620, 216, 330, 96, 0, 0, 7); g.fill(); disc(g, 250, 200, 92, '#4a4068'); for (const e of [-1, 1]) { g.beginPath(); g.moveTo(250 + e * 84, 170); g.lineTo(250 + e * 74, 72); g.lineTo(250 + e * 18, 118); g.fill(); line(g, 7, '#ffd070', [250 + e * 38 - 16, 196], [250 + e * 38, 206], [250 + e * 38 + 16, 196]); } disc(g, 250, 226, 9, '#f0a48c'); line(g, 40, '#4a4068', [920, 240], [1040, 250], [1080, 180], [1030, 130]); for (let i = 0; i < 4; i++) line(g, 12, '#6a5e90', [480 + i * 100, 130 + (i % 2) * 6], [500 + i * 100, 200]); g.fillStyle = '#fff4e2'; g.font = '700 64px Salsa, Georgia, serif'; g.fillText('z', 400, 100); g.fillText('z', 452, 64); },
];
/** One drum with three faces, turning about an upright axis: face `k` is the `i`th third of picture `k`. */
function drum(i: number, sheets: THREE.Texture[], mat: THREE.Material) {
  const g = new THREE.Group(), s = new Stuff(); for (let k = 0; k < 3; k++) { const p = new THREE.PlaneGeometry(W, H), uv = p.attributes.uv as THREE.BufferAttribute; for (let j = 0; j < uv.count; j++) uv.setX(j, (uv.getX(j) + i) / 3); p.translate(0, 0, DEEP + 0.012).rotateY((k * 2 * Math.PI) / 3); const m = new THREE.Mesh(p, new THREE.MeshStandardMaterial({ map: sheets[k], roughness: 0.8 })); m.receiveShadow = true; g.add(m); }
  s.add(new THREE.CylinderGeometry(W / Math.sqrt(3), W / Math.sqrt(3), H, 3, 1).rotateY(Math.PI / 3), 0x6a4a3a, GRAIN_Y); for (const e of [-1, 1]) s.add(new THREE.CylinderGeometry(W / Math.sqrt(3) + 0.03, W / Math.sqrt(3) + 0.03, 0.09, 3).rotateY(Math.PI / 3).translate(0, e * (H / 2 + 0.03), 0), 0xe0a94a, PLAIN, -0.8); g.add(s.mesh(mat)); g.position.set(xOf(i), MID, AX - DEEP); return g;
}
function machine(s: Stuff) {
  const x0 = xOf(0) - W / 2 - 0.35, x1 = xOf(2) + W / 2 + 0.35, w = x1 - x0, y0 = MID - H / 2 - 0.45, y1 = MID + H / 2 + 0.12, zf = AX + 0.12; s.add(rbox(7.2, y1, zf - 0.7, w + 0.3, 0.55, 1.9, 0.12), 0x3f6a94, GRAIN_X); s.add(rbox(7.2, y0 - 0.1, zf - 0.7, w + 0.3, 0.5, 1.9, 0.12), 0x3f6a94, GRAIN_X); for (const x of [x0, x1]) s.add(rbox(x, y0, zf - 0.6, 0.42, y1 - y0, 1.6, 0.1), 0x35587c, GRAIN_Y); for (const i of [0, 1]) s.add(rbox(xOf(i) + W / 2 + 0.08, y0, zf + 0.02, 0.1, y1 - y0, 0.1, 0.03), 0xe0a94a, PLAIN, -0.85);
  s.add(rbox(7.2, y1 - 0.02, zf + 0.26, w - 0.1, 0.06, 0.04, 0.02), 0xe0a94a, PLAIN, -0.85); for (const x of [x0 + 0.6, x1 - 0.6]) s.add(rbox(x, 0, zf - 0.7, 0.3, y0, 0.5, 0.06), 0x35587c, GRAIN_Y); for (let i = 0; i < 9; i++) s.add(new THREE.SphereGeometry(0.11, 14, 10).translate(x0 + 0.6 + (i * (w - 1.2)) / 8, y1 + 0.28, zf + 0.27), i % 2 ? 0xfff0c0 : 0xffb060, PLAIN, 0.7);
  // From each treadle a rod goes up to its drum.
  TREADLES_AT.forEach(([a, b], i) => { const x = (a + b) / 2; s.add(rbox(x, 0, -0.1, b - a - 0.3, 0.5, 1.2, 0.08), 0x35587c, GRAIN_X); s.add(taper([[x, 0.4, -0.85], [x, 1.4, -1.0], [xOf(i), y0, -1.3]], () => 0.045, 16, 8), 0xd0d8dc, PLAIN, -0.85); });
}
function room(s: Stuff) {
  wall(s, -1, 15.6, -0.3, 11, Z - 1.2, [[1.35, 3.0, 1.7, 3.0], [13.05, 3.0, 1.7, 3.0]], [0xf0c8a0, 0xe4b48a, 0xeabf98]); frame(s, 1.35, 3.0, Z - 1.14, 1.7, 3.0); frame(s, 13.05, 3.0, Z - 1.14, 1.7, 3.0); for (let i = 0; i < 8; i++) s.add(rbox(7.2, -0.3, Z - 0.7 + i * 0.72, 22, 0.3, 0.7, 0.03), [0xb87f4a, 0xa8703e, 0xc48a54][i % 3], GRAIN_X); s.add(rbox(7.2, -5, 0.6, 24, 4.75, 4.2, 0.1), 0x7a5030, GRAIN_X); for (const x of [-0.25, 14.65]) s.add(rbox(x, -0.3, -0.2, 0.5, 11.5, 3.6, 0.1), 0xf4e4c8, GRAIN_Y);
  s.add(taper([[-0.2, 8.2, -0.9], [7.2, 7.75, -0.9], [14.6, 8.2, -0.9]], () => 0.022, 40, 5), 0xf6e4bc, CLOTH); for (let i = 0; i < 9; i++) { const x = 0.9 + i * 1.58; washing(s, x, 8.14 - 0.32 * (1 - Math.abs(x - 7.2) / 7.4), -0.9, 0.6 + 0.2 * (i % 3), 0.7 + 0.25 * ((i * 2) % 3), PAIR[i % 5], 4, i); }
}
export function createExtras() {
  const group = new THREE.Group(), mat = material(lamps, 'odd'), s = new Stuff(); room(s); machine(s); const way = door(mat, -1.2), sheets = PICTURES.map(f => painting(S * 3, SH, f)), drums = [0, 1, 2].map(i => drum(i, sheets, mat)); group.add(sky(30, 20, 7.2, 5, Z - 7), s.mesh(mat), way.group, ...drums);
  const steps = TREADLES_AT.map(([a, b, y], i) => { const k = new Stuff(), w = b - a; k.add(rbox(0, -0.16, 0, w, 0.16, 1.35, 0.05), PAIR[[0, 2, 3][i]][i ? 0 : 1], CLOTH, 0.03); for (let j = 0; j < 7; j++) k.add(rbox(-w / 2 + 0.2 + (j * (w - 0.4)) / 6, 0, 0, 0.07, 0.025, 1.15, 0.01), 0xfff4e2, CLOTH); k.add(new THREE.CylinderGeometry(0.06, 0.06, 0.4, 10).translate(0, -0.3, 0), 0xd0d8dc, PLAIN, -0.85); const m = k.mesh(mat); m.position.set((a + b) / 2, y, 0); group.add(m); return m; });
  const warm = C(0xffb050), gold = C(0xffe2a0), cool = C(0x9ac0ff); return extras(group, (st, f) => {
    const h = st.house!, q = h.odd!; way.update(h.gift > 0 ? clamp01(h.gift * 1.6) : 0, h.push);
    drums.forEach((d, i) => { const stop = q.at[i] >= 0, t = q.held[i]; d.rotation.y = -((stop ? q.turn[i] : shown(q.turn[i])) * 2 * Math.PI) / ODD.pictures + (stop ? 0.12 * Math.exp(-t * 5) * Math.sin(t * 24) : 0); d.position.y = MID + (q.done ? 0.1 * Math.abs(Math.sin(q.done * 7 - i * 0.5)) * Math.exp(-q.done * 1.1) : 0);
      steps[i].position.y = TREADLES_AT[i][2] - (stop ? 0.1 * ease(t / 0.12) : 0); lamps.set(i, xOf(i), MID + 0.4, 1.1, q.done ? 1.25 : stop ? (q.still ? 0.95 - 0.3 * Math.sin(q.still * 9) : 1.0) : 0.55, q.done ? gold : q.still ? cool : warm); });
    lamps.set(3, 7.2, 7.4, 0.2, 0.9 + (q.done ? 0.8 * Math.abs(Math.sin(q.done * 5)) : 0), gold); lamps.set(4, 1.3, 4.6, -0.8, 1, warm); lamps.set(5, 13.1, 4.6, -0.8, 1, warm);
  });
}
