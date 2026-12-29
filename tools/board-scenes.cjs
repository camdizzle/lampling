// Every scene of a board, cut short at every second of it: afterwards the board must stand exactly as if the scene had been seen to its end. Then an old player's long way: places lit from afar first, the rest on foot, and the ending when he comes to the last one.
// node tools/board-scenes.cjs [board: two, one] [one stop's scenes only]        PORT, and QUERY (such as '&plain') as in board.cjs
const { chromium } = require('playwright'), port = process.env.PORT || 5291, [id = 'two', only] = process.argv.slice(2);
/** [a moment of the preview, where he then walks to, whether he lights it (2: from afar) or rings for the sea there (3)]: walking there may already be a scene. */
const SCENES = { two: [['new', '1'], ['new', '1', 1], ['first', '2', 1], ['door', 'N', 1], ['carpet', 'A', 1], ['carpet', '3', 1], ['three', 'H'], ['three', 'H', 1], ['bed', '1'], ['corner', 'C', 1], ['fork', '4', 1], ['garden', '5', 1], ['mouth', 'R', 1], ['rope', 'K', 1], ['last', 'K', 1], ['left', '5', 1], ['isles', 'H', 2], ['asleep', '1', 1]],
  three: [['new', '1', 1], ['first', '2', 1], ['beds', '3', 1], ['aground', 'D', 1], ['fork', '', 3], ['low', '', 3], ['low', '4', 1], ['over', '5', 1], ['letters', '7', 1], ['halfway', '8', 1], ['deep', 'M', 1], ['deep', '9', 1], ['trail', 'K', 1], ['last', 'K', 1], ['left', '8', 1], ['left', '', 3], ['done', 'start', 3]],
  four: [['new', '1', 1], ['halfway', '5', 1], ['last', 'K', 1]],
  eight: [['new', 'T', 1], ['halfway', '1', 1], ['last', 'K', 1]],
  seven: [['new', '1', 1], ['new', '2', 1], ['halfway', 'W', 1], ['last', 'K', 1]],
  six: [['new', '1', 1], ['halfway', '7', 1], ['last', 'K', 1]],
  five: [['new', '1', 1], ['halfway', '6', 1], ['last', 'K', 1]],
  one: [['new', '1', 1], ['halfway', '5', 1], ['last', '', 1]] };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: 640, height: 360 } }), wrong = []; p.on('pageerror', e => wrong.push(e.message)); p.on('console', m => m.type() === 'error' && !/ERR_|Failed to load/.test(m.text()) && wrong.push(m.text().slice(0, 300)));
  p.setDefaultTimeout(240000); await p.goto(`http://localhost:${port}/preview/board.html?still&clean&board=${id}&state=new${process.env.QUERY || ''}`); await p.waitForFunction(() => window.bd, null, { timeout: 240000 });
  for (const [state, stop, light] of SCENES[id] ?? [['new', '1', 1]]) { if (only && stop !== only) continue;
    const r = await p.evaluate(([state, stop, light]) => {
      const { board, ground: G } = bd, go = s => { for (let i = 0, n = Math.round(s * 30); i < n; i++) bd.tick(1 / 30, false); };
      /** Up to the first moment of the scene. */
      const begin = () => { bd.show(state); board.hurry = false; go(2); let n = 0; const had = bd.p.marks.size; if (light === 2) { while (board.afar !== stop && n++ < 9) { bd.press('left'); go(0.2); } bd.enter(); return board.showing; }
        if (stop && board.spot !== stop) { board.walkTo(stop); while ((board.walking || board.spot !== stop) && n++ < 900) go(1 / 30); } if (!light) { n = 0; while (!board.showing && n++ < 60) go(1 / 30); return board.showing || bd.p.marks.size > had; } while (board.showing && n++ < 2000) go(1 / 30); go(1); n = 0; while (board.showing && n++ < 2000) go(1 / 30); const at = board.spot; if (light === 3) { bd.ring(); go(1 / 30); return board.showing; } bd.enter(); go(1 / 30); return at === (stop || at) && (board.showing || bd.p.done.has(at)); };
      const look = () => { go(5); return { S: [...G.B.uS.value], marks: [...bd.p.marks].sort().join(), gates: [...bd.p.gates].sort().join(), done: [...bd.p.done].sort().join(), sea: bd.p.sea, day: board.day, spot: board.spot }; };
      if (!begin()) return { none: true, at: board.spot }; let long = 0; while (board.showing && long < 60) { go(0.1); long += 0.1; } const end = look(), bad = []; if (long >= 60) bad.push('never ends');
      let cuts = 0; for (let t = 0.02; t < long; t += 1) { begin(); go(t); let n = 0; while (board.showing && n++ < 4) { board.skip(); go(1 / 30); } const cut = look(); cuts++; for (const k of ['marks', 'gates', 'done', 'spot', 'sea']) if (cut[k] !== end[k]) bad.push(`cut at ${t.toFixed(0)} s: ${k} ${cut[k]} instead of ${end[k]}`); if (Math.abs(cut.day - end.day) > 0.01) bad.push(`cut at ${t.toFixed(0)} s: day ${cut.day} instead of ${end.day}`); const off = cut.S.map((v, i) => [i, v, end.S[i]]).filter(([, v, w]) => Math.abs(v - w) > 0.02); if (off.length) bad.push(`cut at ${t.toFixed(0)} s: slots ${off.slice(0, 6).map(([i, v, w]) => `${i} ${v.toFixed(2)} not ${w.toFixed(2)}`).join(', ')}`); }
      return { long, cuts, marks: end.marks, bad };
    }, [state, stop, light]);
    const name = `${state}, ${stop || 'where he stands'}${light === 2 ? ' from afar' : light === 3 ? ', ringing' : light ? '' : ' (coming there)'}`; if (r.none) { wrong.push(`${name}: no scene, he is at ${r.at}`); continue; } r.bad.forEach(s => wrong.push(`${name}: ${s}`)); console.log(name.padEnd(28), r.long.toFixed(1).padStart(5), 's,', String(r.cuts).padStart(2), 'cuts', r.bad.length ? 'WRONG' : 'the same', r.marks);
  }
  if (id === 'two' && !only) { const r = await p.evaluate(() => { const { board, web } = bd, bad = [], go = s => { for (let i = 0, n = Math.round(s * 30); i < n; i++) bd.tick(1 / 30, false); }, rest = () => { let n = 0; go(1); while ((board.showing || board.walking) && n++ < 400) go(0.2); go(1); n = 0; while (board.showing && n++ < 400) go(0.2); };
      bd.show('asleep'); go(2); if (board.day !== 0) bad.push('it is day before he has walked anywhere'); for (const k of web.played) { if (bd.p.done.has(k)) continue; board.walkTo(k); rest(); if (board.spot !== k) { bad.push(`cannot reach ${k}, stands at ${board.spot}`); break; } bd.enter(); rest(); }
      const before = [...bd.p.marks]; if (before.includes('over') || board.day) bad.push('the ending came before he stood under the legs'); board.walkTo('K'); let s = 0; while (!board.showing && s < 60) { go(0.1); s += 0.1; } if (!board.showing) bad.push('no ending when he comes to the last place'); rest(); if (!bd.p.marks.has('over')) bad.push('the end is not kept'); if (board.day !== 1) bad.push(`day is ${board.day} at the end`); return bad; });
    r.forEach(s => wrong.push(`the long way: ${s}`)); console.log('the long way of an old player', r.length ? 'WRONG' : 'as it should be'); }
  await b.close(); wrong.forEach(s => console.log('WRONG', s)); process.exit(wrong.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
