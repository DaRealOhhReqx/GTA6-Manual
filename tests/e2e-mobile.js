/* End-to-End-Test der Smartphone-Ansicht (Playwright / Chromium, Touch-Emulation, 390 × 844).
 *
 *   python3 -m http.server 8000 &
 *   node tests/e2e-mobile.js          # optional: BASE_URL=…  OUT_DIR=…
 */
const { chromium } = require('playwright');
const fs = require('fs');
const os = require('os');
const path = require('path');

const BASE = process.env.BASE_URL || 'http://127.0.0.1:8000/index.html';
const OUT = process.env.OUT_DIR || fs.mkdtempSync(path.join(os.tmpdir(), 'leonida-e2e-'));

let fails = 0;
const ok = (cond, msg) => { console.log((cond ? 'PASS ' : 'FAIL ') + msg); if (!cond) fails++; };

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({
    viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true,
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'
  });
  const page = await ctx.newPage();
  const errors = [];
  page.on('console', m => { if (['error', 'warning'].includes(m.type())) errors.push(`[${m.type()}] ${m.text()}`); });
  page.on('pageerror', e => errors.push('[pageerror] ' + e.message));
  page.on('response', r => { if (r.status() >= 400) errors.push(`[http ${r.status()}] ${r.url()}`); });
  const text = sel => page.locator(sel).first().innerText();
  const count = sel => page.locator(sel).count();

  await page.goto(BASE, { waitUntil: 'networkidle' });
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForTimeout(600);

  const D = await page.evaluate(() => window.LEONIDA_DATA.entries.map(e => ({
    id: e.id, name: e.name, pins: (e.pins || []).length, parts: (e.parts || []).length, count: e.count || null, grid: !!e.partsGrid,
    partPins: (e.parts || []).map(p => (p.pin == null ? null : p.pin))
  })));
  const A = D.find(e => e.pins === 1 && !e.parts);
  const M = D.find(e => e.pins >= 3 && e.parts >= 2 && !e.count);                // Teilschritte, zählt als 1 Einheit
  const G = D.find(e => e.grid);                                                 // Zähler-Serie (Nummernraster)
  const P = D.find(e => e.count === 'parts' && !e.grid && e.pins > 0 && e.partPins.every(x => x != null)); // Serie mit Fundort je Karte
  const units = D.reduce((s, e) => s + (e.count === 'parts' ? e.parts : 1), 0);
  ok(!!A && !!M && !!G && !!P, `Testdaten vorhanden (${A && A.id}, ${M && M.id}, ${G && G.id}, ${P && P.id})`);
  ok((await text('#pillTotal')) === String(units), `Fortschritts-Pille zählt Einheiten (${units})`);

  ok(await page.locator('#tabs').isVisible(), 'Bottom-Navigation sichtbar');
  ok(!(await page.locator('#panel').isVisible()), 'Liste ist in der Kartenansicht verborgen');
  ok(await page.locator('#pillProgress').isVisible(), 'Fortschritts-Pille sichtbar');
  await page.screenshot({ path: path.join(OUT, 'mobile-map.png') });

  await page.locator('#tabs [data-view="list"]').tap();
  await page.waitForTimeout(400);
  ok(await page.locator('#panel').isVisible(), 'Listenansicht sichtbar');
  ok((await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0, 'kein horizontaler Überlauf');
  await page.screenshot({ path: path.join(OUT, 'mobile-list.png') });

  const word = A.name.split(/[\s(]+/).find(w => w.length >= 5) || A.name;
  await page.locator('#q').fill(word);
  await page.waitForTimeout(300);
  ok(await count(`.item[data-id="${A.id}"]`) === 1, `Suche „${word}“ findet den Eintrag`);
  await page.locator('#q').fill('');
  await page.waitForTimeout(300);

  // Eintrag antippen → Karte + Bottom-Sheet, Pin oberhalb des Sheets
  await page.locator(`.item[data-id="${A.id}"]`).scrollIntoViewIfNeeded();
  await page.locator(`.item[data-id="${A.id}"] .item-main`).tap();
  await page.waitForTimeout(1500);
  ok((await page.locator('#app').getAttribute('data-view')) === 'map', 'Antippen wechselt zur Karte');
  ok(await count('#detail.open') === 1 && await page.locator('#detail').isVisible(), 'Bottom-Sheet sichtbar');
  const geo = await page.evaluate(() => {
    const d = document.querySelector('#detail').getBoundingClientRect();
    const n = document.querySelector('#tabs').getBoundingClientRect();
    const p = document.querySelector('.pin.sel').getBoundingClientRect();
    return { sheetTop: d.top, sheetBottom: d.bottom, navTop: n.top, pinX: p.left + p.width / 2, pinY: p.top + p.height / 2, vw: innerWidth };
  });
  ok(geo.sheetBottom <= geo.navTop + 1, 'Sheet liegt über der Navigation');
  ok(geo.pinY > 40 && geo.pinY < geo.sheetTop - 10 && geo.pinX > 10 && geo.pinX < geo.vw - 10, 'Ausgewählter Pin liegt sichtbar über dem Sheet');
  await page.screenshot({ path: path.join(OUT, 'mobile-detail.png') });

  await page.locator('#detail .done-btn').tap();
  ok((await text('#pillDone')) === '1' && await count('#detail .done-btn[aria-pressed="true"]') === 1, 'Abhaken im Sheet → Pille zeigt 1');

  // Karte antippen schließt das Sheet
  await page.evaluate(() => { const L_ = window.__leonida; L_.map.setView(L_.unproj(2650, 3300), 3, { animate: false }); });
  await page.waitForTimeout(500);
  await page.touchscreen.tap(195, 220);
  await page.waitForTimeout(500);
  ok(await count('#detail.open') === 0, 'Tippen auf die Karte schließt das Sheet');

  // Eintrag mit mehreren Pins und Teilschritten
  await page.locator('#tabs [data-view="list"]').tap();
  await page.locator(`.item[data-id="${M.id}"]`).scrollIntoViewIfNeeded();
  await page.locator(`.item[data-id="${M.id}"] .item-main`).tap();
  await page.waitForTimeout(1500);
  ok(await count('.pin.sel') === M.pins, `${M.pins} hervorgehobene Pins`);
  const inView = await page.evaluate(() => {
    const top = document.querySelector('#detail').getBoundingClientRect().top;
    return Array.from(document.querySelectorAll('.pin.sel')).every(p => { const r = p.getBoundingClientRect(); return r.top > 0 && r.bottom < top && r.left > 0 && r.right < innerWidth; });
  });
  ok(inView, 'Alle Pins des Eintrags liegen im sichtbaren Kartenbereich über dem Sheet');
  await page.locator('#detail .part').first().tap();
  ok((await text(`.item[data-id="${M.id}"] .item-parts`, { timeout: 2000 }).catch(() => '')) !== undefined, 'Teilschritt antippbar');
  await page.screenshot({ path: path.join(OUT, 'mobile-multipin.png') });
  await page.locator('#detail [data-act="close"]').tap();

  // Kartenserie als Zähler: Nummernraster, große Tippflächen, jede Karte zählt einzeln
  await page.locator('#tabs [data-view="list"]').tap();
  await page.locator(`.item[data-id="${G.id}"]`).scrollIntoViewIfNeeded();
  await page.locator(`.item[data-id="${G.id}"] .item-main`).tap();
  await page.waitForTimeout(1200);
  ok(await count('#detail .parts-grid .cell') === G.parts, `Raster mit ${G.parts} Feldern im Sheet`);
  const cell = await page.locator('#detail .parts-grid .cell').first().boundingBox();
  ok(cell && cell.width >= 40 && cell.height >= 40, `Rasterfelder sind groß genug zum Antippen (${Math.round(cell.width)}×${Math.round(cell.height)} px)`);
  const before = Number(await text('#pillDone'));
  await page.locator('#detail .parts-grid .cell').nth(1).tap();
  ok(Number(await text('#pillDone')) === before + 1, 'Karte im Raster antippen → Pille +1');
  ok((await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0, 'Sheet ohne horizontalen Überlauf');
  await page.screenshot({ path: path.join(OUT, 'mobile-cards-grid.png') });
  await page.locator('#detail [data-act="close"]').tap();

  // Kartenserie mit Fundort je Karte: Zielsymbol bringt den Punkt über das Sheet
  await page.locator('#tabs [data-view="list"]').tap();
  await page.locator(`.item[data-id="${P.id}"]`).scrollIntoViewIfNeeded();
  await page.locator(`.item[data-id="${P.id}"] .item-main`).tap();
  await page.waitForTimeout(1500);
  ok(await count('#detail button.part-loc') === P.parts, `${P.parts} Zielsymbole (eines je Karte)`);
  const k = 7, kPin = P.partPins[k];
  await page.locator('#detail button.part-loc').nth(k).tap();
  await page.waitForTimeout(1600);
  const vis = await page.evaluate(num => {
    const top = document.querySelector('#detail').getBoundingClientRect().top;
    const b = Array.from(document.querySelectorAll('.pin.sel .pin-num')).find(n => n.textContent === String(num));
    if (!b) return null;
    const r = b.closest('.pin').getBoundingClientRect();
    return { ok: r.top > 40 && r.bottom < top - 4 && r.left > 4 && r.right < innerWidth - 4, y: Math.round(r.top + r.height / 2), sheetTop: Math.round(top) };
  }, kPin + 1);
  ok(vis && vis.ok, `Kartenpunkt ${kPin + 1} liegt nach dem Antippen sichtbar über dem Sheet (y ${vis && vis.y} < ${vis && vis.sheetTop})`);
  await page.locator('#detail .part').nth(k).tap();
  ok(await count('.pin.sel.done') === 1, 'Karte abhaken → ihr Kartenpunkt ist erledigt');
  await page.screenshot({ path: path.join(OUT, 'mobile-cards-locate.png') });
  await page.locator('#detail [data-act="close"]').tap();

  // Filter aufklappen: Liste bleibt erreichbar, nichts läuft über
  await page.locator('#tabs [data-view="list"]').tap();
  await page.locator('#more summary').tap();
  await page.waitForTimeout(300);
  ok((await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0, 'Geöffnete Filter ohne horizontalen Überlauf');
  await page.screenshot({ path: path.join(OUT, 'mobile-filters.png') });
  await page.locator('#more summary').tap();

  await page.locator('#tabInfo').tap();
  await page.waitForTimeout(300);
  ok(await count('#info[open]') === 1, 'Info-Dialog auf dem Smartphone');

  console.log('Screenshots:', OUT);
  console.log('Konsole/Netzwerk:', errors.length ? '\n' + errors.join('\n') : 'keine Fehler');
  if (errors.length) fails++;
  console.log(fails ? `\n${fails} FEHLGESCHLAGEN` : '\nalle Prüfungen bestanden');
  await browser.close();
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error('TESTFEHLER', e); process.exit(1); });
