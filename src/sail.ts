/** The sheet he has run over with wet feet: how it is painted, and the sail it becomes. The Sail Loft paints it while he runs (worlds/house-sail-cloth.ts); on the board it hangs over his bed (boards/three/sail.ts), painted once. */
import * as THREE from 'three';
import { rng } from './art';
import { SAILS, type Mark } from './sim-sail';

/** The whole sheet, its hems too: from `x0` to `x1`, and from `top` (at the yard) to `foot`, in the measure of the loft. */
export const SHEET = { x0: SAILS.x0 - 0.35, x1: SAILS.x1 + 0.35, top: -0.55, foot: SAILS.long + 0.55 };
export const SHEET_W = SHEET.x1 - SHEET.x0, SHEET_H = SHEET.foot - SHEET.top;
/** Tomato, blue, gold, as they stand in the trays. */
export const TINTS = [0xf0432c, 0x1478b8, 0xf7a814] as const;
const INK = ['240,62,38', '14,116,184', '250,166,14'], DARK = ['196,24,30', '6,62,142', '226,112,0'];
type Brush = CanvasRenderingContext2D;

/** Seven lengths of linen sewn together, hems, eyelets, and one old darn. */
export function paintSheet(g: Brush, w: number, h: number) {
  const R = rng(11), k = w / SHEET_W, N = 7; g.globalCompositeOperation = 'source-over'; g.fillStyle = '#f8efdc'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < N; i++) { g.fillStyle = `rgba(${i % 2 ? '222,206,184' : '255,250,238'},${0.16 + 0.10 * R()})`; g.fillRect((w * i) / N, 0, w / N, h); }
  for (let i = 0; i < 900; i++) { const v = R() < 0.5; g.fillStyle = `rgba(${v ? '170,140,120' : '255,255,250'},${0.05 + 0.06 * R()})`; if (R() < 0.5) g.fillRect(R() * w, R() * h, (0.4 + R()) * k, 1); else g.fillRect(R() * w, R() * h, 1, (0.4 + R()) * k); }
  const stitch = (x0: number, y0: number, x1: number, y1: number) => { g.strokeStyle = 'rgba(176,132,104,0.55)'; g.lineWidth = Math.max(1, 0.028 * k); g.setLineDash([0.12 * k, 0.09 * k]); g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.setLineDash([]); };
  for (let i = 1; i < N; i++) { const x = (w * i) / N; g.fillStyle = 'rgba(150,112,96,0.20)'; g.fillRect(x - 0.05 * k, 0, 0.10 * k, h); stitch(x - 0.07 * k, 0, x - 0.07 * k, h); stitch(x + 0.07 * k, 0, x + 0.07 * k, h); }
  const hem = 0.3 * k; g.fillStyle = 'rgba(206,178,150,0.38)'; g.fillRect(0, 0, w, hem); g.fillRect(0, h - hem, w, hem); g.fillRect(0, 0, hem * 0.7, h); g.fillRect(w - hem * 0.7, 0, hem * 0.7, h); stitch(0, hem, w, hem); stitch(0, h - hem, w, h - hem); stitch(hem * 0.7, 0, hem * 0.7, h); stitch(w - hem * 0.7, 0, w - hem * 0.7, h);
  for (const [x, y] of [[0, 0], [w, 0], [0, h], [w, h]]) { g.fillStyle = 'rgba(196,160,128,0.45)'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (x ? -1 : 1) * 1.1 * k, y); g.lineTo(x, y + (y ? -1 : 1) * 1.1 * k); g.fill(); }
  for (let i = 0; i <= 14; i++) for (const y of [hem / 2, h - hem / 2]) { g.fillStyle = '#c8862c'; g.beginPath(); g.arc(hem * 0.5 + ((w - hem) * i) / 14, y, 0.085 * k, 0, 7); g.fill(); g.fillStyle = '#4a2a20'; g.beginPath(); g.arc(hem * 0.5 + ((w - hem) * i) / 14, y, 0.045 * k, 0, 7); g.fill(); }
}
/** One mark, in colour that runs: where two lie on each other they mix. */
export function paintMark(g: Brush, w: number, m: Mark, nth: number, /** larger than life, for a sail seen from far away */ big = 1) {
  const k = w / SHEET_W, R = rng(nth * 37 + 5), c = INK[m.tint], d = DARK[m.tint], x = (m.x - SHEET.x0) * k, y = (m.z - SHEET.top) * k, a = Math.min(1, (0.34 + 0.6 * m.wet) * (big > 1 ? 1.25 : 1)); g.save(); g.translate(x, y); g.scale(big, big); g.translate(-x, -y); g.globalCompositeOperation = 'multiply';
  const blot = (bx: number, by: number, rx: number, ry: number, turn: number, al: number) => { g.beginPath(); g.ellipse(bx, by, rx * k, ry * k, turn, 0, 7); g.fillStyle = `rgba(${c},${al})`; g.fill(); if (rx * k > 3) { g.strokeStyle = `rgba(${d},${al * 0.55})`; g.lineWidth = Math.max(0.6, 0.02 * k); g.stroke(); } };
  const drops = (n: number, from: number, to: number, size: number) => { for (let i = 0; i < n; i++) { const q = R() * 6.283, r = from + (to - from) * R(); blot(x + Math.cos(q) * r * k, y + Math.sin(q) * r * k, size * (0.4 + R()), size * (0.4 + R()), 0, a * 0.8); } };
  if (m.kind === 0) { // a boot: its sole, and its heel behind it
    const t = (R() - 0.5) * 0.35, s = m.to < 0 ? -1 : 1, at = (f: number) => [x + s * f * Math.cos(t) * k, y + f * Math.sin(t) * k] as const; blot(...at(0.14), 0.265, 0.175, t * s, a); blot(...at(-0.27), 0.12, 0.145, t * s, a * 0.95); if (m.wet > 0.55) drops(3, 0.3, 0.55, 0.035);
  } else if (m.kind === 1) { // a flower of splashes round two boots
    const n = 9 + Math.floor(R() * 4), size = 0.62 + 0.5 * m.to, off = R(); for (const f of [-1, 1]) blot(x + 0.17 * f * k, y, 0.13, 0.22, 0, a);
    for (let i = 0; i < n; i++) { const q = ((i + off) / n) * 6.283 + (R() - 0.5) * 0.2, r = size * (0.72 + 0.4 * R()), cx = Math.cos(q), cy = Math.sin(q); g.beginPath(); g.moveTo(x + cx * 0.3 * k - cy * 0.03 * k, y + cy * 0.3 * k + cx * 0.03 * k); g.lineTo(x + cx * r * k - cy * 0.075 * k, y + cy * r * k + cx * 0.075 * k); g.arc(x + cx * r * k, y + cy * r * k, 0.085 * k, q + 1.57, q - 1.57, true); g.lineTo(x + cx * 0.3 * k + cy * 0.03 * k, y + cy * 0.3 * k - cx * 0.03 * k); g.fillStyle = `rgba(${c},${a * 0.88})`; g.fill(); if (R() < 0.7) blot(x + cx * (r + 0.24) * k, y + cy * (r + 0.24) * k, 0.045, 0.045, 0, a * 0.8); }
  } else { // a long stroke: wet where it begins, streaky where it ends
    const n = 13, len = m.to * k; g.lineCap = 'round'; for (let i = 0; i < n; i++) { const v = (i / (n - 1) - 0.5) * 0.46 * k, end = len * (0.80 + 0.22 * R()), b = (R() - 0.5) * 0.05 * k; g.strokeStyle = `rgba(${i % 3 ? c : d},${a * (0.42 + 0.35 * R())})`; g.lineWidth = (0.035 + 0.035 * R()) * k; g.beginPath(); g.moveTo(x + len * 0.03 * R(), y + v); g.quadraticCurveTo(x + len * 0.5, y + v + b * 3, x + end, y + v * 0.92 + b); g.stroke(); } drops(4, 0.3, 0.6, 0.04);
  }
  g.restore(); g.globalCompositeOperation = 'source-over';
}
export interface SheetPicture { map: THREE.CanvasTexture; /** Shows these marks; paints only what is new. */ show(marks: Mark[]): void }
export function sheetPicture(w: number, big = 1): SheetPicture {
  const h = Math.round((w * SHEET_H) / SHEET_W), c = document.createElement('canvas'), g = c.getContext('2d')!; c.width = w; c.height = h; const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4; let done = 0, first: Mark | undefined; paintSheet(g, w, h);
  return { map, show(marks) {
    // A dash still grows while he is in it: it is painted when it is over, or when another mark has followed.
    if (done > marks.length || first !== marks[0] && done) { paintSheet(g, w, h); done = 0; map.needsUpdate = true; } first = marks[0]; if (done === marks.length) return;
    for (; done < marks.length; done++) paintMark(g, w, marks[done], done, big); map.needsUpdate = true;
  } };
}
/** Mast, yard and sail for his bed on the board: 1 high from the foot of the mast, looking to +z. Two draw calls. Nothing is made before he has a sail. */
export function createSail() {
  const group = new THREE.Group(); group.name = 'his sail'; group.visible = false; let of: Mark[] | null = null, cloth: THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial> | null = null, pic: SheetPicture | null = null; const NU = 12, NV = 8, W = 1.16, H = (W * SHEET_H) / SHEET_W, TOP = 1.0;
  const make = () => {
    pic = sheetPicture(384, 2); const g = new THREE.PlaneGeometry(W, H, NU, NV); cloth = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: pic.map, emissiveMap: pic.map, emissive: 0xffffff, emissiveIntensity: 0.34, roughness: 0.9, side: THREE.DoubleSide })); cloth.castShadow = true;
    const wood = (l: number, r: number) => new THREE.CylinderGeometry(r * 0.8, r, l, 6), parts = [wood(1.1, 0.024).translate(0, 0.52, -0.03), wood(W + 0.14, 0.018).rotateZ(Math.PI / 2).translate(0, TOP, -0.005), new THREE.SphereGeometry(0.036, 8, 6).translate(0, 1.09, -0.03)], P: number[] = [], N: number[] = [];
    for (const p of parts) { const q = p.toNonIndexed(); P.push(...q.attributes.position.array); N.push(...q.attributes.normal.array); p.dispose(); q.dispose(); } const w = new THREE.BufferGeometry(); w.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); w.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); const mast = new THREE.Mesh(w, new THREE.MeshStandardMaterial({ color: 0xffa224, roughness: 0.45, emissive: 0x6a3208 })); mast.castShadow = true; group.add(cloth, mast);
  };
  return { group, /** `wind`: 0 slack, 1 full. */ update(marks: Mark[], time: number, wind = 1) {
    group.visible = marks.length > 0; if (!group.visible) return; if (!cloth) make(); if (of !== marks) { of = marks; pic!.show(marks); }
    const p = cloth!.geometry.attributes.position as THREE.BufferAttribute; for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) { const u = i / NU, v = j / NV, b = Math.sin(Math.PI * u) * Math.pow(Math.sin(Math.PI * Math.min(1, 0.06 + v * 0.80)), 0.8); p.setXYZ(j * (NU + 1) + i, (u - 0.5) * W * (1 - 0.05 * b), TOP - 0.015 - H * v * (1 - 0.03 * b) + 0.02 * Math.sin(u * Math.PI) * v, 0.02 + b * (0.10 + 0.12 * wind) + 0.012 * wind * Math.sin(u * 7 + time * 2.3) * v); } p.needsUpdate = true; cloth!.geometry.computeVertexNormals();
  } };
}
