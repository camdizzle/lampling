/** The Cloakroom at the Bottom: black, and one small round light, his. Whatever it falls on is the richest velvet of the world. docs/world3/sheet.md */
import type { SeaLook } from '../sea';
import { nightLook } from './night-look';

export const SEA: SeaLook = { line: 0xc0a0e8, star: 0x807898, shallow: 0x2c1a3a, mid: 0x140820, deep: 0x040208, pearl: [0x5a3058, 0x203858], haze: 0x180c20, top: 0x020104, low: 0x0a0612, band: 0x120818, fog: 0x08040e, thick: 0.05, shine: 0.2, stars: 0 };
/** From the front, from behind, from above; from beneath it is the sea. */
export const LIGHT = nightLook(0x8a80d8, 0x7a3a90, 0x2a2048, SEA.shallow, { keyPower: [0.35, 2.4], backPower: [0.3, 2], hemiPower: [0.3, 1.1] });
export const C = { coats: [0xa81838, 0x0c6a70, 0xd88a18, 0x5a2a9a, 0x186a38, 0xc84a1c, 0x20409a, 0x8a1a6a], lining: 0xffb070, button: 0xffc850, rail: 0x7a4a20, floor: 0x2a1626, his: 0xffa040 };
