# White Rabbit Live Clouds Mirror (Cloudflare Cron Worker)

Automatically mirrors the latest 4K (`4096×2048`) global geostationary satellite cloud composite into your `white-rabbit-tiles` R2 bucket every **3 hours** (`0 */3 * * *`).

## Public Endpoints (served via `tiles.whiterabbit.vision`)
- `https://tiles.whiterabbit.vision/live/earth_clouds_live.jpg`
- `https://tiles.whiterabbit.vision/live/earth_clouds_meta.json`

## Deploy (one-time setup)
```bash
cd workers/live-clouds-mirror
npx wrangler login
npx wrangler deploy
```

To trigger a manual test run right after deploying:
```bash
npx wrangler deploy
npx wrangler dev --test-scheduled
```
