# Leonida Secrets – GTA-6-Karte zum Abhaken

Eine **inoffizielle, interaktive Karte** von Leonida (Grand Theft Auto VI) mit **Easter Eggs, Geheimnissen, Zufallsereignissen, Fundstücken, Strangers & Freaks, Sammelkarten, legendären Waffen, Luxusuhren und seltenen Fahrzeugen** – auf Rockstars **offizieller Karte** (Leonida-Poster). Alles lässt sich **abhaken**; der Fortschritt bleibt im Browser gespeichert.

| Desktop | Smartphone |
| --- | --- |
| ![Desktop-Ansicht](docs/screenshot-desktop.jpg) | ![Smartphone-Ansicht](docs/screenshot-mobile.jpg) |

Kartenserie mit Fundort je Karte (Desktop): Jede Karte hat einen Hinweis, ein Zielsymbol und eine eigene Nummer auf der Karte.

![Kartenserie „Vice City Flamingos“](docs/screenshot-cards.jpg)

> **Stand der Daten: 3. Dezember 2026.** Das Spiel ist neu, die Quellen sind Community-Seiten und stimmen nicht immer überein. Lies bitte den Abschnitt [Wie verlässlich sind die Daten?](#wie-verlässlich-sind-die-daten), bevor du dich auf eine Position verlässt.

## Inhalt

- **233 Einträge in neun Kategorien:** Easter Eggs (36), Geheimnisse & Rätsel (11), Zufälle & Events (11), Fundstücke (4), **Strangers & Freaks** (10), **Sammelkarten** (18 Serien mit zusammen 480 Karten), **Legendäre Waffen** (72), **Luxusuhren** (34), **Seltene Fahrzeuge** (37, darunter Randys Wunschliste mit 22 Autos plus Belohnung)
- **718 abhakbare Einheiten:** Jede einzelne Sammelkarte und jedes Auto auf Randys Wunschliste zählt als eine Einheit, jeder andere Eintrag (auch einer mit Teilschritten) als eine. Fortschrittsbalken, Kategorie-Chips und Gruppenköpfe zählen in diesen Einheiten
- 178 Einträge haben einen oder mehrere **Kartenpunkte** (zusammen 265 Pins), 55 Einträge sind **ohne Kartenpunkt** (Position unbekannt, nicht ortsgebunden oder – bei 16 Kartenserien – reine Zähler) und stehen trotzdem in der Liste
- Die meisten Punkte der Waffen, Uhren und Karten sind **Gegend-Punkte** (gestrichelter Ring): Sie stehen mitten im genannten Ortsteil, nicht auf dem genauen Haus – siehe [Wie verlässlich sind die Daten?](#wie-verlässlich-sind-die-daten)
- Pro Eintrag: Kurzbeschreibung, Gegend, Uhrzeit-/Wetter-Hinweise, Schritt-für-Schritt-Anleitung, Belohnung, Verlässlichkeit und **Links zu den Quellen**
- Alle Texte sind auf Deutsch und in eigenen Worten zusammengefasst

## Funktionen

- **Abhaken** per Checkbox in der Liste oder im Detailfenster; Gesamtfortschritt mit Balken und Prozentzahl
- **Teilschritte**: Mehrstufige Einträge (z. B. „The Final Flush“) haben eine eigene Checkliste – der Eintrag gilt als erledigt, sobald **alle** Teile erledigt sind
- **Sammelkarten**: Serien mit Fundorten (Flamingos, Narcos) zeigen je Karte Name, Hinweis und ein **Zielsymbol**, das die Karte zum Kartenpunkt fliegen lässt; der Punkt trägt dieselbe Nummer wie die Karte und wird grün, sobald du sie abhakst. Die übrigen Serien sind ein **Nummernraster** zum Durchzählen (ohne Fundorte)
- **Karte** mit Rockstars offiziellem Kartenbild (Zoom, Verschieben, Ortsraster A–M / 1–9), Pins nach Kategorie eingefärbt, Gruppierung bei kleinem Zoom, erledigte Pins werden grün
- **Suche** (Umlaute und ß sind egal: „ae“ findet „ä“, „ss“ findet „ß“), **Filter** nach Kategorie, Status (Alle/Offen/Erledigt), Region und Eigenschaften (Dauerbonus, nachts, Boot/Tauchen, Story-Fortschritt), „nur mit Kartenpunkt“, Gruppierung nach Kategorie/Region/A–Z
- **Spoilerschutz**: Anleitungen und Belohnungen sind pro Eintrag zugeklappt; ein globaler Schalter zeigt alles. Bei erledigten Einträgen ist die Anleitung immer sichtbar
- **Export / Import** des Fortschritts als JSON-Datei (Zusammenführen oder Ersetzen) – zum Sichern oder für ein anderes Gerät
- **Bilder in den Quellen**: 185 Einträge und 75 einzelne Karten/Autos haben Links, die den Quell-Guide direkt beim passenden Abschnitt mit den Screenshots öffnen (im Detail unter „Bilder in den Quellen“, bei Teilen das Kamerasymbol). Die Bilder selbst bleiben auf den Quellseiten – sie gehören deren Autoren. Bei Waffen führt der Link zur Fundort-Tabelle des Countys. Verlinkt sind nur Seiten, die ich abrufen und prüfen konnte (Beebom, Insider Gaming); Stand der Sprungmarken: 4. Dezember 2026 – ändert eine Seite ihre Überschriften, öffnet der Link nur den Seitenanfang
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
js/app.js             gesamte App-Logik (Filter, Karte, Abhaken, Fortschritt in Einheiten, Speichern, Export/Import)
data/markers.json     Quelle der Wahrheit: alle Einträge, Quellen, Kategorien, Regionen
data/markers.js       daraus erzeugt (window.LEONIDA_DATA) – das lädt die App
map/tiles/            Kartenkacheln z0–z6 (256 px, WebP)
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
python3 -I tools/build_data.py --check                         # nur prüfen; Fehler, wenn markers.js veraltet ist (gibt je Kategorie Einträge, Einheiten und Pins aus)
python3 -I tools/build_data.py --land map/preview.jpg          # warnt, wenn ein Land-Pin im Wasser liegt (benötigt: pip install pillow)
```

### Felder eines Eintrags

| Feld | Bedeutung |
| --- | --- |
| `id` | eindeutige Kennung (Kleinbuchstaben, Ziffern, Bindestriche). **Nie umbenennen** – gespeicherte Häkchen hängen an der ID |
| `cat` | eine Kategorie-ID aus `categories`: `secret`, `easter`, `event`, `find`, `stranger`, `cards`, `weapons` oder `watches` |
| `name`, `teaser` | Titel und Einzeiler für die Liste |
| `en` | englische Suchbegriffe (nur für die Suche, nicht sichtbar) |
| `area` | Gegend in Worten |
| `region` | `vice-city`, `vice-dale`, `keys`, `mariana`, `kelly`, `leonard`, `lummox` oder `null` (grobe Einordnung) |
| `precision` | `good`, `approx`, `area` oder `none` (ohne Pins); ein einzelner Pin kann mit `"p"` abweichen |
| `pins` | Liste von `{ "x", "y", "label", "p"? }` in Poster-Einheiten (siehe unten); leer = kein Kartenpunkt |
| `when` | optional: Uhrzeit, Wetter oder Voraussetzung |
| `flags` | optional: `perm` (Dauerbonus), `night`, `water`, `story` |
| `parts` | optional: Teilschritte `{ "id", "label", "hint"?, "pin"? }` (mindestens zwei). `hint` ist ein Hinweistext (durchsuchbar), `pin` der Index des zugehörigen Eintrags in `pins` (zeigt das Zielsymbol). **Teil-IDs nie umbenennen** |
| `count` | optional: `"parts"` – jeder Teil zählt als eigene Einheit im Fortschritt (so zählen Sammelkarten einzeln); ohne `count` zählt der ganze Eintrag als eine Einheit |
| `see` | optional, auch je Teil: Sprungmarken in Quell-Guides `[{ "src", "a", "t", "kind" }]` – `src` ist eine Quellen-ID, `a` die ID der Überschrift auf der Quellseite (ergibt `<url>#<a>`), `t` deren Text, `kind` `img` (Abschnitt mit Screenshot), `table` (Fundort-Tabelle) oder `text` |
| `partsGrid` | optional: `true` – Teile erscheinen als Nummernraster statt als Liste (für reine Zähler-Serien ohne Fundorte) |
| `details` | Liste von Absätzen (Anleitung) – wird durch den Spoilerschutz verdeckt |
| `reward` | Belohnung |
| `confidence` | `confirmed`, `reported` oder `unsure` |
| `notes` | optional: Widersprüche und Unsicherheiten zwischen Quellen |
| `src` | Liste von Quellen-IDs aus dem Abschnitt `sources` (mindestens eine) |

### Koordinaten und Planquadrate

Neue Kategorien trägst du in `categories` ein (`id` in Kleinbuchstaben/Ziffern/Bindestrichen, `label`, `singular`, Farbe als `#rrggbb`); für das Kartensymbol braucht `GLYPH` in `js/app.js` einen Eintrag mit passendem Symbol aus `ICONS`. Der Generator prüft IDs, Farben, Teil-Hinweise und Pin-Indizes.

Alle Positionen sind **Poster-Einheiten**: Pixel im 2805 × 3840 großen Vorschaubild von Rockstars Poster. Das Ortsraster des Posters hat die Spalten **1–9** und die Zeilen **A–M**; ein Feld misst 292 Einheiten und entspricht einer Meile (rund 181 Einheiten pro Kilometer).

**Koordinaten auslesen:** Öffne die Seite mit `?coords` (z. B. `index.html?coords`). Ein Klick auf die Karte zeigt `x · y · Planquadrat` an und kopiert `{ "x": …, "y": …, "label": "" }` in die Zwischenablage – bereit zum Einfügen in `markers.json`.

### Kartenkacheln neu erzeugen

Nur nötig, wenn sich das Rockstar-Poster ändert. Die druckfähige JPG-Version von „Leonida Map & Cover Art Poster“ steht auf der [Medien-Seite von Rockstar Games](https://www.rockstargames.com/VI/media) zum Download bereit (rund 5775 × 7900 px, CMYK).

```bash
pip install pillow
python3 -I tools/build_tiles.py <heruntergeladenes-poster.jpg> map
```

Das Skript wandelt das CMYK-Bild mit dem eingebetteten Farbprofil nach sRGB um und schreibt die Kacheln (Zoomstufen 0–6, WebP; die tiefste Stufe wird direkt aus dem Druckbild gerechnet und leicht nachgeschärft) sowie `map/preview.jpg`.

## Wie verlässlich sind die Daten?

Die Karte ist **so genau wie ihre Quellen**. Jeder Eintrag trägt zwei Angaben:

**Genauigkeit der Position**

- *passt zur Quellenkarte und zur Beschreibung* (etwa ±0,1 Meile)
- *geschätzt oder auf Land korrigiert* (etwa ±0,3 Meilen) – viele Pins stammen von Quellenkarten, die ich auf das offizielle Poster übertragen habe, und wurden von Hand nachgebessert
- *nur die Gegend ist bekannt* – der Punkt steht mitten in der Stadt oder Region (gestrichelter Ring auf der Karte). Das gilt für 133 der 178 Einträge mit Kartenpunkt, vor allem für Waffen, Uhren, Sammelkarten und viele Fahrzeuge: Ihre Punkte sitzen in der Mitte der Ortsbeschriftung auf dem Poster (z. B. „Belpoint“, „Little Cuba“) und liegen mehrfach im selben Gebiet nebeneinander versetzt

**Verlässlichkeit der Information**

- *bestätigt*: mehrere Quellen stimmen überein (39 Einträge)
- *gemeldet*: nur eine Quelle (155 Einträge)
- *unsicher*: widersprüchlich oder nicht überprüfbar (39 Einträge – darunter 16 Kartenserien, 17 Waffen, 3 Strangers-&-Freaks-Stränge und die Scarface-Villa)

### Bekannte Lücken und Widersprüche

- **Project Rumba**: nur bei Beebom belegt, keine Position in den Quellen → ohne Kartenpunkt, „unsicher“
- **Haunted Car**: Position nur ungefähr (Straße nördlich von Brets „Killtelligence Provisions“, Lummox County, 1–4 Uhr nachts); die Quellenkarte war nicht abrufbar → „unsicher“
- **Trevor-Radiosender**: Stimme nicht bestätigt → „unsicher“
- **Pennywise (Haymarket)**: Quellen widersprechen sich bei Belohnung und Ablauf
- **Freddie (Belohnung)**: 5.000 $ oder 10.000 $ je nach Quelle
- **Giant Crab (Tresorcode)**: 0072 oder 00072 je nach Quelle

**Sammelkarten, Waffen, Uhren und Strangers & Freaks** (später ergänzt):

- **Sammelkarten:** Nur „Vice City Flamingos“ und „Vice City Narcos“ haben einen Fundort je Karte (eine Quelle: Beebom; nur gebietsgenau). Die übrigen 16 Serien sind **reine Zähler** ohne Kartenpunkt: Name und Größe stammen aus Zusammenfassungen von Suchergebnissen (GTA Culture, Metaforge) und wurden nicht einzeln geprüft. Die Gesamtzahl **480** stimmt nicht mit allen Listen im Netz überein (andere nennen z. B. 483).
- **Waffen und Uhren:** Die Orte stammen aus einer Quelle (Beebom) und sind nur gebietsgenau. **13 Waffen haben keinen Kartenpunkt**, weil die Quelle keinen Ort nennt oder sich widerspricht (z. B. „Balsero“ bei einer Waffe in Leonard County). Weitere Widersprüche innerhalb der Quelle: Guardia Brothers (zwei Himmelsrichtungen), Janjak's Garage, Nova Auto Junkyard (zweimal ohne Ort), Capri (einmal „Mariana County“, auf dem Poster liegt es im Kelly County). Alles steht im jeweiligen `notes`-Feld.
- **Strangers & Freaks:** nur 10 Einträge (Randys Wunschliste steht inzwischen bei den Fahrzeugen); die Liste ist **unvollständig**. Zu „Alvan“ und „Papa Audacity“ gibt es keine Anleitung (nur ein Eintrag zum Abhaken), weil ich keinen lesbaren Guide gefunden habe. Der Punkt von „Pilot Pete“ ist eine vermutete Landebahn (das Poster beschriftet den Flugplatz nicht).
- The Games Wiki (Strangers & Freaks), GTA Culture und Metaforge (Sammelkartenserien) habe ich **nur über Zusammenfassungen von Suchergebnissen** gesehen, nicht die Seiten selbst; solche Angaben sind als „unsicher“ markiert und in der Quellenliste entsprechend gekennzeichnet.

**Seltene Fahrzeuge** (dritte Ergänzung):

- 37 Einträge: Standout-Fahrzeuge mit festem Fundort, der Benefactor Schutzen (Mercedes-Maybach Vision 6), Gold-Fahrzeuge, Belohnungsautos (1010-Wandbilder → Grotti Cheetah, Moses’ Custom Sultan) und **Randys Wunschliste** mit 22 Autos plus Belohnung als Teilschritte. Christine, Dom Torettos Chevy und Brians Eclipse sind aus den Fundstücken hierher umgezogen.
- Quellen: Beebom-Einzelartikel, Insider Gaming und Red Bull. Bei Randys Liste widersprechen sich Beebom und Insider Gaming bei mehreren Autos (z. B. Vitello, Furia, Gauntlet Hellfire, Windsor Drop); der Kartenpunkt folgt der ausführlicheren Beschreibung, der andere Ort steht im Hinweis des Autos.
- **Unvollständig:** Das Spiel zählt laut Beebom 281 Standout-Fahrzeuge; hier stehen nur die mit beschriebenem Fundort. Große Standout-Karten (Metaforge, Dexerto, The Click, All Things How) konnte ich nicht abrufen oder habe sie wegen der Nutzungsbedingungen nicht verwendet.
- **Dom Torettos Chevy** wurde nach einer Rückmeldung aus dem Spiel auf die hakenförmige Halbinsel im Nordwesten von Capri verschoben. **Scarface** steht jetzt bei den Easter Eggs (vorher „Zufälle & Events“); das Vercetti-Anwesen ist zur **Scarface-Villa** auf der Südseite von Starfish Island erweitert.
- **Nur über Suchergebnisse geprüft:** Scarface-Villa (Hold To Reset), Tony-Montana-Hemd im Cereza Manana (Middle East Gamer) und die Fundorte des Schutzen (GTA Base, Leonida Motor Club); die Seiten selbst konnte ich nicht abrufen. Die Villa ist deshalb „unsicher“; beim Schutzen deckt sich Vespucci Island mit einer Rückmeldung aus dem Spiel.

Wo Quellen sich widersprechen, steht das im Feld `notes` des Eintrags (im Detailfenster als Hinweis sichtbar).

### Was bewusst fehlt

Diese großen Reihen habe ich **nicht** übernommen:

- Stunt-Sprünge (130) und die vollständige Standout-Fahrzeugliste (281)
- weitere „Strangers & Freaks“-Stränge, zu denen ich keine belastbaren Angaben gefunden habe

Eine zusätzliche Reihe lässt sich mit dem vorhandenen Datenmodell ergänzen (neue Kategorie in `markers.json`, Einträge mit `parts` und `count: "parts"`).

## Tests

Die Tests steuern die App in einem echten Chromium (Playwright) und prüfen u. a. Abhaken, Teilschritte, Speichern über Neuladen, Suche inkl. Umlauten und Hinweistexten, Filter, Gruppierung, Export/Import/Zurücksetzen, Direktlinks, Marker-Klicks und das Smartphone-Layout (Pin bleibt über dem Bottom-Sheet sichtbar). Für die Sammelkarten kommen hinzu: Fortschritt in Einheiten (Gesamtzahl, Kategorie-Chips), Nummernraster, „Alle abhaken“, Zielsymbol je Karte (Karte zentriert den Punkt) und der Pin-Zustand einer einzelnen Karte.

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
- Beebom für die später ergänzten Sammelobjekte: [Luxusuhren](https://beebom.com/gta-6-luxury-watches-locations/), [Legendäre Waffen](https://beebom.com/gta-6-legendary-weapons/), Sammelkarten [Vice City Flamingos](https://beebom.com/gta-6-vice-city-flamingos-collectible-card-locations/) und [Vice City Narcos](https://beebom.com/gta-6-vice-city-narcos-basketball-collectible-card-locations/), [Furry-Mission](https://beebom.com/gta-6-furry-mission-location-furry-dw-9-reward/), Kapitel-[3](https://beebom.com/gta-6-chapter-3-missables-items/)- und [4](https://beebom.com/gta-6-chapter-4-missables-items/)-Missables
- [The Loadout – GTA 6 Easter Eggs](https://theloadout.com/gta-6-easter-eggs-23-secrets-players-have-found-in-leonida)
- [Insider Gaming – Every Easter Egg & Location](https://insider-gaming.com/every-easter-egg-gta-6-locations/)
- Seltene Fahrzeuge: Beebom ([Standouts](https://beebom.com/best-gta-6-standout-vehicles/), [Randys Wunschliste](https://beebom.com/gta-6-randys-wishlist-car-locations/), [1010-Wandbilder](https://beebom.com/gta-6-1010-mural-locations/) und Einzelartikel zu Tempesta, Toros, Vitello, Vamos, Infernus, Banshee, Thrax, Manana, Jubilee), Insider Gaming ([Gold-Fahrzeuge](https://insider-gaming.com/gold-vehicles-gta-6-locations/), [Randys Supersportwagen](https://insider-gaming.com/where-to-find-all-of-randys-wishlist-supercars-in-gta-6-car-locations-tips/)), Red Bull ([Autos für den Spielstart](https://www.redbull.com/ca-en/gta-6-best-early-game-cars-locations), [schnellste Fahrzeuge](https://www.redbull.com/us-en/gta-6-fastest-cars-and-vehicles), [beste Fahrzeuge](https://www.redbull.com/int-en/gta-6-best-vehicles))
- [Dexerto – GTA-6-Wiki](https://www.dexerto.com/wikis/gta-6/easter-egg-locations/) (Easter-Egg-Karte, einzelne Easter-Egg-Seiten, Dauerbonus-Liste, WAiNK- und Meditationsorte, Strangers & Freaks)
- nur über Suchergebnisse geprüft (siehe [Bekannte Lücken](#bekannte-lücken-und-widersprüche)): [The Games Wiki – Strangers and Freaks](https://thegameswiki.com/gta6/wiki/strangers-and-freaks), [GTA Culture – Sammelkarten](https://gtaculture.com/collectibles/gta-6-collectible-cards), [Metaforge – Sammelkarten](https://metaforge.app/gta-6/gta-6-collectible-cards-all-sets)
- offizielle Karte: [Rockstar Games – Leonida Map & Cover Art Poster](https://www.rockstargames.com/VI/media)

## Rechtliches

- Dies ist ein **nicht-kommerzielles Fan-Projekt** ohne Verbindung zu Rockstar Games oder Take-Two Interactive. „Grand Theft Auto“, „GTA“ und „Leonida“ sind Marken ihrer jeweiligen Inhaber.
- Das **Kartenbild** stammt aus Rockstars offiziellem Leonida-Poster (© Rockstar Games / Take-Two Interactive) und wurde nur für die Anzeige in Kacheln zerlegt. Die Rechte liegen bei den Rechteinhabern. Prüfe vor einer **öffentlichen Veröffentlichung** selbst, ob die Nutzung für dich passt (Richtlinien von Rockstar Games / Take-Two für Fan-Inhalte und Material des Spiels).
- Die **Beschreibungen** sind eigene Zusammenfassungen der genannten Quellen und enthalten keine übernommenen Texte oder Bilder. Fakten wie Namen und Orte sind naturgemäß aus den Quellen übernommen; die Waffen- und Uhrenlisten folgen den jeweiligen Beebom-Listen, die Kartenpunkte sind eigene Näherungen auf dem offiziellen Poster.
- **Nutzungsbedingungen der Quellseiten:** Einzelne Seiten schränken die Weiterverwendung ihrer Inhalte ein – Dexerto untersagt in seinen Nutzungsbedingungen das Kopieren seiner Zusammenstellungen, und die erste Version dieser Karte (Easter Eggs, Geheimnisse, Zufälle, Fundstücke) stützt sich teils auf Dexerto-Seiten. Für die später ergänzten Sammelobjekte habe ich Dexerto nicht verwendet (stattdessen Beebom-Artikel sowie Namen und Größen aus Suchergebnis-Zusammenfassungen). Auch für die Fahrzeuge habe ich Dexerto nicht verwendet. Lies vor einer **öffentlichen Veröffentlichung** die Nutzungsbedingungen der verlinkten Seiten (auch Beebom, Insider Gaming und Red Bull) und entferne im Zweifel die betroffenen Quellen und Einträge.
- **Leaflet** (BSD-2-Clause) und **Leaflet.markercluster** (MIT) liegen mit ihren Lizenzen in `vendor/`.
- Für den eigenen Code (`index.html`, `css/`, `js/`, `tools/`, `tests/`) ist **noch keine Lizenz festgelegt** – ergänze bei Bedarf eine `LICENSE`-Datei.
