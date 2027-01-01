/** The pictures from the ends of levels, and the cards of the Lamplighter's Table, in the strokes of the interface (ui.css). */
import type { Face } from './cards';
import { ITEM_ART } from './item-art';
import type { Picture } from './sim-trove';
const draw = (body: string) => `<svg class="thing" viewBox="0 0 40 40" aria-hidden="true" focusable="false">${body}</svg>`, p = (d: string, fill: string, more = '') => `<path d="${d}" fill="${fill}"${more}/>`;
const mote = (x: number, y: number, k: number) => `<g transform="translate(${x} ${y}) scale(${k})">${p('M0-15C2-5 5-2 15 0 5 2 2 5 0 15-2 5-5 2-15 0-5-2-2-5 0-15Z', '#ffc25a')}<circle r="4" fill="#fffbe6"/></g>`;
export const PICTURE_ART: Record<Picture, string> = { mote: draw(mote(20, 20, 1.1)), moth: ITEM_ART.moth, star: draw(p('M20 2l5.400 11.800 12.800 1.500-9.500 8.800 2.600 12.700L20 30.400 8.700 36.800l2.600-12.700-9.500-8.800 12.800-1.500Z', '#ff8a5c') + p('M20 11l2.800 6 6.500.8-4.800 4.500 1.300 6.500L20 25.500l-5.800 3.300 1.300-6.500-4.800-4.500 6.500-.8Z', '#ffe6a0', ' stroke-width="1.4"')) };
export const CARD_ART: Record<Face, string> = { s: ITEM_ART.spark, m: ITEM_ART.moth, b: ITEM_ART.bright,
  w: draw(p('M8 8h24v5H8zM8 27h24v5H8z', '#c98f5f') + p('M11 13h18v14H11z', '#8fe0a0') + '<path d="M11 17l18 3M11 21l18 3" stroke-width="1.4"/>' + p('M20 1c2 2.500 3 4 3 5.500a3 3 0 0 1-6 0C17 5 18 3.500 20 1Z', '#ffc25a', ' stroke-width="1.4"')),
  t: draw(mote(20, 12, 0.66) + '<text x="20" y="36" text-anchor="middle">10</text>'), y: draw(mote(13, 12, 0.6) + mote(27, 12, 0.6) + '<text x="20" y="36" text-anchor="middle">20</text>') };
export const CARD_BACK = draw('<path d="M20 5l11 15-11 15L9 20Z" fill="#e0a850"/><path d="M20 12c3 4 4.500 6 4.500 8.500a4.500 4.500 0 0 1-9 0C15.500 18 17 16 20 12Z" fill="#fff0cf" stroke-width="1.4"/>');
