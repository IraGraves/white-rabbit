# White Rabbit — Zentrale Ideen- & Aufgaben-Roadmap

> Zentrales Backlog aller offenen Features, Ausbaustufen, Qualitätsverbesserungen und Aufräumpunkte.  
> **Stand:** 20.12.2026 · **Projekt-Root:** `E:\WhiteRabbit\` (`repo/` + `data/`)

---

## Inhaltsverzeichnis
1. [Bereit zur Umsetzung (Daten bereits lokal vorhanden)](#1-bereit-zur-umsetzung-daten-bereits-lokal-vorhanden)
2. [S2-Planeten, Erde & Pipeline-Feinschliff](#2-s2-planeten-erde--pipeline-feinschliff)
3. [Galaxie- & Extragalaktische Ebene (echte Daten)](#3-galaxie--extragalaktische-ebene-echte-daten)
4. [Planetariums-Touren (Skript-Engine + MCP-Regie + Stories)](#4-planetariums-touren-skript-engine--mcp-regie--stories)
5. [Raumschiff „Alice“, Cockpit-, Flug- & VR-Modus (Pico 4)](#5-raumschiff-alice-cockpit--flug---vr-modus-pico-4)
6. [Wartung, Git & Speicherplatz-Aufräumen](#6-wartung-git--speicherplatz-aufräumen)

---

## 1. Bereit zur Umsetzung (Daten bereits lokal vorhanden)

Alle zugehörigen 3D-Modelle und wissenschaftlichen Kataloge sind bereits heruntergeladen, optimiert und liegen unter `public/assets/`.

- [ ] **Raumfahrzeuge, Teleskope, Lander & Orbiter (28 Draco-GLB-Modelle)**
  - **Daten:** `public/assets/models/*.glb` (ISS, Hubble, JWST, Chandra, SOHO, DSCOVR, TESS, LRO, Apollo LM, MRO, Perseverance, Ingenuity, Viking Lander, Juno, Rosetta, OSIRIS-REx, Bennu, Dawn, MESSENGER, Magellan, LADEE, Mars Odyssey, MAVEN, GOES, SDO, STEREO, Kepler, Spitzer) + `public/assets/spacecraft_ephemeris.json` (Live-CelesTrak-TLEs für ISS, Hubble, Tiangong, Chandra + L1/L2-Halos, Lander, Orbiter).
  - **Anforderungen:** Echte Position zur aktuellen Simulationszeit (SGP4/TLE bzw. Kepler-/JPL-Elemente), im Finder such- und anfliegbar, **On-Demand-Laden/Rendering** (nur aktiv, wenn sichtbar oder fokussiert).
- [ ] **Saubere & elegante `planetScale`-Lösung (Realmaßstab vs. Übersichtsmaßstab)**
  - Bei vergrößerter `planetScale` kollidieren nahe Orbits, ISS, Mond-/Mars-Orbiter, Sonden-Vorbeiflüge und Finsternisse mit dem vergrößerten Planeten.
  - **Ziel:** Automatischer, sanfter und reversibler Wechsel auf **1:1-Echtmaßstab**, sobald ein Orbiter, Raumfahrzeug, Vorbeiflug oder nahes Oberflächenziel fokussiert wird — mit dezentem HUD-Hinweis und automatischer Rückkehr zum vorherigen Nutzer-Maßstab beim Herauszoomen.
- [ ] **Mond- & Mars-Orbiterflotten, Startrampen & Deep Space Network (DSN)**
  - **Daten:** `public/assets/data/orbital_fleets.json` (6 Mond-Orbiter, 7 Mars-Orbiter, 8 historische/aktive Raumhäfen, 3 DSN-Komplexe Goldstone/Madrid/Canberra).
  - **Optional:** Live-Anbindung an NASA DSN Now (`https://eyes.nasa.gov/apps/dsn-now/dsn.xml`) für aktuell aktive Funkverbindungen.
- [ ] **Erd-Satellitenkonstellationen**
  - **Daten:** `public/assets/data/earth_constellations.json` (32 GPS, 32 Galileo, 25 GLONASS, 160 GEO-Satelliten, 11 Stationen).
  - **Umsetzung:** Effizientes Instanced-Rendering + optionaler Orbit-Ring, per UI-Toggle steuerbar.
- [ ] **Kleinkörper-Katalog (Asteroiden, Trojaner, NEOs & Kometen)**
  - **Daten:** `public/assets/data/small_bodies.json` (6.000 Hauptgürtel-Asteroiden, 2.000 Jupiter-Trojaner, 1.000 NEOs + 9 ikonische JPL-Objekte inkl. Apophis 2029, Halley, 67P, Bennu, 1I/ʻOumuamua, 2I/Borisov, C/2023 A3).
- [ ] **Bestätigte Exoplaneten-Systeme**
  - **Daten:** `public/assets/data/exoplanets.json` (404 Sternsysteme / 651 bestätigte NASA-Exoplaneten, u. a. TRAPPIST-1, Proxima b, 51 Pegasi).
  - **Umsetzung:** Verknüpfung mit den echten 3D-Gaia-Sternen, Filter/Suche im Finder, System-Detailansicht beim Anflug.
- [ ] **Planeten-Nomenklatur (1.495 offizielle USGS/IAU-Namen)**
  - **Daten:** `public/assets/data/planetary_nomenclature.json` über alle 19 festen S2-Himmelskörper.
  - **Umsetzung:** LOD-gesteuerte 3D-Oberflächenlabels (Krater, Gebirge, Täler, Meere, Landeplätze) beim Heranzoomen + direkte Suche & Anflug im Finder.
- [x] **NASA Black Marble Erd-Nachtlichter (8K HDR UASTC KTX2)**
  - **Daten:** `public/assets/textures/highres/earth_lights_8k.ktx2` (`8192×4096`, `2,24 MB`, erzeugt aus NASA Suomi NPP VIIRS `BlackMarble_2016_3km.jpg` `13500×6750` via `scripts/texture-pipeline/tools/build_earth_lights.py`).
  - **Umsetzung:** Integriert in `S2HeightmapMaterial.ts` (3-Kanal HDR-Radiance/Skyglow/Core + C2-Bikubik & LEO-Straßennetz-Feinstruktur + Dämmerungs-Terminator) sowie Nacht-Wolken-Schleier & ISS-Horizon-Airglow in `S2AtmosphereLayer.ts`.

---

## 2. S2-Planeten, Erde & Pipeline-Feinschliff

- [x] **Erde `earth_z6` (32K, 500 m Tag + DEM + 500 m Black-Marble-Nacht) fertiggekachelt**
  - Fertig unter `E:\WhiteRabbit\data\tiles\earth_z6` (`1,93 GB`, 32.766 Kacheln, Z0–Z6, inkl. kachelweiser 500-m-UASTC-Nachtlichter mit Sparse-Ocean-Skip).
  - `src/config/tilesetUrls.ts` auf `earth_z6` umgestellt.
- [x] **Dynamischer 8K-Wolken-Layer (3D-Relief + Wolkenschatten) & 12-Monats-Jahreszeitenzyklus für die Erde**
  - **8K-Wolken:** `public/assets/textures/highres/earth_clouds_8k.ktx2` (`8192×4096`, 3-Kanal: Opazität, weicher Boden-Wolkenschatten, 3D-Höhenrelief), C2-Bikubik-Sampling im LEO, gerichtete 3D-Wolkenturm-Selbstschattierung in `S2AtmosphereLayer.ts` sowie parallax-versetzte Wolkenschatten auf Kontinenten, Ozeanen & Sun-Glint in `S2HeightmapMaterial.ts` (zeitgekoppelt an `config.date`).
  - **Jahreszeitenzyklus:** `public/assets/textures/highres/earth_seasons_12m.ktx2` (`4096×2048`, `1,35 MB`, alle 12 NASA Blue Marble Next Generation Monatskarten Jan–Dez), kontinuierliche Interpolation über `config.date` auf die 500-m-Juli-Basis (`earth_z6`) mit Erhalt aller 500-m-Küstenlinien, Winter-Schneedecke & Vegetationswechsel.
- [x] **Sichtabnahme & Feinschliff der überarbeiteten S2-Körper**
  - Alle 20 S2-Körper inkl. Mond, Europa, Ganymed, Callisto, Ceres, Mimas, Tethys, Dione, Rhea, Erde (Küsten, 500-m-Nachtlichter, 8K-Wolken, 12-Monats-Jahreszeiten, gespiegeltes Live-Satellitenwetter + 3-Stunden-Cloudflare-Cron-Worker) abgenommen und live auf `https://whiterabbit.vision/`.
- [x] **Cloudflare R2 Upload & Custom Domain (`https://tiles.whiterabbit.vision`)**
  - Alle 20 aktiven S2-Tilesets (`203.020` Dateien / `10,79 GiB`, inkl. `earth_z6` mit 500-m-Nachtlichtern) sowie `live/earth_clouds_live.jpg` erfolgreich auf `r2://white-rabbit-tiles` hochgeladen; CORS, Cron-Worker (`whiterabbit-live-clouds-mirror`) & `.env.production` aktiv.
- [x] **Deep Gaia DR3 3D-Sternkatalog (4,51 Mio. echte 3D-Sterne über Cloudflare R2)**
  - **Basis (Chunks 0–4, lokal):** `867.283` AT-HYG v4.0 + HYG v4.4 + IAU-Sterne bis Mag `11,0` (+ nahe Zwerge bis Mag `21`).
  - **Deep Gaia DR3 Extension (Chunks 5–8, R2 `stars/stars_data_5..8.bin`, `58,3 MB`):** `3.644.721` deduplizierte echte 3D-Gaia-DR3-Sterne (`Mag 11,0 – 12,8`, davon `1,45 Mio.` jenseits von 1.000 pc), on-demand per Slider (`Mag 2,0 – All`) + Presets (`Eye 6`, `Binoc 8`, `AT-HYG 11`, `Gaia Max`) nachladbar.
- [ ] **Kamera- & Navigations-Ausbau (Feinschliff)**
  - [x] **3 Kamera-Modi (Orbit / Free-Fly 6-DOF / Surface-Landemodus)**, dock-togglebares **Flight-HUD**, Tastatur-Flug (`WASD`/`R-F`/`Q-E`), **Horizont-Ausrichtung (`N`)**, **Auto-Orbit (`O`)**, **Geostationary Lock (`G`)**, **Cinema Mode (`H`)**, **Shortcut-Hilfe (`?`)** & einheitliche Dock-Active-States.
  - [ ] **Kamera-Bookmarks & Shareable Camera Links:** Aktuelle Perspektive, Fokus-Ziel, Kamera-Modus, Layer-Toggles & Simulationszeitpunkt als URL-Hash oder gespeichertes Lesezeichen teilen und direkt anspringen.
  - [ ] **Nord-fixierter Orbit-Modus (Turntable):** Optionale ruhige Orbit-Variante ohne ungewolltes Rollen/Wegkippen an Planeten.
  - [ ] **Sonnen- / Terminator-Lock:** Kamera bleibt relativ zur Linie Planet–Sonne fixiert (ideal für Mondphasen, Finsternisse und Zeitraffer an der Tag-Nacht-Grenze).
  - [ ] **Mausrad-Zoom Richtung Cursor:** Optionales Zoomen gezielt auf die Cursor-Position statt starr zur Bildmitte.

---

## 3. Galaxie- & Extragalaktische Ebene (echte Daten)

Erweiterung der bereits vorhandenen 3D-Milchstraße (`src/core/milkyWay3D.ts`) auf echte galaktische und kosmologische Maßstäbe.

- [ ] **Stufe A — Echte 3D-Struktur innerhalb der Milchstraße (1k – 250k Lj)**
  - Reid et al. VLBI-Maser (~200 echte Spiralarm-Vermessungspunkte).
  - Harris/Baumgardt Kugelsternhaufen-Katalog (~160 echte Halo-Cluster: M13, ω Cen, 47 Tuc …).
  - Local Volume Database Zwerggalaxien & Sternströme (~60 Satelliten inkl. Sagittarius-Strom).
  - Spiralarm-Beschriftungen & „Du bist hier (Sonne / Orion-Arm)“-Indikator.
- [ ] **Stufe B — Lokale Gruppe & Nahes Universum (0,5 – 50 Mio. Lj)**
  - McConnachie / LVDB + Karachentsev Nearby Galaxy Catalog (~1.000 echte Galaxien) + HyperLeda/EDD für reale Neigung (Inklination), Positionswinkel (PA), Durchmesser & Morphologie.
  - Die ~40–60 prominentesten Galaxien (**Andromeda M31**, **M33**, M32/M110, **M51 Whirlpool**, **M81/M82**, **Sombrero M104**, **Centaurus A**, **M87**) als korrekt ausgerichtete 3D-Modelle/Volumen.
- [ ] **Stufe C — Superhaufen & Kosmisches Netz (50 Mio. – 1 Mrd. Lj) + optional CMB**
  - **Cosmicflows-4** (Tully et al., ~38.000 Gruppen / 55.000 Galaxien) oder **2MRS** (~45.000 All-Sky-Galaxien bis ~400 Mio. Lj) als ein schneller GPU-Shader → **Virgo-Haufen, Großer Attraktor, Coma-Haufen, Laniakea-Supercluster**, Filamente & Voids.
  - Optional: ESA Planck CMB-Kugel ganz außen als kosmischer Horizont.
- [ ] **Architektur: Dedizierter Extragalactic-Renderpass**
  - Eigene Mpc-Skalenschicht (`1 Unit = 1 Mpc`, `float64`-Kameraoffset) ab ~50.000 Lj → **0 ms Overhead** im Sonnensystem, kein Float32-Zittern bis 13,8 Mrd. Lj.
  - Vollständige **Finder-Integration** (Suche & nahtloser Flug zu Andromeda, M87, Virgo, Laniakea, Kugelsternhaufen).

---

## 4. Planetariums-Touren (Skript-Engine + MCP-Regie + Stories)

Einheitliches deklaratives Tour-Format (`.tour.json`), das sowohl eigenständig im Browser (inkl. VR) als auch live per KI-Agent über MCP gesteuert wird.

- [ ] **Deklarative `TourEngine` im Browser**
  - **Kamera-Choreografie:** Sanfte Spline-Flüge (`flyTo`) zu Planeten, Monden, Oberflächen-Koordinaten (`lat/lon/alt`), Raumfahrzeugen, Sternen & Galaxien + Orbit-Drifts/Flybys (optional mit **Alice**-Eskorte).
  - **Simulations-Regie:** Zeitpunkte (`jumpToDate`), Zeitraffer-Rampen, automatisches `planetScale`-Handling, Layer-/Koordinatensystem-Toggles (`Heliocentric` ↔ `Geocentric` ↔ `Tychonic`).
  - **Präsentation & Audio:** Kino-Untertitel / Kapitelkarten (Desktop + 3D-VR-Panel), 3D-Callouts (Marker/Pfeile/Maßstäbe), Audio-Narration (vorproduzierte `.opus`/`.mp3`-Spuren oder Browser-TTS-Fallback) inkl. Auto-Ducking für `src/systems/music.ts`.
  - **Interaktive Steuerung:** Jederzeit Pause, „Frei umschauen“, Kapitel springen und nahtlos fortsetzen.
- [ ] **Live-MCP-Regisseur (KI-Planetariumsführer)**
  - Neue MCP-Tools am `white-rabbit`-Server: `sim_tour_load`, `sim_camera_flyto`, `sim_narrate`, `sim_callout`, `sim_tour_export`.
  - Ermöglicht Live-Führungen auf Zuruf (inkl. spontaner Zwischenfragen) und das Exportieren gelungener Live-Sessions als permanente `.tour.json`.
- [ ] **Pilot- & adaptierte Planetariums-Stories**
  - *„Powers of Ten / Cosmic Zoom“* (ISS → Erde → Mond → Sonnensystem → Voyager 1 → Milchstraße → Andromeda → Laniakea).
  - *„Pale Blue Dot“* (14. Feb. 1990 — exakte historische Voyager-1-Perspektive auf die Erde).
  - *„Die große Voyager-Tour (1977–heute)“* (reale Trajektorien + 1:1-Vorbeiflüge).
  - *„Weltbilder im Wandel“* (Ptolemäus vs. Tycho vs. Kopernikus — Live-Mars-Schleife im Koordinaten-Umschalter).
  - *„Zurück zum Mond – Apollo bis Artemis“* (Z12-ROIs: Apollo 11, Apollo 17 Taurus-Littrow, Tycho-Zentralberg, Shackleton-Südpol + LRO).
  - *„Jahrhundert-Finsternisse 2026 & 2027“* (echte NASA/Espenak-Finsternisdaten aus `src/features/events.ts`).
  - *„Wasserwelten & Fremde Sonnen“* (Erde → Europa → Enceladus → TRAPPIST-1 / Proxima b).
- [ ] **Optional später: Import-Bridge für WorldWide Telescope (`.wtt`)**
  - Konverter für offene `.wtt`-Planetariums-Touren nach `.tour.json`.

---

## 5. Raumschiff „Alice“, Cockpit-, Flug- & VR-Modus (Pico 4)

- [ ] **Cockpit-Modus für Alice**
  - 3D-Cockpit-Overlay, in dem Einstellungen, Telemetrie, Zeitsteuerung und Instrumente organisch integriert sind (Desktop & VR).
- [ ] **Freier Flugmodus & Entdecken**
  - Aktives Steuern von Alice durch das Sonnensystem und Weltall (Schub, Trägheit/Dämpfung, Zielerfassung).
  - **Raumschiff-Scheinwerfer** zum Ausleuchten dunkler Regionen (z. B. Polar-Krater auf Mond/Ceres, Nachtseiten).
- [ ] **VR-Modus Feinschliff (Pico 4)**
  - Komfortable, smarte Controller-Steuerung ohne Motion-Sickness (Drehen/Fliegen/Zoomen/Greifen).
  - Nahtlose Integration mit Finder, Cockpit-Modus und Planetariums-Touren.

---

## 6. Wartung, Git & Speicherplatz-Aufräumen

- [x] **Git Commit & Push (`dev` / `main`) & Live-Deployment (`whiterabbit.vision`)**
  - S2-Pipeline, Erde (8K-Wolken, Jahreszeiten, Live-Wetter, Cron-Worker), Navigation & UI sauber committet, gepusht und live ausgerollt.
- [ ] **Aktiven Workspace in der IDE umstellen**
  - Auf `E:\WhiteRabbit\repo` wechseln; anschließend kann die alte Backup-Kopie `C:\Users\Bernhard\.gemini\antigravity\scratch\white-rabbit` (~5,9 GB) gelöscht werden.
- [ ] **Prüfen: `E:\Mars_Tianwen` (~81 GB)**
  - Älterer Rohdaten-Ordner von vor `Mars_Tianwen_clean` auf `E:\` — entscheiden, ob löschen oder nach `E:\WhiteRabbit\data\raw\` verschieben.
