/* Leonida Secrets – interaktive Abhak-Karte für Easter Eggs, Geheimnisse und Events in GTA 6.
 * Kein Build-Schritt. Abhängigkeiten: Leaflet + Leaflet.markercluster (vendor/), Daten: data/markers.js
 */
(function () {
  'use strict';

  var DATA = window.LEONIDA_DATA;
  var appEl = document.getElementById('app');
  if (!DATA || !window.L || !L.markerClusterGroup) {
    appEl.innerHTML = '<p class="fatal">Die Kartendaten konnten nicht geladen werden. Bitte die Seite neu laden.</p>';
    return;
  }

  /* ───────────── Konstanten ───────────── */

  var POSTER = { w: 2805, h: 3840 };   // Kartenfläche in „Poster-Einheiten“ (siehe README)
  var TILE_ZOOM = 5;                    // tiefste Kachelstufe
  var SCALE = 2;                        // Pixel pro Einheit auf Stufe 5
  var STORAGE_KEY = 'leonida-secrets:v1';
  var NO_REGION = '_none';
  var BASE_TITLE = document.title;
  var MOBILE = window.matchMedia('(max-width: 899px)');
  var REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)');
  var NO_HOVER = window.matchMedia('(hover: none)');

  var PREC_SHORT = { good: 'genau', approx: 'ungefähr', area: 'Gegend' };
  var PREC_LONG = { good: 'Genau', approx: 'Ungefähr', area: 'Gegend' };
  var CONF_LONG = { confirmed: 'Bestätigt', reported: 'Gemeldet', unsure: 'Unsicher' };
  var FLAG_ICON = { perm: 'bolt', night: 'moon', water: 'water', story: 'book' };
  var GLYPH = {
    secret: 'help', easter: 'egg', event: 'spark', find: 'gem',
    stranger: 'face', cards: 'cards', weapons: 'pistol', watches: 'watch', vehicles: 'car'
  };

  var ICONS = {
    check: '<path d="M20 6 9 17l-5-5"/>',
    close: '<path d="M18 6 6 18M6 6l12 12"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    map: '<path d="M3 6.5 9 4l6 2.5L21 4v13.5L15 20l-6-2.5L3 20z"/><path d="M9 4v13.5M15 6.5V20"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.5h.01"/>',
    download: '<path d="M12 4v11m0 0-4.5-4.5M12 15l4.5-4.5M5 20h14"/>',
    upload: '<path d="M12 16V5m0 0L7.5 9.5M12 5l4.5 4.5M5 20h14"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    external: '<path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6"/>',
    camera: '<path d="M4 8h3.5L9 5.5h6L16.5 8H20v11H4z"/><circle cx="12" cy="13.3" r="3.4"/>',
    eye: '<path d="M2 12s3.7-7 10-7 10 7 10 7-3.7 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',
    water: '<path d="M2 8c2.5-2 4.5-2 7 0s4.5 2 7 0 4-2 6-1M2 14c2.5-2 4.5-2 7 0s4.5 2 7 0 4-2 6-1M2 20c2.5-2 4.5-2 7 0s4.5 2 7 0 4-2 6-1"/>',
    bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
    book: '<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11"/>',
    target: '<circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="2.2"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>',
    help: '<path d="M9.2 9a2.9 2.9 0 1 1 4.6 2.3c-1 .7-1.8 1.4-1.8 2.7M12 18h.01"/>',
    egg: '<path d="M12 2.8c3.5 0 6.2 5.3 6.2 9.6a6.2 6.2 0 0 1-12.4 0C5.8 8.1 8.5 2.8 12 2.8z"/><path d="M6.3 13.2l2.4-2.2 2.4 2.2 2.4-2.2 2.4 2.2"/>',
    spark: '<path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/>',
    gem: '<path d="M12 3l8 9-8 9-8-9z"/>',
    home: '<path d="M3 11 12 4l9 7M5 10v10h5v-6h4v6h5V10"/>',
    frame: '<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>',
    sliders: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10M14 4v6M6 14v6"/>',
    face: '<circle cx="12" cy="12" r="8.5"/><path d="M8.5 14.5c1 1.6 2.2 2.3 3.5 2.3s2.5-.7 3.5-2.3M9 9.5h.01M15 9.5h.01"/>',
    cards: '<rect x="3.5" y="7" width="11.5" height="14" rx="2"/><path d="M8.5 4.2a2 2 0 0 1 1.8-1.2h8a2 2 0 0 1 2 2v11.5a2 2 0 0 1-1.2 1.8"/>',
    pistol: '<path d="M3 8.5h13.5l1.5 2h3v3h-4.2l-.9 4.5H9.6l.9-4.5H3z"/>',
    watch: '<circle cx="12" cy="12" r="5.8"/><path d="M12 9.3V12l1.9 1.2M9.2 6.4 9.8 3h4.4l.6 3.4M9.2 17.6 9.8 21h4.4l.6-3.4"/>',
    car: '<path d="M4 16.5V12.3l1.9-4.6A2 2 0 0 1 7.7 6.5h8.6a2 2 0 0 1 1.8 1.2l1.9 4.6v4.2z"/><path d="M4 12.3h16"/><circle cx="7.8" cy="16.8" r="1.7"/><circle cx="16.2" cy="16.8" r="1.7"/>'
  };
  function icon(name) {
    return '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + (ICONS[name] || '') + '</svg>';
  }

  /* ───────────── Hilfsfunktionen ───────────── */

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  // Suche ohne Groß-/Kleinschreibung und ohne Umlaut-Probleme (ä = ae, ß = ss, é = e)
  function norm(s) {
    return String(s).toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
      .normalize('NFD').replace(/[̀-ͯ]/g, '');
  }
  function onColor(hex) {
    var n = parseInt(hex.slice(1), 16);
    var c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(function (v) {
      v /= 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2] > 0.3 ? '#1a1305' : '#ffffff';
  }
  function debounce(fn, ms) {
    var t;
    return function () { var a = arguments, self = this; clearTimeout(t); t = setTimeout(function () { fn.apply(self, a); }, ms); };
  }

  /* ───────────── Daten aufbereiten ───────────── */

  var CATS = new Map(DATA.categories.map(function (c) { return [c.id, c]; }));
  var REGIONS = new Map(DATA.regions.map(function (r) { return [r.id, r]; }));
  var FLAGS = new Map(DATA.flags.map(function (f) { return [f.id, f]; }));
  var SOURCES = new Map(DATA.sources.map(function (s) { return [s.id, s]; }));
  var ENTRIES = DATA.entries;
  var BY_ID = new Map(ENTRIES.map(function (e) { return [e.id, e]; }));

  ENTRIES.forEach(function (e) {
    e.pins = e.pins || [];
    e.flags = e.flags || [];
    e.parts = e.parts || [];
    e.src = e.src || [];
    e.details = e.details || [];
    e.regionLabel = e.region && REGIONS.has(e.region) ? REGIONS.get(e.region).label : 'Überall / ohne festen Ort';
    e.hay = norm([e.name, e.en, e.teaser, e.area, e.when, e.regionLabel, e.details.join(' '), e.reward, e.notes,
      e.parts.map(function (p) { return p.label + ' ' + (p.hint || ''); }).join(' '),
      e.pins.map(function (p) { return p.label; }).join(' ')].filter(Boolean).join(' '));
  });

  /* ───────────── Fortschritt speichern ───────────── */

  var store = {
    ok: true,
    load: function () {
      try {
        var raw = window.localStorage.getItem(STORAGE_KEY);
        return raw ? JSON.parse(raw) : null;
      } catch (err) { this.ok = false; return null; }
    },
    save: function (obj) {
      try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(obj)); }
      catch (err) { if (this.ok) { this.ok = false; toast('Speichern im Browser nicht möglich – bitte den Fortschritt regelmäßig exportieren.'); } }
    }
  };

  var checked = new Set();   // Schlüssel: "<id>" oder "<id>#<teil>"
  var settings = { spoilers: false, group: 'cat', hintDismissed: false };

  function loadState() {
    var saved = store.load() || {};
    checked = new Set(Array.isArray(saved.checked) ? saved.checked.filter(function (k) { return typeof k === 'string'; }) : []);
    settings.spoilers = !!saved.spoilers;
    settings.group = ['cat', 'region', 'none'].indexOf(saved.group) >= 0 ? saved.group : 'cat';
    settings.hintDismissed = !!saved.hintDismissed;
  }
  function persist() {
    store.save({
      v: 1,
      checked: Array.from(checked),
      spoilers: settings.spoilers,
      group: settings.group,
      hintDismissed: settings.hintDismissed,
      saved: new Date().toISOString()
    });
  }
  loadState();

  function partKey(e, p) { return e.id + '#' + p.id; }
  function partsDone(e) {
    var n = 0;
    e.parts.forEach(function (p) { if (checked.has(partKey(e, p))) n++; });
    return n;
  }
  function isDone(e) { return e.parts.length ? partsDone(e) === e.parts.length : checked.has(e.id); }
  function setEntryDone(e, value) {
    if (e.parts.length) {
      e.parts.forEach(function (p) { value ? checked.add(partKey(e, p)) : checked.delete(partKey(e, p)); });
    } else {
      value ? checked.add(e.id) : checked.delete(e.id);
    }
  }
  function allKeys() {
    var keys = [];
    ENTRIES.forEach(function (e) {
      if (e.parts.length) e.parts.forEach(function (p) { keys.push(partKey(e, p)); });
      else keys.push(e.id);
    });
    return keys;
  }

  // Zähleinheiten für die Fortschrittsanzeigen: Sammelserien (count: "parts") zählen jede Karte einzeln,
  // alle anderen Einträge zählen als eins. Ein einzelner Kartenpunkt gilt als erledigt, wenn sein Teil abgehakt ist.
  function unitsOf(e) { return e.count === 'parts' ? e.parts.length : 1; }
  function unitsDone(e) { return e.count === 'parts' ? partsDone(e) : (isDone(e) ? 1 : 0); }
  function tally(list) {
    var t = { done: 0, total: 0 };
    list.forEach(function (e) { t.done += unitsDone(e); t.total += unitsOf(e); });
    return t;
  }
  function pinDone(e, i) {
    if (e.count === 'parts') {
      for (var k = 0; k < e.parts.length; k++) {
        if (e.parts[k].pin === i) return checked.has(partKey(e, e.parts[k]));
      }
    }
    return isDone(e);
  }

  /* ───────────── DOM-Referenzen ───────────── */

  var el = {
    list: $('#list'), panelList: $('#panelList'), detail: $('#detail'), q: $('#q'),
    catChips: $('#catChips'), flagChips: $('#flagChips'), statusSeg: $('#statusSeg'),
    regionSel: $('#regionSel'), groupSel: $('#groupSel'), pinnedOnly: $('#pinnedOnly'), spoilers: $('#spoilers'),
    resultText: $('#resultText'), btnClear: $('#btnClear'), hint: $('#hint'),
    pDone: $('#pDone'), pTotal: $('#pTotal'), pPct: $('#pPct'), pBar: $('#pBar'), pBarWrap: $('#pBarWrap'),
    pillDone: $('#pillDone'), pillTotal: $('#pillTotal'), tabCount: $('#tabCount'),
    info: $('#info'), importDlg: $('#importDlg'), importText: $('#importText'), fileImport: $('#fileImport'), toast: $('#toast')
  };

  $$('.ic-slot').forEach(function (s) { s.outerHTML = icon(s.dataset.ic); });
  $('#searchIc').innerHTML = icon('search');
  $('#btnInfo').innerHTML = icon('info');
  $('#infoClose').innerHTML = icon('close');
  $('#moreIc').innerHTML = icon('sliders');

  /* ───────────── Filter ───────────── */

  var filters = { tokens: [], cats: new Set(), region: '', flags: new Set(), status: 'all', pinned: false };
  var selectedId = null;
  var revealed = new Set();   // pro Sitzung aufgedeckte Spoiler

  function matches(e) {
    var f = filters;
    if (f.cats.size && !f.cats.has(e.cat)) return false;
    if (f.region) {
      if (f.region === NO_REGION ? (e.region && REGIONS.has(e.region)) : e.region !== f.region) return false;
    }
    if (f.flags.size && !e.flags.some(function (x) { return f.flags.has(x); })) return false;
    if (f.pinned && !e.pins.length) return false;
    if (f.status !== 'all') {
      var d = isDone(e);
      if (f.status === 'open' && d) return false;
      if (f.status === 'done' && !d) return false;
    }
    for (var i = 0; i < f.tokens.length; i++) if (e.hay.indexOf(f.tokens[i]) < 0) return false;
    return true;
  }
  function filtersActive() {
    var f = filters;
    return !!(f.cats.size || f.region || f.flags.size || f.pinned || f.status !== 'all' || f.tokens.length);
  }
  function visibleEntries() {
    return ENTRIES.filter(function (e) { return matches(e) || e.id === selectedId; });
  }

  /* ───────────── Liste ───────────── */

  function groupEntries(list) {
    var byName = function (a, b) { return a.name.localeCompare(b.name, 'de'); };
    function make(key, label, color, items) {
      items.sort(byName);
      var t = tally(items);
      return { key: key, label: label, color: color, items: items, done: t.done, total: t.total };
    }
    if (settings.group === 'none') return [make('all', null, null, list.slice())];
    if (settings.group === 'region') {
      var out = DATA.regions.map(function (r) {
        return make(r.id, r.label, null, list.filter(function (e) { return e.region === r.id; }));
      }).filter(function (g) { return g.items.length; });
      var rest = list.filter(function (e) { return !e.region || !REGIONS.has(e.region); });
      if (rest.length) out.push(make(NO_REGION, 'Überall / ohne festen Ort', null, rest));
      return out;
    }
    return DATA.categories.map(function (c) {
      return make(c.id, c.label, c.color, list.filter(function (e) { return e.cat === c.id; }));
    }).filter(function (g) { return g.items.length; });
  }

  function itemHTML(e) {
    var cat = CATS.get(e.cat);
    var done = isDone(e);
    var flags = e.flags.map(function (f) {
      var fl = FLAGS.get(f);
      return '<span class="mini" title="' + esc(fl.label + ' – ' + fl.hint) + '">' + icon(FLAG_ICON[f] || 'info') + '</span>';
    }).join('');
    return '<li class="item' + (done ? ' is-done' : '') + (e.id === selectedId ? ' is-selected' : '') + '" data-id="' + esc(e.id) + '" style="--c:' + cat.color + '">' +
      '<label class="check" title="Als erledigt markieren"><input type="checkbox" data-act="toggle"' + (done ? ' checked' : '') +
        ' aria-label="' + esc(e.name) + ' – erledigt"><span class="box">' + icon('check') + '</span></label>' +
      '<button type="button" class="item-main" data-act="open">' +
        '<span class="item-title">' + esc(e.name) + '</span>' +
        '<span class="item-sub">' + esc(e.teaser) + '</span>' +
        '<span class="item-meta"><span class="tag cat"><i class="dot"></i>' + esc(cat.singular) + '</span>' +
          '<span class="tag">' + esc(e.regionLabel) + '</span>' + flags +
          (e.pins.length ? '' : '<span class="tag nopin" title="Dieser Eintrag hat keinen festen Punkt auf der Karte">ohne Kartenpunkt</span>') +
        '</span>' +
      '</button>' +
      (e.parts.length ? '<span class="item-parts" title="Teilschritte erledigt">' + partsDone(e) + '/' + e.parts.length + '</span>' : '') +
    '</li>';
  }

  function renderList(list) {
    if (!list.length) {
      el.list.innerHTML = '<div class="empty"><p>Keine Treffer für diese Filter.</p><button type="button" class="btn small" data-act="clear">Filter zurücksetzen</button></div>';
      return;
    }
    el.list.innerHTML = groupEntries(list).map(function (g) {
      return '<section class="group"' + (g.color ? ' style="--c:' + g.color + '"' : '') + '>' +
        (g.label ? '<h3><i class="dot"></i><span>' + esc(g.label) + '</span><span class="count" title="Erledigt von ' + g.total + ' abhakbaren Einheiten (bei Sammelkarten zählt jede Karte)">' + g.done + '/' + g.total + '</span></h3>' : '') +
        '<ul>' + g.items.map(itemHTML).join('') + '</ul></section>';
    }).join('');
  }

  function itemEl(id) { return el.list.querySelector('.item[data-id="' + id + '"]'); }
  function markSelected() {
    $$('.item.is-selected', el.list).forEach(function (n) { n.classList.remove('is-selected'); });
    var li = selectedId && itemEl(selectedId);
    if (li) li.classList.add('is-selected');
  }

  function render() {
    var list = visibleEntries();
    renderList(list);
    syncMarkers(list);
    var pinned = list.filter(function (e) { return e.pins.length; }).length;
    el.resultText.textContent = filtersActive()
      ? list.length + ' von ' + ENTRIES.length + ' Einträgen · ' + pinned + ' mit Kartenpunkt'
      : ENTRIES.length + ' Einträge · ' + pinned + ' mit Kartenpunkt';
    el.btnClear.hidden = !filtersActive();
    el.tabCount.textContent = filtersActive() ? '(' + list.length + ')' : '';
    el.hint.hidden = settings.hintDismissed || checked.size > 0;
    syncFilterUI();
  }

  function syncFilterUI() {
    $$('.chip', el.catChips).forEach(function (b) {
      b.setAttribute('aria-pressed', String(!filters.cats.size || filters.cats.has(b.dataset.cat)));
    });
    $$('.chip', el.flagChips).forEach(function (b) { b.setAttribute('aria-pressed', String(filters.flags.has(b.dataset.flag))); });
    $$('button', el.statusSeg).forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.status === filters.status)); });
    el.regionSel.value = filters.region;
    el.groupSel.value = settings.group;
    el.pinnedOnly.checked = filters.pinned;
    el.spoilers.checked = settings.spoilers;
  }

  function clearFilters() {
    filters.tokens = []; filters.cats.clear(); filters.region = ''; filters.flags.clear(); filters.status = 'all'; filters.pinned = false;
    el.q.value = '';
    render();
  }

  /* ───────────── Fortschrittsanzeige ───────────── */

  function syncProgress() {
    var all = tally(ENTRIES);
    var total = all.total;
    var done = all.done;
    var pct = total ? Math.round(done / total * 100) : 0;
    el.pDone.textContent = done;
    el.pTotal.textContent = total;
    el.pPct.textContent = pct + ' %';
    el.pBar.style.width = (total ? done / total * 100 : 0) + '%';
    el.pBarWrap.setAttribute('aria-valuenow', String(pct));
    el.pillDone.textContent = done;
    el.pillTotal.textContent = total;
    DATA.categories.forEach(function (c) {
      var t = tally(ENTRIES.filter(function (e) { return e.cat === c.id; }));
      var chip = $('.chip[data-cat="' + c.id + '"] small', el.catChips);
      if (chip) chip.textContent = t.done + '/' + t.total;
    });
  }

  /* ───────────── Karte ───────────── */

  var map = L.map('map', {
    crs: L.CRS.Simple, zoomSnap: 0.25, zoomDelta: 0.5, wheelPxPerZoomLevel: 110,
    minZoom: 0, maxZoom: 6, zoomControl: false, attributionControl: false, maxBoundsViscosity: 0.9
  });
  function unproj(x, y) { return L.CRS.Simple.pointToLatLng(L.point(x * SCALE, y * SCALE), TILE_ZOOM); }
  var BOUNDS = L.latLngBounds(unproj(0, POSTER.h), unproj(POSTER.w, 0));
  var VIEW = L.latLngBounds(unproj(30, POSTER.h - 30), unproj(POSTER.w - 30, 30));   // Startansicht: knapp im Poster-Rand

  L.tileLayer('map/tiles/{z}/{x}/{y}.webp', {
    tileSize: 256, minZoom: 0, maxZoom: 6, minNativeZoom: 0, maxNativeZoom: TILE_ZOOM + 1, noWrap: true, bounds: BOUNDS, keepBuffer: 3
  }).addTo(map);
  // Die letzten Kachelreihen sind mit Füllfarbe aufgefüllt: alles außerhalb des Posters dunkel abdecken
  map.createPane('mask');
  map.getPane('mask').style.zIndex = 250;
  map.getPane('mask').style.pointerEvents = 'none';
  L.polygon([
    [[-1000, -1000], [-1000, 1000], [1000, 1000], [1000, -1000]],
    [BOUNDS.getSouthWest(), BOUNDS.getNorthWest(), BOUNDS.getNorthEast(), BOUNDS.getSouthEast()]
  ], { pane: 'mask', stroke: false, fillColor: '#0d0f14', fillOpacity: 1, interactive: false }).addTo(map);
  L.control.attribution({
    prefix: '<a href="https://leafletjs.com" target="_blank" rel="noopener">Leaflet</a>'
  }).addAttribution('Karte: © Rockstar Games / Take-Two (offizielles Leonida-Poster) · inoffizielles Fan-Projekt').addTo(map);
  L.control.zoom({ position: 'topright', zoomInTitle: 'Vergrößern', zoomOutTitle: 'Verkleinern' }).addTo(map);

  function addButton(position, name, title, onClick) {
    var C = L.Control.extend({
      options: { position: position },
      onAdd: function () {
        var box = L.DomUtil.create('div', 'leaflet-bar leaflet-control');
        var a = L.DomUtil.create('a', '', box);
        a.href = '#'; a.title = title; a.setAttribute('role', 'button'); a.setAttribute('aria-label', title);
        a.innerHTML = icon(name);
        L.DomEvent.disableClickPropagation(box);
        L.DomEvent.on(a, 'click', function (ev) { L.DomEvent.preventDefault(ev); onClick(); });
        return box;
      }
    });
    return new C().addTo(map);
  }
  addButton('topright', 'home', 'Ganze Karte zeigen', function () { fitAll(true); });
  addButton('topright', 'frame', 'Alle sichtbaren Marker einpassen', function () { fitMarkers(); });

  function fitAll(animate) { map.fitBounds(VIEW, { animate: !!animate && !REDUCED.matches, padding: [4, 4] }); }
  function updateMinZoom() {
    map.invalidateSize();
    var z = map.getBoundsZoom(BOUNDS, false);
    if (isFinite(z)) map.setMinZoom(Math.max(0, z));
  }
  updateMinZoom();
  fitAll(false);
  map.options.maxBoundsViscosity = 1;
  map.setMaxBounds(BOUNDS.pad(0.3));   // etwas Spielraum, damit Punkte auch über einem Bottom-Sheet zentriert werden können

  function pinIcon(e, i, opt) {
    opt = opt || {};
    var cat = CATS.get(e.cat);
    var prec = e.pins[i].p || e.precision;
    var done = pinDone(e, i);
    var size = opt.selected ? 42 : 34;
    var cls = 'pin' + (done ? ' done' : '') + (opt.selected ? ' sel' : '');
    var inner = icon(done ? 'check' : GLYPH[e.cat]) +
      (prec === 'area' ? '<i class="pin-ring"></i>' : '') +
      (opt.selected ? '<i class="pin-pulse"></i>' : '') +
      (opt.numbered ? '<b class="pin-num">' + (i + 1) + '</b>' : '');
    return L.divIcon({
      className: cls,
      html: '<span class="pin-body" style="--c:' + cat.color + ';--on:' + onColor(cat.color) + '">' + inner + '</span>',
      iconSize: [size, size], iconAnchor: [size / 2, size / 2]
    });
  }

  var cluster = L.markerClusterGroup({
    showCoverageOnHover: false, maxClusterRadius: 38, disableClusteringAtZoom: 6, spiderfyOnMaxZoom: true,
    animate: !REDUCED.matches, animateAddingMarkers: false,
    iconCreateFunction: function (c) {
      // Zahl = Kartenpunkte im Cluster; grün umrandet, wenn alle davon erledigt sind
      var ms = c.getAllChildMarkers();
      var open = ms.filter(function (m) { return !pinDone(BY_ID.get(m.options.entryId), m.options.pinIndex); }).length;
      return L.divIcon({
        className: 'cluster' + (open ? '' : ' all-done'),
        html: '<span class="cl">' + ms.length + '</span>', iconSize: [42, 42]
      });
    }
  }).addTo(map);
  var selLayer = L.layerGroup().addTo(map);
  var markerMap = new Map();

  ENTRIES.forEach(function (e) {
    var arr = e.pins.map(function (pin, i) {
      var m = L.marker(unproj(pin.x, pin.y), { icon: pinIcon(e, i), keyboard: true, riseOnHover: true, entryId: e.id, pinIndex: i });
      if (!NO_HOVER.matches) {
        m.bindTooltip(esc(e.name) + (e.pins.length > 1 ? '<small>' + esc(pin.label) + '</small>' : ''),
          { direction: 'top', offset: [0, -16], className: 'pin-tip', opacity: 1 });
      }
      m.on('click', function () { selectEntry(e.id, { pin: i, from: 'map' }); });
      m.on('add', function () {
        var n = m.getElement();
        if (n) n.setAttribute('aria-label', e.name + (e.pins.length > 1 ? ' – ' + pin.label : ''));
      });
      return m;
    });
    markerMap.set(e.id, arr);
  });

  function syncMarkers(list) {
    var layers = [];
    list.forEach(function (e) { (markerMap.get(e.id) || []).forEach(function (m) { layers.push(m); }); });
    cluster.clearLayers();
    cluster.addLayers(layers);
  }

  function highlight(e) {
    selLayer.clearLayers();
    if (!e) return;
    e.pins.forEach(function (pin, i) {
      selLayer.addLayer(L.marker(unproj(pin.x, pin.y), {
        icon: pinIcon(e, i, { selected: true, numbered: e.pins.length > 1 }), zIndexOffset: 2000, interactive: false, keyboard: false
      }));
    });
  }

  // Planquadrat wie auf dem Poster: Zeile A–M, Spalte 1–9 (ein Feld = 1 Meile)
  function gridRef(x, y) {
    var col = Math.min(8, Math.max(0, Math.floor((x - 88) / 292))) + 1;
    var row = String.fromCharCode(65 + Math.min(12, Math.max(0, Math.floor((y - 20) / 292))));
    return row + col;
  }

  function sheetHeight() { return MOBILE.matches && el.detail.classList.contains('open') ? el.detail.offsetHeight : 0; }

  function focusEntry(e, pinIndex) {
    var pins = pinIndex != null && e.pins[pinIndex] ? [e.pins[pinIndex]] : e.pins;
    if (!pins.length) return;
    var b = L.latLngBounds(pins.map(function (p) { return unproj(p.x, p.y); }));
    if (pins.length > 1) b = b.pad(0.2);
    var sh = sheetHeight();
    var opts = {
      paddingTopLeft: [40, MOBILE.matches ? 64 : 40], paddingBottomRight: [40, sh ? sh + 24 : 40],
      maxZoom: 4.5, animate: !REDUCED.matches, duration: 0.8
    };
    map.flyToBounds(b, opts);
  }
  // Marker-Klick auf dem Smartphone: Punkt aus dem Bereich unter dem Bottom-Sheet schieben
  function ensureVisible(e, pinIndex) {
    var sh = sheetHeight();
    if (!sh) return;
    var pin = e.pins[pinIndex != null ? pinIndex : 0];
    if (!pin) return;
    var size = map.getSize();
    var pt = map.latLngToContainerPoint(unproj(pin.x, pin.y));
    var free = size.y - sh - 12;
    if (pt.y > free - 30 || pt.y < 60) map.panBy([0, pt.y - free / 2], { animate: !REDUCED.matches });
  }
  function fitMarkers() {
    var b = cluster.getBounds();
    if (b.isValid()) map.flyToBounds(b.pad(0.15), { maxZoom: 4, animate: !REDUCED.matches, paddingTopLeft: [10, 60] });
    else fitAll(true);
  }

  map.on('click', function () { if (MOBILE.matches && selectedId) closeDetail(); });

  // Hilfe zum Pflegen der Daten: Mit ?coords in der URL zeigt ein Klick auf die Karte die Poster-Koordinaten
  // und kopiert einen fertigen Pin-Eintrag für data/markers.json in die Zwischenablage.
  if (/[?&]coords\b/.test(location.search)) {
    map.on('click', function (ev) {
      var p = map.project(ev.latlng, TILE_ZOOM);
      var x = Math.round(p.x / SCALE), y = Math.round(p.y / SCALE);
      toast('x ' + x + ' · y ' + y + ' · Planquadrat ' + gridRef(x, y) + ' (kopiert)');
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText('{ "x": ' + x + ', "y": ' + y + ', "label": "" }').catch(function () {});
      }
    });
  }

  /* ───────────── Detailansicht ───────────── */

  function doneLabel(e, done) {
    if (e.parts.length) return done ? 'Alle Teilschritte erledigt' : 'Alles als erledigt markieren';
    return done ? 'Erledigt' : 'Als erledigt markieren';
  }

  // Screenshot-Links: führen direkt zum passenden Abschnitt eines Quell-Guides (die Bilder bleiben auf der Quellseite)
  function seeUrl(x) {
    var s = SOURCES.get(x.src);
    return s ? s.url.split('#')[0] + '#' + x.a : '';
  }
  function seeSite(x) {
    var s = SOURCES.get(x.src);
    return s ? s.name.split(' – ')[0] : '';
  }
  function seeTopic(x) {
    var s = SOURCES.get(x.src);
    return s ? s.name.split(' – ').slice(1).join(' – ').replace(/\s*\(nur über Suchergebnisse geprüft\)$/, '') : '';
  }
  var SEE_KIND = { img: 'Screenshot bei ', table: 'Fundort-Tabelle bei ', text: 'Abschnitt bei ' };

  function renderDetail(e, keep) {
    var cat = CATS.get(e.cat);
    var done = isDone(e);
    var showSpoiler = settings.spoilers || revealed.has(e.id) || done;
    var oldBody = $('.detail-body', el.detail);
    var scrollTop = keep && oldBody ? oldBody.scrollTop : 0;
    var focusKey = null;
    if (keep && el.detail.contains(document.activeElement)) {
      var a = document.activeElement;
      focusKey = [a.dataset.act || '', a.dataset.part || '', a.dataset.i || ''];
    }

    var flags = e.flags.map(function (f) {
      var fl = FLAGS.get(f);
      return '<span class="badge" title="' + esc(fl.hint) + '">' + icon(FLAG_ICON[f] || 'info') + esc(fl.label) + '</span>';
    }).join('');

    // Teile: Liste (mit Hinweis und Zielsymbol je Fundort) oder, bei reinen Zähler-Serien, ein Raster aus Nummern
    var pinCovered = {};
    e.parts.forEach(function (p) { if (p.pin != null && e.pins[p.pin]) pinCovered[p.pin] = true; });
    var allPinsCovered = e.pins.length > 0 && e.pins.every(function (_, i) { return pinCovered[i]; });
    var parts = '';
    if (e.parts.length) {
      var pd = partsDone(e);
      var progress = e.parts.length > 3
        ? '<div class="parts-progress"><span class="pp-text">' + pd + ' von ' + e.parts.length + ' erledigt</span>' +
          '<span class="pp-bar"><i style="width:' + Math.round(pd / e.parts.length * 100) + '%"></i></span></div>'
        : '';
      var box = function (p, aria) {
        return '<input type="checkbox" data-act="part" data-part="' + esc(p.id) + '"' + (checked.has(partKey(e, p)) ? ' checked' : '') +
          (aria ? ' aria-label="' + esc(aria) + '"' : '') + '>';
      };
      if (e.partsGrid) {
        parts = progress + '<ul class="parts parts-grid">' + e.parts.map(function (p, i) {
          return '<li><label class="cell" title="' + esc(p.label) + '">' + box(p, p.label) +
            '<span class="cell-box">' + (i + 1) + '</span></label></li>';
        }).join('') + '</ul>';
      } else {
        parts = progress + '<ul class="parts">' + e.parts.map(function (p) {
          var hasPin = p.pin != null && e.pins[p.pin];
          return '<li class="part-row"><label class="part"><span class="check">' + box(p) + '<span class="box">' + icon('check') + '</span></span>' +
            '<span class="part-text"><span class="part-label">' +
              (hasPin && e.pins.length > 1 ? '<b class="pnum" title="Nummer des Kartenpunkts">' + (p.pin + 1) + '</b>' : '') + esc(p.label) + '</span>' +
              (p.hint ? '<small class="part-hint">' + esc(p.hint) + '</small>' : '') + '</span></label>' +
            (p.see && p.see[0] && seeUrl(p.see[0]) ? '<a class="part-loc part-see" href="' + esc(seeUrl(p.see[0])) + '" target="_blank" rel="noopener noreferrer"' +
              ' aria-label="' + esc(SEE_KIND[p.see[0].kind] + seeSite(p.see[0]) + ': ' + p.label) + ' (öffnet neuen Tab)" title="' +
              esc(SEE_KIND[p.see[0].kind] + seeSite(p.see[0])) + '">' + icon('camera') + '</a>' : '') +
            (hasPin ? '<button type="button" class="part-loc" data-act="part-pin" data-i="' + p.pin + '" aria-label="Auf der Karte zeigen: ' + esc(p.label) +
              '" title="Auf der Karte zeigen">' + icon('target') + '</button>' : '') + '</li>';
        }).join('') + '</ul>';
      }
      if (allPinsCovered) {
        parts += '<p class="parts-note">Das Zielsymbol zeigt die ungefähre Gegend auf der Karte – der Punkt steht mittig im genannten Ortsteil.</p>';
      }
      parts = '<div class="parts-block">' + parts + '</div>';
    }

    var pins;
    if (allPinsCovered) {
      pins = '';
    } else if (e.pins.length) {
      pins = '<section><h3>Auf der Karte</h3><div class="pins">' + e.pins.map(function (p, i) {
        var prec = p.p || e.precision;
        return '<button type="button" class="pin-btn" data-act="pin" data-i="' + i + '">' +
          '<span class="num">' + (e.pins.length > 1 ? (i + 1) : icon('target')) + '</span>' +
          '<span class="lbl">' + esc(p.label) + '</span>' +
          '<span class="grid" title="Planquadrat auf dem Poster (Zeile A–M, Spalte 1–9)">' + gridRef(p.x, p.y) + '</span>' +
          '<span class="prec" title="' + esc(DATA.meta.precision[prec] || '') + '">' + esc(PREC_SHORT[prec] || '') + '</span></button>';
      }).join('') + '</div></section>';
    } else {
      pins = '<section><h3>Auf der Karte</h3><p class="nopin-note">Kein fester Kartenpunkt: Dieser Eintrag lässt sich keinem einzelnen Ort zuordnen ' +
        '(passiert zufällig, überall im Spiel oder ist noch nicht verortet). Hinweise stehen oben unter „Ort“.</p></section>';
    }

    var spoiler = showSpoiler
      ? '<section><h3>Anleitung</h3><ul class="steps">' + e.details.map(function (d) { return '<li>' + esc(d) + '</li>'; }).join('') + '</ul>' +
        (e.reward ? '<p class="reward"><strong>Belohnung:</strong> ' + esc(e.reward) + '</p>' : '') +
        (!settings.spoilers && !done ? '<button type="button" class="link spoiler-hide" data-act="hide-spoiler">Wieder ausblenden</button>' : '') +
        '</section>'
      : '<section><button type="button" class="spoiler-btn" data-act="reveal">' + icon('eye') + 'Anleitung' + (e.reward ? ' &amp; Belohnung' : '') + ' anzeigen (Spoiler)</button></section>';

    var precText = e.pins.length
      ? '<p><b>Kartenposition: ' + esc(PREC_LONG[e.precision] || '') + '</b> – ' + esc(DATA.meta.precision[e.precision] || '') + '</p>' : '';
    var quality = '<section><h3>Verlässlichkeit</h3><div class="quality">' +
      '<p><b>Quellenlage: ' + esc(CONF_LONG[e.confidence] || '') + '</b> – ' + esc(DATA.meta.confidence[e.confidence] || '') + '</p>' +
      precText + (e.notes ? '<p class="note">' + esc(e.notes) + '</p>' : '') + '</div></section>';

    var see = (e.see || []).filter(function (x) { return seeUrl(x); });
    var partSee = e.parts.some(function (p) { return p.see && p.see.length; });
    var seeBlock = see.length
      ? '<section><h3>Bilder in den Quellen</h3><div class="see">' + see.map(function (x) {
          return '<a class="see-link" href="' + esc(seeUrl(x)) + '" target="_blank" rel="noopener noreferrer">' +
            '<span class="see-ic">' + icon(x.kind === 'table' ? 'list' : 'camera') + '</span>' +
            '<span class="see-text"><b>' + esc(SEE_KIND[x.kind] + seeSite(x)) + '</b>' +
            '<small>' + (showSpoiler ? 'Abschnitt „' + esc(x.t) + '“' : esc(seeTopic(x))) + '</small></span>' + icon('external') + '</a>';
        }).join('') + '</div><p class="see-note">' + (see.some(function (x) { return x.kind === 'table'; })
          ? 'Springt im Guide zur Tabelle mit diesem Fundort (Bild und Text gehören der jeweiligen Seite).'
          : 'Springt im Guide direkt zum Abschnitt mit den Screenshots. Die Bilder gehören der jeweiligen Seite.') + '</p></section>'
      : (partSee ? '<section><h3>Bilder in den Quellen</h3><p class="see-note">Das Kamerasymbol neben einem Teil öffnet den Guide-Abschnitt mit dessen Screenshot.</p></section>' : '');

    var sources = e.src.map(function (id) {
      var s = SOURCES.get(id);
      return s ? '<li><a href="' + esc(s.url) + '" target="_blank" rel="noopener noreferrer">' + icon('external') + esc(s.name) + '</a></li>' : '';
    }).join('');

    el.detail.style.setProperty('--c', cat.color);
    el.detail.style.setProperty('--on', onColor(cat.color));
    el.detail.dataset.spoiler = showSpoiler ? '1' : '0';
    el.detail.innerHTML =
      '<div class="detail-head">' +
        '<div class="kicker"><i class="dot"></i><span>' + esc(cat.singular) + ' · ' + esc(e.regionLabel) + '</span></div>' +
        '<button type="button" class="icon-btn" data-act="close" aria-label="Details schließen" title="Schließen (Esc)">' + icon('close') + '</button>' +
        '<h2 tabindex="-1">' + esc(e.name) + '</h2>' +
      '</div>' +
      '<div class="detail-body">' +
        '<button type="button" class="done-btn" data-act="toggle" aria-pressed="' + done + '"><span class="box">' + icon('check') + '</span>' +
          '<span class="done-label">' + esc(doneLabel(e, done)) + '</span></button>' +
        parts +
        '<p class="teaser">' + esc(e.teaser) + '</p>' +
        '<dl class="facts"><div><dt>Ort</dt><dd>' + esc(e.area) + '</dd></div>' +
          (e.when ? '<div><dt>Wann</dt><dd>' + esc(e.when) + '</dd></div>' : '') + '</dl>' +
        (flags ? '<div class="badges">' + flags + '</div>' : '') +
        seeBlock + pins + spoiler + quality +
        (sources ? '<section><h3>Quellen</h3><ul class="sources">' + sources + '</ul></section>' : '') +
        '<div class="detail-actions"><button type="button" class="btn small" data-act="copy">' + icon('link') + 'Link kopieren</button></div>' +
      '</div>';

    var body = $('.detail-body', el.detail);
    if (body) body.scrollTop = scrollTop;
    if (focusKey) {
      var sel = '[data-act="' + focusKey[0] + '"]' + (focusKey[1] ? '[data-part="' + focusKey[1] + '"]' : '') + (focusKey[2] ? '[data-i="' + focusKey[2] + '"]' : '');
      var n = $(sel, el.detail);
      if (n) n.focus({ preventScroll: true });
    }
  }

  function syncDetail(e) {
    if (selectedId !== e.id) return;
    var done = isDone(e);
    var wantSpoiler = settings.spoilers || revealed.has(e.id) || done;
    if ((el.detail.dataset.spoiler === '1') !== wantSpoiler) { renderDetail(e, true); return; }
    var btn = $('.done-btn', el.detail);
    if (btn) {
      btn.setAttribute('aria-pressed', String(done));
      $('.done-label', btn).textContent = doneLabel(e, done);
    }
    e.parts.forEach(function (p) {
      var cb = $('input[data-part="' + p.id + '"]', el.detail);
      if (cb) cb.checked = checked.has(partKey(e, p));
    });
    var pp = $('.parts-progress', el.detail);
    if (pp) {
      var pd = partsDone(e);
      $('.pp-text', pp).textContent = pd + ' von ' + e.parts.length + ' erledigt';
      $('.pp-bar i', pp).style.width = Math.round(pd / e.parts.length * 100) + '%';
    }
  }

  function selectEntry(id, opts) {
    var e = BY_ID.get(id);
    if (!e) return;
    opts = opts || {};
    var from = opts.from || 'api';
    var fly = opts.fly != null ? opts.fly : from !== 'map';
    selectedId = id;
    if (!itemEl(id)) render();
    renderDetail(e);
    el.detail.classList.add('open');
    el.detail.removeAttribute('inert');
    highlight(e);
    markSelected();
    document.title = e.name + ' – Leonida Secrets';
    writeHash();
    if (MOBILE.matches && from !== 'map') setView('map');
    requestAnimationFrame(function () {
      if (fly) focusEntry(e, opts.pin); else ensureVisible(e, opts.pin);
      var h = $('h2', el.detail);
      if (h && from !== 'map') h.focus({ preventScroll: true });
    });
    var li = itemEl(id);
    if (li && from !== 'list' && !MOBILE.matches) li.scrollIntoView({ block: 'nearest' });
  }

  function closeDetail() {
    var prev = selectedId;
    var hadFocus = el.detail.contains(document.activeElement);
    selectedId = null;
    el.detail.classList.remove('open');
    el.detail.setAttribute('inert', '');
    highlight(null);
    document.title = BASE_TITLE;
    writeHash();
    if (prev && !matches(BY_ID.get(prev))) render(); else markSelected();
    if (hadFocus && prev) {
      var li = itemEl(prev);
      var b = li && $('.item-main', li);
      if (b && !MOBILE.matches) b.focus({ preventScroll: true });
    }
  }

  /* ───────────── Abhaken ───────────── */

  var renderTimer = 0;
  function changed(e) {
    persist();
    syncEntry(e);
    syncProgress();
    el.hint.hidden = true;
    if (filters.status !== 'all') {
      clearTimeout(renderTimer);
      renderTimer = setTimeout(render, 650);
    }
  }
  function syncEntry(e) {
    var li = itemEl(e.id);
    var done = isDone(e);
    if (li) {
      li.classList.toggle('is-done', done);
      $('input[data-act="toggle"]', li).checked = done;
      var pp = $('.item-parts', li);
      if (pp) pp.textContent = partsDone(e) + '/' + e.parts.length;
      var g = li.closest('.group');
      var cnt = g && $('.count', g);
      if (cnt) {
        var t = tally($$('.item', g).map(function (n) { return BY_ID.get(n.dataset.id); }));
        cnt.textContent = t.done + '/' + t.total;
      }
    }
    (markerMap.get(e.id) || []).forEach(function (m, i) { m.setIcon(pinIcon(e, i)); });
    cluster.refreshClusters();
    if (selectedId === e.id) { highlight(e); syncDetail(e); }
  }
  function toggleEntry(id) {
    var e = BY_ID.get(id);
    if (!e) return;
    setEntryDone(e, !isDone(e));
    changed(e);
  }
  function togglePart(id, partId, value) {
    var e = BY_ID.get(id);
    if (!e) return;
    var key = e.id + '#' + partId;
    if (value) checked.add(key); else checked.delete(key);
    changed(e);
  }
  function refreshAll() {
    render();
    syncProgress();
    ENTRIES.forEach(function (e) { (markerMap.get(e.id) || []).forEach(function (m, i) { m.setIcon(pinIcon(e, i)); }); });
    cluster.refreshClusters();
    if (selectedId) { var e = BY_ID.get(selectedId); highlight(e); renderDetail(e, true); }
  }

  /* ───────────── Export / Import / Zurücksetzen ───────────── */

  var toastTimer = 0;
  function toast(msg) {
    el.toast.textContent = msg;
    el.toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.toast.classList.remove('show'); }, 3200);
  }

  function exportProgress() {
    var payload = {
      app: 'leonida-secrets', version: 1, exported: new Date().toISOString(), dataUpdated: DATA.meta.updated,
      done: tally(ENTRIES).done, checked: Array.from(checked).sort()
    };
    var blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'leonida-secrets-fortschritt-' + new Date().toISOString().slice(0, 10) + '.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
    toast('Fortschritt exportiert');
  }

  var pendingImport = null;
  function handleImportFile(file) {
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var obj = JSON.parse(String(reader.result));
        if (!obj || obj.app !== 'leonida-secrets' || !Array.isArray(obj.checked)) throw new Error('format');
        var valid = new Set(allKeys());
        var keys = obj.checked.filter(function (k) { return typeof k === 'string' && valid.has(k); });
        pendingImport = keys;
        var fresh = keys.filter(function (k) { return !checked.has(k); }).length;
        el.importText.textContent = 'Die Datei enthält ' + keys.length + ' abgehakte Punkte, davon ' + fresh + ' neue. ' +
          'Zusammenführen behält deinen jetzigen Stand und fügt die Datei hinzu; Ersetzen überschreibt ihn.';
        el.importDlg.showModal();
      } catch (err) {
        toast('Diese Datei ist kein gültiger Export dieser Karte.');
      }
    };
    reader.onerror = function () { toast('Die Datei konnte nicht gelesen werden.'); };
    reader.readAsText(file);
  }
  function applyImport(replace) {
    if (!pendingImport) return;
    if (replace) checked.clear();
    pendingImport.forEach(function (k) { checked.add(k); });
    pendingImport = null;
    persist();
    el.importDlg.close();
    refreshAll();
    toast('Fortschritt importiert');
  }
  function resetProgress() {
    var n = tally(ENTRIES).done;
    if (!checked.size) { toast('Es ist noch nichts abgehakt.'); return; }
    if (!window.confirm('Wirklich den gesamten Fortschritt löschen (' + n + ' erledigte Punkte)? Das lässt sich nicht rückgängig machen – exportiere ihn vorher, wenn du ihn behalten willst.')) return;
    checked.clear();
    persist();
    refreshAll();
    toast('Fortschritt zurückgesetzt');
  }
  function copyLink(id) {
    var url = location.href.split('#')[0] + '#e=' + id;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(function () { toast('Link kopiert'); }, function () { window.prompt('Link zum Kopieren:', url); });
    } else {
      window.prompt('Link zum Kopieren:', url);
    }
  }

  /* ───────────── Ansichtswechsel, URL ───────────── */

  function setView(view) {
    appEl.dataset.view = view;
    $$('#tabs [data-view]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.view === view)); });
    if (view === 'map') setTimeout(function () { map.invalidateSize(); }, 30);
    if (view === 'list') el.panelList.scrollTop = 0;
  }
  function writeHash() {
    var h = selectedId ? '#e=' + selectedId : '';
    if (location.hash === h || (!h && !location.hash)) return;
    try { history.replaceState(null, '', h || location.pathname + location.search); } catch (err) { /* file:// o. Ä. */ }
  }
  function applyHash() {
    var m = /^#e=([a-z0-9-]+)$/i.exec(location.hash);
    if (m && BY_ID.has(m[1])) { if (m[1] !== selectedId) selectEntry(m[1], { from: 'hash' }); }
    else if (selectedId && !location.hash) closeDetail();
  }

  /* ───────────── Info-Dialog ───────────── */

  function sample(catId, ring, done) {
    var c = CATS.get(catId);
    return '<span class="sample"><span class="pin' + (done ? ' done' : '') + '"><span class="pin-body" style="--c:' + c.color + ';--on:' + onColor(c.color) + '">' +
      icon(done ? 'check' : GLYPH[catId]) + (ring ? '<i class="pin-ring"></i>' : '') + '</span></span></span>';
  }
  function buildInfo() {
    var rows = DATA.categories.map(function (c) {
      return '<li class="legend-row">' + sample(c.id) + '<span><b>' + esc(c.label) + '</b></span></li>';
    });
    rows.push('<li class="legend-row">' + sample('secret', true) + '<span><b>Gestrichelter Ring</b> – nur die Gegend ist bekannt, der Punkt steht mittendrin.</span></li>');
    rows.push('<li class="legend-row">' + sample('secret', false, true) + '<span><b>Abgehakt</b> – der Marker wird grün und blass.</span></li>');
    $('#infoLegend').innerHTML = rows.join('');
    $('#infoQuality').innerHTML =
      Object.keys(PREC_LONG).map(function (k) {
        return '<li><b>Kartenposition „' + esc(PREC_LONG[k]) + '“:</b> ' + esc(DATA.meta.precision[k]) + '</li>';
      }).join('') +
      Object.keys(CONF_LONG).map(function (k) {
        return '<li><b>Quellenlage „' + esc(CONF_LONG[k]) + '“:</b> ' + esc(DATA.meta.confidence[k]) + '</li>';
      }).join('');
    $('#infoDate').textContent = DATA.meta.updated.split('-').reverse().join('.');
    $('#infoSources').innerHTML = DATA.sources.map(function (s) {
      return '<li><a href="' + esc(s.url) + '" target="_blank" rel="noopener noreferrer">' + esc(s.name) + '</a></li>';
    }).join('');
  }

  /* ───────────── Bedienelemente aufbauen ───────────── */

  function buildControls() {
    el.catChips.innerHTML = DATA.categories.map(function (c) {
      return '<button type="button" class="chip" data-cat="' + c.id + '" style="--c:' + c.color + '" aria-pressed="true">' +
        '<i class="dot"></i><span>' + esc(c.label) + '</span><small></small></button>';
    }).join('');
    el.flagChips.innerHTML = DATA.flags.map(function (f) {
      return '<button type="button" class="chip" data-flag="' + f.id + '" aria-pressed="false" title="' + esc(f.hint) + '">' +
        icon(FLAG_ICON[f.id] || 'info') + '<span>' + esc(f.label) + '</span></button>';
    }).join('');
    var noReg = ENTRIES.filter(function (e) { return !e.region || !REGIONS.has(e.region); }).length;
    el.regionSel.innerHTML = '<option value="">Alle Regionen</option>' + DATA.regions.map(function (r) {
      var n = ENTRIES.filter(function (e) { return e.region === r.id; }).length;
      return '<option value="' + r.id + '">' + esc(r.label) + ' (' + n + ')</option>';
    }).join('') + '<option value="' + NO_REGION + '">Überall / ohne festen Ort (' + noReg + ')</option>';
  }

  function bindEvents() {
    // Suche
    el.q.addEventListener('input', debounce(function () {
      filters.tokens = norm(el.q.value).split(/\s+/).filter(Boolean);
      render();
    }, 90));
    el.q.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && el.q.value) { el.q.value = ''; filters.tokens = []; render(); ev.stopPropagation(); } });

    // Kategorien: erster Klick = nur diese; weitere Klicks fügen hinzu/entfernen; leer = alle
    el.catChips.addEventListener('click', function (ev) {
      var b = ev.target.closest('.chip'); if (!b) return;
      var c = b.dataset.cat;
      if (!filters.cats.size) filters.cats.add(c);
      else if (filters.cats.has(c)) filters.cats.delete(c);
      else filters.cats.add(c);
      if (filters.cats.size === DATA.categories.length) filters.cats.clear();
      render();
    });
    el.flagChips.addEventListener('click', function (ev) {
      var b = ev.target.closest('.chip'); if (!b) return;
      var f = b.dataset.flag;
      if (filters.flags.has(f)) filters.flags.delete(f); else filters.flags.add(f);
      render();
    });
    el.statusSeg.addEventListener('click', function (ev) {
      var b = ev.target.closest('button'); if (!b) return;
      filters.status = b.dataset.status;
      render();
    });
    el.regionSel.addEventListener('change', function () { filters.region = el.regionSel.value; render(); });
    el.groupSel.addEventListener('change', function () { settings.group = el.groupSel.value; persist(); render(); });
    el.pinnedOnly.addEventListener('change', function () { filters.pinned = el.pinnedOnly.checked; render(); });
    el.spoilers.addEventListener('change', function () {
      settings.spoilers = el.spoilers.checked; persist();
      if (selectedId) renderDetail(BY_ID.get(selectedId), true);
    });
    el.btnClear.addEventListener('click', clearFilters);

    // Liste
    el.list.addEventListener('change', function (ev) {
      var cb = ev.target.closest('input[data-act="toggle"]'); if (!cb) return;
      toggleEntry(cb.closest('.item').dataset.id);
    });
    el.list.addEventListener('click', function (ev) {
      var clr = ev.target.closest('[data-act="clear"]');
      if (clr) { clearFilters(); return; }
      var btn = ev.target.closest('[data-act="open"]'); if (!btn) return;
      selectEntry(btn.closest('.item').dataset.id, { from: 'list' });
    });
    $('#btnHintClose').addEventListener('click', function () { settings.hintDismissed = true; persist(); el.hint.hidden = true; });

    // Detail
    el.detail.addEventListener('click', function (ev) {
      var t = ev.target.closest('[data-act]');
      if (!t || !selectedId) return;
      var e = BY_ID.get(selectedId);
      switch (t.dataset.act) {
        case 'close': closeDetail(); break;
        case 'toggle': toggleEntry(e.id); break;
        case 'reveal': revealed.add(e.id); renderDetail(e, true); break;
        case 'hide-spoiler': revealed.delete(e.id); renderDetail(e, true); break;
        case 'pin': case 'part-pin': focusEntry(e, +t.dataset.i); break;
        case 'copy': copyLink(e.id); break;
      }
    });
    el.detail.addEventListener('change', function (ev) {
      var cb = ev.target.closest('input[data-act="part"]');
      if (cb && selectedId) togglePart(selectedId, cb.dataset.part, cb.checked);
    });

    // Fuß der Liste
    $('#btnExport').addEventListener('click', exportProgress);
    $('#btnImport').addEventListener('click', function () { el.fileImport.click(); });
    $('#btnReset').addEventListener('click', resetProgress);
    el.fileImport.addEventListener('change', function () {
      var f = el.fileImport.files && el.fileImport.files[0];
      el.fileImport.value = '';
      if (f) handleImportFile(f);
    });
    $('#importMerge').addEventListener('click', function () { applyImport(false); });
    $('#importReplace').addEventListener('click', function () { applyImport(true); });
    $('#importCancel').addEventListener('click', function () { pendingImport = null; el.importDlg.close(); });

    // Info
    function openInfo() { el.info.showModal(); }
    $('#btnInfo').addEventListener('click', openInfo);
    $('#tabInfo').addEventListener('click', openInfo);
    [el.info, el.importDlg].forEach(function (d) {
      d.addEventListener('click', function (ev) { if (ev.target === d) d.close(); });
    });

    // Smartphone-Navigation
    $$('#tabs [data-view]').forEach(function (b) { b.addEventListener('click', function () { setView(b.dataset.view); }); });
    $('#pillProgress').addEventListener('click', function () { setView('list'); });

    // Tastatur
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && selectedId && !document.querySelector('dialog[open]')) { closeDetail(); return; }
      if (ev.key === '/' && !MOBILE.matches && !/^(INPUT|SELECT|TEXTAREA)$/.test(document.activeElement.tagName)) {
        ev.preventDefault();
        el.q.focus();
      }
    });

    window.addEventListener('hashchange', applyHash);
    window.addEventListener('resize', debounce(updateMinZoom, 150));
    var onBreakpoint = function () { setView('map'); setTimeout(updateMinZoom, 60); };
    if (MOBILE.addEventListener) MOBILE.addEventListener('change', onBreakpoint);
    window.addEventListener('storage', function (ev) {
      if (ev.key !== STORAGE_KEY) return;
      loadState();
      refreshAll();
    });
  }

  /* ───────────── Start ───────────── */

  buildControls();
  buildInfo();
  bindEvents();
  render();
  syncProgress();
  applyHash();
  if (!store.ok) toast('Speichern im Browser nicht möglich – bitte den Fortschritt regelmäßig exportieren.');

  // für Tests und Debugging
  window.__leonida = { map: map, unproj: unproj, state: function () { return { checked: Array.from(checked), selected: selectedId, filters: filters }; } };
})();
