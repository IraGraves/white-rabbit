/**
 * Cloudflare Cron Worker: mirrors live global geostationary satellite clouds
 * into White Rabbit's own R2 bucket (`white-rabbit-tiles/live/`) every 3 hours.
 *
 * Public CDN endpoints (served via Custom Domain `https://tiles.whiterabbit.vision`):
 *   - https://tiles.whiterabbit.vision/live/earth_clouds_live.jpg
 *   - https://tiles.whiterabbit.vision/live/earth_clouds_meta.json
 */

interface R2BucketBinding {
  get(key: string): Promise<{ text(): Promise<string> } | null>;
  put(
    key: string,
    value: ArrayBuffer | string,
    options?: {
      httpMetadata?: {
        contentType?: string;
        cacheControl?: string;
      };
    }
  ): Promise<unknown>;
}

interface Env {
  TILES_BUCKET: R2BucketBinding;
}

const UPSTREAM_URL = 'https://clouds.matteason.co.uk/images/4096x2048/clouds.jpg';
const IMAGE_KEY = 'live/earth_clouds_live.jpg';
const META_KEY = 'live/earth_clouds_meta.json';
const PUBLIC_BASE = 'https://tiles.whiterabbit.vision';
const MIN_VALID_BYTES = 200_000;

async function sha256Hex(buffer: ArrayBuffer): Promise<string> {
  const hashBuf = await crypto.subtle.digest('SHA-256', buffer);
  return Array.from(new Uint8Array(hashBuf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function isValidJpeg(buffer: ArrayBuffer): boolean {
  if (buffer.byteLength < MIN_VALID_BYTES) return false;
  const view = new Uint8Array(buffer, 0, 4);
  return view[0] === 0xff && view[1] === 0xd8 && view[2] === 0xff;
}

async function mirrorLiveClouds(env: Env): Promise<{
  status: 'updated' | 'unchanged' | 'skipped';
  bytes?: number;
  sha256?: string;
  reason?: string;
}> {
  const resp = await fetch(UPSTREAM_URL, {
    headers: {
      'User-Agent': 'WhiteRabbitLiveCloudsMirror/1.0 (+https://whiterabbit.vision)',
    },
  });

  if (!resp.ok) {
    return { status: 'skipped', reason: `Upstream HTTP ${resp.status}` };
  }

  const contentType = resp.headers.get('content-type') || '';
  if (!contentType.includes('image/jpeg')) {
    return { status: 'skipped', reason: `Unexpected content-type: ${contentType}` };
  }

  const buf = await resp.arrayBuffer();
  if (!isValidJpeg(buf)) {
    return { status: 'skipped', reason: `Invalid or too-small JPEG (${buf.byteLength} bytes)` };
  }

  const hash = await sha256Hex(buf);

  // Skip R2 write if upstream image has not changed since last mirror run
  try {
    const existingMetaObj = await env.TILES_BUCKET.get(META_KEY);
    if (existingMetaObj) {
      const existingMeta = JSON.parse(await existingMetaObj.text()) as { sha256?: string };
      if (existingMeta.sha256 === hash) {
        return { status: 'unchanged', bytes: buf.byteLength, sha256: hash };
      }
    }
  } catch {
    // Ignore corrupt/missing previous meta and proceed with fresh write
  }

  const nowIso = new Date().toISOString().replace(/\.\d{3}Z$/, 'Z');

  await env.TILES_BUCKET.put(IMAGE_KEY, buf, {
    httpMetadata: {
      contentType: 'image/jpeg',
      cacheControl: 'public, max-age=1800, must-revalidate',
    },
  });

  const meta = {
    updatedAt: nowIso,
    width: 4096,
    height: 2048,
    bytes: buf.byteLength,
    sha256: hash,
    source: 'Global Geostationary Satellite Composite (GOES / Meteosat / Himawari)',
    imageUrl: `${PUBLIC_BASE}/${IMAGE_KEY}`,
  };

  await env.TILES_BUCKET.put(META_KEY, JSON.stringify(meta, null, 2), {
    httpMetadata: {
      contentType: 'application/json',
      cacheControl: 'public, max-age=900, must-revalidate',
    },
  });

  return { status: 'updated', bytes: buf.byteLength, sha256: hash };
}

export default {
  async scheduled(_controller: unknown, env: Env, ctx: { waitUntil(p: Promise<unknown>): void }) {
    ctx.waitUntil(
      mirrorLiveClouds(env).then((res) => {
        console.log('[live-clouds-mirror]', JSON.stringify(res));
      })
    );
  },

  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === '/health' || url.pathname === '/') {
      const metaObj = await env.TILES_BUCKET.get(META_KEY);
      const body = metaObj ? await metaObj.text() : JSON.stringify({ status: 'no_data_yet' });
      return new Response(body, {
        headers: {
          'content-type': 'application/json',
          'access-control-allow-origin': '*',
        },
      });
    }
    return new Response('Not found', { status: 404 });
  },
};
