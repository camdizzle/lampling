/** The signs on the lanterns of World 2's places without a number: a folded cloth, a circle with a blade, a spiral, a bird's foot, a nightcap, a bench and a box of light. */
import type { Emblem } from '../../board/road';

export const EMBLEMS: Record<string, Emblem> = {
  N(g) { for (const [y, w] of [[-52, 62], [0, 74], [52, 84]]) { g.beginPath(); g.moveTo(-w, y - 20); g.lineTo(w - 20, y - 20); g.quadraticCurveTo(w + 14, y, w - 20, y + 20); g.lineTo(-w, y + 20); g.closePath(); g.fill(); } g.fillStyle = '#000'; for (const y of [-52, 0, 52]) g.fillRect(-90, y - 3, 128, 7); },
  H(g) { g.lineWidth = 19; g.beginPath(); g.arc(0, 0, 76, 0, 7); g.stroke(); g.beginPath(); g.moveTo(-34, 42); g.lineTo(42, 42); g.lineTo(-10, -52); g.closePath(); g.fill(); },
  R(g) { g.lineWidth = 21; g.beginPath(); for (let k = 0; k <= 60; k++) { const a = 0.6 + k * 0.215, r = 6 + k * 1.32; g.lineTo(Math.cos(a) * r - 4, Math.sin(a) * r); } g.stroke(); },
  K(g) { g.lineWidth = 23; g.beginPath(); g.moveTo(0, -90); g.lineTo(0, 78); g.moveTo(0, 2); g.lineTo(-66, 66); g.moveTo(0, 2); g.lineTo(66, 66); g.stroke(); g.lineWidth = 17; g.beginPath(); g.moveTo(-30, -62); g.lineTo(30, -62); g.stroke(); },
  A(g) { g.beginPath(); g.moveTo(-78, 44); g.quadraticCurveTo(-58, -72, 28, -76); g.quadraticCurveTo(86, -70, 84, 2); g.quadraticCurveTo(62, -30, 44, -22); g.quadraticCurveTo(62, 6, 66, 44); g.closePath(); g.fill(); g.beginPath(); g.roundRect(-92, 42, 172, 34, 17); g.fill(); g.beginPath(); g.arc(84, 20, 20, 0, 7); g.fill(); },
  B(g) { g.lineWidth = 17; for (const y of [-50, -14]) { g.beginPath(); g.moveTo(-80, y); g.lineTo(80, y); g.stroke(); } g.lineWidth = 24; g.beginPath(); g.moveTo(-90, 26); g.lineTo(90, 26); g.stroke(); g.lineWidth = 17; for (const x of [-68, 68]) { g.beginPath(); g.moveTo(x, -62); g.lineTo(x, 80); g.stroke(); } },
  C(g) { g.beginPath(); g.moveTo(-70, 4); g.lineTo(70, 4); g.lineTo(60, 82); g.lineTo(-60, 82); g.closePath(); g.fill(); g.fillStyle = '#000'; for (const x of [-24, 18]) g.fillRect(x, 14, 9, 60); g.fillStyle = '#fff'; for (const [x, y, r] of [[-46, -40, 22], [8, -62, 32], [56, -30, 20]]) { g.beginPath(); for (let k = 0; k < 8; k++) { const a = (k / 8) * 6.283, d = k % 2 ? r * 0.38 : r; g.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); } g.closePath(); g.fill(); } },
};
