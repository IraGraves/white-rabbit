# Cloudflare R2 Hosting für White Rabbit S2-Tiles (Mond & Mars Z0–6)

## Kosten- & Kapazitäts-Check (Free Tier)

Unsere optimierten Zoom-0–6-Datensätze passen komfortabel komplett in das **dauerhaft kostenlose Cloudflare-R2-Free-Tier**:

| Kennzahl | Mond Z0–6 | Mars Z0–6 | Gesamt | R2 Free Tier |
|---|---:|---:|---:|---:|
| Speicherbedarf | 2,87 GB | 2,96 GB | **5,83 GB** | **10 GB / Monat** |
| Dateien (`.glb` + `.subtree` + `tileset.json`) | 38.917 | 38.917 | **77.834** | **1.000.000 Class-A-Writes / Monat** (7,8 %) |
| Lesezugriffe (Class B) | – | – | – | **10.000.000 / Monat** |
| Egress / Traffic | – | – | – | **Unbegrenzt (0 \$)** |

---

## 1. Bucket & Public Access anlegen (Cloudflare Dashboard)

1. Im Cloudflare Dashboard unter **R2 Object Storage → Create bucket** einen Bucket anlegen, z. B. `white-rabbit-tiles` (Location: **Automatic** oder **Western Europe (WEUR)**).
2. Unter **Settings → Public Access**:
   - **Empfohlen:** Eine eigene Subdomain anbinden (z. B. `tiles.whiterabbit.vision` – profitiert zusätzlich vom Cloudflare CDN-Cache!).
   - **Alternativ:** `r2.dev` Public URL aktivieren (`https://pub-xxxxxxxx.r2.dev`).
3. Unter **Settings → CORS Policy** folgende Regel eintragen (damit `whiterabbit.vision`, GitHub Pages und der lokale Dev-Server die `.glb`- und `.subtree`-Dateien laden dürfen):

```json
[
  {
    "AllowedOrigins": [
      "https://whiterabbit.vision",
      "https://www.whiterabbit.vision",
      "https://iragraves.github.io",
      "http://localhost:5173"
    ],
    "AllowedMethods": ["GET", "HEAD"],
    "AllowedHeaders": ["*"],
    "ExposeHeaders": ["ETag", "Content-Length"],
    "MaxAgeSeconds": 86400
  }
]
```

---

## 2. API-Token für den Upload anlegen

1. Im R2-Bereich rechts auf **Manage R2 API Tokens → Create API Token**.
2. Permissions: **Object Read & Write**, eingeschränkt auf den Bucket `white-rabbit-tiles`.
3. Eine **gitignorierte** Datei `.env.r2` im Projekt-Root (`white-rabbit/.env.r2`) anlegen:

```env
R2_ACCOUNT_ID=<deine_cloudflare_account_id>
R2_ACCESS_KEY_ID=<dein_r2_access_key_id>
R2_SECRET_ACCESS_KEY=<dein_r2_secret_access_key>
R2_BUCKET=white-rabbit-tiles
```

---

## 3. Parallel-Upload starten (mit Resume & Optimal-Headers)

Das Skript `scripts/texture-pipeline/tools/upload_r2.py` nutzt `boto3` (bereits installiert), setzt automatisch `Content-Type: model/gltf-binary` sowie `Cache-Control: public, max-age=31536000, immutable` und überspringt bereits hochgeladene Dateien bei Abbruch/Wiederholung.

**Erst Trockenlauf (prüft Dateien & Größen ohne Upload):**
```powershell
python scripts/texture-pipeline/tools/upload_r2.py --planet all --dry-run
```

**Dann Upload starten (32 parallele Threads):**
```powershell
python scripts/texture-pipeline/tools/upload_r2.py --planet all --workers 32
```

*(Oder einzeln: `--planet moon` bzw. `--planet mars`.)*

---

## 4. Production-Build mit R2-URL verbinden

Sobald der Bucket öffentlich erreichbar ist, genügt beim Vite-Build / Deploy die Umgebungsvariable `VITE_TILESET_BASE_URL` (z. B. in `.env.production.local` oder GitHub Actions):

```env
VITE_TILESET_BASE_URL=https://tiles.whiterabbit.vision
```

Über `src/config/tilesetUrls.ts` schaltet die Anwendung dann automatisch um:
- **Lokal (`npm run dev`):** `/scripts/texture-pipeline/output/moon_z6` bzw. `mars_z6`
- **Production (`VITE_TILESET_BASE_URL` gesetzt):** `https://tiles.whiterabbit.vision/moon_z6` bzw. `mars_z6`
