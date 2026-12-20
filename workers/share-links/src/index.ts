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
    value: string,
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
