import { describe, expect, it } from 'vitest';
import { TAB_ICONS, UX_ICONS } from '../../ui/dockIcons';
import { WindowManager } from '../../ui/WindowManager';

describe('Scalable Window Architecture & Unified SVG Tab Icons', () => {
  it('provides clean inline SVG markup for every Visual Tools, Explorer, and Earth Atlas tab', () => {
    for (const [key, markup] of Object.entries(TAB_ICONS)) {
      expect(markup, `TAB_ICONS.${key}`).toContain('<svg ');
      expect(markup, `TAB_ICONS.${key}`).toContain('</svg>');
    }
    expect(UX_ICONS.settings).toContain('<svg ');
    expect(UX_ICONS.resetLayout).toContain('<svg ');
  });

  it('exposes resetLayout on WindowManager cleanly', () => {
    const wm = new WindowManager();
    expect(typeof wm.resetLayout).toBe('function');
  });
});
