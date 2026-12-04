#!/usr/bin/env python3
"""Validate data/markers.json and generate data/markers.js (what the app actually loads).

The app loads data/markers.js through a <script> tag, so index.html also works when it is opened
straight from disk (file://), where fetch() of a JSON file is blocked by the browser.

Usage:
    python3 tools/build_data.py                      # validate + write data/markers.js
    python3 tools/build_data.py --check              # validate only, fail if markers.js is stale
    python3 tools/build_data.py --land map/preview.jpg   # additionally warn about pins lying in water
"""
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "data", "markers.json")
OUT = os.path.join(ROOT, "data", "markers.js")

POSTER_W, POSTER_H = 2805, 3840
PRECISIONS = {"good", "approx", "area", "none"}
CONFIDENCES = {"confirmed", "reported", "unsure"}
SLUG = re.compile(r"^[a-z0-9-]+$")          # ids end up in deep links (#e=<id>) and in saved progress – never rename them
COLOR = re.compile(r"^#[0-9a-fA-F]{6}$")


def fail(errors):
    for e in errors:
        print("FEHLER:", e)
    raise SystemExit(f"{len(errors)} Fehler")


def validate(data):
    errors = []
    cats = {c["id"] for c in data["categories"]}
    regions = {r["id"] for r in data["regions"]}
    flags = {f["id"] for f in data["flags"]}
    sources = {s["id"] for s in data["sources"]}
    if len(sources) != len(data["sources"]):
        errors.append("Doppelte Quellen-IDs")
    for s in data["sources"]:
        if not s["url"].startswith("https://"):
            errors.append(f"Quelle {s['id']}: URL ohne https")

    for c in data["categories"]:
        for k in ("id", "label", "singular", "color"):
            if not c.get(k):
                errors.append(f"Kategorie {c.get('id', '?')}: Feld '{k}' fehlt")
        if c.get("color") and not COLOR.match(c["color"]):
            errors.append(f"Kategorie {c['id']}: Farbe muss #rrggbb sein")

    seen = set()
    used_sources = set()
    for e in data["entries"]:
        i = e.get("id", "?")
        if i in seen:
            errors.append(f"{i}: doppelte ID")
        seen.add(i)
        if not SLUG.match(str(i)):
            errors.append(f"{i}: ID darf nur a-z, 0-9 und - enthalten")
        for k in ("id", "cat", "name", "teaser", "area", "details", "confidence", "src"):
            if not e.get(k):
                errors.append(f"{i}: Feld '{k}' fehlt oder ist leer")
        if e.get("cat") not in cats:
            errors.append(f"{i}: unbekannte Kategorie {e.get('cat')!r}")
        if e.get("region") is not None and e.get("region") not in regions:
            errors.append(f"{i}: unbekannte Region {e.get('region')!r}")
        for f in e.get("flags", []):
            if f not in flags:
                errors.append(f"{i}: unbekanntes Flag {f!r}")
        if e.get("confidence") not in CONFIDENCES:
            errors.append(f"{i}: unbekannte Verlässlichkeit {e.get('confidence')!r}")
        if e.get("precision") not in PRECISIONS:
            errors.append(f"{i}: unbekannte Genauigkeit {e.get('precision')!r}")
        pins = e.get("pins", [])
        if pins and e.get("precision") == "none":
            errors.append(f"{i}: Pins vorhanden, aber precision=none")
        if not pins and e.get("precision") != "none":
            errors.append(f"{i}: keine Pins, aber precision={e.get('precision')!r}")
        for p in pins:
            if not (0 <= p["x"] <= POSTER_W and 0 <= p["y"] <= POSTER_H):
                errors.append(f"{i}: Pin außerhalb der Karte: {p}")
            if not p.get("label"):
                errors.append(f"{i}: Pin ohne Label: {p}")
            if p.get("p") and p["p"] not in PRECISIONS - {"none"}:
                errors.append(f"{i}: Pin mit unbekannter Genauigkeit: {p}")
        parts = e.get("parts", [])
        part_ids = [p.get("id") for p in parts]
        if len(part_ids) != len(set(part_ids)):
            errors.append(f"{i}: doppelte Teil-IDs")
        if parts and len(parts) < 2:
            errors.append(f"{i}: 'parts' ergibt erst ab zwei Teilen Sinn")
        for p in parts:
            if not SLUG.match(str(p.get("id", ""))):
                errors.append(f"{i}: Teil-ID {p.get('id')!r} darf nur a-z, 0-9 und - enthalten")
            if not p.get("label"):
                errors.append(f"{i}: Teil {p.get('id')!r} ohne Label")
            if "hint" in p and not (isinstance(p["hint"], str) and p["hint"]):
                errors.append(f"{i}: Teil {p.get('id')!r}: 'hint' muss ein nichtleerer Text sein")
            if "pin" in p and not (isinstance(p["pin"], int) and 0 <= p["pin"] < len(pins)):
                errors.append(f"{i}: Teil {p.get('id')!r}: 'pin' zeigt auf keinen vorhandenen Pin")
            errors += check_see(f"{i}: Teil {p.get('id')!r}", p.get("see"), sources)
        if e.get("count") not in (None, "parts"):
            errors.append(f"{i}: 'count' darf nur 'parts' sein")
        if (e.get("count") or e.get("partsGrid")) and not parts:
            errors.append(f"{i}: 'count'/'partsGrid' brauchen 'parts'")
        if e.get("partsGrid") not in (None, True):
            errors.append(f"{i}: 'partsGrid' darf nur true sein")
        errors += check_see(str(i), e.get("see"), sources)
        for x in e.get("see") or []:
            used_sources.add(x.get("src"))
        for s in e.get("src", []):
            used_sources.add(s)
            if s not in sources:
                errors.append(f"{i}: unbekannte Quelle {s!r}")
        if not isinstance(e.get("details"), list):
            errors.append(f"{i}: 'details' muss eine Liste sein")
    unused = sources - used_sources
    if unused:
        print("Hinweis: nicht verwendete Quellen:", ", ".join(sorted(unused)))
    return errors


SEE_KINDS = {"img", "table", "text"}


def check_see(where, see, sources):
    """'see': Sprungmarken in Quell-Guides, z. B. [{"src": "bb", "a": "h-8-...", "t": "8. A Literal Easter Egg", "kind": "img"}]."""
    if see is None:
        return []
    if not isinstance(see, list) or not see:
        return [f"{where}: 'see' muss eine nichtleere Liste sein"]
    errs = []
    for x in see:
        if not isinstance(x, dict) or set(x) - {"src", "a", "t", "kind"}:
            errs.append(f"{where}: 'see'-Eintrag mit unbekannten Feldern: {x!r}")
            continue
        if x.get("src") not in sources:
            errs.append(f"{where}: 'see' nennt unbekannte Quelle {x.get('src')!r}")
        if not (isinstance(x.get("a"), str) and re.fullmatch(r"[A-Za-z0-9_-]+", x["a"])):
            errs.append(f"{where}: 'see'.a muss eine Abschnitts-ID sein (Buchstaben, Ziffern, - und _)")
        if not (isinstance(x.get("t"), str) and x["t"].strip()):
            errs.append(f"{where}: 'see'.t (Überschrift) fehlt")
        if x.get("kind") not in SEE_KINDS:
            errs.append(f"{where}: 'see'.kind muss img, table oder text sein")
    return errs


def check_land(data, preview_path):
    """Warn when a pin of a land entry sits on a water-coloured pixel of the poster."""
    from PIL import Image

    im = Image.open(preview_path).convert("RGB")
    sx, sy = im.width / POSTER_W, im.height / POSTER_H
    warned = 0
    for e in data["entries"]:
        if "water" in e.get("flags", []):
            continue
        for p in e.get("pins", []):
            if (p.get("p") or e["precision"]) == "area":
                continue
            # look at a small neighbourhood: a pin directly on a shoreline is fine
            water = total = 0
            for dx in (-2, 0, 2):
                for dy in (-2, 0, 2):
                    x = min(max(int(p["x"] * sx) + dx, 0), im.width - 1)
                    y = min(max(int(p["y"] * sy) + dy, 0), im.height - 1)
                    r, g, b = im.getpixel((x, y))
                    total += 1
                    if b > r + 70 and g > r + 50:
                        water += 1
            if water == total:
                warned += 1
                print(f"Warnung: {e['id']} – Pin '{p['label']}' ({p['x']},{p['y']}) liegt anscheinend im Wasser")
    print("Land-Check:", "keine Auffälligkeiten" if not warned else f"{warned} Pins prüfen")


def main(argv):
    check_only = "--check" in argv
    land = None
    if "--land" in argv:
        land = argv[argv.index("--land") + 1]

    with open(SRC, encoding="utf-8") as f:
        data = json.load(f)
    errors = validate(data)
    if errors:
        fail(errors)

    n = len(data["entries"])
    pinned = sum(1 for e in data["entries"] if e["pins"])
    print(f"{n} Einträge, davon {pinned} mit Kartenposition, {n - pinned} ohne")
    for c in data["categories"]:
        items = [e for e in data["entries"] if e["cat"] == c["id"]]
        units = sum(len(e["parts"]) if e.get("count") == "parts" else 1 for e in items)
        pins = sum(len(e["pins"]) for e in items)
        print(f"  {c['label']:<22} {len(items):>4} Einträge, {units:>4} abhakbare Einheiten, {pins:>4} Pins")
    if land:
        check_land(data, land)

    js = "window.LEONIDA_DATA = " + json.dumps(data, ensure_ascii=False, separators=(",", ":")) + ";\n"
    if check_only:
        current = open(OUT, encoding="utf-8").read() if os.path.exists(OUT) else ""
        if current != js:
            raise SystemExit("data/markers.js ist nicht aktuell – bitte `python3 tools/build_data.py` ausführen")
        print("data/markers.js ist aktuell")
        return
    with open(OUT, "w", encoding="utf-8") as f:
        f.write(js)
    print(f"geschrieben: {os.path.relpath(OUT, ROOT)} ({len(js) / 1024:.0f} KB)")


if __name__ == "__main__":
    main(sys.argv[1:])
