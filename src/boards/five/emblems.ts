/** The signs on the lanterns of World 5's places without a number: rollers, a reel, a copper, an iron, a basket and three drums. */
import type { Emblem } from '../../board/road';

export const EMBLEMS: Record<string, Emblem> = {
  D(g) { g.fillRect(-84, -84, 20, 168); g.fillRect(64, -84, 20, 168); for (const y of [-34, 30]) { g.beginPath(); g.ellipse(0, y, 62, 27, 0, 0, 7); g.fill(); } g.fillStyle = '#000'; g.fillRect(-46, -6, 92, 7); },
  T(g) { g.beginPath(); g.ellipse(0, -72, 72, 20, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(0, 72, 72, 20, 0, 0, 7); g.fill(); g.fillRect(-46, -66, 92, 132); g.lineWidth = 9; g.strokeStyle = '#000'; for (let k = -2; k < 3; k++) { g.beginPath(); g.moveTo(-48, k * 26 + 8); g.lineTo(48, k * 26 - 8); g.stroke(); } },
  C(g) { g.beginPath(); g.moveTo(-82, -20); g.lineTo(82, -20); g.quadraticCurveTo(80, 84, 0, 86); g.quadraticCurveTo(-80, 84, -82, -20); g.fill(); g.fillRect(-94, -38, 188, 20); g.lineWidth = 14; for (const x of [-42, 0, 42]) { g.beginPath(); g.moveTo(x, -50); g.quadraticCurveTo(x + 24, -68, x, -80); g.quadraticCurveTo(x - 16, -90, x, -104); g.stroke(); } },
  K(g) { g.beginPath(); g.moveTo(-88, 66); g.lineTo(98, 66); g.quadraticCurveTo(64, 0, -30, -4); g.lineTo(-88, -4); g.fill(); g.lineWidth = 20; g.beginPath(); g.moveTo(-64, -4); g.lineTo(-64, -46); g.quadraticCurveTo(-60, -66, -36, -66); g.lineTo(20, -66); g.quadraticCurveTo(40, -62, 34, -36); g.stroke(); },
  A(g) { g.beginPath(); g.moveTo(-84, -6); g.lineTo(84, -6); g.lineTo(62, 82); g.lineTo(-62, 82); g.fill(); g.lineWidth = 15; g.beginPath(); g.arc(0, -6, 66, Math.PI, 0); g.stroke(); g.strokeStyle = '#000'; g.lineWidth = 9; for (const y of [22, 52]) { g.beginPath(); g.moveTo(-74, y); g.lineTo(74, y); g.stroke(); } },
  B(g) { for (const x of [-66, 0, 66]) { g.fillRect(x - 28, -58, 56, 116); } g.fillStyle = '#000'; for (const x of [-66, 0, 66]) { g.beginPath(); g.arc(x, 0, 16, 0, 7); g.fill(); } },
};
