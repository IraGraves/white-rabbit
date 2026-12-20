import { describe, expect, it } from 'vitest';
import { escapeHtml, html, rawHtml, sanitizeUrl } from '../safeHtml';

describe('safeHtml XSS helpers', () => {
  it('escapes all HTML special characters', () => {
    expect(escapeHtml(`<img src=x onerror="alert('1')">&`)).toBe(
      '&lt;img src=x onerror=&quot;alert(&#39;1&#39;)&quot;&gt;&amp;'
    );
    expect(escapeHtml(null)).toBe('');
    expect(escapeHtml(undefined)).toBe('');
    expect(escapeHtml(42)).toBe('42');
  });

  it('auto-escapes interpolated values in html tagged templates unless wrapped in rawHtml', () => {
    const evilPlace = `12 km N of <script>alert(1)</script>`;
    const rendered = html`<span>M6.1 · ${evilPlace}</span>${rawHtml('<strong>10 km</strong>')}`;
    expect(rendered).toBe(
      '<span>M6.1 · 12 km N of &lt;script&gt;alert(1)&lt;/script&gt;</span><strong>10 km</strong>'
    );
  });

  it('sanitizes dangerous URL schemes while preserving safe links', () => {
    expect(sanitizeUrl('javascript:alert(1)')).toBe('');
    expect(sanitizeUrl('data:text/html,<script>alert(1)</script>')).toBe('');
    expect(sanitizeUrl('https://whiterabbit.vision/')).toBe('https://whiterabbit.vision/');
    expect(sanitizeUrl('/assets/textures/earth.jpg')).toBe('/assets/textures/earth.jpg');
  });
});
