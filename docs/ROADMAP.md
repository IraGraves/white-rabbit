# White Rabbit — Zentrale Ideen- & Aufgaben-Roadmap

> Zentrales Backlog aller offenen Features, Ausbaustufen, Qualitätsverbesserungen und Aufräumpunkte.  
> **Stand:** 22.12.2026 · **Projekt-Root:** `E:\WhiteRabbit\` (`repo/` + `data/`)

---

## Inhaltsverzeichnis
1. [Bereit zur Umsetzung (Daten bereits lokal vorhanden)](#1-bereit-zur-umsetzung-daten-bereits-lokal-vorhanden)
2. [S2-Planeten, Erde & Pipeline-Feinschliff](#2-s2-planeten-erde--pipeline-feinschliff)
3. [Galaxie- & Extragalaktische Ebene (echte Daten)](#3-galaxie--extragalaktische-ebene-echte-daten)
4. [Planetariums-Touren (Skript-Engine + MCP-Regie + Stories)](#4-planetariums-touren-skript-engine--mcp-regie--stories)
5. [Raumschiff „Alice“, Cockpit-, Flug- & VR-Modus (Pico 4)](#5-raumschiff-alice-cockpit--flug---vr-modus-pico-4)
6. [Wartung, Git & Speicherplatz-Aufräumen](#6-wartung-git--speicherplatz-aufräumen)
7. [Moderne Three.js-Engine & Rendering-Upgrades (r187+)](#7-moderne-threejs-engine--rendering-upgrades-r187)
8. [Nächste Ausbaustufen (Aktives Tracking)](#8-nächste-ausbaustufen-aktives-tracking)

---

## 1. Bereit zur Umsetzung (Daten bereits lokal vorhanden)

Alle zugehörigen 3D-Modelle und wissenschaftlichen Kataloge sind bereits heruntergeladen, optimiert und liegen unter `public/assets/`.

- [x] **Raumfahrzeuge, Teleskope, Lander & Orbiter (28 Draco-GLB-Modelle)**
  - **Umsetzung:** `src/features/spacecraftFleets.ts` lädt Live-TLEs (ISS, Hubble, Tiangong, Chandra), L1/L2-Halos (JWST, SOHO, DSCOVR), Planeten-Orbiter (TESS, LRO, MRO, MESSENGER, Magellan …) & Lander (Apollo 11/17, Perseverance, Ingenuity, Viking 1) inkl. **On-Demand-Draco-GLB-Laden**, Finder-Suche & automatischem 1:1-Realmaßstab.
- [x] **Saubere & elegante `planetScale`-Lösung (Realmaßstab vs. Übersichtsmaßstab)**
  - **Umsetzung:** `src/features/autoScale.ts` wechselt beim Fokussieren von Raumsonden, Orbitern & TLE-Zielen automatisch auf **1:1-Echtmaßstab** (mit HUD-Hinweis) und stellt beim Verlassen den vorherigen Maßstab (`Artistic`/`Custom`) wieder her.
- [x] **Mond- & Mars-Orbiterflotten, Startrampen & Deep Space Network (DSN)**
  - **Umsetzung:** Alle 6 Mond-Orbiter, 7 Mars-Orbiter, 8 Startrampen & 3 DSN-Komplexe (Goldstone, Madrid, Canberra) aus `orbital_fleets.json` in `spacecraftFleets.ts` & Explorer-Finder integriert.
- [x] **Erd-Satellitenkonstellationen**
  - **Umsetzung:** `src/features/earthConstellations.ts` propagiert alle 260 NORAD-TLE-Satelliten (32 GPS, 32 Galileo, 25 GLONASS, 160 GEO inkl. Clarke-Ring, 11 Raumstationen) in einem GPU-Draw-Call (togglebar unter Visual Tools → Guides).
- [x] **Kleinkörper-Katalog (Asteroiden, Trojaner, NEOs & Kometen)**
  - **Umsetzung:** `src/features/smallBodies.ts` rendert 6.000 Hauptgürtel-Asteroiden, 2.000 Jupiter-Trojaner, 1.000 NEOs + 9 ikonische JPL-Objekte (Apophis, Bennu, Ryugu, Psyche, Halley, 67P, 1I/ʻOumuamua, 2I/Borisov, C/2023 A3) inkl. elliptischem & hyperbolischem Kepler-Solver + 3D-Orbits.
- [x] **Bestätigte Exoplaneten-Systeme**
  - **Umsetzung:** `src/features/exoplanets.ts` markiert alle 404 Sternsysteme / 651 bestätigten NASA-Exoplaneten an ihren echten 3D-Gaia-Positionen, durchsuchbar im Finder und beim Anflug als live animiertes 3D-Planetensystem (z. B. TRAPPIST-1, Proxima b).
- [x] **Planeten-Nomenklatur (1.495 offizielle USGS/IAU-Namen)**
  - **Umsetzung:** `src/features/planetaryNomenclature.ts` blendet über allen 19 festen S2-Himmelskörpern LOD-gesteuerte, horizont-gecullte 3D-Oberflächenlabels mit Klick-Anflug + Finder-Suche ein.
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
- [x] **Kamera- & Navigations-Ausbau (Feinschliff)**
  - [x] **3 Kamera-Modi (Orbit / Free-Fly 6-DOF / Surface-Landemodus)**, dock-togglebares **Flight-HUD**, Tastatur-Flug (`WASD`/`R-F`/`Q-E`), **Horizont-Ausrichtung (`N`)**, **Auto-Orbit (`O`)**, **Geostationary Lock (`G`)**, **Cinema Mode (`H`)**, **Shortcut-Hilfe (`?`)** & einheitliche Dock-Active-States.
  - [x] **Kurz-Share-Links (`#s=<id>` über Cloudflare Worker + R2):** Vollständige 1:1-Wiederherstellung von Kamera, Fokus, Zeit, Skalierung, allen Layern/Cutaways & UI-Fenstern.
  - [x] **Nord-fixierter Orbit-Modus (Turntable, `U` / `⊥`)** & **Sonnen-/Terminator-Lock (`T` / `☀`)**.
  - [x] **Smartphone- & Touch-Modus:** Höhenabhängiger 2-Finger-Pinch-Zoom, bodengesteuerte 1-Finger-Geschwindigkeit, harter Bodenstopp, kompaktes 5-Tab-Bottom-Sheet-Menü (Hoch- & Querformat) & DPR-2×-Cap.
  - [x] **10-Sprachen-i18n** (`en`, `de`, `nl`, `fr`, `es`, `pt`, `ru`, `ar` inkl. RTL, `zh`, `ja`), GeoIP-Spracherkennung, 17-Welten-Cutaways, 3-stufige Erdgrenzen (78 Länder), Glass-Settings-Popover & skalierbares Mini-Orrery.
  - [x] **Globale `🌍 Earth Atlas` Suite (Phase 1 — PC Globe, Science & Street/NASA Maps):** Eigenes 4-Tab-Fenster (`src/ui/modules/earthAtlasWindow.ts`), `4096×2048` Country-ID-GPU-Choropleth (`earthPcGlobe.ts`, World Bank 1960–2023), PB2002 Tektonik / 58 Vulkane / Live-USGS-Erdbeben / Unterseekabel (`earthScienceLayers.ts`) & dynamisches 3D-Straßen-/Hybrid-/NASA-GIBS-Quadtree (`earthMapOverlay.ts`).
  - [x] **Earth Atlas „Level 2“:** Live-Polarlicht-Oval (NOAA SWPC OVATION 7-Schicht-3D-Vorhang-Shader), 440 animierte GPU-Windströmungen (Jetstream & Passatwinde), 18 warme/kalte Meeresströmungen, PC-Globe-Länder-Steckbrief + 1960–2023 SVG-Sparklines + 2-Länder-Vergleich, Mobile-Integration & 10-Sprachen-i18n.
  - [x] **Globales `mars_z7` (~81 m/px Tianwen-1 + 200 m DEM):** Alle 137.221 Kacheln (`Z0–Z7`, `8,40 GB` / `7,83 GiB`, `21.213 m` Olympus Mons bis `-8.526 m` Hellas) vollständig gekachelt, auf Cloudflare R2 (`r2://white-rabbit-tiles/mars_z7`) hochgeladen, in `src/config/tilesetUrls.ts` aktiviert & mit nahtlosem Virtual-Tile-Übergang (L8–L12) abgenommen.
  - [x] **28 S2-3D-Tiles-Welten (+3× Z5-Upgrades & 8 neue Monde):** `ceres_z5`, `vesta_z5`, `enceladus_z5` auf Z5 hochgezogen sowie 8 neue S2-Welten integriert: **Titan** (`titan_z4` mit Cassini-Oberfläche & goldener Atmosphäre), **Triton** (`triton_z4`), alle 5 großen Uranus-Monde (**Miranda**, **Ariel**, **Umbriel**, **Titania**, **Oberon**) und **Deimos** (`deimos_z4`), vollständig auf Cloudflare R2 gehostet.
  - [x] **Sub-Meter Live-Satellitenbilder für die Erde (Auto-HD < 180 km + wählbare Quellen):** Nahtlose Überblendung vom nativen S2-Globus in freie CORS-Quellen bis **10–50 cm** (`Esri World Imagery` 30–50 cm als Standard, `EOX Sentinel-2 Cloudless` 10 m, `Swisstopo SwissImage` 10 cm CH, `IGN France` 20 cm FR, `USGS` 30–60 cm US) mit WGS84+DEM-Terrain-Draping, echter Sonnenbeleuchtung & automatischem Esri-Fallback außerhalb regionaler Grenzen (`🌍 Earth Atlas → Maps`).
  - [x] **Mausrad-Zoom Richtung Cursor (Smart Hybrid):** Beim Reinzoomen auf fokussierte Planeten/Monde gleitet die Oberfläche unter dem Cursor weich ins Bildzentrum ohne Fokusverlust (im freien Raum klassischer Zentrums-Zoom); im freien Sonnensystem sanfter Pivot-Schub Richtung Cursor; jederzeit umschaltbar unter `⚙️ → Settings → Zoom to Cursor`.

---

## 3. Galaxie- & Extragalaktische Ebene (echte Daten)

Erweiterung der bereits vorhandenen 3D-Milchstraße (`src/core/milkyWay3D.ts`) auf echte galaktische und kosmologische Maßstäbe.

- [x] **Stufe A + B + C — Galaktische & Extragalaktische 3D-Ebene (`src/features/extragalacticUniverse.ts`)**
  - Dedizierter Float64-Mpc-Renderpass (0 Overhead im Sonnensystem < 8.000 Lj, kein Float32-Zittern bis 650 Mio. Lj): Milchstraßen-Kugelsternhaufen & Satelliten (ω Cen, M13, LMC, SMC, Sagittarius, Fornax), Lokale Gruppe & nahe Galaxien (**Andromeda M31, M33, M81/M82, Centaurus A, Sculptor, M101, M51, Sombrero M104, M87**) sowie Superhaufen & Kosmisches Netz (**Virgo, Fornax, Hydra-Centaurus, Great Attractor, Perseus-Pisces, Coma, Shapley**) inkl. Finder-Suche & Direktflug.
  - [x] **Stellarium-Bodenblick-Modus & Sky Tools (`src/features/stellariumSky.ts`, `src/features/skyViewExtras.ts`, `🔭 Sky View`):** IAU-WGCCRE-2015-Orientierungen & Erd-Präzession (`≤ 0,01°` gegen Stellarium), ShowMySky-Atmosphäre (Chappuis-Ozon, Gürtel der Venus, Mond-Halo, Zodiakallicht/Gegenschein, Blutmond-Mondfinsternis & totale Sonnenfinsternis-Korona), GPU-Bortle-Skala (1–9) + Stern-Szintillation & Extinktion, Okular-Teleskop-Zoom (`115°–0,35°`), 10 saisonale 3D-Meteorströme, Winkelabstand-Lineal (`📐`), Rotlicht-Nachtsicht (`🔴`), GPS-/Stadtauswahl, Live-`AstroCalc` (Auf-/Untergang + Finsternis-/Perseiden-Sprung), optionale Stern-/Planeten-/Sternbild-Labels (standardmäßig aus), 15°-Alt/Az- + Äq/Ekliptiknetz & 10-Sprachen-i18n.
  - [ ] **1:1-Größenvergleich („Cosmic Lineup“):** Beliebige Planeten, Monde & Riesensterne nebeneinander im exakten Maßstab aufreihen (z. B. Mond → Erde → Jupiter → Sonne → Beteigeuze).
  - [x] **Paket 1 — Äußeres Sonnensystem (Zwergplaneten, Ring-Zentauren, Monde & Planet Nine):** **Sedna**, **Quaoar** (+ Ring + Weywot), **Gonggong** (+ Xiangliu), **Orcus** (+ Vanth), **Chariklo** (Doppelring!), **Arrokoth** (3D-Kontaktbinär), Plutos kleine Monde (**Styx, Nix, Kerberos, Hydra**), **Haumeas Ring** (triaxiales Ellipsoid + Hiʻiaka & Namaka), **Dysnomia** (Eris), **MK 2** (Makemake) & optionaler Forschungs-Layer **Planet Nine**.
  - [x] **Paket 2 — Echte 3D-Kleinkörper & dynamische Kometen:** Prozedurale 3D-Formmodelle für **67P/Tschurjumow-Gerassimenko**, **Bennu**, **Ryugu**, **Itokawa**, **Eros**, **Didymos & Dimorphos**, **Ida & Dactyl**, **Psyche**, **1I/ʻOumuamua** + **sonnenabgewandte Doppel-Kometenschweife (Staub + blauer Ionenschweif)** für Halley, Hale-Bopp, NEOWISE, 67P, C/2023 A3 & historischer **Shoemaker-Levy 9**.
  - [x] **Paket 3 — Moderne & historische Deep-Space-Missionen + Erd-Atlas-Objekte:** **Europa Clipper**, **ESA JUICE**, **Psyche**, **BepiColombo**, **Lucy**, **OSIRIS-APEX**, **Hera**, **Solar Orbiter**, **Apollo 11** (Mondflug-Trajektorie), **Dawn**, **MESSENGER**, **Hayabusa2** + Erd-Layer **Große Einschlagskrater (18)** (Chicxulub, Nördlinger Ries, Barringer, Vredefort …) & **LEO-Weltraummüll-Gürtel (2.400 Partikel)**.
  - [x] **Paket 4 — Exotische galaktische 3D-Objekte & weitere Nebel:** **Schwarze Löcher** mit relativistischer Akkretionsscheibe, Jets & Gravitationslinse (**Gaia BH1/BH3**, **Cygnus X-1**, **V404 Cygni**, Upgrade für **Sgr A\*** & **M87\***), **Pulsare & Magnetare** mit 3D-Strahlungskegeln (**Krebs-Pulsar**, **Vela-Pulsar**, **SGR 1806-20**), animierte Mehrfachsterne (**Alpha Centauri A/B/Proxima**, **Sirius A/B**), **Eta Carinae** (Homunculus-Nebel), **WR 104** (Pinwheel-Spirale), **Stephenson 2-18 / UY Scuti** + 5 ikonische 3D-Nebel (**Pferdekopf B33**, **Rosette**, **Schleiernebel**, **Katzenauge**, **Tarantelnebel 30 Doradus**).
  - [x] **Paket 5 — Übergänge & Grenzen des Kosmos:** **Heliosphäre / Heliopause (~120 AU)** & **Oortsche Wolke (~2.000–100.000 AU)** (`src/features/solarBoundaries.ts`), **Quasare** (**3C 273**, **TON 618**), **Laniakea-Superhaufen** + **8.500-Galaxien-Netz (Filamente & Voids)** + **ESA-Planck-CMB-Horizont** (äußerste Sphäre bei 46,5 Mrd. Lj).

---

## 4. Planetariums-Touren (Skript-Engine + MCP-Regie + Online-KI-Guide)

Einheitliches deklaratives Tour-Format (`.tour.json`), das sowohl eigenständig im Browser (inkl. VR) als auch live per KI-Agent über MCP gesteuert wird.

- [x] **Deklarative `TourEngine` im Browser (`src/features/tourEngine.ts` + `🎬 Tours`-Tab im Explorer)**
  - Kamera-Choreografie (`targetBody`, `surfaceLatLon`, `extragalacticId`, `exoplanetHost`), `jumpToDate`, Zeitraffer, Koordinatensystem-Wechsel, Kino-Untertitel-Player (Pause/Weiter/Kapitel/Vorlesen in allen 10 Sprachen, automatisches Ausblenden des Mobile-GUIs).
- [x] **Alle 7 Pilot-Planetariums-Stories vollständig in 10 Sprachen spielbar**
  - *Powers of Ten*, *Pale Blue Dot (1990)*, *The Voyager Grand Tour*, *Weltbilder im Wandel*, *Back to the Moon – Apollo to Artemis*, *Century Eclipses 2026 & 2027*, *Ocean Worlds & Alien Suns*.
- [x] **Lokale MCP-Regie- & Diagnose-Tools (`scripts/mcp-server/index.mjs`)**
  - `sim_tour_control` (list/start/step/pause/stop + `customTour`), `sim_fly_latlon`, `sim_s2_stats`, erweitertes `sim_set_state` sowie `wr_ui_inspect` & `wr_ui_action`.
- [x] **TourEngine v2, Regie-Features & Teilbare KI-Touren (`#tour=<id>` über Cloudflare Worker + R2)**
  - Volle Kapitel-Visualisierungen (`visuals`, `earthAtlas`, Cutaways mit automatischer Oktant-Ausrichtung), Raumsonde-/Missions-Ziele, GUI-Steuerung (`step.ui`), 3D-/Oberflächen-/UI-Highlights (`src/features/tourHighlights.ts`), Kamera-Scheinwerfer (`step.lighting.headlamp` auf S2 & 3D), 8. Planeten-Schnitt-Tour, Auto-Restore, Share-Button, `/.well-known/ai-tour.json` & AI-Feedback-Inbox (`/.well-known/ai-feedback.json`, `POST/GET /feedback`, `wr_leave_feedback`).
- [ ] **Online-KI-Planetariums-Guide (Direkt-Chat im Browser + Tour-Builder):** Besucher tippen ein Thema/Wunschziel ein → Cloudflare Worker generiert live ein validiertes `TourDefinition`-JSON in der aktiven Sprache → `TourEngine` fliegt die individuelle Live-Tour sofort ab (inkl. Sprachausgabe & Share-Link!).
- [ ] **Optional später:** WorldWide-Telescope-`.wtt`-Import.

---

## 5. Raumschiff „Alice“, Cockpit-, Flug- & VR-Modus (Pico 4)

- [x] **Cockpit-Modus & Scheinwerfer für Alice (`src/features/aliceCockpit.ts`)**
  - Transluzentes HUD-Cockpit-Overlay (`K`) mit Echtzeit-Telemetrie & Pitch-Reticle + echter 3D-Raumschiff-Scheinwerfer (`L`) zum Ausleuchten dunkler Polkrater & Nachtseiten (auch in Visual Tools → Guides togglebar).
- [x] **Freier Flugmodus & Entdecken (`Free-Fly` 6-DOF + `Surface`-Modus)**
  - Aktives Steuern durch das Sonnensystem und über 3D-Planetenoberflächen mit gedämpftem Schub & dynamischer Geschwindigkeit.
- [ ] **VR-Modus Feinschliff (Pico 4)** — Hardware-Test auf echter Pico 4 Brille offen.

---

## 6. Wartung, Git & Speicherplatz-Aufräumen

- [x] **Git Commit & Push (`dev` / `main`) & Live-Deployment (`whiterabbit.vision`)**
  - S2-Pipeline, Erde (8K-Wolken, Jahreszeiten, Live-Wetter, Cron-Worker), Navigation, Mobile-UX & i18n sauber committet, gepusht und live ausgerollt.
- [x] **Alte Backup-Kopien auf `C:` und `E:` aufgeräumt**
  - `C:\Users\Bernhard\.gemini\antigravity\scratch\white-rabbit` (`10,7 GB`), `scratch\Justinian` (`7,1 GB`) und defektes `E:\Mars_Tianwen` (`81 GB`) gelöscht.

---

## 7. Moderne Three.js-Engine & Rendering-Upgrades (r187+)

Gezielte Nutzung neuer Three.js-r187- und WebGL2-/WebGPU-Fähigkeiten für mehr GPU-Leistung (besonders auf integrierten GPUs & Ultrawide/4K), noch natürlichere Astronomie-Farben und geringere Draw-Call-Last.

- [x] **1. Reversed Depth Buffer (`reversedDepthBuffer: true` + `DEPTH_COMPONENT32F`)**
  - Ersetzt `logarithmicDepthBuffer` überall dort, wo `EXT_clip_control` verfügbar ist (mit automatischem Fallback auf `logarithmicDepthBuffer` auf älteren Treibern).
  - Stellt hardwareseitiges **Early-Z-Culling** wieder her (kein `gl_FragDepth`-Write pro Fragment mehr) und liefert über 32-Bit-Float-Tiefe (`DEPTH_COMPONENT32F`) maximale Tiefenpräzision über 24 Größenordnungen (`1e-10` bis `1e14`) ohne Z-Fighting.
- [x] **2. `AgXToneMapping` (SDR + Filmic-AgX-HDR ODT)**
  - Löst `ACESFilmicToneMapping` im gesamten SDR- und Extended-HDR-Pfad ab – originalgetreue Blender-4-/Three.js-r187-AgX-Kurve mit sauberem Farbton-Erhalt in hellen Sternen, Nebeln (z. B. M42), blauen Ozeanen, Orbits und Sonnen-Spitzlichtern.
- [x] **3. `THREE.BatchedMesh` (WebGL2 Multi-Draw) für heterogene 3D-Meshes**
  - Bündelt die 28 einzigartig geformten 3D-Kleinkörper, Doppelasteroiden-Monde & SL9-Fragmente in `src/features/smallBodies.ts` in **einen einzigen Multi-Draw-Call** mit individueller Geometrie, Farbe, Frustum-Culling & Kepler-Animation.
- [x] **4. `WebGPURenderer` + TSL (Three Shading Language, Phasen 1–5)**
  - Vollständige Migration von `WebGLRenderer` & 45+ Legacy-GLSL-Shadern (`ShaderMaterial`, `RawShaderMaterial`, `onBeforeCompile`, `LineMaterial`, `LineLoop`) auf **`THREE.WebGPURenderer` + TSL** (inkl. S2-Terrain, HDR/BloomNode-Pipeline, instanziierten `PointsNodeMaterial`-Sternen/Galaxien, Erd-Atlas, Sonnen-/Saturn-/Mond-Effekten, Mini-Orrery und VR Alternative B mit automatischem WebGL2-TSL-Fallback).
- [x] **5. WebGPU Compute Shaders (Phase 6 — Next-Gen GPU-Simulation)**
  - Erste echte TSL-WebGPU-Compute-Shader (`StorageInstancedBufferAttribute`, `storage()`, `Fn().compute()`, `renderer.compute()`) für den **9.000-Objekte-Asteroidengürtel-Kepler-Propagator** (`smallBodies.ts`: 5-stufiger Newton-Raphson nur bei Datumsänderung, `0,00 ms` im Pausenmodus) und **16.384 GPU-advektierte Globale Wind- & Jetstream-Partikel** (`earthAtmosphereFlow.ts`: Hadley-/Ferrel-/Polar-Zirkulation + Rossby-Wellen direkt auf dem WGS84-Ellipsoid) mit automatischem WebGL2-Fallback und Live-Telemetrie im System-Tab.

---

## 8. Nächste Ausbaustufen (Aktives Tracking)

### Kürzlich abgeschlossen (Dezember 2026)
- [x] **Klickbare Erd-Satelliten (260 TLE), Länder-/Funktions-Metadaten & Konstellations-Filter** (`earthSatelliteMetadata.ts`, `earthConstellations.ts`, Finder-Tab *Satelliten*, Erd-Atlas-Hervorhebung, angedockte Quickinfo).
- [x] **Weltraumbahnhöfe mit Live- & historischen Startlisten** (`spaceportLaunches.ts`, Launch Library 2 API + kuratierte Meilensteine + Zeitsprung `🕒`).
- [x] **Bemannte Raumfahrt-Missionen (13 Missionen) & 31 Astronauten-Profile mit Porträts** (`data/missions.ts`, `data/astronauts.ts`, Finder-Tab *Astronauten*, Wikipedia-Porträts & bidirektionale Crew-Verknüpfung).
- [x] **Erd-Atlas 1-km-Bevölkerungsdichte-Veränderung (`2000 → 2020`)** (TSL-Diff-Shader + Legende) & **Planeten-Monde** in Objektinfo & Finder.
- [x] **Fotorealistische 3D-Sternwolken-Milchstraße, dunkle Staubfilamente & 3D-Kosmisches Netz** (`milkyWay3D.ts`: 140k feine 3D-Sterne + 3.400 Dust Lanes + faseriger Sternenstaub; `proceduralUniverseGalaxies.ts` / `realGalaxyCatalog.ts`: Double-Premultiplication-Fix & Filament-Kontrast; `extragalacticUniverse.ts`: Skalen-Fenster & dezenter CMB-Horizont).

### Aktiv in Arbeit & Geplant
- [x] **8.1 Nahtloser Übergang 1 kly → 10 kly & R2-Katalog-Check (1,28 Mio. Gaia-Octree-Sterne + 594k echte Galaxien)**
  - Cloudflare-R2-Streaming live verifiziert (`octree_index.json` mit 1,28 Mio. 3D-Gaia-DR4-Sternen + `galaxies_manifest.json` mit 594.066 echten Galaxien & Quasaren über CF4, GLADE+, SDSS DR18 & Gaia DR4 QSO; CORS auf `whiterabbit.vision` & `localhost:5173` aktiv).
  - Double-Premultiplication-Fix in `proceduralGalaxyStars.ts`, nahtloser stochastischer Übergang über `540–1.050 ly`, größerer Tier-1-Horizont (`2,95 kly`), früheres Einblenden der 3D-Milchstraßen-Sternwolke (`550–6.200 ly`), sanftes Ausblenden des lokalen Sonnenkatalogs (`stars.ts` / `Simulation.ts`, 0 Rest-Sternball bei `6,4 kly`) sowie feinere Leuchtkraft-Hierarchie & SDSS-Stripe-82-Gating (`>= 85 Mly`) in `realGalaxyCatalog.ts`.
- [x] **8.2 Planeten- & Ring-Realismus auf Erd-Niveau (Jupiter, Saturn, Mond, Mars)**
  - **Jupiter (`solarSystemRealism.ts`):** Echte physikalische **Galileische Mond-Schatten-Transits** (`JupiterGalileanShadowOverlay` in TSL für Io, Europa, Ganymed, Callisto mit scharfer Umbra & solarer Penumbra + Telemetrie `activeJupiterTransits`, live verifiziert am Europa-Transit `2026-12-22 08:45 UTC`) + verfeinerte Rayleigh-/Mie-Randstreuung.
  - **Saturn (`rings.ts`, `solarSystemRealism.ts`):** Scharfe Cassini-Penumbra + warme atmosphärische Refraktionskante im Planetenschatten, 2-stufiger Seeliger-Oppositionseffekt, physikalische Henyey-Greenstein-Mie-Vorwärtsstreuung für dünne/staubige Ringe (C-/F-Ring & Cassini-Teilung) im Gegenlicht, goldener Saturnshine sowie 3-Tap-Penumbra-gefilterter Ringschatten auf Saturns Wolkenbändern.
  - **Mond (`S2HeightmapMaterial.ts`, `S2BodyGlobe.ts`):** Physikalische **Lommel-Seeliger- + Hapke-Regolith-Streuung** (`regolithFactor: 0.62`, Merkur `0.54`) mit Oppositionseffekt und messerscharfem luftlosem Terminator.
  - **Mars (`S2AtmosphereLayer.ts`):** Verfeinerte zweischichtige **Rayleigh/Mie-Atmosphäre** mit warmem Butterscotch-Eisenoxid-Taghorizont und authentischer kühler blauer Mie-Vorwärtsstreuung am Mars-Terminator.
- [x] **8.3 Raumfahrt-Erlebnis vertiefen (ISS-Live-Fußabdruck, Start-Verknüpfungen & 3D-Kapseln)**
  - **Live-Horizont-Fußabdruck auf der 3D-Erde (`orbitalFootprint.ts`, `spacecraftFleets.ts`, `earthConstellations.ts`, `tooltips/index.ts`, `find.ts`):** Physikalisch exakte sphärische Sichtbarkeits-Kappe ($\theta = \arccos(R_E / r)$) mit 0°-Horizontkreis, 15°-Pass-Ring, sanftem TSL-Radarpuls und Nadir-Verbindungslinie für **ISS**, **Tiangong** & **Hubble** sowie für jeden ausgewählten der 260 Erd-Satelliten (inkl. `Horizont-Fußabdruck`-Telemetrie in Quickinfo & Finder).
  - **Weltraumbahnhof-Start → Mission/3D-Verknüpfung (`spaceportLaunches.ts`, `find.ts`, `finder.css`):** Direkte `🚀`-/`🛰️`-Buttons an kuratierten wie Live-LL2-Starts (z. B. Apollo 11, Artemis II, Europa Clipper, Crew Dragon Demo-2, STS-1/31, Vostok 1/6, Shenzhou 5, Hayabusa2, JWST, ISS, Tiangong) springen direkt in den Missionen-Tab bzw. zum 3D-Raumschiff.
  - **6 neue prozedurale 3D-Raumschiffmodelle (`proceduralSpacecraft.ts`, `ModelPreview.ts`, `probes.ts`, `data/missions.ts`):** Gedockter **Apollo CSM + LM Stack**, **Apollo 8 CSM**, **Artemis Orion + ESM (4 X-Wing-Solarsegel)**, **SpaceX Crew Dragon + Trunk**, **Space Shuttle Orbiter** & **Vostok 3KA** — sowohl in der 3D-Missionsvorschau als auch live auf den 3D-Flugbahnen. Lokalisiert in allen 9 Sprachen.
- [x] **8.4 Interaktive Himmelsereignisse & Zeitraffer-Highlights**
  - **Erweiterter Multi-Kategorie-Katalog (`features/events.ts`):** 40 astronomisch verifizierte Himmelsereignisse über 5 Kategorien — 16 Sonnenfinsternisse (Total & Ringförmig), 8 totale Mondfinsternisse / **Blutmonde** (`2022–2032`, direkt gegen Astronomy Engine geprüft), 6 legendäre **Planetenkonjunktionen** (inkl. Große Konjunktion 2020 & 5-Planeten-Parade 2040), 5 **Venus- & Merkurtransits** (`2004–2117`, Silhouette vor der Sonnenscheibe) sowie 5 berühmte **Kometen-Perihele** (inkl. **1P/Halley 1986 & 2061**, Hale-Bopp 1997, NEOWISE 2020 & Tsuchinshan-ATLAS 2024 direkt verknüpft mit den 3D-Doppelschweif-Kometen).
  - **Kategorie-spezifische Kamera-Inszenierung & 1-Klick-Zeitraffer (`features/events.ts`, `ui/modules/events.ts`, `finder.css`):** Automatische 1:1-Realmaßstabs-Ausrichtung für Finsternisse & Transits (inkl. kupferrotem Blutmond-Umbra-Shader auf dem 3D-S2-Mond und Erde→Planet→Sonne-Transit-Blicklinie), animierte Kategorie-Glyphen, Filter-Pills (*Alle / Sonne / Blutmond / Transits / Konjunktionen / Kometen / Bevorstehend*), 1-Klick-**▶ Zeitraffer** (startet automatisch vor dem Maximum mit optimaler Geschwindigkeit) und vollständige Lokalisierung in allen 9 Sprachen.
- [x] **8.5 HDR-Feinschliff (Galaxie & Kosmisches Netz) & WebGPU Compute Shaders**
  - **Gezielte HDR-Kalibrierung (`milkyWay3D.ts`, `realGalaxyCatalog.ts`, `proceduralUniverseGalaxies.ts`, `extragalacticUniverse.ts`):** Über `hdrActiveNode` wird in HDR-Ansichten der diffuse additive Hintergrundschleier gezielt gedämpft (`0,74–0,86×`), sodass äquatoriale Dunkelstaubbänder der Milchstraße und kosmische Voids gestochen scharf bleiben, während helle OB-Sternkerne, Supercluster-Kerne und Gaia-DR4-Quasare (`vMorph > 4.5`) gezielt in den selektiven Extended-HDR-Bloom-Bereich (`> 1,05`) funkeln (SDR bleibt 100 % unverändert).
  - **WebGPU Compute Shader #1 — Asteroidengürtel-Kepler-Propagator (`smallBodies.ts`, `Simulation.ts`):** 16-Byte-aligned `vec4`-`StorageInstancedBufferAttribute`-Pipeline löst die 5-stufige Newton-Raphson-Kepler-Gleichung für alle 9.000 NASA/JPL-Kleinkörper (Hauptgürtel, Jupiter-Trojaner, NEOs) im WebGPU-Compute-Pass nur bei Änderung des Julianischen Datums (`0,00 ms` GPU-Compute bei Pause!) mit O(1)-VRAM-Read im Vertex-Shader und nahtlosem WebGL2-Fallback.
  - **WebGPU Compute Shader #2 — 16.384 Globale Wind- & Jetstream-Partikel (`earthAtmosphereFlow.ts`, `Simulation.ts`):** Live-GPU-Advektion von 16.384 geschwindigkeitsgefärbten Wind-Tracern durch das analytische 3-Zellen- + Rossby-Jetstream-Windfeld direkt auf das exakte WGS84-Erdellipsoid (inkl. Schnittansicht-Unterstützung, sanftem Birth/Death-Fade, System-Tab-Telemetrie `WebGPU Compute · Winds / Asteroids` und WebGL2-Fallback).
- [x] **8.6 Venus `venus_z6` (225 m Magellan SAR Fusion & DEM-Destriping) + Sternfreies Milchstraßen-Panorama**
  - **Venus `venus_z6` (32.766 Kacheln, `512×512` KTX2, `enhance_planets.py`, `build_all_planets_s2.py`, `tilesetUrls.ts`):** 4-stufige Aufbereitung mit 2-stufigem Destriping & Despeckling auf der Magellan-Topographie (beseitigt alle Nord-Süd-Altimetrie-Gräben & 8,5-km-Terminator-Ausreißer), lokal kontrastangepasster Datenlücken-Rekonstruktion, globaler `2025 m`-C3-MDIR-Schärfefusion sowie `32.768 × 16.384 px`-Detailfusion mit der offiziellen `225 m`-Magellan-LeftLook-SAR-Karte (16× feinere Flächendetails als `venus_z4`, komplett streifenfrei, live auf Cloudflare R2).
  - **Sternfreies ESO-0932a-Milchstraßen-Panorama (`milky_way_4k.webp`, `milkyWay.ts`, `Simulation.ts`):** Chirurgische kataloggeführte Entfernung aller 4.142 hellen Vordergrundsterne (`mag ≤ 5,8` über exakte Kabsch-SVD-Projektion aus `stars_data_0.bin`, >93 % der Staubfilamente & Nebel pixelgenau erhalten) plus sanfte Parallax-Mipmap-Weichzeichnung (`uParallaxSoften`, `3 → 120 ly`) – eliminiert vollständig das Ablösen/Verdoppeln von 2D-Hintergrundsternen beim Herauszoomen durch die Sonnenumgebung.
  - **Mars-Atmosphäre, S2-Tiefflug-Performance & Saturn-Ring-Physik (`S2AtmosphereLayer.ts`, `S2HeightmapMaterial.ts`, `S2Tileset.ts`, `S2Tile.ts`, `solarSystemRealism.ts`, `rings.ts`):** Mars-Atmosphäre auf realistische dünne 6-mbar-CO₂-Optik kalibriert (`intensity: 0.32`, `haloScale: 1.015`, staubiger Taghorizont + hauchzarter blauer Terminator); S2-Terrain-Shader überspringt auf `Leistung` das 8-Step-Self-Shadow-Raymarching, 4 Extra-Normalen-Taps & 3×-pro-Pixel prozedurale Krater-Loops (und schaltet `Z7`-Prozedural-Loops erst ab ~107 km statt 224 km zu); Saturn-Ringpartikel & Eiskristall-Funkeln rotieren nun exakt mit physikalischer NASA/Cassini-Kepler-Winkelgeschwindigkeit (`~5,75–14,2 h/Umlauf`) gekoppelt an die echte Simulationszeit.
