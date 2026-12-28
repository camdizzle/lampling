/** The signs on the lanterns of World 4's places without a number: a honeycomb, an umbrella, a hat, a doorpost and a drawer. */
import type { Emblem } from '../../board/road';

const hex = (g: CanvasRenderingContext2D, x: number, y: number, r: number) => { g.beginPath(); for (let k = 0; k < 6; k++) g.lineTo(x + Math.sin(k * 1.0472) * r, y + Math.cos(k * 1.0472) * r); g.closePath(); g.fill(); };
export const EMBLEMS: Record<string, Emblem> = {
  D(g) { for (const [x, y] of [[0, 0], [62, 0], [-62, 0], [31, 54], [-31, 54], [31, -54], [-31, -54]]) hex(g, x, y, 32); },
  M(g) { g.beginPath(); g.arc(0, 4, 84, Math.PI, 0); g.quadraticCurveTo(70, -18, 56, 4); g.quadraticCurveTo(42, -18, 28, 4); g.quadraticCurveTo(14, -18, 0, 4); g.quadraticCurveTo(-14, -18, -28, 4); g.quadraticCurveTo(-42, -18, -56, 4); g.quadraticCurveTo(-70, -18, -84, 4); g.fill(); g.fillRect(-6, -94, 12, 20); g.lineWidth = 13; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 68); g.arc(18, 68, 18, Math.PI, 0, true); g.stroke(); },
  K(g) { g.beginPath(); g.ellipse(0, 40, 100, 26, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(-58, 34); g.quadraticCurveTo(-60, -66, -8, -60); g.quadraticCurveTo(58, -76, 58, 34); g.fill(); g.fillStyle = '#000'; g.beginPath(); g.moveTo(-59, 12); g.quadraticCurveTo(0, 30, 59, 12); g.lineTo(59, 0); g.quadraticCurveTo(0, 18, -59, 0); g.fill(); },
  A(g) { g.fillRect(-42, -92, 30, 184); for (const [y, w] of [[-70, 66], [-30, 44], [8, 66], [46, 44], [78, 66]]) g.fillRect(-4, y, w, 12); },
  B(g) { g.fillRect(-72, 2, 144, 78); g.fillStyle = '#000'; g.fillRect(-52, 22, 104, 38); g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 41, 10, 0, 7); g.fill(); g.lineWidth = 12; g.beginPath(); g.moveTo(0, 6); g.lineTo(0, -56); g.stroke(); for (const e of [-1, 1]) { g.beginPath(); g.moveTo(0, -36); g.quadraticCurveTo(e * 22, -92, e * 62, -80); g.quadraticCurveTo(e * 52, -40, 0, -36); g.fill(); } },
};
