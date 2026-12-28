// Looks at any board as a machine: nothing hides a square or a stop, every road can be walked, every stop lies in the free part of the window and can be tapped, its words fit, and the whole story can be played to its end.
// A dev server must run: npx vite --port 5291
// node tools/board-check.cjs [board, by the id of its web] [sizes, such as 1280x720,390x844]        PORT and FONTS (a folder with kavoon.ttf and salsa.ttf) as in board.cjs
const { chromium } = require('playwright'), fs = require('fs'), port = process.env.PORT || 5291, FONTS = process.env.FONTS;
const [id = 'one', sizes = `1280x720,1024x768,844x390,390x844${id === 'three' ? ',1920x1080' : ''}`] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const wrong = [];
  for (const size of sizes.split(',')) {
    const [w, h] = size.split('x').map(Number), p = await b.newPage({ viewport: { width: w, height: h } }), bad = s => wrong.push(`${size}: ${s}`);
    p.on('pageerror', e => bad(e.message)); p.on('console', m => m.type() === 'error' && !/ERR_|Failed to load/.test(m.text()) && bad(m.text().slice(0, 400)));
    if (FONTS) await p.route('**/fonts.googleapis.com/**', r => r.fulfill({ contentType: 'text/css', body: ['Kavoon', 'Salsa'].map(f => `@font-face{font-family:${f};src:url(data:font/ttf;base64,${fs.readFileSync(`${FONTS}/${f.toLowerCase()}.ttf`).toString('base64')})}`).join('') }));
    await p.goto(`http://localhost:${port}/preview/board.html?still&clean&state=done&board=${id}${process.env.QUERY || ''}`); await p.waitForFunction(() => window.bd, null, { timeout: 90000 }); await p.evaluate(() => document.fonts.ready.then(() => document.fonts.load('40px Kavoon')));
    const r = await p.evaluate(async wide => {
      const { web, ground: G, board, stage } = bd, bad = [], go = s => { for (let i = 0, n = Math.round(s * 30); i < n; i++) bd.tick(1 / 30, false); }, V = stage.camera.position.constructor, Ray = (await import('/node_modules/three/build/three.module.js').catch(() => null))?.Raycaster;
      const reset = name => { bd.show(name); go(1.5); };
      /** Rings for the sea, once he has the bell. */
      const turn = () => { if (!web.tide || web.bell(bd.p, board.spot) !== 'here') return false; bd.ring(); let n = 0; do go(0.2); while (board.showing && n++ < 100); return true; };
      /** Walks there, and where only the sea is in the way he rings for it first. */
      const come = (at, s) => { for (let k = 0; k < 6 && board.spot !== at; k++) { const a = board.walkTo(at); if (web.tide) { let n = 0; do go(0.2); while ((board.walking || board.showing) && n++ < 150); if (a.kind !== 'walk' && !turn()) return; } else { go(s); return; } } };
      const see = v => { const q = v.clone().project(stage.camera); return [(q.x + 1) / 2 * innerWidth, (1 - q.y) / 2 * innerHeight]; }, spot = n => new V(G.X(n.x), G.base(n.y) + 0.15, G.Z(n.y));
      // 1. every stop: seen, tapped, and said
      reset('done'); const ways = [];
      // On a window that is not tall the eye goes along with him: there every stop is looked at twice, with all of the board in the picture and from near.
      const near = innerWidth / innerHeight >= 0.62; for (const all of near ? [true, false] : [false]) { board.whole = all; go(1.5); for (const n of web.nodes) {
        const at = n.id; if (board.spot !== at) { board.hurry = true; come(at, 12); } if (board.spot !== at) { bad.push(`cannot walk to ${at}`); continue; } go(1);
        const [x, y] = see(spot(n)), [l, t, rr, bb] = bd.room(); if (x < l || y < t || x > innerWidth - rr || y > innerHeight - bb) bad.push(`${at} lies outside the free part of the window`);
        const hit = board.pick(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2, stage.camera, 48); if (hit?.stop !== at) bad.push(`a tap on ${at} means ${JSON.stringify(hit)}`);
        for (const e of document.querySelectorAll('.bd-card h2, .bd-card .line, .bd-card button, .bd header p')) { const o = e.getBoundingClientRect(); if (!o.width) continue; const css = getComputedStyle(e); if (o.width <= 2) continue; /* only for a reader's ears */ if (e.scrollWidth > e.clientWidth + 1 && css.display !== 'inline' && css.textOverflow !== 'ellipsis') bad.push(`at ${at} the words "${e.textContent}" are cut off`); if (o.left < 0 || o.right > innerWidth + 1 || o.top < 0 || o.bottom > innerHeight + 1) bad.push(`at ${at} the words "${e.textContent}" leave the window`); }
        for (const e of document.querySelectorAll('.bd-card, .bd header p, .bd header button, .bd .whole')) { const o = e.getBoundingClientRect(); if (o.width) for (const m of near && !all ? [n] : web.nodes) for (const [up, what] of m.id === at ? [[0, 'where he stands'], [0.75, 'his head']] : [[0, m.id]]) { const v = spot(m); v.y += up; const [a, b] = see(v); if (a > o.left + 2 && a < o.right - 2 && b > o.top + 2 && b < o.bottom - 2) bad.push(`with him at ${at}, "${(e.textContent || '').trim().slice(0, 24)}" lies over ${what}`); } }
        if (near && !all) for (const o of web.ways(at)) { const [c, r] = web.roads[o.road].via.length ? (web.roads[o.road].a === at ? web.roads[o.road].via[0] : web.roads[o.road].via.at(-1)) : [n.x, n.y], [a, b] = see(new V(G.X(c), G.base(r) + 0.15, G.Z(r))); if (a < 0 || b < 0 || a > innerWidth || b > innerHeight) bad.push(`from near, the road ${o.dir} of ${at} begins outside the window`); }
        if (!all) for (const o of web.ways(at)) ways.push([at, o.dir, o.to, web.roads[o.road]]);
      } }
      // 2. every road, both ways, by its key
      for (const [from, dir, to, road] of ways) { come(from, 10); const sea = web.gates[road.gate]?.sea; if (sea !== undefined && bd.p.sea !== sea) { const no = board.move(dir); go(0.5); if (no.kind !== 'shut' || !no.why) bad.push(`${from} ${dir} should be shut while the sea is ${sea ? 'low' : 'high'}, but ${JSON.stringify(no)}`); turn(); } const a = board.move(dir); go(5 + (road.takes ?? 0)); if (a.kind !== 'walk' || board.spot !== to) bad.push(`${from} ${dir} should lead to ${to}, but ${JSON.stringify(a)}, now at ${board.spot}`); }
      // 3. nothing solid between the eye and a square: five points on each, before the first lamp and after the last. On a tall window each page is looked at from the stop nearest to the square.
      let cells = 0; if (Ray) for (const state of ['new', 'done']) {
        reset(state); const ray = new Ray(), solid = []; board.group.traverseVisible(o => { if (o.isMesh && !o.material.transparent && !o.geometry.isInstancedBufferGeometry && o.material.isMeshStandardMaterial) solid.push(o); }); board.whole = true; go(1.2); board.group.updateMatrixWorld(true); const hero = [...solid].filter(o => { let q = o; while (q.parent !== board.group) q = q.parent; return q.isGroup && !q.name && Math.hypot(q.position.x - spot(web.node(board.spot)).x, q.position.z - spot(web.node(board.spot)).z) < 0.6; });
        const all = new Map(); for (const n of web.nodes) all.set(`${n.id}`, [n.x, n.y]); for (const r of web.roads) if (!(web.id === 'four' && !web.roadOpen(bd.p, r)) /* overgrown on purpose */ && (!r.bare || (web.tide && state === 'done'))) r.via.forEach((c, i) => all.set(`${r.a}-${r.b}, square ${i + 1}`, c));
        for (const [name, [c, r]] of all) { cells++; let gone = 0; for (const [dx, dz] of [[0, 0], [-0.24, 0], [0.24, 0], [0, -0.2], [0, 0.2]]) { const to = new V(G.X(c + dx), G.base(r + dz) + 0.06, G.Z(r + dz)), eye = stage.camera.position, d = to.clone().sub(eye), far = d.length(); ray.set(eye, d.normalize()); ray.far = far - 0.12; if (ray.intersectObjects(solid.filter(o => !hero.includes(o)), false).some(h => !h.object.material.alphaTest || h.distance < far - 3)) gone++; } if (gone > 1) bad.push(`${name} is hidden at ${gone} of 5 points (${state})`); }
        board.whole = false; go(1);
      }
      // 4. the whole story, by the rules alone: each lamp in its order, then its scene to the end
      let last = 0; if (wide) {
        reset('new'); board.hurry = false; for (const at of web.played) { come(at, 14); if (board.spot !== at) { bad.push(`the way to ${at} is not open when the places before it are lit`); break; } bd.enter(); for (let k = 0; k < 100 && !bd.p.done.has(at); k++) go(0.1); /* a scene on his way in comes first */ if (!bd.p.done.has(at)) bad.push(`${at} does not light`); let s = 0; while (board.showing && s < 30) { go(0.1); s += 0.1; } if (s >= 30) bad.push(`the scene of ${at} never ends`); last = s; }
        if (board.day !== 1) bad.push(`it is not day at the end: ${board.day}`);
      }
      reset('done'); const R = stage.renderer; R.info.autoReset = false; R.info.reset(); bd.tick(1 / 60, true); return { bad, cells, ray: !!Ray, last: +last.toFixed(1), triangles: R.info.render.triangles, calls: R.info.render.calls, built: Math.round(bd.built), slots: G.size };
    }, w > 1200);
    r.bad.forEach(bad); if (!r.ray) bad('three was not found, so hidden squares were not looked for'); console.log(id, size, JSON.stringify({ ...r, bad: r.bad.length })); await p.close();
  }
  await b.close(); wrong.forEach(s => console.log('WRONG', s)); if (wrong.length) process.exitCode = 1; else console.log('board', id, 'is sound');
})().catch(e => { console.error(e); process.exit(1); });
