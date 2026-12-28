// Whole meetings as single pictures: node preview/wend.film.cjs <port> <out> <reel> ...   A reel is "name:390x844:phone|lying|laptop:seed:from:to:every" (seconds of the run). MIDDLE=1: with the picture as the report asks for it.
const { chromium } = require('playwright');
(async () => { const [port, out, ...reels] = process.argv.slice(2), b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  for (const reel of reels) { const [name, size, who, seed, from, to, every] = reel.split(':'), [W, H] = size.split('x').map(Number), p = await b.newPage({ viewport: { width: W, height: H }, hasTouch: W < 1000 });
    p.on('pageerror', e => console.log('PAGEERROR', e.stack)); p.on('console', m => m.type() === 'error' && console.log(m.text().slice(0, 600)));
    await p.goto(`http://localhost:${port}/preview/wend.html${process.env.MIDDLE ? '?drafts&middle' : '?drafts'}#manual-doors`); await p.waitForFunction(() => window.game && window.person, null, { timeout: 180000 }); await p.addStyleTag({ content: 'body > *:not(#view){display:none!important}' }); await p.waitForTimeout(200); await p.evaluate(() => game.start());
    await p.evaluate(async ({ who, seed }) => { window.keys = await person(who, seed); window.at = 0; game.stage.snap(game.s.x, game.s.y); }, { who, seed: +seed });
    for (let t = +from, n = 0; t <= +to + 1e-6; t += +every, n++) {
      const r = await p.evaluate(t => { const R = game.stage, real = R.render; R.render = () => {}; while (at < t * 120 && at < keys.length) { for (let k = 0; k < 2 && at < keys.length; k++) { const c = keys[at++]; game.advance(1 / 120 + 1e-9, { x: (c % 3) - 1, jump: Math.floor(c / 3) % 2 === 1, dash: c > 5 }); } game.draw(1 / 60); } R.render = real; game.draw(1 / 60); R.renderer.getContext().finish(); const w = game.s.noon.wend; return { t: +game.s.t.toFixed(2), x: +(game.s.x - 214).toFixed(1), y: +game.s.y.toFixed(1), hp: game.s.hp, mode: w.mode, got: w.got, d: +w.d.toFixed(1), next: w.next, lit: w.lit, won: game.s.won, of: keys.length }; }, t);
      await p.screenshot({ path: `${out}/${name}-${String(n).padStart(2, '0')}.png`, timeout: 90000 }); console.log(name, n, JSON.stringify(r)); }
    await p.close(); }
  await b.close(); })();
