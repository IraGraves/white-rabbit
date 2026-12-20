/**
 * @file safeHtml.ts
 * @description Safe HTML escaping & tagged-template helpers to prevent XSS when rendering
 * dynamic catalog strings, live API payloads (USGS earthquakes, NOAA aurora, GeoJSON),
 * or user-shared tour metadata into DOM nodes.
 */

const ESCAPE_MAP: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

export interface RawHtml {
  readonly __rawHtml: string;
}

/** Escapes HTML special characters so untrusted strings render safely as text or attribute values. */
export function escapeHtml(value: unknown): string {
  if (value === null || value === undefined) return '';
  return String(value).replace(/[&<>"']/g, (ch) => ESCAPE_MAP[ch] ?? ch);
}

/** Explicitly marks pre-sanitized / static markup to bypass auto-escaping in `html\`...\``. */
export function rawHtml(markup: string): RawHtml {
  return { __rawHtml: markup };
}

function isRawHtml(value: unknown): value is RawHtml {
  return (
    typeof value === 'object' &&
    value !== null &&
    '__rawHtml' in value &&
    typeof (value as RawHtml).__rawHtml === 'string'
  );
}

/**
 * Tagged template literal that auto-escapes all interpolated values unless explicitly wrapped
 * in `rawHtml(...)`. Arrays are joined cleanly with each item auto-escaped.
 */
export function html(strings: TemplateStringsArray, ...values: unknown[]): string {
  let out = strings[0] ?? '';
  for (let i = 0; i < values.length; i++) {
    const val = values[i];
    if (Array.isArray(val)) {
      for (const item of val) {
        out += isRawHtml(item) ? item.__rawHtml : escapeHtml(item);
      }
    } else if (isRawHtml(val)) {
      out += val.__rawHtml;
    } else {
      out += escapeHtml(val);
    }
    out += strings[i + 1] ?? '';
  }
  return out;
}

/** Allows only http/https/relative URLs, stripping `javascript:` or `data:` script schemes. */
export function sanitizeUrl(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/') || trimmed.startsWith('#') || trimmed.startsWith('./')) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.href;
    }
  } catch {
    return '';
  }
  return '';
}
