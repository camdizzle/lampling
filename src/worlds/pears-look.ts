/** The Ringing Orchard: under water from edge to edge. Burgundy with black trees, sour lime for what stings, six clear colours for what rings. No sky. docs/world3/sheet.md */
import type { SeaLook } from '../sea';
import { nightLook } from './night-look';

export const SEA: SeaLook = { line: 0xffe4d0, star: 0xffd8d0, shallow: 0xd83858, mid: 0x7a0838, deep: 0x1c0320, pearl: [0xff9a60, 0xc0409a], haze: 0xc03a58, top: 0x0c0410, low: 0x2a1030, band: 0x6a1838, fog: 0x4a1038, dark: 0.085, stars: 0.3 };
/** From the front, from behind, from above; from beneath it is the sea. */
export const LIGHT = nightLook(0xffb8c8, 0xff6a8a, 0x6a3a6a, SEA.shallow);
export const C = { bark: 0x1a0816, barkLight: 0x4a1838, moss: 0x6a1a4a, nettle: 0xc8ff3a, nettleDark: 0x5a9a10, glass: [0xffc83a, 0x4ae8d8, 0xff6ab8, 0x6aa0ff, 0xa8f04a, 0xff7a3a], petal: 0xffd0e0 };
