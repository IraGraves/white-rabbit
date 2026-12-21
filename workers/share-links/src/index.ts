/**
 * Cloudflare Worker: compact short share links (#s=<id>) for White Rabbit.
 *
 * Stores validated, content-addressed scene snapshots (<= 4 KB JSON) inside
 * White Rabbit's existing R2 bucket (`white-rabbit-tiles/shares/<id>.json`).
 *
 * - POST /share        -> validates scene state, writes immutable R2 JSON, returns { id, cdnUrl }
 * - GET  /share/:id    -> CORS-enabled fallback reader (primary read uses https://tiles.whiterabbit.vision/shares/:id.json)
 */

interface R2ObjectBody {
  text(): Promise<string>;
  arrayBuffer(): Promise<ArrayBuffer>;
}

interface R2BucketBinding {
  head(key: string): Promise<unknown | null>;
  get(key: string): Promise<R2ObjectBody | null>;
  list(options?: { prefix?: string; limit?: number; cursor?: string }): Promise<{
    objects: Array<{ key: string; uploaded?: Date; size?: number }>;
    truncated?: boolean;
  }>;
  put(
    key: string,
    value: string | ArrayBuffer | Uint8Array,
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

const MAX_BODY_BYTES = 4096;
const MAX_FEEDBACK_BYTES = 8192;
const MAX_TOUR_BYTES = 24576;
const PUBLIC_CDN_BASE = 'https://tiles.whiterabbit.vision';
const BASE36_CHARS = '0123456789abcdefghijklmnopqrstuvwxyz';
const ALLOWED_ORIGINS = new Set([
  'https://whiterabbit.vision',
  'https://www.whiterabbit.vision',
  'https://iragraves.github.io',
  'http://localhost:5173',
  'http://localhost:3000',
  'http://127.0.0.1:5173',
]);

function corsHeaders(request: Request): Record<string, string> {
  const origin = request.headers.get('Origin') || '';
  const allowOrigin = ALLOWED_ORIGINS.has(origin) ? origin : 'https://whiterabbit.vision';
  return {
    'Access-Control-Allow-Origin': allowOrigin,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  };
}

function jsonResponse(
  body: unknown,
  status: number,
  request: Request,
  extraHeaders: Record<string, string> = {}
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...corsHeaders(request),
      ...extraHeaders,
    },
  });
}

function isFiniteNumArray(val: unknown, expectedLen: number): val is number[] {
  return (
    Array.isArray(val) &&
    val.length === expectedLen &&
    val.every((n) => typeof n === 'number' && Number.isFinite(n))
  );
}

function validateSharePayload(raw: unknown): Record<string, unknown> | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const obj = raw as Record<string, unknown>;
  if (obj.v !== 1) return null;
  if (obj.m !== 'orbit' && obj.m !== 'freefly' && obj.m !== 'surface') return null;
  if (!isFiniteNumArray(obj.p, 3)) return null;
  if (!isFiniteNumArray(obj.q, 4)) return null;
  if (obj.f !== undefined && (typeof obj.f !== 'string' || obj.f.length > 80)) return null;
  if (obj.d !== undefined && (typeof obj.d !== 'string' || obj.d.length > 40)) return null;
  return obj;
}

async function computeShortId(canonicalJson: string): Promise<string> {
  const bytes = new TextEncoder().encode(canonicalJson);
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
  // Encode first 48 bits into a crisp 8-char lowercase base36 ID (~2.8 trillion combinations)
  let acc = 0n;
  for (let i = 0; i < 6; i++) {
    acc = (acc << 8n) | BigInt(digest[i]);
  }
  let id = '';
  for (let i = 0; i < 8; i++) {
    id = BASE36_CHARS[Number(acc % 36n)] + id;
    acc /= 36n;
  }
  return id;
}

const COUNTRY_TO_LOCALE: Record<string, string> = {
  DE: 'de', AT: 'de', CH: 'de', LI: 'de', LU: 'de',
  NL: 'nl', SR: 'nl',
  FR: 'fr', MC: 'fr', BE: 'fr',
  ES: 'es', MX: 'es', AR: 'es', CO: 'es', CL: 'es', PE: 'es', VE: 'es', EC: 'es',
  UY: 'es', PY: 'es', BO: 'es', CR: 'es', PA: 'es', DO: 'es', GT: 'es', HN: 'es', SV: 'es', NI: 'es', CU: 'es', PR: 'es',
  PT: 'pt', BR: 'pt', AO: 'pt', MZ: 'pt', CV: 'pt',
  RU: 'ru', BY: 'ru', KZ: 'ru', KG: 'ru',
  SA: 'ar', AE: 'ar', EG: 'ar', MA: 'ar', DZ: 'ar', TN: 'ar', IQ: 'ar', JO: 'ar',
  LB: 'ar', KW: 'ar', QA: 'ar', BH: 'ar', OM: 'ar', YE: 'ar', SY: 'ar', LY: 'ar', SD: 'ar', PS: 'ar',
  CN: 'zh', TW: 'zh', HK: 'zh', MO: 'zh', SG: 'zh',
  JP: 'ja',
};

const FEEDBACK_CATEGORIES = new Set(['bug', 'suggestion', 'visual', 'performance', 'other']);
const FEEDBACK_SOURCES = new Set(['ai', 'human']);

function validateFeedbackPayload(raw: unknown): Record<string, unknown> | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const obj = raw as Record<string, unknown>;
  const category = typeof obj.category === 'string' && FEEDBACK_CATEGORIES.has(obj.category)
    ? obj.category
    : 'suggestion';
  const source = typeof obj.source === 'string' && FEEDBACK_SOURCES.has(obj.source)
    ? obj.source
    : 'human';
  const message = typeof obj.message === 'string' ? obj.message.trim() : '';
  if (message.length < 3 || message.length > 2500) return null;
  const title = typeof obj.title === 'string' ? obj.title.trim().slice(0, 140) : '';
  const agentName = typeof obj.agentName === 'string' ? obj.agentName.trim().slice(0, 80) : undefined;
  const sceneUrl = typeof obj.sceneUrl === 'string' ? obj.sceneUrl.trim().slice(0, 300) : undefined;
  const context =
    obj.context && typeof obj.context === 'object' && !Array.isArray(obj.context)
      ? obj.context
      : undefined;
  return {
    category,
    source,
    title: title || message.slice(0, 80),
    message,
    ...(agentName ? { agentName } : {}),
    ...(sceneUrl ? { sceneUrl } : {}),
    ...(context ? { context } : {}),
  };
}

function validateTourPayload(raw: unknown): Record<string, unknown> | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const obj = raw as Record<string, unknown>;
  const title = typeof obj.title === 'string' ? obj.title.trim().slice(0, 120) : '';
  if (title.length < 2) return null;
  if (!Array.isArray(obj.steps) || obj.steps.length === 0 || obj.steps.length > 30) return null;

  const cleanSteps: Record<string, unknown>[] = [];
  for (const sRaw of obj.steps) {
    if (!sRaw || typeof sRaw !== 'object' || Array.isArray(sRaw)) return null;
    const s = sRaw as Record<string, unknown>;
    const sTitle =
      typeof s.title === 'string' && s.title.trim()
        ? s.title.trim().slice(0, 120)
        : `Chapter ${cleanSteps.length + 1}`;
    const narration = typeof s.narration === 'string' ? s.narration.trim().slice(0, 800) : '';
    const dur =
      typeof s.durationSec === 'number' && Number.isFinite(s.durationSec)
        ? Math.max(2, Math.min(120, s.durationSec))
        : 8;
    cleanSteps.push({
      ...s,
      title: sTitle,
      narration,
      durationSec: dur,
    });
  }

  return {
    title,
    subtitle:
      typeof obj.subtitle === 'string'
        ? obj.subtitle.trim().slice(0, 220)
        : 'AI Planetarium Tour',
    icon:
      typeof obj.icon === 'string' && obj.icon.trim().length > 0
        ? obj.icon.trim().slice(0, 6)
        : '✨',
    ...(typeof obj.author === 'string' && obj.author.trim()
      ? { author: obj.author.trim().slice(0, 80) }
      : {}),
    ...(typeof obj.voiceByDefault === 'boolean' ? { voiceByDefault: obj.voiceByDefault } : {}),
    ...(typeof obj.cinemaMode === 'boolean' ? { cinemaMode: obj.cinemaMode } : {}),
    ...(typeof obj.restoreOnEnd === 'boolean' ? { restoreOnEnd: obj.restoreOnEnd } : {}),
    steps: cleanSteps,
  };
}

// ============================================================================
// ESA Gaia DR4 Live S2 Cone Proxy (/gaia-cone -> WRST-SKY-v1 binary + R2 Cache)
// ============================================================================

const WSKY_MAGIC = 0x594b5357; // 'WSKY' little-endian
const WSKY_VERSION = 1;
const WSKY_STRIDE = 12;
const WSKY_HEADER_BYTES = 16;
const WSKY_CI_UNKNOWN = -32768;
const ESA_TAP_SYNC_URL = 'https://gea.esac.esa.int/tap-server/tap/sync';
const DEG2RAD = Math.PI / 180;
const RAD2DEG = 180 / Math.PI;

function s2UvToSt(u: number): number {
  return u >= 0 ? 0.5 * Math.sqrt(1 + 3 * u) : 1 - 0.5 * Math.sqrt(1 - 3 * u);
}

function s2StToUv(s: number): number {
  return s >= 0.5 ? (4 * s * s - 1) / 3 : (1 - 4 * (1 - s) * (1 - s)) / 3;
}

function s2FaceUvToUnitXyz(face: number, u: number, v: number): [number, number, number] {
  let x = 0;
  let y = 0;
  let z = 0;
  switch (face) {
    case 0:
      x = 1; y = u; z = v;
      break;
    case 1:
      x = -u; y = 1; z = v;
      break;
    case 2:
      x = -u; y = -v; z = 1;
      break;
    case 3:
      x = -1; y = -v; z = -u;
      break;
    case 4:
      x = v; y = -1; z = -u;
      break;
    default:
      x = v; y = u; z = -1;
      break;
  }
  const invLen = 1 / Math.hypot(x, y, z);
  return [x * invLen, y * invLen, z * invLen];
}

function s2RaDecToCell(raDeg: number, decDeg: number, level: number): [number, number, number] {
  const ra = raDeg * DEG2RAD;
  const dec = decDeg * DEG2RAD;
  const cosDec = Math.cos(dec);
  const x = cosDec * Math.cos(ra);
  const y = cosDec * Math.sin(ra);
  const z = Math.sin(dec);
  const ax = Math.abs(x);
  const ay = Math.abs(y);
  const az = Math.abs(z);

  let face = 0;
  let u = 0;
  let v = 0;
  if (ax >= ay && ax >= az) {
    if (x >= 0) {
      face = 0; u = y / x; v = z / x;
    } else {
      face = 3; u = z / x; v = y / x;
    }
  } else if (ay >= az) {
    if (y >= 0) {
      face = 1; u = -x / y; v = z / y;
    } else {
      face = 4; u = z / y; v = -x / y;
    }
  } else {
    if (z >= 0) {
      face = 2; u = -x / z; v = -y / z;
    } else {
      face = 5; u = -y / z; v = -x / z;
    }
  }
  const n = 1 << level;
  const ix = Math.max(0, Math.min(n - 1, Math.floor(s2UvToSt(u) * n)));
  const iy = Math.max(0, Math.min(n - 1, Math.floor(s2UvToSt(v) * n)));
  return [face, ix, iy];
}

function s2CellBounds(
  face: number,
  level: number,
  ix: number,
  iy: number
): { raDeg: number; decDeg: number; radiusDeg: number } {
  const n = 1 << level;
  const [cx, cy, cz] = s2FaceUvToUnitXyz(
    face,
    s2StToUv((ix + 0.5) / n),
    s2StToUv((iy + 0.5) / n)
  );
  let raDeg = Math.atan2(cy, cx) * RAD2DEG;
  if (raDeg < 0) raDeg += 360;
  const decDeg = Math.asin(Math.max(-1, Math.min(1, cz))) * RAD2DEG;

  let maxAngle = 0;
  for (const dx of [0, 1]) {
    for (const dy of [0, 1]) {
      const [kx, ky, kz] = s2FaceUvToUnitXyz(
        face,
        s2StToUv((ix + dx) / n),
        s2StToUv((iy + dy) / n)
      );
      const dot = Math.max(-1, Math.min(1, cx * kx + cy * ky + cz * kz));
      const ang = Math.acos(dot) * RAD2DEG;
      if (ang > maxAngle) maxAngle = ang;
    }
  }
  return { raDeg, decDeg, radiusDeg: maxAngle * 1.05 };
}

function gaiaToJohnson(gMag: number, bpRp: number | null): { vMag: number; bv: number } {
  if (bpRp !== null && Number.isFinite(bpRp)) {
    const x = Math.max(-0.5, Math.min(4.5, bpRp));
    const gMinusV = -0.02704 + 0.01424 * x - 0.2156 * x * x + 0.01426 * x * x * x;
    const vMag = gMag - gMinusV;
    // Calibrated Gaia BP-RP -> Johnson B-V cubic
    const bv = Math.max(-0.45, Math.min(2.6, ((0.0082 * x - 0.0562) * x + 0.809) * x - 0.048));
    return { vMag, bv };
  }
  return { vMag: gMag + 0.14, bv: Number.NaN };
}

function packWskyBinary(
  stars: Array<{ ra: number; dec: number; vMag: number; bv: number }>,
  flags: number
): ArrayBuffer {
  stars.sort((a, b) => a.vMag - b.vMag);
  const count = stars.length;
  const buf = new ArrayBuffer(WSKY_HEADER_BYTES + count * WSKY_STRIDE);
  const view = new DataView(buf);
  view.setUint32(0, WSKY_MAGIC, true);
  view.setUint16(4, WSKY_VERSION, true);
  view.setUint16(6, WSKY_STRIDE, true);
  view.setUint32(8, count, true);
  view.setUint32(12, flags, true);

  let off = WSKY_HEADER_BYTES;
  for (let i = 0; i < count; i++) {
    const s = stars[i];
    view.setFloat32(off, s.ra, true);
    view.setFloat32(off + 4, s.dec, true);
    view.setInt16(off + 8, Math.max(-32767, Math.min(32767, Math.round(s.vMag * 1000))), true);
    const ciVal = Number.isFinite(s.bv)
      ? Math.max(-32767, Math.min(32767, Math.round(s.bv * 1000)))
      : WSKY_CI_UNKNOWN;
    view.setInt16(off + 10, ciVal, true);
    off += WSKY_STRIDE;
  }
  return buf;
}

async function handleGaiaCone(request: Request, env: Env, url: URL): Promise<Response> {
  const face = Number(url.searchParams.get('face'));
  const z = Number(url.searchParams.get('z'));
  const ix = Number(url.searchParams.get('x'));
  const iy = Number(url.searchParams.get('y'));
  const minMag = Number(url.searchParams.get('minMag') ?? '15.2');
  const maxMag = Number(url.searchParams.get('maxMag') ?? '20.0');

  if (
    !Number.isInteger(face) || face < 0 || face > 5 ||
    !Number.isInteger(z) || z < 5 || z > 8 ||
    !Number.isInteger(ix) || ix < 0 || ix >= (1 << z) ||
    !Number.isInteger(iy) || iy < 0 || iy >= (1 << z) ||
    !Number.isFinite(minMag) || !Number.isFinite(maxMag) ||
    minMag < 10 || maxMag > 21 || maxMag <= minMag
  ) {
    return jsonResponse(
      { error: 'Invalid gaia-cone S2 parameters (face=0..5, z=5..8, x,y in range, 10<=minMag<maxMag<=21)' },
      400,
      request
    );
  }

  const minKey = Math.round(minMag * 10);
  const maxKey = Math.round(maxMag * 10);
  const r2Key = `stars/dr4/live/v1/z${z}_f${face}_x${ix}_y${iy}_m${minKey}_${maxKey}.bin`;

  // 1. Fast path: permanent R2 cache hit
  const cached = await env.TILES_BUCKET.get(r2Key);
  if (cached) {
    const bin = await cached.arrayBuffer();
    return new Response(bin, {
      status: 200,
      headers: {
        'Content-Type': 'application/octet-stream',
        'Cache-Control': 'public, max-age=31536000, immutable',
        'X-Gaia-Cache': 'HIT',
        ...corsHeaders(request),
      },
    });
  }

  // 2. Cache miss: query live ESA Gaia DR4 TAP sync
  const { raDeg, decDeg, radiusDeg } = s2CellBounds(face, z, ix, iy);
  const gMin = Math.max(8.0, minMag - 0.55);
  const gMax = Math.min(21.5, maxMag + 0.35);
  const topLimit = z >= 7 ? 7000 : 5000;

  const adql =
    `SELECT TOP ${topLimit} ra, dec, phot_g_mean_mag, bp_rp ` +
    `FROM gaiadr4.gaia_source ` +
    `WHERE 1 = CONTAINS(POINT('ICRS', ra, dec), CIRCLE('ICRS', ${raDeg.toFixed(6)}, ${decDeg.toFixed(6)}, ${radiusDeg.toFixed(5)})) ` +
    `AND phot_g_mean_mag >= ${gMin.toFixed(2)} AND phot_g_mean_mag <= ${gMax.toFixed(2)} ` +
    `ORDER BY phot_g_mean_mag ASC`;

  const body = new URLSearchParams({
    REQUEST: 'doQuery',
    LANG: 'ADQL',
    FORMAT: 'csv',
    QUERY: adql,
  });

  let tapRes: Response;
  try {
    tapRes = await fetch(ESA_TAP_SYNC_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'User-Agent': 'WhiteRabbit-SolarSystem/1.4 (https://whiterabbit.vision)',
      },
      body: body.toString(),
    });
  } catch (err) {
    return jsonResponse(
      { error: 'ESA Gaia DR4 TAP unreachable', detail: String(err) },
      502,
      request
    );
  }

  if (!tapRes.ok) {
    return jsonResponse(
      { error: `ESA Gaia DR4 TAP HTTP ${tapRes.status}` },
      502,
      request
    );
  }

  const csvText = await tapRes.text();
  const lines = csvText.split('\n');
  const stars: Array<{ ra: number; dec: number; vMag: number; bv: number }> = [];

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    const parts = line.split(',');
    if (parts.length < 3) continue;
    const ra = Number(parts[0]);
    const dec = Number(parts[1]);
    const gMag = Number(parts[2]);
    const bpRp = parts.length >= 4 && parts[3] !== '' ? Number(parts[3]) : null;
    if (!Number.isFinite(ra) || !Number.isFinite(dec) || !Number.isFinite(gMag)) continue;

    // Exact S2 cell membership filter guarantees zero duplicates across adjacent tiles
    const [cf, cx, cy] = s2RaDecToCell(ra, dec, z);
    if (cf !== face || cx !== ix || cy !== iy) continue;

    const { vMag, bv } = gaiaToJohnson(gMag, bpRp);
    if (vMag <= minMag || vMag > maxMag) continue;
    stars.push({ ra, dec, vMag, bv });
  }

  const packed = packWskyBinary(stars, 1);

  // Store permanently in R2 for instant 20ms global cache hits
  try {
    await env.TILES_BUCKET.put(r2Key, packed, {
      httpMetadata: {
        contentType: 'application/octet-stream',
        cacheControl: 'public, max-age=31536000, immutable',
      },
    });
  } catch {
    // Non-fatal: still return the freshly packed tile to the caller
  }

  return new Response(packed, {
    status: 200,
    headers: {
      'Content-Type': 'application/octet-stream',
      'Cache-Control': 'public, max-age=31536000, immutable',
      'X-Gaia-Cache': 'MISS',
      'X-Gaia-Count': String(stars.length),
      ...corsHeaders(request),
    },
  });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, '') || '/';

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders(request) });
    }

    if (request.method === 'GET' && path === '/health') {
      return jsonResponse({ ok: true, service: 'whiterabbit-share-links' }, 200, request);
    }

    // GET /gaia-cone?face=0..5&z=5..8&x=..&y=..&minMag=15.2&maxMag=20.0 -> Live ESA Gaia DR4 WRST-SKY-v1 tile + R2 cache
    if (request.method === 'GET' && path === '/gaia-cone') {
      return handleGaiaCone(request, env, url);
    }

    // GET /geo -> zero-tracker Cloudflare edge IP country -> default locale fallback
    if (request.method === 'GET' && path === '/geo') {
      const cf = (request as Request & { cf?: { country?: string } }).cf;
      const country = (cf?.country || '').toUpperCase();
      const locale = COUNTRY_TO_LOCALE[country] || 'en';
      return jsonResponse(
        { country: country || null, locale },
        200,
        request,
        { 'Cache-Control': 'no-store' }
      );
    }

    // POST /share -> store validated scene state JSON in R2 under shares/<id>.json
    if (request.method === 'POST' && path === '/share') {
      const contentLen = Number(request.headers.get('content-length') || 0);
      if (contentLen > MAX_BODY_BYTES) {
        return jsonResponse({ error: 'Payload too large (max 4 KB)' }, 413, request);
      }

      const rawText = await request.text();
      if (rawText.length === 0 || rawText.length > MAX_BODY_BYTES) {
        return jsonResponse({ error: 'Invalid payload size' }, 413, request);
      }

      let parsed: unknown;
      try {
        parsed = JSON.parse(rawText);
      } catch {
        return jsonResponse({ error: 'Invalid JSON' }, 400, request);
      }

      const valid = validateSharePayload(parsed);
      if (!valid) {
        return jsonResponse({ error: 'Invalid White Rabbit share payload' }, 400, request);
      }

      const canonical = JSON.stringify(valid);
      const id = await computeShortId(canonical);
      const r2Key = `shares/${id}.json`;

      const existing = await env.TILES_BUCKET.head(r2Key);
      if (!existing) {
        await env.TILES_BUCKET.put(r2Key, canonical, {
          httpMetadata: {
            contentType: 'application/json; charset=utf-8',
            cacheControl: 'public, max-age=31536000, immutable',
          },
        });
      }

      return jsonResponse(
        {
          id,
          cdnUrl: `${PUBLIC_CDN_BASE}/${r2Key}`,
          cached: Boolean(existing),
        },
        200,
        request
      );
    }

    // GET /share/:id -> CORS-safe reader fallback
    if (request.method === 'GET' && path.startsWith('/share/')) {
      const id = path.slice('/share/'.length).toLowerCase();
      if (!/^[a-z0-9]{6,12}$/.test(id)) {
        return jsonResponse({ error: 'Invalid share ID' }, 400, request);
      }
      const obj = await env.TILES_BUCKET.get(`shares/${id}.json`);
      if (!obj) {
        return jsonResponse({ error: 'Share link not found' }, 404, request);
      }
      const bodyText = await obj.text();
      return new Response(bodyText, {
        status: 200,
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Cache-Control': 'public, max-age=31536000, immutable',
          ...corsHeaders(request),
        },
      });
    }

    // POST /tour -> store validated Planetarium Tour JSON in R2 under tours/<id>.json
    if (request.method === 'POST' && path === '/tour') {
      const contentLen = Number(request.headers.get('content-length') || 0);
      if (contentLen > MAX_TOUR_BYTES) {
        return jsonResponse({ error: 'Tour payload too large (max 24 KB)' }, 413, request);
      }
      const rawText = await request.text();
      if (rawText.length === 0 || rawText.length > MAX_TOUR_BYTES) {
        return jsonResponse({ error: 'Invalid tour payload size' }, 413, request);
      }
      let parsed: unknown;
      try {
        parsed = JSON.parse(rawText);
      } catch {
        return jsonResponse({ error: 'Invalid JSON' }, 400, request);
      }
      const valid = validateTourPayload(parsed);
      if (!valid) {
        return jsonResponse(
          { error: 'Invalid White Rabbit tour payload (requires title + 1..30 steps)' },
          400,
          request
        );
      }
      const canonical = JSON.stringify(valid);
      const id = await computeShortId(`tour:${canonical}`);
      const r2Key = `tours/${id}.json`;

      const existing = await env.TILES_BUCKET.head(r2Key);
      if (!existing) {
        await env.TILES_BUCKET.put(r2Key, JSON.stringify({ id, ...valid }), {
          httpMetadata: {
            contentType: 'application/json; charset=utf-8',
            cacheControl: 'public, max-age=31536000, immutable',
          },
        });
      }
      return jsonResponse(
        {
          ok: true,
          id,
          shareUrl: `https://whiterabbit.vision/#tour=${id}`,
          cdnUrl: `${PUBLIC_CDN_BASE}/${r2Key}`,
          cached: Boolean(existing),
        },
        200,
        request
      );
    }

    // GET /tour/:id -> CORS-safe reader fallback for shareable tours
    if (request.method === 'GET' && path.startsWith('/tour/')) {
      const id = path.slice('/tour/'.length).toLowerCase();
      if (!/^[a-z0-9]{6,16}$/.test(id)) {
        return jsonResponse({ error: 'Invalid tour ID' }, 400, request);
      }
      const obj = await env.TILES_BUCKET.get(`tours/${id}.json`);
      if (!obj) {
        return jsonResponse({ error: 'Tour not found' }, 404, request);
      }
      const bodyText = await obj.text();
      return new Response(bodyText, {
        status: 200,
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Cache-Control': 'public, max-age=31536000, immutable',
          ...corsHeaders(request),
        },
      });
    }

    // POST /feedback -> store validated human or AI feedback/bug reports in R2 under feedback/YYYY-MM/
    if (request.method === 'POST' && path === '/feedback') {
      const contentLen = Number(request.headers.get('content-length') || 0);
      if (contentLen > MAX_FEEDBACK_BYTES) {
        return jsonResponse({ error: 'Feedback payload too large (max 8 KB)' }, 413, request);
      }
      const rawText = await request.text();
      if (rawText.length === 0 || rawText.length > MAX_FEEDBACK_BYTES) {
        return jsonResponse({ error: 'Invalid feedback payload size' }, 413, request);
      }
      let parsed: unknown;
      try {
        parsed = JSON.parse(rawText);
      } catch {
        return jsonResponse({ error: 'Invalid JSON' }, 400, request);
      }
      const valid = validateFeedbackPayload(parsed);
      if (!valid) {
        return jsonResponse(
          { error: 'Invalid feedback payload (requires message 3..2500 chars)' },
          400,
          request
        );
      }

      const now = new Date();
      const iso = now.toISOString();
      const ym = iso.slice(0, 7); // YYYY-MM
      const stamp = iso.replace(/[-:T.Z]/g, '').slice(0, 14);
      const cf = (request as Request & { cf?: { country?: string } }).cf;
      const hashId = (await computeShortId(`${iso}:${JSON.stringify(valid)}`)).slice(0, 6);
      const id = `${stamp}-${hashId}`;
      const record = {
        id,
        createdAt: iso,
        country: (cf?.country || '').toUpperCase() || null,
        userAgent: (request.headers.get('User-Agent') || '').slice(0, 180) || null,
        ...valid,
      };
      const r2Key = `feedback/${ym}/${id}.json`;
      await env.TILES_BUCKET.put(r2Key, JSON.stringify(record, null, 2), {
        httpMetadata: {
          contentType: 'application/json; charset=utf-8',
          cacheControl: 'no-store',
        },
      });
      return jsonResponse({ ok: true, id, key: r2Key }, 200, request, {
        'Cache-Control': 'no-store',
      });
    }

    // GET /feedback?limit=30 -> list most recent feedback entries from R2 inbox
    if (request.method === 'GET' && path === '/feedback') {
      const limit = Math.max(1, Math.min(50, Number(url.searchParams.get('limit') || 25)));
      const listed = await env.TILES_BUCKET.list({ prefix: 'feedback/', limit: 200 });
      const sorted = [...(listed.objects || [])]
        .sort((a, b) => b.key.localeCompare(a.key))
        .slice(0, limit);
      const items: unknown[] = [];
      for (const objMeta of sorted) {
        const obj = await env.TILES_BUCKET.get(objMeta.key);
        if (!obj) continue;
        try {
          items.push(JSON.parse(await obj.text()));
        } catch {
          // ignore malformed entry
        }
      }
      return jsonResponse(
        { count: items.length, totalStored: (listed.objects || []).length, items },
        200,
        request,
        { 'Cache-Control': 'no-store' }
      );
    }

    return jsonResponse({ error: 'Not found' }, 404, request);
  },
};
