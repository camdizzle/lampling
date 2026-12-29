/** The signs on the lanterns of World 8's places without a number: an engine with a snuffer, a barge, a hand (with one, two or three rings), a balloon, a house in two halves, a great snuffer on wheels, and a house with one window. */
import type { Emblem } from '../../board/road';

const black = (g: CanvasRenderingContext2D, f: () => void) => { g.fillStyle = g.strokeStyle = '#000'; f(); g.fillStyle = g.strokeStyle = '#fff'; }, disc = (g: CanvasRenderingContext2D, x: number, y: number, r: number) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
const hand = (n: number): Emblem => g => {
  g.lineWidth = 27; for (const [x, a, b] of [[-46, -8, -58], [-15, -14, -84], [16, -14, -80], [46, -4, -54]]) { g.beginPath(); g.moveTo(x * 0.92, a + 20); g.lineTo(x * 1.12, b); g.stroke(); } g.beginPath(); g.moveTo(44, 46); g.lineTo(84, 6); g.stroke();
  g.beginPath(); g.moveTo(-60, 0); g.lineTo(60, 0); g.quadraticCurveTo(62, 60, 36, 94); g.lineTo(-36, 94); g.quadraticCurveTo(-62, 60, -60, 0); g.fill(); black(g, () => { for (let i = 0; i < n; i++) disc(g, (i - (n - 1) / 2) * 32, 38, 11.5); });
};
export const EMBLEMS: Record<string, Emblem> = {
  T(g) { g.fillRect(-84, -8, 122, 56); g.fillRect(-72, -62, 26, 60); g.fillRect(-20, -34, 58, 32); for (const x of [-56, -8, 40]) disc(g, x, 60, 25); black(g, () => { for (const x of [-56, -8, 40]) disc(g, x, 60, 9); }); g.lineWidth = 12; g.beginPath(); g.moveTo(30, 6); g.lineTo(70, -62); g.stroke(); g.beginPath(); g.moveTo(70, -72); g.lineTo(98, -2); g.lineTo(44, -2); g.fill(); },
  N(g) { g.beginPath(); g.moveTo(-98, 14); g.lineTo(98, 14); g.lineTo(74, 70); g.lineTo(-74, 70); g.fill(); g.beginPath(); g.moveTo(-70, 4); g.quadraticCurveTo(-34, -62, 4, 4); g.fill(); g.fillRect(28, -40, 46, 46); g.fillRect(42, -84, 18, 46); g.lineWidth = 10; g.beginPath(); g.moveTo(-86, 90); for (let i = 0; i < 6; i++) g.quadraticCurveTo(-72 + i * 29, i % 2 ? 102 : 78, -57 + i * 29, 90); g.stroke(); },
  H: hand(1), I: hand(2), J: hand(3),
  A(g) { g.beginPath(); g.arc(0, -34, 60, 0, 7); g.fill(); g.beginPath(); g.moveTo(-54, -8); g.lineTo(-18, 44); g.lineTo(18, 44); g.lineTo(54, -8); g.fill(); black(g, () => { g.fillRect(-30, 24, 60, 9); g.lineWidth = 8; for (const x of [-26, 26]) { g.beginPath(); g.ellipse(0, -36, Math.abs(x), 56, 0, x < 0 ? 1.7 : -1.4, x < 0 ? 4.6 : 1.4); g.stroke(); } }); g.fillRect(-26, 58, 52, 36); },
  F(g) { g.beginPath(); g.moveTo(-8, -92); g.lineTo(-8, 90); g.lineTo(-76, 90); g.lineTo(-76, -20); g.lineTo(-96, -20); g.fill(); g.lineWidth = 13; g.beginPath(); g.moveTo(14, -84); g.lineTo(14, 84); g.lineTo(72, 84); g.lineTo(72, -14); g.lineTo(90, -14); g.closePath(); g.stroke(); black(g, () => { g.fillRect(-56, 0, 28, 34); }); g.fillRect(30, 0, 28, 34); },
  S(g) { g.beginPath(); g.moveTo(0, -98); g.lineTo(64, 22); g.lineTo(-64, 22); g.fill(); g.fillRect(-96, 30, 192, 28); for (const x of [-70, -24, 24, 70]) disc(g, x, 72, 21); black(g, () => { for (const x of [-70, -24, 24, 70]) disc(g, x, 72, 7); g.fillRect(-46, -6, 92, 9); }); },
  K(g) { g.beginPath(); g.moveTo(-12, -100); g.lineTo(70, -28); g.lineTo(52, -28); g.lineTo(58, 92); g.lineTo(-62, 92); g.lineTo(-54, -28); g.lineTo(-78, -28); g.fill(); g.fillRect(28, -96, 18, 44); black(g, () => { g.fillRect(-28, -8, 52, 52); }); g.fillRect(-5, -8, 7, 52); g.fillRect(-28, 14, 52, 7); },
};
