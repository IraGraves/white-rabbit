import { describe, expect, it } from 'vitest';
import { setLocale, t } from '../../i18n';
import { DOCK_ICONS, UX_ICONS } from '../../ui/dockIcons';
import {
  getCosmicSearchProvider,
  registerCosmicSearchProvider,
  scoreLocalizedText,
} from '../../ui/modules/cosmicSearch';
import { COSMIC_MILESTONES } from '../../ui/modules/discoveryUX';

describe('Discovery UX, Pro-SVG Dock & Cosmic Passport', () => {
  it('provides clean inline SVG markup for every dock icon and UX control', () => {
    for (const [key, markup] of Object.entries(DOCK_ICONS)) {
      expect(markup, `DOCK_ICONS.${key}`).toContain('<svg ');
      expect(markup, `DOCK_ICONS.${key}`).toContain('</svg>');
    }
    for (const [key, markup] of Object.entries(UX_ICONS)) {
      expect(markup, `UX_ICONS.${key}`).toContain('<svg ');
      expect(markup, `UX_ICONS.${key}`).toContain('</svg>');
    }
  });

  it('defines 24 unique cosmic discovery milestones spanning Solar System to Planck CMB', () => {
    expect(COSMIC_MILESTONES.length).toBe(24);
    const ids = new Set(COSMIC_MILESTONES.map((m) => m.id));
    expect(ids.size).toBe(24);

    const categories = new Set(COSMIC_MILESTONES.map((m) => m.category));
    expect(categories.has('solar')).toBe(true);
    expect(categories.has('moons')).toBe(true);
    expect(categories.has('milkyWay')).toBe(true);
    expect(categories.has('universe')).toBe(true);

    // Must include signature wonders (Sun, Saturn, Enceladus, Gaia-BH1, Andromeda, Planck CMB)
    expect(ids.has('sun')).toBe(true);
    expect(ids.has('saturn')).toBe(true);
    expect(ids.has('enceladus')).toBe(true);
    expect(ids.has('gaia_bh1')).toBe(true);
    expect(ids.has('m31')).toBe(true);
    expect(ids.has('cmb_horizon')).toBe(true);
  });

  it('resolves German celestial names for localized search (Erde, Sonne, Mond, DSOs, Galaxies)', async () => {
    try {
      await setLocale('de', false);
      expect(t('Earth')).toBe('Erde');
      expect(t('Sun')).toBe('Sonne');
      expect(t('Moon')).toBe('Mond');
      expect(t('Mercury')).toBe('Merkur');
      expect(t('Neptune')).toBe('Neptun');
      expect(t('M42 — Orion Nebula')).toBe('M42 — Orionnebel');
      expect(t('NGC 6302 — Butterfly Nebula')).toBe('NGC 6302 — Schmetterlingsnebel');
      expect(t('Cartwheel Galaxy (ESO 350-40)')).toBe('Wagenrad-Galaxie (ESO 350-40)');
      expect(scoreLocalizedText('Earth', 'erde', t, true)).toBe(100);
      expect(scoreLocalizedText('Earth', 'earth', t, true)).toBe(100);
      expect(scoreLocalizedText('M42 — Orion Nebula', 'orionnebel', t, true)).toBe(40);
      expect(scoreLocalizedText('Sirius', 'orionnebel', t, true)).toBe(0);
    } finally {
      await setLocale('en', false);
    }
  });

  it('registers and exposes the shared CosmicSearchProvider cleanly', () => {
    const prev = getCosmicSearchProvider();
    const dummy = {
      search: () => [],
      warmCatalogs: () => {},
      openExplorerWithQuery: () => {},
      openObjectInExplorer: () => true,
      getDestinationCount: () => 9420,
    };
    registerCosmicSearchProvider(dummy);
    expect(getCosmicSearchProvider()?.getDestinationCount()).toBe(9420);
    if (prev) registerCosmicSearchProvider(prev);
  });
});
