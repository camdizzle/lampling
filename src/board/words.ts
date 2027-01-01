/** The board's words: where he is, which ways lead on, and the way to the worlds beside this one. ui.ts puts them into the map. Whatever only one world says is in its `BoardText` (boards/<world>/words.ts). */
import './board.css';
import type { Choice, KitView, SaveData } from '../contracts';
import { ITEMS } from '../kit';
import { LANDS } from '../boards';
import { webOf } from '../boards/webs';
import { HOUSES } from '../houses';
import { levels, worldOf, type HouseKind } from '../level';
import { before, hooks, lineOpen, progressOf, spotOf, worldOpen } from '../save';
import { played, type Dir, type Node, type Progress, type Web } from './web';

const ARROW: Record<Dir, string> = { up: '\u2191', right: '\u2192', down: '\u2193', left: '\u2190' }, SIDE: Record<Dir, string> = { up: 'up', right: 'right', down: 'down', left: 'left' };
const clock = (s: number) => { const d = Math.floor(s * 10 + 1e-6), m = Math.floor(d / 600), r = d % 600; return `${m}:${String(Math.floor(r / 10)).padStart(2, '0')}.${r % 10}`; };
const levelOf = (n: Node) => levels.find(l => l.id === n.level), title = (n: Node) => levelOf(n)?.name ?? n.name;
/** The name of a place on a world's board, with its number if it has one. */
export const label = (w: number, id: string) => LANDS[w].text.squares[id] ?? `${/\d/.test(id) ? id + ' ' : ''}${title(webOf(w)!.node(id))}`;

/** A stop he cannot go to, why, and what stands over it if not the stop's name. */
export interface Refused { to: string; why: string; head?: string }
/** `afar`: the place without a road that he looks at (`WebData.islands`). `marks`: what has just happened where he stands. */
export interface Now { afar?: string; marks?: string[] }
export interface BoardWords {
  el: HTMLElement; /** `refused`: a stop he cannot go to, and why; said for a few seconds. */ show(d: SaveData, refused?: Refused, now?: Now): void; /** A heading and a line in place of the card, for a few seconds. */ say(head: string, why: string): void; /** He wants up on the lamplighter's line. */ hang(): void;
  /** Pixels the board keeps free: left, top, right, bottom. */ room(): [number, number, number, number]; /** something can be started where he stands */ readonly open: boolean; /** the way to the next world is open */ readonly beyond: boolean;
}
/** What the main program does when he rings for the sea on a board that has one (`WebData.tide`). */
export interface Bell { ring(): void }
export interface BoardAsks extends Bell { move(d: Dir): void; enter(): void; /** to the next world, or back to the one before */ cross(by: 1 | -1): void; /** the world's closing scene once more */ watch(): void; /** all of the board, or near him; without `flip` it only says which */ whole(flip: boolean): boolean; /** up on the lamplighter's line, if he has a hook */ hang(): void; /** what he changes at a house */ choose(what: Choice): void; /** his things, where the page has any (not on the preview) */ kit?(): KitView; /** opens his pocket */ bag?(): void }
/** A small brass bell on its bracket. */
const BELL = '<svg viewBox="0 0 28 30" aria-hidden="true" focusable="false"><path class="arm" d="M4 3h13M14 3v4"/><g class="cup"><circle class="tongue" cx="14" cy="24.5" r="3"/><path class="brass" d="M14 6c6 0 6.6 6 7 10 .2 2.6 1.6 4 3.5 5.5 .6.6.2 1.5-.7 1.5H4.200c-.9 0-1.3-.9-.7-1.5C5.4 20 6.8 18.6 7 16c.4-4 1-10 7-10Z"/><path class="shine" d="M10.5 10.5c-.8 1.8-.9 4-1.1 6"/></g></svg>';
/** His pocket, with a button. */
const POCKET = '<svg viewBox="0 0 26 26" aria-hidden="true" focusable="false"><path d="M4 6h18v9c0 5-4 8-9 8s-9-3-9-8Z"/><path d="M4 11q9 5 18 0"/><circle cx="13" cy="16.500" r="1.600"/></svg>';
/** A lamplighter's hook. */
const HOOK = '<svg viewBox="0 0 18 28" aria-hidden="true" focusable="false"><circle cx="6" cy="4.5" r="3"/><path d="M6 7.5v9.5a5 5 0 0 0 10 0v-1.5"/></svg>';
/** `art`: the game's small drawings. `keeps`: this page can remember. `pretend`: the preview, where unmade places can be lit too. */
export function createBoardWords(h: BoardAsks, art: { mote: string; relic: string }, keeps: boolean, pretend = false): BoardWords {
  const el = document.createElement('div'); el.className = 'bd'; el.innerHTML = `
    <header><p class="world"></p><p class="ropes" role="status"></p><button type="button" class="beyond"><span></span></button><button type="button" class="back" hidden><span></span></button><button type="button" class="hang" hidden title="H">${HOOK}<span>Hang up</span></button><button type="button" class="bag" hidden title="B">${POCKET}<span></span></button><p class="keep"></p></header><button type="button" class="whole"></button>
    <section class="bd-card" aria-label="This place"><i class="rod"></i><div class="about" role="status"><h2></h2><p class="line"></p><p class="note"></p><p class="roads"></p></div><div class="ways"></div><button type="button" class="go"></button><button type="button" class="bell" hidden>${BELL}<span></span></button><i class="rod low"></i></section>`;
  const $ = <E extends HTMLElement>(s: string) => el.querySelector<E>(s)!, card = $('.bd-card'), go = $<HTMLButtonElement>('.go'), waysEl = $('.ways'), note = $('.note'), line = $('.line'), name = $('.about h2'), whole = $<HTMLButtonElement>('.whole'), beyond = $<HTMLButtonElement>('.beyond'), back = $<HTMLButtonElement>('.back'), hang = $<HTMLButtonElement>('.hang'), bell = $<HTMLButtonElement>('.bell'), bag = $<HTMLButtonElement>('.bag'); bag.onclick = () => h.bag?.();
  let timer = 0, startable = false, onward = false, w = 0, last: SaveData | null = null, since: Now = {}, was = '';
  const button = (text: string, act: () => void, cls = '') => { const b = document.createElement('button'); b.type = 'button'; b.textContent = text; b.className = cls; b.onclick = act; return b; };
  bell.onclick = () => h.ring(); go.onclick = () => h.enter(); whole.onclick = () => { h.whole(true); }; whole.title = 'V';
  /** The button says what a press would show; `tall`: one page of the board, else near him. */
  const wholeSays = (tall: boolean) => { const on = h.whole(false), says = on ? (tall ? text().part ?? 'One bank' : 'Come closer') : tall ? 'Whole board' : 'Whole map'; if (whole.textContent === says) return; whole.textContent = says; whole.classList.toggle('wide', !tall); };
  beyond.onclick = () => { if (onward) h.cross(1); else say(`The way to World ${w + 2}`, text().beyond); }; back.onclick = () => h.cross(-1); const hangUp = () => { if (!last || !hooks(last)) return; if (lineOpen(w)) h.hang(); else say('The line is dark here', `From World ${w + 1} it only runs on to worlds nobody has lit yet. Your hook keeps. In World 1 the line is lit.`); }; hang.onclick = hangUp;
  const text = () => LANDS[w].text, web = (): Web => webOf(w)!;
  /** A very long name is written smaller, so that it takes no more room than others. */
  const call = (what: string) => { name.textContent = what; card.classList.toggle('wordy', what.length > 30); };
  function say(head: string, why: string) { clearTimeout(timer); card.classList.add('shut'); card.classList.remove('no'); void card.offsetWidth; card.classList.add('no'); call(head); line.textContent = why; note.replaceChildren(); timer = window.setTimeout(() => last && show(last, undefined, since), 4000); }

  function lineFor(n: Node, won: boolean, p: Progress) {
    const aside = text().aside?.(p, n.id); if (aside) return aside; if (n.kind === 'square') return text().crossing?.[n.id] ?? '';
    if (won) return HOUSES[n.house as HouseKind]?.line?.() ?? text().after[n.id] ?? '';
    return (text().own ? '' : levelOf(n)?.line) || n.line;
  }
  /** Somebody is in; or, after a visit, what he has from there and whether he has it with him. */
  function houseNote(d: SaveData, n: Node, won: boolean): (string | HTMLElement)[] {
    if (!won) return ['The door is open. Somebody is in.'];
    const pick = (what: Choice, text: string) => { const b = button(text, () => { h.choose(what); waysEl.parentElement!.querySelector<HTMLElement>('.choice')?.focus({ preventScroll: true }); }, 'choice'); return b; };
    const house = HOUSES[n.house as HouseKind], c = house.choice?.(d), note = house.note?.(d); return [...(c ? [pick(c.what, c.text)] : []), ...(note ? [note] : [])];
  }
  /** Best time, motes and Old Flames, or why there are none. */
  function noteFor(d: SaveData, p: Progress, n: Node, won: boolean, afar: boolean): (string | HTMLElement)[] {
    if (n.kind === 'square' || n.kind === 'start') return [];
    if (n.kind === 'house') return houseNote(d, n, won);
    const l = levelOf(n), r = n.level ? d.records[n.level] : undefined, out: (string | HTMLElement)[] = [...(afar && won ? [Object.assign(document.createElement('span'), { textContent: 'You have been here before' })] : []), won ? (r && r.time > 0 ? `Best ${clock(r.time)}` : 'Lit') : web().passed(p, n.id) ? text().left ?? 'You walked past. It is still dark.' : afar ? (r ? 'You have been here before' : 'You may go in. The road comes later.') : 'Not lit yet']; if (!l || (!won && !r)) return out;
    const put = (cls: string, html: string, says: string) => { const s = document.createElement('span'); s.className = cls; s.innerHTML = html; s.setAttribute('role', 'img'); s.setAttribute('aria-label', says); out.push(s); };
    if (l.motes.length && r!.motes) put('motes', `${art.mote}<b>${r!.motes}/${l.motes.length}</b>`, `Motes: ${r!.motes} of ${l.motes.length}`);
    if (l.relics.length) { const got = l.relics.map((_, i) => !!r!.relics[i]); put('flames', art.relic.repeat(got.length), `Old Flames: ${got.filter(Boolean).length} of ${got.length}`); out[out.length - 1] instanceof HTMLElement && (out[out.length - 1] as HTMLElement).querySelectorAll('.relic').forEach((e, i) => e.classList.toggle('out', !got[i])); }
    return out;
  }
  function show(d: SaveData, refused?: Refused, now: Now = {}) {
    last = d; since = now; w = worldOf(d.at); const { node, reached, ways, roadOpen, roads, islandsOf } = web(), id = now.afar || spotOf(d, w), n = node(id), p = progressOf(d, w); if (pretend) p.lenient = false; const seen = reached(p), rings = web().bell(p, id), isles = islandsOf(p, seen), afar = isles.includes(id), said = (now.marks ?? []).map(k => text().marks?.[k]).find(s => !!s), won = p.done.has(id), square = n.kind === 'square', exit = web().onward, next = !!webOf(w + 1); onward = next && worldOpen(d, w + 1); const prev = before(d, w) + 1;
    $('.world').textContent = `World ${w + 1}`;
    if (refused) { say(refused.head ?? (node(refused.to).kind === 'square' || node(refused.to).kind === 'start' ? 'Not this way yet' : title(node(refused.to))), refused.why); return; }
    clearTimeout(timer); card.classList.remove('shut', 'no'); card.classList.toggle('fork', square);
    const open = ways(id).filter(e => roadOpen(p, roads[e.road], seen) && !web().hushed(p, e.road)), /* the way on is new to him: that is what this place speaks of */ fresh = id === exit?.stop && onward && !d.boards?.[webOf(w + 1)!.id] ? text().onward : undefined, ahead = open.filter(e => played(node(e.to)) && !p.done.has(e.to));
    call(square && ahead.length < 2 ? 'Where to?' : n.kind === 'castle' && won ? n.name : title(n)); line.textContent = said ?? fresh ?? lineFor(n, won, p); card.classList.toggle('said', !!said); note.replaceChildren(...noteFor(d, p, n, won, afar));
    $('.roads').textContent = `${text().heard?.(p) ?? ''} ${afar ? `No road leads here yet. ${isles.length > 1 ? 'Left goes on to the next place you know.' : ''}` : ''}`.trim() + (afar ? '' : ` Roads from here: ${[...open.map(e => `${SIDE[e.dir]} to ${label(w, e.to)}`), ...(id === exit?.stop && onward ? [`${SIDE[exit.dir]} to World ${w + 2}`] : []), ...(id === web().back?.stop && w ? [`${SIDE[web().back!.dir]} to World ${prev}`] : [])].join(', ')}.${id === 'start' && isles.length ? ' Left looks at the places you know.' : ''}`).trimStart();
    // On a clear square each open way is a button; what is still to be lit comes first, then a house he has not been to.
    const rank = (k: string) => (p.done.has(k) ? 3 : played(node(k)) ? 0 : node(k).kind === 'house' ? 1 : 2);
    waysEl.replaceChildren(...(square ? open.slice().sort((a, b) => rank(a.to) - rank(b.to)).map(e => button(`${ARROW[e.dir]} ${label(w, e.to)}`, () => h.move(e.dir), p.done.has(e.to) ? 'lit' : '')) : [
      ...(id === exit?.stop && onward ? [button(`${ARROW[exit.dir]} On to World ${w + 2}`, () => h.cross(1))] : []), ...(id === web().back?.stop && w ? [button(`${ARROW[web().back!.dir]} Back to World ${prev}`, () => h.cross(-1))] : []), ...(id === 'start' && isles.length ? [button(`${ARROW.left} Where you have been`, () => h.move('left'))] : []), ...(n.kind === 'castle' && won && LANDS[w].ending ? [button('Watch the ending again', h.watch)] : [])]));
    const kit = h.kit?.(), foe = kit?.foe; bag.hidden = !kit; if (kit) { const n = kit.items.reduce((a, i) => a + i.n, 0); bag.lastElementChild!.textContent = `${kit.two ? (kit.turn ? 'Second: ' : 'First: ') : ''}Pocket${n ? ` \u00d7${n}` : ''}`; if (kit.tables) bag.lastElementChild!.textContent += ', cards'; bag.classList.toggle('cards', !!kit.tables); bag.classList.toggle('second', kit.turn === 1); bag.setAttribute('aria-label', `Pocket, ${n} ${n === 1 ? 'thing' : 'things'} in it. ${kit.wicks} wicks left${kit.two ? `. The ${kit.turn ? 'second' : 'first'} lantern's turn` : ''}`); }
    if (foe && kit?.gift) { const pale = kit.gift === 'pale'; call(pale ? 'The Pale House' : 'The Mote Barge'); line.textContent = pale ? 'It was not here before. It only comes to whoever leaves no mote behind.' : 'It has come down for you, its hold full of motes. Two snuffers stand in it.'; note.replaceChildren(); waysEl.replaceChildren(); }
    else if (foe) { call('Somebody on the road'); line.textContent = `A road snuffer stands here. It guards something: ${ITEMS[foe].name}.`; note.replaceChildren(); waysEl.replaceChildren(); }
    startable = !!foe || !square && n.kind !== 'start' && (pretend ? !won : !!levelOf(n) || n.kind === 'house'); go.hidden = !startable; go.textContent = foe ? (kit?.gift ? 'Go in' : 'Face it') : pretend ? 'Light it' : (won ? text().again?.[id] : undefined) ?? text().go?.[id] ?? (n.kind === 'house' ? 'Go in' : 'Play'); card.classList.toggle('wide', go.hidden && !waysEl.childElementCount);
    bell.hidden = rings === 'none'; bell.lastElementChild!.textContent = web().tide?.ring ?? ''; bell.classList.toggle('call', rings === 'here' && !p.marks?.has('rung')); bell.classList.toggle('mute', rings === 'out'); 
    $('.ropes').textContent = text().tally(web().played.filter(k => k !== web().last && !p.done.has(k)).length, p.done.has(web().last), p);
    card.classList.toggle('long', square && [...waysEl.children].some(b => b.textContent!.length > 28)); el.classList.toggle('tides', !!web().tide); card.classList.toggle('pair', !square && go.hidden && waysEl.childElementCount > 1); card.classList.toggle('two', !square && !go.hidden && !!waysEl.childElementCount); card.classList.toggle('trio', !square && !go.hidden && waysEl.childElementCount > 1); card.classList.toggle('last', n.kind === 'castle' && won && go.hidden && waysEl.childElementCount === 1); beyond.hidden = !next; beyond.setAttribute('aria-disabled', String(!onward)); beyond.firstElementChild!.textContent = onward ? `On to World ${w + 2}` : `World ${w + 2}`; beyond.setAttribute('aria-label', onward ? `On to World ${w + 2}${LANDS[w + 1]?.name ? `, ${LANDS[w + 1].name}` : ''}` : `World ${w + 2}, still shut`); beyond.classList.toggle('fresh', onward && !levels.some((l, i) => worldOf(i) > w && d.records[l.id]));
    back.hidden = !w; back.firstElementChild!.textContent = `World ${prev}`; back.setAttribute('aria-label', `Back to World ${prev}`); const left = hooks(d); hang.hidden = !left; hang.lastElementChild!.textContent = left > 1 ? `Hang up \u00d7${left}` : 'Hang up'; hang.setAttribute('aria-label', `Hang up by a hook, where the worlds hang. You have ${left}, and each holds once`);
    $('.keep').textContent = keeps ? '' : 'This page cannot remember your lamps. They last until you close it.'; if (was && was !== id) { card.classList.remove('come'); void card.offsetWidth; card.classList.add('come'); } was = id;
  }
  return {
    el, show, say, hang: hangUp, get open() { return startable; }, get beyond() { return onward; },
    room() {
      const wide = innerWidth, high = innerHeight, tall = wide / high < 0.62, sea = !!web().tide; wholeSays(tall); if (tall) return [8, 112, 0, sea ? 184 : 132]; if (high < 460) return [4, 4, Math.max(8, Math.min(196, wide - 470)), 2];
      return [22, wide / high < 1.68 || text().strip ? ((sea ? 124 : 112) + (matchMedia('(pointer: coarse)').matches ? 28 : 0)) * (high < 661 ? 0.78 : sea && high >= 1300 && wide >= 2300 ? 1.85 : sea && high >= 1000 && wide >= 1700 ? 1.4 : high >= 860 && wide >= 1400 ? 1.2 : 1) : 8, 22, 20];
    },
  };
}
