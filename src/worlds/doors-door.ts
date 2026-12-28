/** One front door, as this house has it by the hundred: frame, red leaf, brass knob, fanlight, a step with a mat, a lamp. It looks along +z and its foot is at the origin. */
import { GLASS, Kit, PLANK } from './doors-kit';
import { C } from './doors-look';

/** A door that nobody will ever use: always shut, no light under it. */
export function sleeper(lamp = true) {
  const k = new Kit(); k.box(C.frame, 2.1, 3.3, 0.24, 0, 0, 0); k.quad([[-0.75, 0.08, 0.125], [0.75, 0.08, 0.125], [0.75, 2.7, 0.125], [-0.75, 2.7, 0.125]], 0x1a0a18);
  k.box(C.door, 1.42, 2.42, 0.1, 0, 0.12, 0.16, PLANK); for (const [x, y, h] of [[-0.33, 0.34, 0.75], [0.33, 0.34, 0.75], [-0.33, 1.29, 1.05], [0.33, 1.29, 1.05]]) k.box(0xc02a1c, 0.46, h, 0.05, x, y, 0.2, 0, 0, 0.9); k.box(C.brass, 0.14, 0.14, 0.12, 0.52, 1.2, 0.26, 0, 0.5, 0.6); k.box(C.brass, 0.42, 0.07, 0.04, 0, 1.18, 0.2, 0, 0.3);
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI, b = ((i + 1) / 6) * Math.PI, R = 0.7; k.quad([[0, 2.68, 0.2], [R * Math.cos(a), 2.68 + R * 0.72 * Math.sin(a), 0.2], [R * Math.cos(b), 2.68 + R * 0.72 * Math.sin(b), 0.2], [0, 2.68, 0.2]], i & 1 ? 0x1a4a58 : 0x226070, GLASS, 0.15); }
  k.box(C.frame, 2.5, 0.2, 0.7, 0, 3.3, 0.2); k.box(C.cream, 2.3, 0.1, 1, 0, -0.06, 0.6); k.box(C.mat, 1.3, 0.04, 0.6, 0, 0.04, 0.7);
  k.beam(C.brass, [1.35, 2.75, 0.1], [1.35, 2.85, 0.55], 0.04, 0.04, 4); if (lamp) k.lamp(1.35, 2.25, 0.55, 0xffd890, 1, C.brass); return k.geometry();
}
/** For walls far away: the same outline with little in it. */
export function tiny() { const k = new Kit(); k.box(C.frame, 2.1, 3.5, 0.24, 0, 0, 0); k.box(C.door, 1.42, 2.42, 0.1, 0, 0.12, 0.1); k.quad([[-0.6, 2.7, 0.14], [0.6, 2.7, 0.14], [0.4, 3.1, 0.14], [-0.4, 3.1, 0.14]], 0x1a4a58); k.box(0xffd890, 0.3, 0.4, 0.3, 1.35, 2.25, 0.4, 0, 2.4); return k.geometry(); }
