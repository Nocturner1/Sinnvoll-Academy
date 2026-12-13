# Sinnvoll Academy v2

Interne Schulungsplattform der Sinnvoll Gastro: ein Kurskatalog mit
**Betriebsstandards (T1–T7, DE/EN)** und **KI-Kompetenz & AI Act (M1–M7, DE)**.

## Aufbau

```
public/            wird ausgeliefert (Vercel: outputDirectory = public)
  index.html
  assets/app.css   Oberfläche (Sinnvoll-CI: Fjalla One, Lato, Ink/Paper/Gold/Teal)
  assets/app.js    App (Router, Kurse, Quiz, Zertifikat, Toolkit, Store-Adapter)
  assets/config.js Konfiguration (Speicher, SSO, Kontakt)
  assets/data.js   Inhalte (wird gebaut – nicht von Hand ändern)
  fonts/           selbst gehostete Schriften
src/               Quellcode von index.html, app.css, app.js, config.js
build/
  sv_raw.json      Lektionen Betriebsstandards (DE/EN)
  ai_raw.json      Lektionen KI-Kompetenz (DE)
  make_pools.py    Fragenpools -> pools.json
  build.py         baut public/ und die Ein-Datei-Vorschau
  test_e2e.py      End-to-End-Test inkl. Barrierefreiheit (axe)
```

## Bauen und testen

```
python3 build/make_pools.py   # nur wenn Fragen geändert wurden
python3 build/build.py
python3 build/test_e2e.py     # braucht Playwright und axe-core
```

## Quiz

- Pro Modul ein Fragenpool (8–11 Fragen), pro Versuch werden 5 zufällig gezogen,
  Antworten werden gemischt. Bestanden ab 80 %.
- Abschlussprüfung KI-Kurs: 2 Fragen pro Modul (14), bestanden ab 80 %.
- Bei einem Fehlversuch werden nur die falschen Fragen genannt, keine Lösungen.
- Antwortlängen sind ausgeglichen: Keine Strategie nach Länge schlägt Raten.
- Solange alles im Browser läuft, sind die Lösungen im Code einsehbar.
  Mit dem Server wird die Auswertung dorthin verschoben.

## Server (geplant)

`assets/config.js` → `storage: 'api'`, `apiBase`, `sso` (Beekeeper oder LumApps).
Der Store-Adapter in `app.js` hat dafür dieselbe Schnittstelle (`load`, `save`).
Sichtbarkeit: HR und Geschäftsleitung alle Betriebe, Betriebsleitungen nur ihr Team.
