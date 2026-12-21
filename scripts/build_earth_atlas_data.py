"""
Builds compact, zero-runtime-API-key Earth Atlas datasets for White Rabbit:
  1) public/assets/data/earth_country_ids.png  (4096x2048 8-bit grayscale PNG: pixel = country ID 1..255, 0 = ocean)
  2) public/assets/data/earth_pcglobe.json     (PC Globe thematic statistics from World Bank Open Data + Natural Earth, 1960-2023)
  3) public/assets/data/earth_science.json     (PB2002 Tectonic Plate Boundaries, TeleGeography Submarine Cables, Active Volcanoes)
"""
from __future__ import annotations

import json
import math
import pathlib
import struct
import sys
import urllib.request
from PIL import Image, ImageDraw

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "public" / "assets" / "data"
CACHE_DIR = ROOT / ".cache" / "earth_atlas"
OUT_DIR.mkdir(parents=True, exist_ok=True)
CACHE_DIR.mkdir(parents=True, exist_ok=True)

HEADERS = {"User-Agent": "WhiteRabbit-EarthAtlasBuilder/1.0"}


def fetch_cached(url: str, filename: str, timeout: int = 45) -> bytes:
    p = CACHE_DIR / filename
    if p.exists() and p.stat().st_size > 100:
        return p.read_bytes()
    print(f"Downloading {url} ...")
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        data = resp.read()
    p.write_bytes(data)
    return data


def polygon_area_and_centroid(ring: list[list[float]]) -> tuple[float, float, float]:
    area = 0.0
    cx = 0.0
    cy = 0.0
    n = len(ring)
    if n < 3:
        return 0.0, 0.0, 0.0
    for i in range(n - 1):
        x0, y0 = ring[i][0], ring[i][1]
        x1, y1 = ring[i + 1][0], ring[i + 1][1]
        cross = x0 * y1 - x1 * y0
        area += cross
        cx += (x0 + x1) * cross
        cy += (y0 + y1) * cross
    if abs(area) < 1e-9:
        return 0.0, ring[0][0], ring[0][1]
    area *= 0.5
    return abs(area), cx / (6.0 * area), cy / (6.0 * area)


def build_country_ids_and_pcglobe() -> None:
    ne_url = "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_50m_admin_0_countries.geojson"
    ne_raw = json.loads(fetch_cached(ne_url, "ne_50m_admin_0_countries.geojson").decode("utf-8"))
    features = ne_raw.get("features", [])
    print(f"Loaded {len(features)} Natural Earth countries.")

    # Load existing earth_geography.json for exact capital/flag alignment
    geo_path = OUT_DIR / "earth_geography.json"
    capitals_by_iso2: dict[str, str] = {}
    if geo_path.exists():
        geo = json.loads(geo_path.read_text(encoding="utf-8"))
        for cap in geo.get("capitals", []):
            cc = str(cap.get("cc", "")).upper()
            if cc and cc not in capitals_by_iso2:
                capitals_by_iso2[cc] = str(cap.get("n", ""))

    # Rasterize to 4096x2048 8-bit grayscale (0 = ocean, 1..254 = country ID)
    W, H = 4096, 2048
    img = Image.new("L", (W, H), 0)
    draw = ImageDraw.Draw(img)

    # Sort features largest-area-first so small enclaves (Lesotho, Vatican, San Marino, Singapore, etc.) paint ON TOP!
    def est_bbox_area(feat: dict) -> float:
        geom = feat.get("geometry") or {}
        polys = geom.get("coordinates") or []
        if geom.get("type") == "Polygon":
            polys = [polys]
        total = 0.0
        for poly in polys:
            if poly and poly[0]:
                a, _, _ = polygon_area_and_centroid(poly[0])
                total += a
        return total

    features_sorted = sorted(features, key=est_bbox_area, reverse=True)

    countries: list[dict] = []
    iso3_to_id: dict[str, int] = {}
    iso2_to_id: dict[str, int] = {}

    next_id = 1
    for feat in features_sorted:
        props = feat.get("properties") or {}
        geom = feat.get("geometry") or {}
        if not geom.get("coordinates"):
            continue
        name = str(props.get("NAME") or props.get("ADMIN") or "").strip()
        iso3 = str(props.get("ISO_A3") or props.get("ADM0_A3") or "").strip().upper()
        iso2 = str(props.get("ISO_A2") or props.get("ISO_A2_EH") or "").strip().upper()
        if iso3 in ("", "-99"):
            iso3 = str(props.get("ADM0_A3") or props.get("SOV_A3") or f"X{next_id:02d}").upper()
        if iso2 in ("", "-99"):
            iso2 = str(props.get("ISO_A2_EH") or "").upper()
            if iso2 == "-99":
                iso2 = ""

        # Assign unique byte ID 1..254
        if iso3 in iso3_to_id:
            cid = iso3_to_id[iso3]
        else:
            if next_id >= 254:
                continue
            cid = next_id
            next_id += 1
            iso3_to_id[iso3] = cid
            if iso2:
                iso2_to_id[iso2] = cid

            # Compute largest polygon centroid for label/focus
            polys = geom["coordinates"] if geom["type"] == "MultiPolygon" else [geom["coordinates"]]
            best_a = -1.0
            best_lon, best_lat = 0.0, 0.0
            for poly in polys:
                if poly and poly[0]:
                    a, lon_c, lat_c = polygon_area_and_centroid(poly[0])
                    if a > best_a:
                        best_a = a
                        best_lon, best_lat = lon_c, lat_c

            pop_est = float(props.get("POP_EST") or 0)
            gdp_md = float(props.get("GDP_MD") or 0)
            gdp_pc = (gdp_md * 1e6 / pop_est) if (pop_est > 100 and gdp_md > 0) else None
            countries.append(
                {
                    "id": cid,
                    "iso2": iso2,
                    "iso3": iso3,
                    "name": name,
                    "continent": str(props.get("CONTINENT") or ""),
                    "region": str(props.get("SUBREGION") or props.get("REGION_UN") or ""),
                    "capital": capitals_by_iso2.get(iso2, ""),
                    "lat": round(best_lat, 2),
                    "lon": round(best_lon, 2),
                    "popEst": round(pop_est) if pop_est > 0 else None,
                    "gdpPcEst": round(gdp_pc, 1) if gdp_pc is not None else None,
                    "series": {},
                }
            )

        # Paint outer rings with cid and holes with 0 (ocean/lake)
        polys = geom["coordinates"] if geom["type"] == "MultiPolygon" else [geom["coordinates"]]
        for poly in polys:
            if not poly:
                continue
            for r_idx, ring in enumerate(poly):
                if len(ring) < 3:
                    continue
                pts = [((pt[0] + 180.0) / 360.0 * W, (90.0 - pt[1]) / 180.0 * H) for pt in ring]
                draw.polygon(pts, fill=(cid if r_idx == 0 else 0))

    png_path = OUT_DIR / "earth_country_ids.png"
    img.save(png_path, format="PNG", optimize=True)
    print(f"Saved {png_path} ({png_path.stat().st_size / 1024:.1f} KB), {len(countries)} countries.")

    # Fetch World Bank Open Data API indicators (1960..2023 snapshot years)
    wb_indicators = {
        "pop": ("SP.POP.TOTL", "Population", "people", "log"),
        "density": ("EN.POP.DNST", "Population Density", "people/km²", "log"),
        "gdp": ("NY.GDP.PCAP.CD", "GDP per Capita", "USD", "log"),
        "life": ("SP.DYN.LE00.IN", "Life Expectancy", "years", "linear"),
        "renew": ("EG.FEC.RNEW.ZS", "Renewable Energy (% Total Consumption)", "%", "linear"),
        "forest": ("AG.LND.FRST.ZS", "Forest Cover", "%", "linear"),
        "co2": ("EN.GHG.CO2.PC.CE.AR5", "CO₂ per Capita", "t/person", "log"),
        "internet": ("IT.NET.USER.ZS", "Internet Access", "%", "linear"),
    }
    snap_years = [1960, 1970, 1980, 1990, 2000, 2010, 2015, 2020, 2023]
    by_id = {c["id"]: c for c in countries}

    for key, (wb_code, _label, _unit, _scale) in wb_indicators.items():
        date_range = "1960:2024"
        url = f"https://api.worldbank.org/v2/country/all/indicator/{wb_code}?format=json&per_page=20000&date={date_range}"
        try:
            raw = json.loads(fetch_cached(url, f"wb_{key}.json", timeout=60).decode("utf-8"))
            rows = raw[1] if isinstance(raw, list) and len(raw) > 1 and isinstance(raw[1], list) else []
        except Exception as exc:
            print(f"Warning: World Bank indicator {wb_code} failed: {exc}")
            rows = []

        # Collect per country iso3 -> year -> value
        per_iso3: dict[str, dict[int, float]] = {}
        for row in rows:
            val = row.get("value")
            if val is None:
                continue
            iso3 = str(row.get("countryiso3code") or "").upper()
            try:
                yr = int(row.get("date"))
                fval = float(val)
            except (TypeError, ValueError):
                continue
            if iso3 in iso3_to_id and math.isfinite(fval):
                per_iso3.setdefault(iso3, {})[yr] = fval

        matched = 0
        for iso3, yr_map in per_iso3.items():
            cid = iso3_to_id[iso3]
            c = by_id[cid]
            # For each snap year, pick exact year or nearest within +/-3 years
            snaps: dict[str, float] = {}
            for sy in snap_years:
                chosen = None
                for off in (0, -1, 1, -2, 2, -3, 3):
                    if (sy + off) in yr_map:
                        chosen = yr_map[sy + off]
                        break
                if chosen is not None:
                    snaps[str(sy)] = round(chosen, 2) if abs(chosen) < 10000 else round(chosen)
            if snaps:
                c["series"][key] = snaps
                matched += 1
        print(f"  WB {key} ({wb_code}): matched {matched} countries")

    # Fill Natural Earth fallbacks for countries missing WB pop/gdp (e.g. Taiwan, Antarctica, territories)
    for c in countries:
        if "pop" not in c["series"] and c.get("popEst"):
            c["series"]["pop"] = {"2023": c["popEst"]}
        if "gdp" not in c["series"] and c.get("gdpPcEst"):
            c["series"]["gdp"] = {"2023": c["gdpPcEst"]}
        c.pop("popEst", None)
        c.pop("gdpPcEst", None)

    pcglobe_out = {
        "years": snap_years,
        "metrics": [
            {"id": k, "label": v[1], "unit": v[2], "scale": v[3]}
            for k, v in wb_indicators.items()
        ],
        "countries": countries,
    }
    pc_path = OUT_DIR / "earth_pcglobe.json"
    pc_path.write_text(json.dumps(pcglobe_out, separators=(",", ":")), encoding="utf-8")
    print(f"Saved {pc_path} ({pc_path.stat().st_size / 1024:.1f} KB).")


def simplify_line(coords: list[list[float]], min_deg_sq: float) -> list[list[float]]:
    if len(coords) <= 2:
        return [[round(c[0], 2), round(c[1], 2)] for c in coords]
    out = [[round(coords[0][0], 2), round(coords[0][1], 2)]]
    last = coords[0]
    for pt in coords[1:-1]:
        dx = pt[0] - last[0]
        dy = pt[1] - last[1]
        if dx * dx + dy * dy >= min_deg_sq:
            out.append([round(pt[0], 2), round(pt[1], 2)])
            last = pt
    out.append([round(coords[-1][0], 2), round(coords[-1][1], 2)])
    return out


def build_earth_science() -> None:
    # 1) PB2002 Tectonic Plate Boundaries
    pb_url = "https://raw.githubusercontent.com/fraxen/tectonicplates/master/GeoJSON/PB2002_boundaries.json"
    pb_raw = json.loads(fetch_cached(pb_url, "pb2002_boundaries.json").decode("utf-8"))
    boundaries: list[dict] = []
    for feat in pb_raw.get("features", []):
        geom = feat.get("geometry") or {}
        props = feat.get("properties") or {}
        gtype = geom.get("type")
        lines = geom.get("coordinates") or []
        if gtype == "LineString":
            lines = [lines]
        elif gtype != "MultiLineString":
            continue
        name = str(props.get("Name") or "")
        for line in lines:
            simp = simplify_line(line, 0.25)
            if len(simp) >= 2:
                boundaries.append({"n": name, "c": simp})
    print(f"Loaded {len(boundaries)} tectonic boundary segments.")

    # 2) TeleGeography Global Submarine Fiber-Optic Cables
    cables: list[dict] = []
    cable_url = "https://www.submarinecablemap.com/api/v3/cable/cable-geo.json"
    try:
        cab_raw = json.loads(fetch_cached(cable_url, "submarine_cables.json", timeout=45).decode("utf-8"))
        for feat in cab_raw.get("features", []):
            geom = feat.get("geometry") or {}
            props = feat.get("properties") or {}
            gtype = geom.get("type")
            lines = geom.get("coordinates") or []
            if gtype == "LineString":
                lines = [lines]
            elif gtype != "MultiLineString":
                continue
            cname = str(props.get("name") or "")
            color = str(props.get("color") or "#00e5ff")
            for line in lines:
                simp = simplify_line(line, 1.8)
                if len(simp) >= 2:
                    cables.append({"n": cname, "col": color, "c": simp})
    except Exception as exc:
        print(f"Warning: submarine cables fetch failed: {exc}")
    print(f"Loaded {len(cables)} submarine cable segments.")

    # 3) Curated Major Active Volcanoes (Ring of Fire + Hotspots + Mediterranean + Africa + Iceland)
    volcanoes = [
        {"n": "Mauna Loa", "c": "USA (Hawaii)", "lat": 19.48, "lon": -155.61, "el": 4169},
        {"n": "Kilauea", "c": "USA (Hawaii)", "lat": 19.42, "lon": -155.29, "el": 1222},
        {"n": "Mount Etna", "c": "Italy", "lat": 37.75, "lon": 14.99, "el": 3357},
        {"n": "Stromboli", "c": "Italy", "lat": 38.79, "lon": 15.21, "el": 924},
        {"n": "Mount Vesuvius", "c": "Italy", "lat": 40.82, "lon": 14.43, "el": 1281},
        {"n": "Eyjafjallajökull", "c": "Iceland", "lat": 63.63, "lon": -19.62, "el": 1651},
        {"n": "Fagradalsfjall", "c": "Iceland", "lat": 63.90, "lon": -22.27, "el": 385},
        {"n": "Hekla", "c": "Iceland", "lat": 63.99, "lon": -19.67, "el": 1491},
        {"n": "Mount Fuji", "c": "Japan", "lat": 35.36, "lon": 138.73, "el": 3776},
        {"n": "Sakurajima", "c": "Japan", "lat": 31.59, "lon": 130.66, "el": 1117},
        {"n": "Mount Aso", "c": "Japan", "lat": 32.88, "lon": 131.10, "el": 1592},
        {"n": "Mount Merapi", "c": "Indonesia", "lat": -7.54, "lon": 110.45, "el": 2910},
        {"n": "Krakatoa", "c": "Indonesia", "lat": -6.10, "lon": 105.42, "el": 813},
        {"n": "Mount Bromo", "c": "Indonesia", "lat": -7.94, "lon": 112.95, "el": 2329},
        {"n": "Mount Agung", "c": "Indonesia", "lat": -8.34, "lon": 115.51, "el": 3031},
        {"n": "Mount Semeru", "c": "Indonesia", "lat": -8.11, "lon": 112.92, "el": 3676},
        {"n": "Mount Sinabung", "c": "Indonesia", "lat": 3.17, "lon": 98.39, "el": 2460},
        {"n": "Mount Pinatubo", "c": "Philippines", "lat": 15.14, "lon": 120.35, "el": 1486},
        {"n": "Mayon", "c": "Philippines", "lat": 13.26, "lon": 123.69, "el": 2463},
        {"n": "Taal Volcano", "c": "Philippines", "lat": 14.00, "lon": 120.99, "el": 311},
        {"n": "Klyuchevskaya Sopka", "c": "Russia (Kamchatka)", "lat": 56.06, "lon": 160.64, "el": 4754},
        {"n": "Shiveluch", "c": "Russia (Kamchatka)", "lat": 56.65, "lon": 161.36, "el": 3283},
        {"n": "Mount St. Helens", "c": "USA", "lat": 46.20, "lon": -122.18, "el": 2549},
        {"n": "Mount Rainier", "c": "USA", "lat": 46.85, "lon": -121.76, "el": 4392},
        {"n": "Yellowstone Caldera", "c": "USA", "lat": 44.43, "lon": -110.67, "el": 2805},
        {"n": "Mount Redoubt", "c": "USA (Alaska)", "lat": 60.49, "lon": -152.74, "el": 3108},
        {"n": "Pavlof Volcano", "c": "USA (Alaska)", "lat": 55.42, "lon": -161.89, "el": 2518},
        {"n": "Popocatépetl", "c": "Mexico", "lat": 19.02, "lon": -98.62, "el": 5426},
        {"n": "Colima", "c": "Mexico", "lat": 19.51, "lon": -103.62, "el": 3820},
        {"n": "Volcán de Fuego", "c": "Guatemala", "lat": 14.47, "lon": -90.88, "el": 3763},
        {"n": "Pacaya", "c": "Guatemala", "lat": 14.38, "lon": -90.60, "el": 2552},
        {"n": "Arenal", "c": "Costa Rica", "lat": 10.46, "lon": -84.70, "el": 1670},
        {"n": "Poás", "c": "Costa Rica", "lat": 10.20, "lon": -84.23, "el": 2708},
        {"n": "Cotopaxi", "c": "Ecuador", "lat": -0.68, "lon": -78.44, "el": 5897},
        {"n": "Sangay", "c": "Ecuador", "lat": -2.00, "lon": -78.34, "el": 5286},
        {"n": "Sierra Negra", "c": "Ecuador (Galápagos)", "lat": -0.83, "lon": -91.17, "el": 1124},
        {"n": "Sabancaya", "c": "Peru", "lat": -15.79, "lon": -71.86, "el": 5967},
        {"n": "Villarrica", "c": "Chile", "lat": -39.42, "lon": -71.93, "el": 2847},
        {"n": "Calbuco", "c": "Chile", "lat": -41.33, "lon": -72.61, "el": 2003},
        {"n": "Ojos del Salado", "c": "Chile / Argentina", "lat": -27.11, "lon": -68.54, "el": 6893},
        {"n": "Mount Nyiragongo", "c": "DR Congo", "lat": -1.52, "lon": 29.25, "el": 3470},
        {"n": "Erta Ale", "c": "Ethiopia", "lat": 13.60, "lon": 40.67, "el": 613},
        {"n": "Ol Doinyo Lengai", "c": "Tanzania", "lat": -2.76, "lon": 35.91, "el": 2962},
        {"n": "Piton de la Fournaise", "c": "Réunion", "lat": -21.24, "lon": 55.71, "el": 2632},
        {"n": "Mount Teide", "c": "Spain (Tenerife)", "lat": 28.27, "lon": -16.64, "el": 3715},
        {"n": "Cumbre Vieja", "c": "Spain (La Palma)", "lat": 28.57, "lon": -17.84, "el": 1949},
        {"n": "Santorini", "c": "Greece", "lat": 36.40, "lon": 25.40, "el": 367},
        {"n": "Mount Ruapehu", "c": "New Zealand", "lat": -39.28, "lon": 175.57, "el": 2797},
        {"n": "Whakaari / White Island", "c": "New Zealand", "lat": -37.52, "lon": 177.18, "el": 321},
        {"n": "Hunga Tonga", "c": "Tonga", "lat": -20.55, "lon": -175.38, "el": 114},
        {"n": "Mount Yasur", "c": "Vanuatu", "lat": -19.53, "lon": 169.44, "el": 361},
        {"n": "Rabaul", "c": "Papua New Guinea", "lat": -4.27, "lon": 152.20, "el": 688},
        {"n": "Mount Erebus", "c": "Antarctica", "lat": -77.53, "lon": 167.17, "el": 3794},
        {"n": "Soufrière Hills", "c": "Montserrat", "lat": 16.72, "lon": -62.18, "el": 915},
        {"n": "La Soufrière", "c": "St. Vincent", "lat": 13.33, "lon": -61.18, "el": 1220},
        {"n": "Nevado del Ruiz", "c": "Colombia", "lat": 4.89, "lon": -75.32, "el": 5321},
        {"n": "Mount Cameroon", "c": "Cameroon", "lat": 4.22, "lon": 9.17, "el": 4040},
        {"n": "Beerenberg", "c": "Norway (Jan Mayen)", "lat": 71.08, "lon": -8.15, "el": 2277},
    ]

    out = {
        "plates": boundaries,
        "cables": cables,
        "volcanoes": volcanoes,
    }
    sci_path = OUT_DIR / "earth_science.json"
    sci_path.write_text(json.dumps(out, separators=(",", ":")), encoding="utf-8")
    print(f"Saved {sci_path} ({sci_path.stat().st_size / 1024:.1f} KB).")


def build_pcglobe_vector_mesh() -> None:
    """Triangulates Natural Earth 1:10m countries into a single compact 3D vector mesh
    (`earth_pcglobe_mesh.bin`, WRP1) aligned to `earth_pcglobe.json` country IDs."""
    import shapely
    from shapely.geometry import box, shape

    ne10_url = "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_admin_0_countries.geojson"
    ne10 = json.loads(fetch_cached(ne10_url, "ne_10m_admin_0_countries.geojson", timeout=60).decode("utf-8"))
    pc = json.loads((OUT_DIR / "earth_pcglobe.json").read_text(encoding="utf-8"))

    by_iso3 = {c["iso3"]: c["id"] for c in pc["countries"]}
    by_iso2 = {c["iso2"]: c["id"] for c in pc["countries"] if c.get("iso2")}
    by_name = {c["name"].lower(): c["id"] for c in pc["countries"]}

    cids: list[int] = []
    geoms = []
    for feat in ne10.get("features", []):
        props = feat.get("properties") or {}
        iso3 = str(props.get("ISO_A3") or "").strip().upper()
        adm0 = str(props.get("ADM0_A3") or "").strip().upper()
        iso2 = str(props.get("ISO_A2") or props.get("ISO_A2_EH") or "").strip().upper()
        name = str(props.get("NAME") or props.get("ADMIN") or "").strip().lower()
        cid = by_iso3.get(iso3) or by_iso3.get(adm0) or by_iso2.get(iso2) or by_name.get(name)
        if not cid or not feat.get("geometry"):
            continue
        g = shape(feat["geometry"])
        if not g.is_valid:
            g = shapely.make_valid(g)
        cids.append(cid)
        geoms.append(g)

    simp_geoms = shapely.coverage_simplify(geoms, tolerance=0.022, simplify_boundary=True)

    def extract_polys(g):
        if g is None or g.is_empty:
            return []
        if g.geom_type == "Polygon":
            return [g]
        if g.geom_type in ("MultiPolygon", "GeometryCollection"):
            out = []
            for sub in g.geoms:
                out.extend(extract_polys(sub))
            return out
        return []

    def triangulate_poly(poly):
        if poly.is_empty or poly.area < 1e-9:
            return []
        if not poly.is_valid:
            poly = shapely.make_valid(poly)
        tris = []
        for p in extract_polys(poly):
            try:
                cdt = shapely.constrained_delaunay_triangles(p)
            except Exception:
                cdt = shapely.constrained_delaunay_triangles(p.buffer(0))
            for tri in cdt.geoms:
                coords = list(tri.exterior.coords)[:3]
                if len(coords) == 3:
                    tris.append(coords)
        return tris

    grid_step = 3.5
    chunks = []
    total_verts = 0
    total_indices = 0

    for cid, raw_g, sg in zip(cids, geoms, simp_geoms):
        geom = raw_g if (sg is None or sg.is_empty or raw_g.area < 0.05) else sg
        if not geom.is_valid:
            geom = shapely.make_valid(geom)
        polys_all = extract_polys(geom)
        if len(polys_all) > 6:
            filtered = [p for p in polys_all if p.area >= 0.0005]
            if filtered:
                polys_all = filtered

        pieces = []
        for p in polys_all:
            minx, miny, maxx, maxy = p.bounds
            if (maxx - minx) > grid_step or (maxy - miny) > grid_step:
                x = math.floor(minx / grid_step) * grid_step
                while x < maxx:
                    y = math.floor(miny / grid_step) * grid_step
                    while y < maxy:
                        inter = p.intersection(box(x, y, x + grid_step, y + grid_step))
                        if not inter.is_empty:
                            pieces.extend(extract_polys(inter))
                        y += grid_step
                    x += grid_step
            else:
                pieces.append(p)

        vmap: dict[tuple[int, int], int] = {}
        verts: list[tuple[int, int]] = []
        indices: list[int] = []
        for poly in pieces:
            for tri in triangulate_poly(poly):
                (x0, y0), (x1, y1), (x2, y2) = tri[0][:2], tri[1][:2], tri[2][:2]
                cross = (x1 - x0) * (y2 - y0) - (y1 - y0) * (x2 - x0)
                if abs(cross) < 1e-10:
                    continue
                if cross < 0:
                    tri = [tri[0], tri[2], tri[1]]
                tri_idx = []
                for pt in tri:
                    lat_q = max(-32400, min(32400, round(pt[1] * 360.0)))
                    lon_q = max(-32400, min(32400, round(pt[0] * 180.0)))
                    key = (lat_q, lon_q)
                    idx = vmap.get(key)
                    if idx is None:
                        idx = len(verts)
                        vmap[key] = idx
                        verts.append(key)
                    tri_idx.append(idx)
                if tri_idx[0] != tri_idx[1] and tri_idx[1] != tri_idx[2] and tri_idx[2] != tri_idx[0]:
                    indices.extend(tri_idx)

        if indices:
            chunks.append((cid, verts, indices))
            total_verts += len(verts)
            total_indices += len(indices)

    buf = bytearray()
    buf += struct.pack("<IIII", 0x57525031, len(chunks), total_verts, total_indices)
    for cid, verts, indices in chunks:
        buf += struct.pack("<HHII", cid, 0, len(verts), len(indices))
        for lat_q, lon_q in verts:
            buf += struct.pack("<hh", lat_q, lon_q)
        for idx in indices:
            buf += struct.pack("<H", idx)
        if len(indices) % 2 == 1:
            buf += struct.pack("<H", 0)

    out_path = OUT_DIR / "earth_pcglobe_mesh.bin"
    out_path.write_bytes(bytes(buf))
    print(f"Saved {out_path} ({len(buf) / 1024:.1f} KB, {len(chunks)} countries, {total_indices // 3:,} tris).")


if __name__ == "__main__":
    build_country_ids_and_pcglobe()
    build_pcglobe_vector_mesh()
    build_earth_science()
    print("DONE!")
