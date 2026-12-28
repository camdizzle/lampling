/** Dear Night: air and nothing else. Petrol blue over a floor of pale lilac, far down. Everything is cool, only he is warm. docs/world3/sheet.md */
import type { SeaLook } from '../sea';
import { nightLook } from './night-look';

export const SEA: SeaLook = { line: 0xc8b4ee, star: 0xfff0d8, shallow: 0xb49cf0, mid: 0x6a58c4, deep: 0x2a2668, milk: 0.72, pearl: [0xdcb0e8, 0x78ccd4], haze: 0xa48ae0, top: 0x02202e, low: 0x086070, band: 0x58a8a8, fog: 0x4a8ca8 };
/** From the front, from behind, from above; from beneath it is the sea. */
export const LIGHT = nightLook(0xe0ecff, 0xd8c8ff, 0x5a98b0, SEA.shallow, { keyPower: [1.1, 2.4], hemiPower: [0.55, 1.1] });
export const C = { rock: 0x3a5a78, rockLight: 0x7a9ab8, rockDark: 0x1a2c48, paper: [0xf4fff8, 0xd8ccff, 0xb0f4dc], light: [0x7affd4, 0xb49aff, 0xb4e0ff], ink: 0x2a3a6a, moss: 0x4aa898 };
