#!/usr/bin/env python3
"""Holt den Katalog aus WooCommerce und schreibt data/products.js + assets/produkte/*.webp.

    pip install pillow
    python3 tools/sync.py            # Texte, Preise, Bestand, fehlende Bilder
"""
import hashlib, html, io, json, re, sys, time, urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from PIL import Image, ImageOps

API = "https://tennatweed.ch/wp-json/wc/store/v1/products?per_page=100"
ROOT = Path(__file__).resolve().parent.parent
IMG = ROOT / "assets/produkte"
MAX_IMAGES = 4
# Nur auf Anfrage / direkt beim Partner bestellbar, auch wenn WooCommerce einen Preis führt
INQUIRY = {1805}


def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (catalogue sync)"})
    with urllib.request.urlopen(req, timeout=60) as r:
        return r.read()


def text(s):
    s = re.sub(r"<br[^>]*>|</(?:p|li|div|ul)>", "\n", s)
    s = re.sub(r"</(?:strong|b|span)>(?=\w)", "\n", s)
    s = html.unescape(re.sub(r"<[^>]+>", "", s)).replace("\xa0", " ")
    return "\n".join(re.sub(r"\s+", " ", l).strip() for l in s.split("\n") if l.strip())


def sections(desc):
    """Beschreibung an den Zwischentiteln auftrennen: [[Titel, Text], ...]"""
    parts = re.split(r"<h[1-6][^>]*>(.*?)</h[1-6]>", desc, flags=re.S)
    out = [["", text(parts[0])]]
    for t, b in zip(parts[1::2], parts[2::2]):
        out.append([text(t).replace("\n", " "), text(b)])
    # Hinweise zu Bildnummern im alten Shop ergeben hier keinen Sinn
    return [[t, b] for t, b in out if b and t.lower() not in ("fotos", "foto")]


def category(name):
    n = name.lower()
    for key, words in {
        "taschen": ("tasche", "shopper"),
        "guertel": ("gurt",),
        "huete": ("mütze", "cap ", "beanie", "stirnband"),
        "wohnen": ("yoga", "liegestuhl", "kissen „", "muntagnina"),
        "stoff": ("garn", "stoff", "kundenwunsch"),
    }.items():
        if any(w in n for w in words):
            return key
    return "kleines"


def image(url):
    name = hashlib.sha1(url.encode()).hexdigest()[:12] + ".webp"
    f = IMG / name
    if not f.exists():
        # Der Server antwortet bei zu vielen Abrufen kurz mit einer HTML-Seite statt dem Bild
        for wait in (3, 8, 0):
            try:
                im = ImageOps.exif_transpose(Image.open(io.BytesIO(get(url)))).convert("RGB")
                break
            except (OSError, ValueError) as e:
                error = e
                time.sleep(wait)
        else:
            print(f"Bild übersprungen: {url} ({error})", file=sys.stderr)
            return None
        im.thumbnail((750, 1000))
        im.save(f, "WEBP", quality=68, method=6)  # ohne EXIF, also ohne GPS
    return name


def main():
    raw = json.loads(get(API))
    IMG.mkdir(parents=True, exist_ok=True)
    urls = {i["src"] for p in raw for i in p["images"][:MAX_IMAGES]}
    with ThreadPoolExecutor(2) as ex:
        files = dict(zip(urls, ex.map(image, urls)))

    groups = {}
    for p in raw:
        full = text(p["name"])
        m = re.match(r"^(.*?)(?:\s+Farbe\s+„?([^“]+?)“?)?(?:\s+Gr\.\s*(\S+))?$", full)
        name, color, size = m[1].strip(), m[2], m[3]
        name = re.sub(r"\s*Strange \(100 Gramm\)", ", Strange 100 g", name)
        price = int(p["prices"]["price"])
        g = groups.setdefault((name, color), {
            "name": name, "color": color, "cat": category(full), "url": p["permalink"],
            "short": text(p["short_description"]).split("\n")[0],
            "text": sections(p["description"]),
            "images": [f for i in p["images"][:MAX_IMAGES] if (f := files[i["src"]])],
            "variants": [],
        })
        g["variants"].append({
            "id": p["id"], "size": size, "price": price,
            "max": min(p["add_to_cart"]["maximum"], 20), "stock": p["is_in_stock"],
            "buy": p["is_purchasable"] and price > 0 and p["id"] not in INQUIRY,
        })
    items = list(groups.values())
    for g in items:
        g["variants"].sort(key=lambda v: v["size"] or "")
    (ROOT / "data/products.js").write_text(
        "// Erzeugt von tools/sync.py. Nicht von Hand bearbeiten.\nwindow.TT_PRODUCTS = "
        + json.dumps(items, ensure_ascii=False, indent=1) + ";\n", encoding="utf-8")
    keep = set(files.values()) - {None}
    for f in IMG.glob("*.webp"):
        if f.name not in keep:
            f.unlink()
    print(f"{len(raw)} Produkte, {len(items)} Karten, {len(keep)} Bilder")


if __name__ == "__main__":
    sys.exit(main())
