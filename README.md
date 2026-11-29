# LightKauz – Beyond ordinary lighting.

Öffentliche Produktwebsite für das LightKauz-System. Aktueller Stand: Website V0.5.

## Inhalt

- Produktpräsentation und vereinfachte Systemarchitektur
- Sechs Produktdetailseiten, Schnittstellen-/Protokolltabellen mit Status und ausdrücklich ungemessene Pixel-Kapazitätsziele
- Technikübersicht mit Modulvergleich für Anschlüsse, Versorgung und geplante Protokolle
- Interaktiver Systemplaner für mehrere Lichtzonen, Betriebsprofile, Netzwerk und Kapazitätsreserve; Textkopie und Druckansicht
- Anwendungsbeispiele und interaktive Szenenvorschau
- Geplante Serviceleistungen: Updates, Bring-in, Recovery, Konfiguration, Diagnose und Reparatur; einheitlicher LK Service Port
- Entwicklungsjournal zum aktuellen Master Core V0.2d und geplanten Modulen
- Softwareübersicht LightKauz Control V0.2 (Simulation, keine reale Hardwareintegration)
- Ressourcenschonende Produktion als Ziel: qualifizierte A/B-Bestückungsvarianten, Weiterverwendung von Leiterplatten und Wartbarkeit

Die Website enthält **keine** Hardware-, Firmware- oder Softwarequellen des eigentlichen LightKauz-Systems, keine Schaltpläne, keine Fertigungsdaten und keine interne Dokumentation. Die Systementwicklung erfolgt separat und bleibt privat. Die Veröffentlichung dieser Website ist keine Open-Source-Freigabe.

Die Serviceleistungen sind in Planung, noch nicht buchbar. Öffentliche Preise und Konditionen werden erst nach Festlegung ergänzt; interne technische Details verbleiben in der privaten Systementwicklung.

## GitHub Pages

1. Repository-Einstellungen → **Pages**.
2. Unter **Build and deployment** als Quelle **Deploy from a branch** wählen.
3. Branch **main**, Verzeichnis **/ (root)** auswählen und speichern.
4. Die erwartete Projektadresse nach erfolgreichem Deployment ist `https://bitkauz.github.io/Lightkauz/`.

Die Website ist statisch und benötigt weder Build-Toolchain noch Backend. Das Favicon und sämtliche Illustrationen sind lokal eingebunden. Die Demo läuft nur im Browser und kommuniziert nicht mit realer Hardware; keine Analyse- oder Tracking-Skripte.

Vor dem Livegang die Angaben zum Betreiber sowie ggf. Impressum und Datenschutz vervollständigen. Veröffentlichte Inhalte und Produktstatus regelmäßig prüfen.

## Systemplaner

Der Planer ermittelt je Zone die minimale rechnerische Node-Anzahl nach dem gewählten Profil und Netzwerk. Bei gleicher Anzahl werden möglichst kleinere Module gewählt; die Reserve wird von den ungemessenen Basiswerten abgezogen. Ethernet ist die Standardeinstellung, Mini ist ausdrücklich optional. Es wird ein Master je Standort vorgesehen. Keine Kapazitätszusage, elektrische Auslegung oder Bestellung. Der Planer sendet keine Eingaben an einen Server.

## Lokale Vorschau

```bash
python3 -m http.server 8000
```

Danach `http://localhost:8000/` öffnen.

## Dateien

- `index.html` – responsive Produktübersicht
- `produkte/*.html` – Produktdetailseiten (Master, Pixel, LAN, Pro, Mini, DMX)
- `entwicklung.html` – öffentliches Entwicklungsjournal
- `software.html` – Software- und Funktionsübersicht
- `technik.html` – modulübergreifende Schnittstellen- und Protokollmatrix
- `systemplaner.html` – interaktive Konzeptplanung für RGB-Pixel
- `assets/site.css` – gemeinsamer responsiver Stil
- `assets/planner.js` – rein browserseitige Planungslogik
- `favicon.svg` – stilisiertes LightKauz-Symbol
- `.nojekyll` – direktes statisches GitHub-Pages-Hosting

## Rechte und Entwicklungsstand

LightKauz ist eine proprietäre Systementwicklung von Bitkauz. Alle Rechte vorbehalten, soweit nicht Rechte Dritter oder separate Lizenzen gelten. Die öffentliche Bereitstellung der Website erteilt keine allgemeine Lizenz zur Übernahme des Inhalts oder zur Nutzung des LightKauz-Systems. Es wird keine Open-Source-Lizenz erteilt.

Alle Produktabbildungen sind konzeptionell; Entwicklungsziele sind keine zugesicherten Eigenschaften. Kein qualifiziertes Hardwareprodukt und keine Fertigungsfreigabe.
