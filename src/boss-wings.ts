/** Mother Hush's wings: painted sheets on four soft panels that bend, wrap and drape on the floor. Bent on the CPU so shadows follow. */
import * as THREE from 'three';
import { once, rng } from './art';

const PX = 768, TILE = 3.2, X0 = -0.25;
interface Kind { a0: number; a1: number; bow0: number; bow1: number; r(k: number): number; y0: number; cols: number }
const FORE: Kind = { a0: -0.3, a1: 0.8, bow0: -0.2, bow1: 0.26, y0: -1.0, cols: 26, r: k => 3.05 * (0.66 + 0.34 * Math.sin(Math.min(1, k * 1.12) * 1.75)) * (1 - 0.1 * Math.pow(Math.max(0, k - 0.86) / 0.14, 2)) };
const HIND: Kind = { a0: -1.95, a1: -0.1, bow0: -0.14, bow1: 0.14, y0: -2.85, cols: 40, r: k => 1.62 * (0.8 + 0.22 * Math.sin(k * 3.1)) + 1.02 * Math.exp(-Math.pow((k - 0.32) / 0.075, 2)) + 0.18 * Math.exp(-Math.pow((k - 0.52) / 0.06, 2)) };
/** Point on a wing: k runs round the edge, t from root to rim. */
function at(w: Kind, k: number, t: number): [number, number] {
  const a = w.a0 + (w.a1 - w.a0) * k + Math.sin(Math.min(1, t) * Math.PI) * (w.bow1 * k + w.bow0 * (1 - k)), r = w.r(k) * t; return [Math.cos(a) * r, Math.sin(a) * r];
}
type Pal = { base: string; root: string; pale: string; dark: string; mid: string; edge: string; ring: string; core: string; light: string };
const DUST: Pal = { base: '#9a8fa8', root: '#c6bccb', pale: '#ddd4da', dark: '#33294a', mid: '#756889', edge: '#463a5e', ring: '#8ea6d6', core: '#171029', light: '#b9cbee' };
const HONEY: Pal = { base: '#dc8a34', root: '#f0c884', pale: '#f2d29a', dark: '#6e1f3a', mid: '#cf5450', edge: '#a83350', ring: '#f0b450', core: '#5a1734', light: '#fff4cf' };

function sheet() {
  const c = document.createElement('canvas'); c.width = PX * 2; c.height = PX; return [c, c.getContext('2d')!] as const;
}
/** Draw in wing units inside one tile. */
function tile(x: CanvasRenderingContext2D, w: Kind, i: number, f: () => void) {
  x.save(); x.beginPath(); x.rect(i * PX, 0, PX, PX); x.clip(); const s = PX / TILE; x.setTransform(s, 0, 0, -s, i * PX - X0 * s, (w.y0 + TILE) * s); f(); x.restore();
}
const EYES: [Kind, number, number, number][] = [[FORE, 0.56, 0.6, 0.36], [HIND, 0.72, 0.6, 0.27]];
const edge = (w: Kind, k: number) => 1 - 0.035 * Math.abs(Math.sin(k * (w === FORE ? 22 : 30))) - 0.03 * Math.abs(Math.sin(k * 47 + 1)) * (Math.sin(k * 13) > 0 ? 1 : 0.2);
function region(x: CanvasRenderingContext2D, w: Kind, t: (k: number) => number) { x.beginPath(); x.moveTo(0, 0); for (let i = 0; i <= 160; i++) x.lineTo(...at(w, i / 160, t(i / 160))); x.closePath(); }
/** A moon in some phase, -1 .. 1 (0 is full). */
function moon(x: CanvasRenderingContext2D, px: number, py: number, r: number, phase: number, col: string, dark: string) {
  x.fillStyle = dark; x.beginPath(); x.arc(px, py, r * 1.28, 0, 7); x.fill(); x.fillStyle = col; x.beginPath(); const l = phase < 0 ? 1 : -1;
  x.arc(px, py, r, -Math.PI / 2, Math.PI / 2, l < 0); x.ellipse(px, py, r * Math.abs(1 - 2 * Math.abs(phase)), r, 0, Math.PI / 2, -Math.PI / 2, (Math.abs(phase) > 0.5) !== (l < 0)); x.fill();
}
const phases = (w: Kind, f: (x: number, y: number, r: number, p: number) => void) => { const n = w === FORE ? 8 : 6; for (let i = 0; i < n; i++) { const u = i / (n - 1), k = w === FORE ? 0.12 + 0.76 * u : 0.42 + 0.5 * u, [a, b] = at(w, k, 0.885); f(a, b, 0.05 + 0.022 * Math.sin(u * 3.14), u * 1.7 - 0.85); } };

function paintSheet(p: Pal) {
  const [c, x] = sheet(), R = rng(17);
  [FORE, HIND].forEach((w, i) => tile(x, w, i, () => {
    x.fillStyle = p.edge; x.fillRect(X0, w.y0, TILE, TILE);
    const wave = (t: number, amp: number, n: number, ph = 0) => (k: number) => t + amp * Math.sin(k * n + ph) * (0.7 + 0.3 * Math.sin(k * n * 2.3)), fill = (col: string | CanvasGradient, t: (k: number) => number) => { region(x, w, t); x.fillStyle = col; x.fill(); };
    const grad = x.createRadialGradient(0, 0, 0.1, 0, 0, 2.3); grad.addColorStop(0, p.root); grad.addColorStop(0.3, p.base); grad.addColorStop(0.65, p.mid); grad.addColorStop(1, p.base);
    fill(p.pale, wave(0.97, 0.012, 40)); fill(p.dark, wave(0.945, 0.014, 40, 1)); fill(p.mid, wave(0.93, 0.014, 40, 1)); fill(p.pale, wave(0.815, 0.022, 26)); fill(p.dark, wave(0.79, 0.026, 26)); fill(grad, wave(0.745, 0.026, 26));
    fill(p.dark, wave(0.4, 0.028, 21, 2)); fill(p.pale, wave(0.375, 0.028, 21, 2)); fill(p.base, wave(0.33, 0.028, 21, 2)); fill(p.root, wave(0.15, 0.03, 17));
    x.lineCap = 'round'; x.strokeStyle = p.dark; x.globalAlpha = 0.45;
    for (let v = 1; v < 9; v++) { x.lineWidth = 0.014; x.beginPath(); for (let t = 0.12; t < 0.95; t += 0.05) x.lineTo(...at(w, v / 9 + 0.02 * Math.sin(t * 6 + v), t)); x.stroke(); }
    // Powdery scales, brushed outward.
    for (let n = 0; n < 5200; n++) { const k = R(), t = Math.sqrt(R()) * 0.98, a = at(w, k, t), b = at(w, k + (R() - 0.5) * 0.01, t + 0.03 + R() * 0.03); x.globalAlpha = 0.1 + R() * 0.2; x.strokeStyle = R() > 0.45 ? p.light : p.dark; x.lineWidth = 0.008 + R() * 0.012; x.beginPath(); x.moveTo(...a); x.lineTo(...b); x.stroke(); }
    x.globalAlpha = 1; const [, k, t, r] = EYES[i], [ex, ey] = at(w, k, t), disc = (q: number, col: string, oy = 0) => { x.fillStyle = col; x.beginPath(); x.ellipse(ex, ey + oy, q * r * 1.12, q * r, 0.35, 0, 7); x.fill(); };
    disc(1.22, p.dark); x.strokeStyle = p.pale; for (let n = 0; n < 90; n++) { const q = (n / 90) * 6.283, l = r * (1.32 + 0.2 * R()); x.lineWidth = 0.014 + 0.012 * R(); x.beginPath(); x.moveTo(ex + Math.cos(q) * r * 1.08, ey + Math.sin(q) * r); x.lineTo(ex + Math.cos(q) * l * 1.08, ey + Math.sin(q) * l); x.stroke(); }
    disc(1.02, p.ring); disc(0.95, p.core); moon(x, ex, ey, r * 0.72, i ? 0.66 : -0.66, p.light, p.core); x.fillStyle = p.ring; for (const [u, v, q] of [[0.3, 0.16, 0.05], [0.42, -0.12, 0.035], [0.18, -0.34, 0.03]]) { x.beginPath(); x.arc(ex + (i ? -u : u) * r, ey + v * r, q * r * 1.6, 0, 7); x.fill(); }
    phases(w, (a, b, q, ph) => moon(x, a, b, q, ph, p.light, p.dark));
  }));
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function maskSheet() {
  const [c, x] = sheet(), R = rng(40); x.fillStyle = '#000'; x.fillRect(0, 0, PX * 2, PX);
  [FORE, HIND].forEach((w, i) => tile(x, w, i, () => {
    region(x, w, k => edge(w, k)); x.fillStyle = '#0f0'; x.fill();
    const slit = (k: number, d: number, wide: number, col: string) => { x.fillStyle = col; x.beginPath(); x.moveTo(...at(w, k - wide, 1.06)); x.quadraticCurveTo(...at(w, k - wide * 0.4, 1 - d * 0.5), ...at(w, k + wide * 0.35, 1 - d)); x.quadraticCurveTo(...at(w, k + wide * 0.7, 1 - d * 0.4), ...at(w, k + wide, 1.06)); x.fill(); };
    const hole = (k: number, t: number, r: number, col: string) => { const [a, b] = at(w, k, t); x.fillStyle = col; x.beginPath(); x.ellipse(a, b, r, r * 0.6, k * 5, 0, 7); x.fill(); };
    // Old tears.
    (w === FORE ? [[0.2, 0.17, 0.028], [0.47, 0.1, 0.022], [0.79, 0.13, 0.02]] : [[0.14, 0.16, 0.03], [0.62, 0.14, 0.022], [0.88, 0.1, 0.03]]).forEach(([k, d, q]) => slit(k, d, q, '#000'));
    x.globalCompositeOperation = 'lighter';
    // New ones open one after another as she frays: brighter blue tears first.
    for (let n = 0; n < 12; n++) { const b = Math.round(255 * (0.95 - 0.6 * (n / 12))), col = `rgb(0,0,${b})`; if (n % 3 === 2) hole(0.1 + 0.8 * R(), 0.66 + 0.1 * R(), 0.045 + 0.05 * R(), col); else slit(0.06 + 0.88 * ((n * 0.618) % 1), 0.12 + 0.16 * R(), 0.014 + 0.016 * R(), col); }
    const [, k, t, r] = EYES[i], [ex, ey] = at(w, k, t); moon(x, ex, ey, r * 0.72, i ? 0.66 : -0.66, '#f00', '#000'); phases(w, (a, b, q, ph) => moon(x, a, b, q, ph, '#900', '#000'));
  }));
  const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t;
}

/** Asleep, awake, and where they are torn. */
const sheets = once((): [THREE.Texture, THREE.Texture, THREE.Texture] => [paintSheet(DUST), paintSheet(HONEY), maskSheet()]);

export interface WingPose { /** heading of the span: 0 straight out, + forward */ turn: number; /** how much it curls forward along its length */ curl: number; /** raise (+) or lower (-) in its own plane */ sweep: number; /** tips sink */ droop: number; /** 0..1 slumps into a tent over her body */ tent: number }
const ROWS = 12, ROOT = { x: 0.4, y: 1.62, z: -0.34 };
export class Wings {
  geo = new THREE.BufferGeometry(); textures = sheets();
  private flat: Float32Array; private pos: Float32Array; private nor: Float32Array; private parts: { off: number; cols: number; side: number; fore: boolean }[] = [];
  constructor() {
    const flat: number[] = [], uv: number[] = [], idx: number[] = [];
    for (const side of [1, -1]) for (const w of [FORE, HIND]) {
      const off = flat.length / 2, n = w.cols + 1; this.parts.push({ off, cols: n, side, fore: w === FORE });
      for (let j = 0; j <= ROWS; j++) for (let i = 0; i < n; i++) {
        const [x, y] = at(w, i / w.cols, (j / ROWS) * 1.02); flat.push(x, y); uv.push(((w === FORE ? 0 : 1) + (x - X0) / TILE) / 2, (y - w.y0) / TILE);
        if (j < ROWS && i < w.cols) { const q = off + j * n + i; if (side > 0) idx.push(q, q + n, q + 1, q + 1, q + n, q + n + 1); else idx.push(q, q + 1, q + n, q + 1, q + n + 1, q + n); }
      }
    }
    this.flat = new Float32Array(flat); this.pos = new Float32Array((flat.length / 2) * 3); this.nor = new Float32Array(this.pos.length);
    this.geo.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage)); this.geo.setAttribute('normal', new THREE.BufferAttribute(this.nor, 3).setUsage(THREE.DynamicDrawUsage)); this.geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); this.geo.setIndex(idx);
    this.geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1.4, 0), 5);
  }
  /** `floor` is the ground's height in her own space; the cloth lies on it. `wind` ripples the edges. */
  bend(fore: WingPose, hind: WingPose, floor: number, time: number, wind: number, lean = 0) {
    const { flat, pos, nor } = this;
    for (const part of this.parts) {
      const w = part.fore ? fore : hind, { side, off, cols: n } = part, cs = Math.cos(w.sweep + lean * side), sn = Math.sin(w.sweep + lean * side), c = Math.abs(w.curl) < 0.01 ? 0.01 : w.curl, s0 = Math.sin(w.turn), c0 = Math.cos(w.turn), rz = ROOT.z - (part.fore ? 0 : 0.07), ry = ROOT.y - (part.fore ? 0 : 0.16), ph = part.fore ? 0 : 1.7;
      for (let q = off; q < off + (ROWS + 1) * n; q++) {
        const px = flat[q * 2], py = flat[q * 2 + 1], s = px * cs - py * sn, h = px * sn + py * cs, d2 = px * px + py * py, a = w.turn + c * s, rip = Math.sin(time * 5.2 - s * 2.6 + py * 2.2 + ph) * d2 * 0.018 * (0.5 + wind) + Math.sin(time * 11 - s * 6 + py * 4) * d2 * 0.006 * wind;
        let x = ROOT.x + (Math.sin(a) - s0) / c - Math.sin(a) * rip, y = ry + h - w.droop * d2 * 0.12, z = rz + (c0 - Math.cos(a)) / c + Math.cos(a) * rip - 0.05 * h * h * (part.fore ? 1 : -0.6);
        const under = floor + 0.03 + 0.01 * (q % 3) - y; if (under > 0) { y += under; x += under * 0.55 * Math.max(0.2, Math.cos(a)); z += under * (0.5 * Math.sin(a) + 0.12); y += 0.05 * Math.abs(Math.sin(px * 5 + py * 4)) * Math.min(1, under * 2); }
        if (w.tent > 0.01) { const k = Math.max(0, y) / 1.6, e = 1 + w.tent * (0.22 - 0.5 * k * k + 0.06 * Math.sin(s * 8 + py * 1.5) * (1 - k * 0.5)); x *= e; z *= e; }
        const o = q * 3; pos[o] = x * side; pos[o + 1] = y; pos[o + 2] = z;
      }
      for (let j = 0; j <= ROWS; j++) for (let i = 0; i < n; i++) {
        const q = off + j * n + i, u1 = i < n - 1 ? q + 1 : q, u0 = i > 0 ? q - 1 : q, v1 = j < ROWS ? q + n : q, v0 = j > 0 ? q - n : q, a = u1 * 3, b = u0 * 3, c3 = v1 * 3, d = v0 * 3, o = q * 3;
        const ax = pos[a] - pos[b], ay = pos[a + 1] - pos[b + 1], az = pos[a + 2] - pos[b + 2], bx = pos[c3] - pos[d], by = pos[c3 + 1] - pos[d + 1], bz = pos[c3 + 2] - pos[d + 2];
        let nx = (by * az - bz * ay) * side, ny = (bz * ax - bx * az) * side, nz = (bx * ay - by * ax) * side; const l = Math.hypot(nx, ny, nz); if (l > 1e-7) { nx /= l; ny /= l; nz /= l; } else { nx = ny = 0; nz = 1; }
        nor[o] = nx; nor[o + 1] = ny; nor[o + 2] = nz;
      }
    }
    this.geo.attributes.position.needsUpdate = this.geo.attributes.normal.needsUpdate = true;
  }
}
