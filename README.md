# Tenna Tweed, neue Startseite

Statische Seite ohne Build-Schritt. Lokal ansehen:

```bash
python3 -m http.server 8000
```

- `index.html`, `css/style.css`: Inhalt und Gestaltung
- `js/weave.js`: webt ein beliebiges Motiv als Fischgrat auf ein Canvas
- `js/scene.js`: die zehn Stofffarben und das Tal als Webmotiv
- `js/app.js`: Laden, Filter, Produktansicht, Warenkorb
- `data/products.js`, `assets/produkte/`: Katalog, erzeugt aus WooCommerce

## Laden

Der Warenkorb liegt im Browser. „Zur Kasse“ übergibt ihn mit einem WooCommerce-Checkout-Link
(`/checkout-link/?products=ID:MENGE`) an die bestehende Kasse auf tennatweed.ch. Zahlung, Versand
und Bestellungen bleiben dort.

Läuft die Seite auf tennatweed.ch, holt sie Preise und Bestand bei jedem Besuch live. Neue Produkte,
Texte und Bilder kommen mit:

```bash
pip install pillow
python3 tools/sync.py
```

Eine neue Stofffarbe braucht zusätzlich einen Eintrag in `js/scene.js`.
