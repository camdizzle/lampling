/** Small drawings of what his pocket can hold, in the strokes of the interface (ui.css). */
import type { Prize } from './level';
const draw = (body: string) => `<svg class="thing" viewBox="0 0 40 40" aria-hidden="true" focusable="false">${body}</svg>`, p = (d: string, fill: string, more = '') => `<path d="${d}" fill="${fill}"${more}/>`, thin = ' stroke-width="1.4"', bare = (d: string, w = 1.5) => `<path d="${d}" stroke-width="${w}"/>`;
const wings = (a: string, b: string) => p('M20 20C12 4 1 8 4 19c1 5 9 6 16 2C13 26 11 34 16 34c4 0 4-7 4-13Z', a) + p('M20 20C28 4 39 8 36 19c-1 5-9 6-16 2 7 5 9 13 4 13-4 0-4-7-4-13Z', a) + `<circle cx="11" cy="15" r="2.600" fill="${b}"${thin}/><circle cx="29" cy="15" r="2.600" fill="${b}"${thin}/>` + p('M18 15q2-3 4 0v14q-2 4-4 0Z', b) + bare('M19 13q-2-6-6-7M21 13q2-6 6-7');
export const ITEM_ART: Record<Prize, string> = {
  spark: draw(p('M20 2c3.500 4 5 6 5 8.500a5 5 0 0 1-10 0C15 8 16.500 6 20 2Z', '#ffc25a') + p('M15 15h10l10 17q-15 6-30 0Z', '#e2502f') + bare('M17 16l-5 17M20 16v19M23 16l5 17')),
  moth: draw(wings('#d9c4f2', '#8a6cc0')), stone: draw(wings('#a3a58c', '#6a6c58')),
  carp: draw(p('M4 20C10 9 22 9 29 18l8-7q-3 9 0 18l-8-7C22 31 10 31 4 20Z', '#35c0b0') + bare('M15 13q4 7 0 14M21 13.500q4 6.500 0 13') + '<circle cx="10" cy="18" r="1.800" fill="#17203f"/>'),
  tinker: draw(p('M8 27C8 14 13 8 20 8s12 6 12 19Z', '#7a89a6') + p('M3 27h34q0 6-5 6H8q-5 0-5-6Z', '#c98f3f') + '<circle cx="11" cy="30" r="1" fill="#17203f"/><circle cx="20" cy="30" r="1" fill="#17203f"/><circle cx="29" cy="30" r="1" fill="#17203f"/>'),
  bright: draw(p('M20 1l3.500 9 8-5-2 9.500 9.500 1.500-8 5.500 6 8-9.500-.5L26 38l-6-7-6 7-1.500-9.500L3 29l6-8-8-5.500 9.500-1.500L8.500 5l8 5Z', '#ffc25a', thin) + p('M20 11c4 4.500 5.500 7 5.500 10a5.500 5.500 0 0 1-11 0c0-3 1.500-5.500 5.500-10Z', '#fffbe6')),
  wind: draw(bare('M3 15h20c7 0 7-10 0-10-4 0-5 4-3 6M3 22h28c7 0 7 9 1 9-4 0-5-4-2-5.500M3 29h15c5 0 5 7 0 7', 5.5) + '<g style="stroke:#a8dcff">' + bare('M3 15h20c7 0 7-10 0-10-4 0-5 4-3 6M3 22h28c7 0 7 9 1 9-4 0-5-4-2-5.500M3 29h15c5 0 5 7 0 7', 2.4) + '</g>'),
  kite: draw(p('M24 2l12 12-22 15L11 9Z', '#ff7f5c') + p('M24 2l-6 24-4 3L11 9Z', '#fff0cf', thin) + bare('M14 29q-6 0-6 5t-5 4', 2)),
  lullaby: draw(p('M5 18h26v17H5Z', '#b0603f') + p('M3 13h30v6H3Z', '#d98a55') + bare('M31 27h5v-6', 2.4) + p('M18 11V3l7-2v3l-5 1.500V11Z', '#ffc25a', thin) + bare('M9 27h18', 2)),
};
