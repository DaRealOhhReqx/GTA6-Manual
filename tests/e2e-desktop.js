/* End-to-End-Test der Desktop-Ansicht (Playwright / Chromium).
 *
 *   python3 -m http.server 8000 &                    # im Projektordner
 *   npm i playwright && npx playwright install chromium
 *   node tests/e2e-desktop.js
 *
 * Optional: BASE_URL=http://127.0.0.1:8000/index.html  OUT_DIR=/tmp/leonida-screens
 * Die Erwartungswerte werden aus data/markers.js berechnet – der Test bleibt also gültig, wenn Einträge dazukommen.
 */
const { chromium } = require('playwright');
const fs = require('fs');
const os = require('os');
const path = require('path');

const BASE = process.env.BASE_URL || 'http://127.0.0.1:8000/index.html';
const OUT = process.env.OUT_DIR || fs.mkdtempSync(path.join(os.tmpdir(), 'leonida-e2e-'));
const KEY = 'leonida-secrets:v1';

let fails = 0;
const ok = (cond, msg) => { console.log((cond ? 'PASS ' : 'FAIL ') + msg); if (!cond) fails++; };

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true });
  const page = await ctx.newPage();
  const errors = [];
  page.on('console', m => { if (['error', 'warning'].includes(m.type())) errors.push(`[${m.type()}] ${m.text()}`); });
  page.on('pageerror', e => errors.push('[pageerror] ' + e.message));
  // Leaflet bricht beim Zoomen Kachel-Ladevorgänge absichtlich ab (net::ERR_ABORTED) – das ist kein Fehler
  page.on('requestfailed', r => {
    const f = r.failure() && r.failure().errorText;
    if (f === 'net::ERR_ABORTED' && /\/map\/tiles\//.test(r.url())) return;
    errors.push('[requestfailed] ' + r.url() + ' ' + f);
  });
  page.on('response', r => { if (r.status() >= 400) errors.push(`[http ${r.status()}] ${r.url()}`); });
  const text = sel => page.locator(sel).first().innerText();
  const stored = () => page.evaluate(k => JSON.parse(localStorage.getItem(k) || 'null'), KEY);
  const count = sel => page.locator(sel).count();
  const item = id => `.item[data-id="${id}"]`;
  // Schalter sind ein ausgeblendetes Kontrollkästchen + Label: wie ein Mensch das Label anklicken (scrollt den Kopfbereich bei Bedarf mit)
  const setSwitch = async (id, on) => { if ((await page.locator('#' + id).isChecked()) !== on) await page.locator(`label.switch:has(#${id})`).click(); };

  await page.goto(BASE, { waitUntil: 'networkidle' });
  await page.evaluate(k => localStorage.removeItem(k), KEY);
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForTimeout(500);

  // Erwartungswerte aus den Daten
  const D = await page.evaluate(() => {
    const d = window.LEONIDA_DATA;
    return {
      cats: d.categories.map(c => c.id), regions: d.regions.map(r => r.id), flags: d.flags.map(f => f.id),
      entries: d.entries.map(e => ({
        id: e.id, cat: e.cat, name: e.name, region: e.region || null, flags: e.flags || [], pins: (e.pins || []).length,
        parts: (e.parts || []).map(p => p.id), partPins: (e.parts || []).map(p => (p.pin == null ? null : p.pin)),
        hints: (e.parts || []).map(p => p.hint || ''), count: e.count || null, grid: !!e.partsGrid,
        detail0: (e.details || [])[0] || '', teaser: e.teaser, area: e.area
      }))
    };
  });
  const E = D.entries;
  const N = E.length;
  const plain = E.filter(e => !e.parts.length && e.pins === 1);
  const A = plain[0], B = plain[1];
  const M = E.find(e => e.parts.length >= 3 && e.pins >= 3 && !e.count);          // Eintrag mit Teilschritten (zählt als 1 Einheit)
  const G = E.find(e => e.grid);                                                  // reine Zähler-Serie (Nummernraster)
  const P = E.find(e => e.count === 'parts' && !e.grid && e.pins > 0 && e.partPins.every(x => x != null)); // Serie mit Fundort je Karte
  ok(N > 0 && A && B && M && G && P, `Testdaten vorhanden (${N} Einträge; ${A && A.id}, ${B && B.id}, ${M && M.id}, ${G && G.id}, ${P && P.id})`);
  const unitsOf = e => (e.count === 'parts' ? e.parts.length : 1);
  const catUnits = c => E.filter(e => e.cat === c).reduce((s, e) => s + unitsOf(e), 0);
  const units = E.reduce((s, e) => s + unitsOf(e), 0);
  const snippet = A.detail0.slice(0, 28);
  ok(!!snippet && !A.teaser.includes(snippet) && !A.area.includes(snippet), 'Spoiler-Textprobe ist nur in der Anleitung enthalten');

  ok(await count('.item') === N, `${N} Einträge in der Liste`);
  ok((await text('#pDone')) === '0', 'Fortschritt startet bei 0');
  ok((await text('#pTotal')) === String(units), `Gesamtzahl zählt abhakbare Einheiten (${units}, nicht ${N} Einträge)`);
  for (const c of D.cats) {
    const chip = (await text(`#catChips .chip[data-cat="${c}"]`)).replace(/\s+/g, ' ');
    ok(chip.endsWith(`0/${catUnits(c)}`), `Kategorie-Chip ${c}: 0/${catUnits(c)}`);
  }
  ok(await count('#catChips .chip') === D.cats.length, `${D.cats.length} Kategorien als Filter`);
  ok(await count('.pin, .cluster') > 0, 'Marker/Cluster auf der Karte');
  ok(await count('.leaflet-tile-loaded') > 0, 'Kacheln geladen');

  // Eintrag öffnen
  await page.locator(item(A.id) + ' .item-main').click();
  await page.waitForTimeout(1200);
  ok(await count('#detail.open') === 1, 'Detail öffnet sich');
  ok((await page.evaluate(() => location.hash)) === '#e=' + A.id, 'URL-Hash gesetzt');
  ok((await text('#detail h2')) === A.name, 'Detail-Titel passt');
  ok(await count('.pin.sel') === 1, 'Auswahl-Marker auf der Karte');
  ok(await count('#detail .spoiler-btn') === 1, 'Spoiler standardmäßig verborgen');
  ok(!(await page.locator('#detail').innerText()).includes(snippet), 'Spoiler-Text nicht im Detail sichtbar');
  await page.screenshot({ path: path.join(OUT, 'desktop-detail.png') });
  await page.locator('#detail .spoiler-btn').click();
  ok((await page.locator('#detail').innerText()).includes(snippet), 'Spoiler nach Klick sichtbar');

  // Abhaken im Detail
  await page.locator('#detail .done-btn').click();
  ok(await count(item(A.id) + '.is-done') === 1, 'Listeneintrag ist abgehakt');
  ok((await text('#pDone')) === '1', 'Fortschritt = 1');
  let st = await stored();
  ok(st && st.checked.includes(A.id), 'localStorage enthält den Eintrag');
  ok(await count('.pin.done') >= 1, 'Marker ist als erledigt markiert');
  await page.keyboard.press('Escape');
  await page.waitForTimeout(300);
  ok(await count('#detail.open') === 0, 'Esc schließt das Detail');
  ok((await page.evaluate(() => location.hash)) === '', 'Hash wieder leer');

  // Reload: Fortschritt bleibt
  await page.reload({ waitUntil: 'networkidle' });
  ok((await text('#pDone')) === '1' && await count(item(A.id) + '.is-done') === 1, 'Nach Reload bleibt der Eintrag abgehakt');

  // Abhaken in der Liste
  await page.locator(item(B.id) + ' .check').click();
  ok((await text('#pDone')) === '2', 'Abhaken per Listen-Checkbox → 2');
  await page.locator(item(B.id) + ' .check').click();
  ok((await text('#pDone')) === '1', 'Wieder abwählen → 1');

  // Teilschritte
  const nParts = M.parts.length;
  await page.locator(item(M.id) + ' .item-main').click();
  await page.waitForTimeout(900);
  ok(await count('#detail .part') === nParts, `Teilschritte sichtbar (${nParts})`);
  await page.locator('#detail .part').nth(0).click();
  ok((await text(item(M.id) + ' .item-parts')) === `1/${nParts}`, `Teilfortschritt 1/${nParts} in der Liste`);
  ok(await count(item(M.id) + '.is-done') === 0 && (await text('#pDone')) === '1', 'Teilschritt allein zählt noch nicht als erledigt');
  for (let i = 1; i < nParts; i++) await page.locator('#detail .part').nth(i).click();
  ok(await count(item(M.id) + '.is-done') === 1 && (await text('#pDone')) === '2', 'alle Teile → Eintrag erledigt, Gesamtfortschritt 2');
  ok(await count('#detail .pin-btn') === M.pins && await count('.pin.sel .pin-num') === M.pins, `${M.pins} Pins in Detail und auf der Karte nummeriert`);
  await page.screenshot({ path: path.join(OUT, 'desktop-parts.png') });
  await page.locator('#detail .done-btn').click();
  ok((await text(item(M.id) + ' .item-parts')) === `0/${nParts}` && (await text('#pDone')) === '1', 'Haupt-Button nimmt alle Teile zurück');
  await page.keyboard.press('Escape');

  // Kartenserie als Zähler (Nummernraster): jede Karte zählt einzeln
  const nG = G.parts.length;
  await page.locator(item(G.id) + ' .item-main').click();
  await page.waitForTimeout(900);
  ok(await count('#detail .parts-grid .cell') === nG && await count('#detail .pin-btn') === 0, `Zähler-Serie: Raster mit ${nG} Feldern, ohne Kartenpunkt`);
  await page.screenshot({ path: path.join(OUT, 'desktop-cards-grid.png') });
  await page.locator('#detail .parts-grid .cell').nth(2).click();
  ok((await text('#pDone')) === '2', 'Eine Karte abgehakt → Gesamtfortschritt 2 (Karten zählen einzeln)');
  ok((await text(item(G.id) + ' .item-parts')) === `1/${nG}` && await count(item(G.id) + '.is-done') === 0, `Serie zeigt 1/${nG} und ist noch nicht erledigt`);
  ok((await text(`#catChips .chip[data-cat="${G.cat}"]`)).replace(/\s+/g, ' ').endsWith(`1/${catUnits(G.cat)}`), `Kategorie-Chip zählt Karten (1/${catUnits(G.cat)})`);
  ok(/1 von \d+ erledigt/.test(await text('#detail .pp-text')), 'Fortschrittsbalken im Detail zählt mit');
  st = await stored();
  ok(st.checked.includes(G.id + '#' + G.parts[2]), 'Gespeichert als <Serie>#<Karte>');
  await page.locator('#detail .done-btn').click();
  ok(await count(item(G.id) + '.is-done') === 1 && (await text('#pDone')) === String(1 + nG), `Haupt-Button hakt alle ${nG} Karten ab`);
  await page.locator('#detail .done-btn').click();
  ok(await count(item(G.id) + '.is-done') === 0 && (await text('#pDone')) === '1', 'Zweiter Klick nimmt alle Karten zurück');
  await page.keyboard.press('Escape');

  // Kartenserie mit Fundort je Karte: Hinweis, Zielsymbol, Pin-Zustand
  const nP = P.parts.length;
  await page.locator(item(P.id) + ' .item-main').click();
  await page.waitForTimeout(1500);
  ok(await count('#detail .part') === nP && await count('#detail .part-hint') === nP && await count('#detail button.part-loc') === nP, `Serie mit Fundorten: ${nP} Karten mit Hinweis und Zielsymbol`);
  ok(await count('.pin.sel .pin-num') === P.pins, `${P.pins} nummerierte Kartenpunkte auf der Karte`);
  ok(await count('#detail .pin-btn') === 0 && await count('#detail .parts-note') === 1, 'Kartenpunkte stehen bei den Karten (keine doppelte Punkteliste)');
  const k = 5;
  const kPin = P.partPins[k];
  await page.locator('#detail button.part-loc').nth(k).click();
  await page.waitForTimeout(1600);
  const off = await page.evaluate(([id, idx]) => {
    const L_ = window.__leonida, pin = window.LEONIDA_DATA.entries.find(x => x.id === id).pins[idx];
    const pt = L_.map.latLngToContainerPoint(L_.unproj(pin.x, pin.y)), sz = L_.map.getSize();
    return Math.round(Math.hypot(pt.x - sz.x / 2, pt.y - sz.y / 2));
  }, [P.id, kPin]);
  ok(off < 60, `Zielsymbol zentriert den Kartenpunkt ${kPin + 1} (Abstand zur Mitte ${off} px)`);
  await page.screenshot({ path: path.join(OUT, 'desktop-cards-locate.png') });
  await page.locator('#detail .part').nth(k).click();
  ok(await count('.pin.sel.done') === 1 && (await text('#pDone')) === '2', 'Karte abgehakt → nur ihr Kartenpunkt wird grün, Fortschritt 2');
  ok((await text(item(P.id) + ' .item-parts')) === `1/${nP}`, `Liste zeigt 1/${nP}`);
  await page.locator('#detail .part').nth(k).click();
  ok(await count('.pin.sel.done') === 0 && (await text('#pDone')) === '1', 'Wieder abgewählt → Kartenpunkt offen, Fortschritt 1');
  await page.keyboard.press('Escape');

  // Suche
  const word = A.name.split(/[\s(]+/).find(w => w.length >= 5) || A.name;
  await page.fill('#q', word);
  await page.waitForTimeout(300);
  const nSearch = await count('.item');
  ok(nSearch >= 1 && nSearch <= N && await count(item(A.id)) === 1, `Suche „${word}“ findet den Eintrag (${nSearch} Treffer)`);
  await page.fill('#q', 'qqqxyzzy');
  await page.waitForTimeout(300);
  ok(await count('.item') === 0 && await count('.empty') === 1, 'Keine Treffer → Leerzustand');
  await page.locator('.empty [data-act="clear"]').click();
  ok(await count('.item') === N, 'Filter zurücksetzen → alle Einträge');
  const uml = E.map(e => ({ e, w: (e.name.match(/[A-Za-zÄÖÜäöüß]*[äöüÄÖÜ][A-Za-zÄÖÜäöüß]*/) || [])[0] })).find(x => x.w && x.w.length >= 4);
  if (uml) {
    const ascii = uml.w.replace(/ä/gi, 'ae').replace(/ö/gi, 'oe').replace(/ü/gi, 'ue');
    for (const q of [uml.w, ascii]) {
      await page.fill('#q', q);
      await page.waitForTimeout(300);
      ok(await count(item(uml.e.id)) === 1, `Umlaut-tolerante Suche: „${q}“ findet ${uml.e.id}`);
    }
  }
  await page.fill('#q', '');
  await page.waitForTimeout(300);
  const own = [P.name, P.teaser, P.area, P.detail0].join(' ').toLowerCase();
  const hintWord = (P.hints[k] || '').split(/[^A-Za-zÄÖÜäöüß]+/).find(w => w.length >= 8 && !own.includes(w.toLowerCase()));
  if (hintWord) {
    await page.fill('#q', hintWord);
    await page.waitForTimeout(300);
    ok(await count(item(P.id)) === 1, `Suche findet Hinweistext einer einzelnen Karte („${hintWord}“)`);
    await page.fill('#q', '');
    await page.waitForTimeout(300);
  }

  // Kategorien, Status
  const nCat = c => E.filter(e => e.cat === c).length;
  const [c0, c1] = D.cats;
  await page.locator(`#catChips .chip[data-cat="${c0}"]`).click();
  ok(await count('.item') === nCat(c0) && await count('.group') === 1, `Kategorie solo: ${c0} (${nCat(c0)})`);
  await page.locator(`#catChips .chip[data-cat="${c1}"]`).click();
  ok(await count('.item') === nCat(c0) + nCat(c1), 'Zweite Kategorie addiert');
  await page.locator(`#catChips .chip[data-cat="${c1}"]`).click();
  await page.locator(`#catChips .chip[data-cat="${c0}"]`).click();
  ok(await count('.item') === N, 'Alle abgewählt → wieder alle');
  await page.locator('#statusSeg [data-status="open"]').click();
  ok(await count('.item') === N - 1, 'Status „Offen“ blendet Erledigtes aus');
  await page.locator('#statusSeg [data-status="done"]').click();
  ok(await count('.item') === 1, 'Status „Erledigt“ zeigt nur das Abgehakte');
  await page.locator('#statusSeg [data-status="all"]').click();

  // Weitere Filter
  await page.locator('#more summary').click();
  const inRegion = r => E.filter(e => e.region === r).length;
  const r0 = D.regions[0];
  await page.selectOption('#regionSel', r0);
  ok(await count('.item') === inRegion(r0), `Region ${r0} → ${inRegion(r0)}`);
  const noReg = E.filter(e => !e.region || !D.regions.includes(e.region)).length;
  await page.selectOption('#regionSel', '_none');
  ok(await count('.item') === noReg, `Region „ohne festen Ort“ → ${noReg}`);
  await page.selectOption('#regionSel', '');
  const f0 = D.flags[0];
  await page.locator(`#flagChips .chip[data-flag="${f0}"]`).click();
  ok(await count('.item') === E.filter(e => e.flags.includes(f0)).length, `Eigenschaft „${f0}“ filtert`);
  await page.locator(`#flagChips .chip[data-flag="${f0}"]`).click();
  await setSwitch('pinnedOnly', true);
  ok(await count('.item') === E.filter(e => e.pins > 0).length, 'Nur Einträge mit Kartenpunkt');
  await setSwitch('pinnedOnly', false);
  await page.selectOption('#groupSel', 'region');
  const nGroups = D.regions.filter(r => inRegion(r) > 0).length + (noReg ? 1 : 0);
  ok(await count('.group') === nGroups, `Gruppierung nach Region → ${nGroups} Gruppen`);
  await page.selectOption('#groupSel', 'none');
  ok(await count('.group h3') === 0 && await count('.item') === N, 'A–Z ohne Gruppenköpfe');
  await page.selectOption('#groupSel', 'cat');

  // Spoiler global
  await setSwitch('spoilers', true);
  await page.locator(item(A.id) + ' .item-main').click();
  await page.waitForTimeout(800);
  ok(await count('#detail .steps') === 1, 'Spoiler global an → Anleitung direkt sichtbar');
  await page.keyboard.press('Escape');
  await setSwitch('spoilers', false);
  await page.locator(item(A.id) + ' .item-main').click();
  await page.waitForTimeout(800);
  ok(await count('#detail .steps') === 1 && await count('#detail .spoiler-btn') === 0, 'Spoiler global aus: bereits abgehakte Einträge zeigen die Anleitung trotzdem');
  await page.keyboard.press('Escape');

  // Marker-Klick auf der Karte
  const target = E.find(e => e.pins >= 1 && !e.parts.length && e.id !== A.id);
  const xy = await page.evaluate(id => { const e = window.LEONIDA_DATA.entries.find(x => x.id === id); return [e.pins[0].x, e.pins[0].y]; }, target.id);
  await page.evaluate(([x, y]) => { const L_ = window.__leonida; L_.map.setView(L_.unproj(x, y), 6, { animate: false }); }, xy);
  await page.waitForTimeout(800);
  await page.locator('#map .leaflet-marker-pane .pin:not(.sel)').evaluateAll(els => {
    const m = document.querySelector('#map').getBoundingClientRect();
    const c = { x: m.left + m.width / 2, y: m.top + m.height / 2 };
    els.sort((a, b) => { const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect(); return Math.hypot(ra.left + ra.width / 2 - c.x, ra.top + ra.height / 2 - c.y) - Math.hypot(rb.left + rb.width / 2 - c.x, rb.top + rb.height / 2 - c.y); });
    els[0].setAttribute('data-test-nearest', '1');
  });
  await page.locator('[data-test-nearest="1"]').click({ force: true });
  await page.waitForTimeout(600);
  ok(await count('#detail.open') === 1 && (await page.evaluate(() => location.hash)).startsWith('#e='), 'Marker-Klick öffnet das Detail');
  await page.keyboard.press('Escape');

  // Export / Import
  const [dl] = await Promise.all([page.waitForEvent('download'), page.locator('#btnExport').click()]);
  const exported = JSON.parse(fs.readFileSync(await dl.path(), 'utf8'));
  ok(exported.app === 'leonida-secrets' && exported.checked.includes(A.id), 'Export enthält den Fortschritt: ' + dl.suggestedFilename());
  const tmp = path.join(OUT, 'import-test.json');
  const partKey = M.id + '#' + M.parts[0];
  fs.writeFileSync(tmp, JSON.stringify({ app: 'leonida-secrets', version: 1, checked: [B.id, 'nicht-vorhanden', partKey] }));
  await page.setInputFiles('#fileImport', tmp);
  await page.waitForTimeout(300);
  ok(await count('#importDlg[open]') === 1, 'Import-Dialog erscheint');
  ok((await text('#importText')).includes('2 abgehakte'), 'Unbekannte Schlüssel werden ignoriert („2 abgehakte“)');
  await page.locator('#importMerge').click();
  ok((await text('#pDone')) === '2', 'Zusammenführen → bisheriger Stand + Datei');
  await page.setInputFiles('#fileImport', tmp);
  await page.waitForTimeout(200);
  await page.locator('#importReplace').click();
  ok((await text('#pDone')) === '1', 'Ersetzen → nur noch der Dateiinhalt (1 vollständig erledigter Eintrag)');
  fs.writeFileSync(tmp, '{"kaputt": true}');
  await page.setInputFiles('#fileImport', tmp);
  await page.waitForTimeout(300);
  ok(await count('#importDlg[open]') === 0 && (await text('#toast')).includes('kein gültiger'), 'Ungültige Datei wird abgelehnt');

  // Zurücksetzen
  page.once('dialog', d => d.dismiss());
  await page.locator('#btnReset').click();
  ok((await text('#pDone')) === '1', 'Zurücksetzen abgebrochen → Stand bleibt');
  page.once('dialog', d => d.accept());
  await page.locator('#btnReset').click();
  await page.waitForTimeout(200);
  st = await stored();
  ok((await text('#pDone')) === '0' && st && st.checked.length === 0, 'Zurücksetzen bestätigt → leer');

  // Deep-Link, Info-Dialog
  await page.goto(BASE + '#e=' + M.id, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1500);
  ok(await count('#detail.open') === 1 && (await text('#detail h2')) === M.name, 'Deep-Link #e=<id> öffnet das Detail');
  await page.keyboard.press('Escape');
  await page.goto(BASE + '#e=' + P.id, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1500);
  ok(await count('#detail.open') === 1 && (await text('#detail h2')) === P.name && await count('#detail button.part-loc') === nP, 'Deep-Link auf eine Kartenserie');
  await page.keyboard.press('Escape');

  // Screenshot-Links: springen zum passenden Abschnitt im Quell-Guide (neuer Tab)
  const SEE = await page.evaluate(() => {
    const e = window.LEONIDA_DATA.entries.find(x => x.see && x.see.length > 1 && !x.parts.length);
    const p = window.LEONIDA_DATA.entries.find(x => x.parts.some(q => q.see));
    return { id: e.id, see: e.see.map(x => x.a), pid: p.id, psee: p.parts.filter(q => q.see).length };
  });
  await page.goto(BASE + '#e=' + SEE.id, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1200);
  const seeLinks = await page.$$eval('#detail .see-link', a => a.map(x => [x.getAttribute('href'), x.target, x.rel]));
  ok(seeLinks.length === SEE.see.length && seeLinks.every((h, i) => h[0].endsWith('#' + SEE.see[i]) && h[1] === '_blank' && /noopener/.test(h[2])),
    `Screenshot-Links (${SEE.see.length}) springen zum Abschnitt im Guide`);
  await page.keyboard.press('Escape');
  await page.goto(BASE + '#e=' + SEE.pid, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1200);
  ok(await count('#detail a.part-see[target="_blank"]') === SEE.psee, `Kamerasymbol je Teil (${SEE.psee})`);
  await page.keyboard.press('Escape');
  await page.locator('#btnInfo').click();
  ok(await count('#info[open]') === 1 && await count('#infoSources li') > 0, 'Info-Dialog mit Quellenliste');
  ok(await count('#infoLegend .legend-row') === D.cats.length + 2, `Legende: ${D.cats.length} Kategorien + Ring + Abgehakt`);
  await page.screenshot({ path: path.join(OUT, 'desktop-info.png') });

  console.log('Screenshots:', OUT);
  console.log('Konsole/Netzwerk:', errors.length ? '\n' + errors.join('\n') : 'keine Fehler');
  if (errors.length) fails++;
  console.log(fails ? `\n${fails} FEHLGESCHLAGEN` : '\nalle Prüfungen bestanden');
  await browser.close();
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error('TESTFEHLER', e); process.exit(1); });
