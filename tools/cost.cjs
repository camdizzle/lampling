// What a place's pictures cost, all along its recorded run in the real game: draw calls and triangles of the whole frame, shadows and light included.
// node tools/cost.cjs <port of a development build> <id,id,...> [WxH,WxH] [many]     With `many`: what the dearest picture is made of, the so many dearest things (BY=calls: the one with the most calls).
// The run is played as fast as it goes and one picture in every `STEP` steps is drawn and counted. It stops just before the bell, which leads to the board.
const { chromium } = require('playwright'), STEP = Number(process.env.STEP) || 60, LIMIT = { calls: 130, tris: 350000 };
(async () => {
  const [port, ids, sizes = '1280x720,844x390,390x844', many = 0] = process.argv.slice(2), b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); let bad = 0;
  for (const id of ids.split(',')) for (const size of sizes.split(',')) {
    const [width, height] = size.split('x').map(Number), run = require(`./run-${id}.json`), p = await b.newPage({ viewport: { width, height } }), errs = []; p.setDefaultTimeout(180000); p.on('console', m => m.type() === 'error' && !/ERR_|Failed to load/.test(m.text()) && errs.push(m.text().slice(0, 300))); p.on('pageerror', e => errs.push(e.message));
    await p.goto(`http://localhost:${port}/index.html#manual-${id}`); await p.waitForFunction(() => window.game);
    await p.evaluate(run => {
      game.start(); window.at = 0; window.acts = run.inputs.flatMap(([c, n]) => Array.from({ length: n }, () => ({ x: (c % 3) - 1, jump: c % 6 > 2, dash: c % 12 > 5, duck: c > 11 }))); const R = game.stage.renderer, old = R.renderBufferDirect; window.seen = null;
      R.renderBufferDirect = (c, s, g, m, o, r) => { if (window.seen) { const n = Math.min((g.index ?? g.attributes.position)?.count ?? 0, g.drawRange.count) / 3 * (o.isInstancedMesh ? o.count : g.isInstancedBufferGeometry ? g.instanceCount : 1), k = window.seen.get(o) ?? [0, 0]; k[m.isMeshDepthMaterial || m.isMeshDistanceMaterial ? 1 : 0] += Math.round(n); window.seen.set(o, k); } return old.call(R, c, s, g, m, o, r); };
    }, run);
    const most = { calls: 0, tris: 0 }; let sum = 0, n = 0, dear = [];
    for (;;) {
      const r = await p.evaluate(([step, many, top, by]) => {
        const R = game.stage; R.render = () => {}; for (let i = 0; i < step && at < acts.length - 60; i += 2) { game.advance(1 / 120 + 1e-9, acts[at++]); game.advance(1 / 120 + 1e-9, acts[at] ?? acts[acts.length - 1]); at++; game.draw(1 / 60); } delete R.render;
        const i = R.renderer.info; i.autoReset = false; i.reset(); window.seen = new Map(); game.draw(1 / 60); const s = game.s, o = { calls: i.render.calls, tris: i.render.triangles, x: +s.x.toFixed(1), y: +s.y.toFixed(1), hp: s.hp, won: s.won, end: at >= acts.length - 60 }; i.autoReset = true;
        if (many && (by ? o.calls : o.tris) > top) { const name = m => { let q = m, t = []; while (q && t.length < 5) { if (q.name) t.push(q.name); q = q.parent; } return t.join(' < ') || m.type; }; o.dear = [...window.seen].map(([m, [a, c]]) => [a + c, a, c, name(m), m.isInstancedMesh ? m.count : 0, m.geometry.boundingSphere ? m.geometry.boundingSphere.center.toArray().map(Math.round).join() : '']).sort((a, b) => b[0] - a[0]).slice(0, many); } window.seen = null; return o;
      }, [STEP, Number(many), process.env.BY ? most.calls : most.tris, !!process.env.BY]);
      if (r.calls > most.calls) { Object.assign(most, { calls: r.calls, callsAt: [r.x, r.y] }); if (process.env.BY) dear = r.dear ?? []; } if (r.tris > most.tris) { Object.assign(most, { tris: r.tris, trisAt: [r.x, r.y] }); if (!process.env.BY) dear = r.dear ?? []; } sum += r.tris; n++; if (r.end) break;
    }
    const over = most.calls > LIMIT.calls || most.tris > LIMIT.tris || errs.length; if (over) bad++; console.log(id.padEnd(9), size.padEnd(9), `calls ${most.calls} at ${most.callsAt}`.padEnd(28), `triangles ${most.tris} at ${most.trisAt}, middle ${Math.round(sum / n)}`, over ? 'OVER' : '', errs.join(' | ')); for (const d of dear) console.log('   ', ...d); await p.close();
  }
  await b.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.error('FAILED', e.message); process.exit(2); });
