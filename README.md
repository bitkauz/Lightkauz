# LightKauz – Beyond ordinary lighting.

Public product website · Website V0.8 · German / English.

LightKauz ist eine proprietäre Produktmarke von Bitkauz in Entwicklung. Die Website enthält ausschließlich öffentliche Produktinformationen, Konzeptillustrationen und browserseitige Website-Funktionen. Keine Systemquellen, Schaltpläne, Layouts, Stücklisten oder internen Fertigungsdaten. Keine Open-Source-Freigabe. Rechte Dritter und separate Lizenzen bleiben unberührt.

## Website

- `index.html` / `en/index.html`: vollständige DE/EN-Versionen mit Sprachwechsel und aufklappbarer mobiler Navigation.
- `produkte/*.html` / `en/produkte/*.html`: aktuelle Produktfamilien und technische Daten, neu SystemPower / LightPower V0.1; keine PDF-Datenblätter.
- `technik.html`: Schnittstellen- und Protokollübersicht.
- `preise.html`: bisher öffentlich genannte, unverbindliche Geräte-, Paket- und Service-Planungspreise (29.11.2026), nun in Überarbeitung; neue Beträge nicht öffentlich festgelegt.
- `service.html`: geplante Serviceleistungen, Servicepartner und statische Portal-Konzeptansicht.
- `community.html`: freiwilliges, noch nicht implementiertes LK Sync / Community-Konzept.
- `software.html` / `entwicklung.html`: Control-Simulation mit vier integrierten Bedienansichten, öffentliche eigenständige UI-Konzeptvorschau und aktueller Entwicklungsstand vom 05.12.2026 (Master Core V0.3d, IO/Panel-Konzeptfortschritt).
- `systemplaner.html`: RGB-Konzeptplanung. Pro/Mini mit bisherigen ungemessenen Zielen; Pixel Hybrid nur mit eigenen, expliziten Annahmen. Keine Bestellung, keine elektrische Auslegung.
- `assets/site.css`, `assets/planner.js`: gemeinsamer Website-Stil und rein lokale Planungslogik.
- `assets/navigation.js`: mobiles Menü (native Details, Escape und Schließen bei Auswahl).
- `assets/control-preview.js`: rein lokale Präsentationsansichten mit fiktiven Daten; keine Hardwarebefehle oder API-Anbindung.

## Hosting

GitHub Pages aus Branch `main`, Verzeichnis `/ (root)`, statisch ohne Build-Toolchain.
Erwartete URL: https://bitkauz.github.io/Lightkauz/ — Englisch: https://bitkauz.github.io/Lightkauz/en/

Lokal: `python3 -m http.server 8000`. Kein Backend, keine Tracking-Skripte, keine echte Hardwareanbindung, keine Serviceanmeldung.

Vor endgültigem Livegang Betreiberangaben sowie ggf. Impressum und Datenschutz vervollständigen. Nur freigegebene reale 3D-Ansichten ergänzen; derzeit sind öffentliche Abbildungen ausschließlich Konzeptillustrationen. Preis- und Entwicklungsstand vor produktiver Vermarktung bestätigen.
