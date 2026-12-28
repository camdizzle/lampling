/** The signs on the lanterns of World 3's places without a number: an arched door with its knob, one of Old Buttonby's buttons (a hanger looked like a 2), a spiral, a sail, a cup. */
import type { Emblem } from '../../board/road';

export const EMBLEMS: Record<string, Emblem> = {
  D(g) { g.beginPath(); g.moveTo(-66, 96); g.lineTo(-66, -30); g.arc(0, -30, 66, Math.PI, 0); g.lineTo(66, 96); g.closePath(); g.fill(); g.fillStyle = '#000'; g.beginPath(); g.arc(32, 22, 18, 0, 7); g.fill(); g.fillStyle = '#fff'; },
  M(g) { g.beginPath(); g.arc(0, 0, 90, 0, 7); g.fill(); g.strokeStyle = '#000'; g.lineWidth = 9; g.beginPath(); g.arc(0, 0, 64, 0, 7); g.stroke(); g.fillStyle = '#000'; for (const [x, y] of [[-22, -22], [22, -22], [-22, 22], [22, 22]]) { g.beginPath(); g.arc(x, y, 13, 0, 7); g.fill(); } g.fillStyle = g.strokeStyle = '#fff'; },
  K(g) { g.lineWidth = 22; g.beginPath(); for (let k = 0; k <= 70; k++) { const a = -0.5 + k * 0.215, r = 4 + k * 1.22; g.lineTo(Math.cos(a) * r, Math.sin(a) * r - 4); } g.stroke(); },
  T(g) { g.beginPath(); g.moveTo(-6, -92); g.quadraticCurveTo(84, -30, 78, 44); g.lineTo(-6, 44); g.closePath(); g.fill(); g.beginPath(); g.moveTo(-26, -70); g.lineTo(-26, 44); g.lineTo(-74, 44); g.quadraticCurveTo(-60, -10, -26, -70); g.fill(); g.lineWidth = 20; g.beginPath(); g.moveTo(-84, 74); g.quadraticCurveTo(0, 100, 84, 74); g.stroke(); },
  P(g) { g.beginPath(); g.moveTo(-74, -48); g.lineTo(44, -48); g.quadraticCurveTo(44, 66, -4, 70); g.lineTo(-28, 70); g.quadraticCurveTo(-74, 66, -74, -48); g.fill(); g.lineWidth = 18; g.beginPath(); g.arc(50, -4, 30, -1.7, 1.9); g.stroke(); g.lineWidth = 15; g.beginPath(); g.moveTo(-70, 88); g.lineTo(42, 88); g.stroke(); },
};
