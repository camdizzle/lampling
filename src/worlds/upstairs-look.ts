/** The Sea Upstairs: the dead of night. Ink and heather below, and all the light comes from a cornflower sea overhead. The only picture that is bright above and dark beneath. docs/world3/sheet.md */
import type { SeaLook } from '../sea';
import { nightLook } from './night-look';

export const SEA: SeaLook = { line: 0xe8f0ff, star: 0xdce8ff, shallow: 0x90b0ff, mid: 0x2038c8, deep: 0x060a40, pearl: [0x4a3ac0, 0x58c8f0], haze: 0x3a2e70, top: 0x03050e, low: 0x12203c, band: 0x3a3a78, fog: 0x24365c, thick: 0.028 };
/** From the front, from behind, from above; from beneath it is the sea. */
export const LIGHT = nightLook(0xb8ccff, 0xc890f0, 0x5a70b8, SEA.shallow);
export const C = { slate: 0x26384e, slateLight: 0x4a6484, heather: [0xb050b8, 0x8038a0, 0xd878c8], grass: 0x7a90a8, cairn: 0x6a82a0, pillow: 0xffffff, brass: 0xf0b850, keel: 0xe85a3a, plank: 0xf0d0a0, hut: 0xffb040 };
