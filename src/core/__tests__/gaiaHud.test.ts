import { describe, expect, it } from 'vitest';
import { AU_TO_SCENE, PARSEC_TO_SCENE } from '../../config';
import { UX_ICONS } from '../../ui/dockIcons';
import { formatCosmicDistanceAndLightTime } from '../../ui/modules/gaiaHud';
import {
  DEFAULT_UI_PREFERENCES,
  getUIPreferences,
  resetUIPreferences,
  setUIPreference,
} from '../../ui/modules/uiPreferences';

describe('Optional Gaia HUD & UI Preferences', () => {
  it('formats distances & light travel times across km, AU, ly, Mly, and Gly scales', () => {
    // 1 AU -> ~1.00 AU & ~8m 19s light time
    const oneAU = formatCosmicDistanceAndLightTime(AU_TO_SCENE);
    expect(oneAU.distanceText).toBe('1.00 AU');
    expect(oneAU.lightTimeText).toBe('8m 19s');

    // Close planetary orbit (~30,000 km)
    const closeKm = formatCosmicDistanceAndLightTime((30_000 / 149_597_870.7) * AU_TO_SCENE);
    expect(closeKm.distanceText).toContain('km');
    expect(closeKm.lightTimeText).toMatch(/ms|s/);

    // Andromeda (~2.54 Mly)
    const andromeda = formatCosmicDistanceAndLightTime((2_540_000 / 3.261563777) * PARSEC_TO_SCENE);
    expect(andromeda.distanceText).toContain('Mly');
    expect(andromeda.lightTimeText).toContain('Myr');

    // Planck CMB Horizon (~46.3 Gly)
    const cmb = formatCosmicDistanceAndLightTime((46_300_000_000 / 3.261563777) * PARSEC_TO_SCENE);
    expect(cmb.distanceText).toBe('46.30 Gly');
    expect(cmb.lightTimeText).toBe('46.30 Gyr');
  });

  it('toggles and resets optional UI preferences cleanly', () => {
    resetUIPreferences();
    expect(getUIPreferences()).toEqual(DEFAULT_UI_PREFERENCES);
    setUIPreference('showTelemetryStrip', false);
    setUIPreference('showSelectionReticle', false);
    expect(getUIPreferences().showTelemetryStrip).toBe(false);
    expect(getUIPreferences().showSelectionReticle).toBe(false);
    resetUIPreferences();
    expect(getUIPreferences().showTelemetryStrip).toBe(true);
    expect(getUIPreferences().showSelectionReticle).toBe(true);
  });

  it('provides clean SVG icons for camera, shortcuts help, and play/pause', () => {
    expect(UX_ICONS.camera).toContain('<svg ');
    expect(UX_ICONS.help).toContain('<svg ');
    expect(UX_ICONS.play).toContain('<svg ');
    expect(UX_ICONS.pause).toContain('<svg ');
  });
});
