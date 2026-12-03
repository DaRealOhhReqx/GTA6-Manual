# Leonida Secrets – GTA-6-Easter-Egg-Karte zum Abhaken

Eine **inoffizielle, interaktive Karte** von Leonida (Grand Theft Auto VI), die ausschließlich **Easter Eggs, Geheimnisse, Zufallsereignisse und Fundstücke** zeigt – auf Rockstars **offizieller Karte** (Leonida-Poster). Jeden Eintrag kannst du **abhaken**; der Fortschritt bleibt im Browser gespeichert.

| Desktop | Smartphone |
| --- | --- |
| ![Desktop-Ansicht](docs/screenshot-desktop.jpg) | ![Smartphone-Ansicht](docs/screenshot-mobile.jpg) |

> **Stand der Daten: 3. Dezember 2026.** Das Spiel ist neu, die Quellen sind Community-Seiten und stimmen nicht immer überein. Lies bitte den Abschnitt [Wie verlässlich sind die Daten?](#wie-verlässlich-sind-die-daten), bevor du dich auf eine Position verlässt.

## Inhalt

- 70 Einträge in vier Kategorien: **Easter Eggs** (35), **Geheimnisse & Rätsel** (16), **Zufälle & Events** (12), **Fundstücke** (7)
- 47 Einträge haben einen oder mehrere **Kartenpunkte** (zusammen 58 Pins), 23 Einträge sind bewusst **ohne Kartenpunkt** (Position unbekannt oder nicht ortsgebunden) und stehen trotzdem in der Liste
- Pro Eintrag: Kurzbeschreibung, Gegend, Uhrzeit-/Wetter-Hinweise, Schritt-für-Schritt-Anleitung, Belohnung, Verlässlichkeit und **Links zu den Quellen**
- Alle Texte sind auf Deutsch und in eigenen Worten zusammengefasst

## Funktionen

- **Abhaken** per Checkbox in der Liste oder im Detailfenster; Gesamtfortschritt mit Balken und Prozentzahl
- **Teilschritte**: Mehrstufige Einträge (z. B. „The Final Flush“) haben eine eigene Checkliste – der Eintrag gilt als erledigt, sobald **alle** Teile erledigt sind
- **Karte** mit Rockstars offiziellem Kartenbild (Zoom, Verschieben, Ortsraster A–M / 1–9), Pins nach Kategorie eingefärbt, Gruppierung bei kleinem Zoom, erledigte Pins werden grün
- **Suche** (Umlaute und ß sind egal: „ae“ findet „ä“, „ss“ findet „ß“), **Filter** nach Kategorie, Status (Alle/Offen/Erledigt), Region und Eigenschaften (Dauerbonus, nachts, Boot/Tauchen, Story-Fortschritt), „nur mit Kartenpunkt“, Gruppierung nach Kategorie/Region/A–Z
- **Spoilerschutz**: Anleitungen und Belohnungen sind pro Eintrag zugeklappt; ein globaler Schalter zeigt alles. Bei erledigten Einträgen ist die Anleitung immer sichtbar
- **Export / Import** des Fortschritts als JSON-Datei (Zusammenführen oder Ersetzen) – zum Sichern oder für ein anderes Gerät
- **Direktlinks**: `index.html#e=<id>` öffnet einen Eintrag (im Detailfenster: „Link kopieren“)
- **Tastatur** (Desktop): `/` springt in die Suche, `Esc` schließt das Detailfenster bzw. leert die Suche
- **Smartphone-Layout** (< 900 px): Karte im Vollbild, untere Navigation (Karte · Liste · Info), Details als Bottom-Sheet; der gewählte Pin bleibt über dem Sheet sichtbar
- Läuft **ohne Build-Schritt und ohne Server-Code** – auch direkt per Doppelklick auf `index.html` (`file://`)

## Starten

Am einfachsten: `index.html` im Browser öffnen. Für den Betrieb über einen lokalen Webserver:

```bash
python3 -m http.server 8000
```

Dann <http://127.0.0.1:8000/index.html> öffnen.

### Auf GitHub Pages veröffentlichen

Die Seite ist rein statisch. In den Repository-Einstellungen unter **Pages** den Branch und den Ordner `/ (root)` wählen – fertig. Die Leaflet-Bibliotheken liegen in `vendor/`, es werden **keine externen Dienste** geladen. Die Datei `.nojekyll` verhindert, dass GitHub die Seite durch Jekyll schickt.

> Bevor du die Seite öffentlich machst, lies den Abschnitt [Rechtliches](#rechtliches).

## Bedienung in Kürze

1. In der Liste (Desktop: links, Smartphone: Tab „Liste“) einen Eintrag antippen – die Karte fliegt zum Pin und das Detailfenster öffnet sich.
2. **„Erledigt“** im Detailfenster oder die Checkbox in der Liste hakt den Eintrag ab. Bei Einträgen mit Teilschritten hakst du die Teile einzeln ab.
3. Mit den Chips oben nach Kategorie filtern (erster Klick = nur diese Kategorie, weitere Klicks fügen hinzu oder entfernen). Unter „Weitere Filter & Ansicht“ gibt es Region, Eigenschaften und Gruppierung.
4. Mit **Export** sicherst du deinen Fortschritt als Datei, mit **Import** spielst du ihn auf einem anderen Gerät oder in einem anderen Browser wieder ein.

Der Fortschritt liegt im `localStorage` des Browsers (Schlüssel `leonida-secrets:v1`). Löschst du die Browserdaten, ist er weg – exportiere ihn also gelegentlich.

## Projektstruktur

```
index.html            Seitengerüst (Liste, Karte, Detailfenster, Dialoge)
css/app.css           Design (dunkles Thema, Desktop- und Smartphone-Layout)
js/app.js             gesamte App-Logik (Filter, Karte, Abhaken, Speichern, Export/Import)
data/markers.json     Quelle der Wahrheit: alle Einträge, Quellen, Kategorien, Regionen
data/markers.js       daraus erzeugt (window.LEONIDA_DATA) – das lädt die App
map/tiles/            Kartenkacheln z0–z5 (256 px, WebP)
map/preview.jpg       Vorschaubild des Posters (nur für den Wasser-Check der Werkzeuge)
vendor/               Leaflet 1.9.4 (BSD-2) und Leaflet.markercluster 1.5.3 (MIT) mit Lizenzen
tools/build_data.py   prüft markers.json und erzeugt markers.js
tools/build_tiles.py  zerlegt das Rockstar-Poster in Kacheln
tests/                End-to-End-Tests (Playwright) für Desktop und Smartphone
docs/                 Screenshots für diese README
```

## Daten bearbeiten

Alle Einträge stehen in **`data/markers.json`**. Nach jeder Änderung:

```bash
python3 -I tools/build_data.py
```

Das Skript prüft die Daten (Pflichtfelder, bekannte Kategorien/Regionen/Quellen, Pins innerhalb der Karte, …) und schreibt `data/markers.js`. Weitere Optionen:

```bash
python3 -I tools/build_data.py --check                         # nur prüfen; Fehler, wenn markers.js veraltet ist
python3 -I tools/build_data.py --land map/preview.jpg          # warnt, wenn ein Land-Pin im Wasser liegt (benötigt: pip install pillow)
```

### Felder eines Eintrags

| Feld | Bedeutung |
| --- | --- |
| `id` | eindeutige Kennung (Kleinbuchstaben, Ziffern, Bindestriche). **Nie umbenennen** – gespeicherte Häkchen hängen an der ID |
| `cat` | `secret`, `easter`, `event` oder `find` |
| `name`, `teaser` | Titel und Einzeiler für die Liste |
| `en` | englische Suchbegriffe (nur für die Suche, nicht sichtbar) |
| `area` | Gegend in Worten |
| `region` | `vice-city`, `vice-dale`, `keys`, `mariana`, `kelly`, `leonard`, `lummox` oder `null` (grobe Einordnung) |
| `precision` | `good`, `approx`, `area` oder `none` (ohne Pins); ein einzelner Pin kann mit `"p"` abweichen |
| `pins` | Liste von `{ "x", "y", "label", "p"? }` in Poster-Einheiten (siehe unten); leer = kein Kartenpunkt |
| `when` | optional: Uhrzeit, Wetter oder Voraussetzung |
| `flags` | optional: `perm` (Dauerbonus), `night`, `water`, `story` |
| `parts` | optional: Teilschritte `{ "id", "label" }` (mindestens zwei). **Teil-IDs nie umbenennen** |
| `details` | Liste von Absätzen (Anleitung) – wird durch den Spoilerschutz verdeckt |
| `reward` | Belohnung |
| `confidence` | `confirmed`, `reported` oder `unsure` |
| `notes` | optional: Widersprüche und Unsicherheiten zwischen Quellen |
| `src` | Liste von Quellen-IDs aus dem Abschnitt `sources` (mindestens eine) |

### Koordinaten und Planquadrate

Alle Positionen sind **Poster-Einheiten**: Pixel im 2805 × 3840 großen Vorschaubild von Rockstars Poster. Das Ortsraster des Posters hat die Spalten **1–9** und die Zeilen **A–M**; ein Feld misst 292 Einheiten und entspricht einer Meile (rund 181 Einheiten pro Kilometer).

**Koordinaten auslesen:** Öffne die Seite mit `?coords` (z. B. `index.html?coords`). Ein Klick auf die Karte zeigt `x · y · Planquadrat` an und kopiert `{ "x": …, "y": …, "label": "" }` in die Zwischenablage – bereit zum Einfügen in `markers.json`.

### Kartenkacheln neu erzeugen

Nur nötig, wenn sich das Rockstar-Poster ändert. Die druckfähige JPG-Version von „Leonida Map & Cover Art Poster“ steht auf der [Medien-Seite von Rockstar Games](https://www.rockstargames.com/VI/media) zum Download bereit (rund 5775 × 7900 px, CMYK).

```bash
pip install pillow
python3 -I tools/build_tiles.py <heruntergeladenes-poster.jpg> map
```

Das Skript wandelt das CMYK-Bild mit dem eingebetteten Farbprofil nach sRGB um und schreibt die Kacheln (Zoomstufen 0–5, WebP) sowie `map/preview.jpg`.

## Wie verlässlich sind die Daten?

Die Karte ist **so genau wie ihre Quellen**. Jeder Eintrag trägt zwei Angaben:

**Genauigkeit der Position**

- *passt zur Quellenkarte und zur Beschreibung* (etwa ±0,1 Meile)
- *geschätzt oder auf Land korrigiert* (etwa ±0,3 Meilen) – viele Pins stammen von Quellenkarten, die ich auf das offizielle Poster übertragen habe, und wurden von Hand nachgebessert
- *nur die Gegend ist bekannt* – der Punkt steht mitten in der Stadt oder Region (gestrichelter Ring auf der Karte; z. B. die Skunk-Ape-Statuen)

**Verlässlichkeit der Information**

- *bestätigt*: mehrere Quellen stimmen überein (32 Einträge)
- *gemeldet*: nur eine Quelle (35 Einträge)
- *unsicher*: widersprüchlich oder nicht überprüfbar (3 Einträge)

### Bekannte Lücken und Widersprüche

- **Project Rumba**: nur bei Beebom belegt, keine Position in den Quellen → ohne Kartenpunkt, „unsicher“
- **Haunted Car**: Position nur ungefähr (Straße nördlich von Brets „Killtelligence Provisions“, Lummox County, 1–4 Uhr nachts); die Quellenkarte war nicht abrufbar → „unsicher“
- **Trevor-Radiosender**: Stimme nicht bestätigt → „unsicher“
- **Pennywise (Haymarket)**: Quellen widersprechen sich bei Belohnung und Ablauf
- **Freddie (Belohnung)**: 5.000 $ oder 10.000 $ je nach Quelle
- **Giant Crab (Tresorcode)**: 0072 oder 00072 je nach Quelle

Wo Quellen sich widersprechen, steht das im Feld `notes` des Eintrags (im Detailfenster als Hinweis sichtbar).

### Was bewusst fehlt

Große Sammelreihen würden die Karte unlesbar machen und sind andernorts ausführlich dokumentiert; ich habe sie deshalb **nicht** übernommen:

- Sammelkarten (483), Stunt-Sprünge (130), Fahrzeuge (271), Waffen (53), Uhren (30)
- die vielen kleineren „Strangers & Freaks“-Missionen (nur Einzelfälle mit Easter-Egg-Charakter sind enthalten)

Wenn du eine dieser Reihen als eigene Ebene möchtest, ist das mit dem vorhandenen Datenmodell machbar (neue Kategorie in `markers.json`, Einträge mit `parts`).

## Tests

Die Tests steuern die App in einem echten Chromium (Playwright) und prüfen u. a. Abhaken, Teilschritte, Speichern über Neuladen, Suche inkl. Umlauten, Filter, Gruppierung, Export/Import/Zurücksetzen, Direktlinks, Marker-Klicks und das Smartphone-Layout (Pin bleibt über dem Bottom-Sheet sichtbar).

```bash
npm install --no-save playwright
npx playwright install chromium
python3 -m http.server 8000 &
node tests/e2e-desktop.js
node tests/e2e-mobile.js
```

Optional: `BASE_URL=…` setzt eine andere Adresse, `OUT_DIR=…` den Ordner für die Screenshots der Testläufe. Beide Skripte beenden sich mit Exit-Code 1, sobald eine Prüfung fehlschlägt oder die Konsole Fehler meldet.

## Quellen

Die Einträge fassen Angaben aus diesen Community-Seiten in eigenen Worten zusammen; die genauen Quellen stehen bei jedem Eintrag:

- [Beebom – 50+ GTA 6 Easter Eggs](https://beebom.com/gta-6-easter-eggs/)
- [The Loadout – GTA 6 Easter Eggs](https://theloadout.com/gta-6-easter-eggs-23-secrets-players-have-found-in-leonida)
- [Insider Gaming – Every Easter Egg & Location](https://insider-gaming.com/every-easter-egg-gta-6-locations/)
- [Dexerto – GTA-6-Wiki](https://www.dexerto.com/wikis/gta-6/easter-egg-locations/) (Easter-Egg-Karte, einzelne Easter-Egg-Seiten, Dauerbonus-Liste, WAiNK- und Meditationsorte, Strangers & Freaks)
- offizielle Karte: [Rockstar Games – Leonida Map & Cover Art Poster](https://www.rockstargames.com/VI/media)

## Rechtliches

- Dies ist ein **nicht-kommerzielles Fan-Projekt** ohne Verbindung zu Rockstar Games oder Take-Two Interactive. „Grand Theft Auto“, „GTA“ und „Leonida“ sind Marken ihrer jeweiligen Inhaber.
- Das **Kartenbild** stammt aus Rockstars offiziellem Leonida-Poster (© Rockstar Games / Take-Two Interactive) und wurde nur für die Anzeige in Kacheln zerlegt. Die Rechte liegen bei den Rechteinhabern. Prüfe vor einer **öffentlichen Veröffentlichung** selbst, ob die Nutzung für dich passt (Richtlinien von Rockstar Games / Take-Two für Fan-Inhalte und Material des Spiels).
- Die **Beschreibungen** sind eigene Zusammenfassungen der genannten Quellen und enthalten keine übernommenen Texte oder Bilder.
- **Leaflet** (BSD-2-Clause) und **Leaflet.markercluster** (MIT) liegen mit ihren Lizenzen in `vendor/`.
- Für den eigenen Code (`index.html`, `css/`, `js/`, `tools/`, `tests/`) ist **noch keine Lizenz festgelegt** – ergänze bei Bedarf eine `LICENSE`-Datei.
