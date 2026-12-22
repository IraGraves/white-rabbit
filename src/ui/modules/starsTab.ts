/**
 * @file starsTab.ts
 * @description Logic for the "Stars" tab in Visual Tools (Custom UI).
 *
 * Consolidates star-related controls:
 * - Star Brightness
 * - Magnitude Limit
 */
import type * as THREE from 'three';
import type { AppRenderer } from '../../core/rendererTypes';
import { config } from '../../config';
import { STARS_CHANGED_EVENT } from '../../core/stars';
import { DISPLAY_SYNC_EVENT, emitDisplaySyncEvent } from './visual';

export function setupStarsTab(
  container: HTMLElement,
  starsRef: { value: THREE.Group | null },
  _renderer: AppRenderer
): void {
  // Clear any existing content
  container.innerHTML = '';

  const list = document.createElement('div');
  list.className = 'system-list'; // Reusing system-list for consistent styling
  container.appendChild(list);

  // --- HELPERS (Copied/Adapted from systemTab.ts - could be shared util later) ---
  const createSection = (title: string) => {
    const sec = document.createElement('div');
    sec.className = 'system-section';
    const t = document.createElement('div');
    t.className = 'system-section-title';
    t.textContent = title;
    sec.appendChild(t);
    list.appendChild(sec);
    return sec;
  };

  const createSliderControl = (
    parent: HTMLElement,
    labelText: string,
    valueFn: () => number,
    onChangeFn: (val: number) => void,
    formatter: () => string
  ) => {
    const row = document.createElement('div');
    row.className = 'system-row';

    const label = document.createElement('div');
    label.className = 'system-label';
    label.textContent = labelText;
    row.appendChild(label);

    const sliderCont = document.createElement('div');
    sliderCont.className = 'system-slider-container';

    const input = document.createElement('input');
    input.type = 'range';
    input.className = 'system-slider';
    // We'll normalize all sliders to 0-1000 internally for smooth feel
    input.min = '0';
    input.max = '1000';
    input.value = valueFn().toString();

    // Value Display
    const valSpan = document.createElement('span');
    valSpan.className = 'system-value';
    valSpan.textContent = formatter();

    input.addEventListener('input', (e: Event) => {
      onChangeFn(parseFloat((e.target as HTMLInputElement).value));
      const newVal = formatter();
      valSpan.textContent = newVal;
    });

    sliderCont.appendChild(input);
    row.appendChild(sliderCont);
    row.appendChild(valSpan);

    parent.appendChild(row);

    return {
      update: () => {
        input.value = valueFn().toString();
        valSpan.textContent = formatter();
      },
    };
  };

  // --- SECTIONS ---
  const settingsSec = createSection('Settings');

  // 1. Star Brightness
  // Slider 0-70% = old 0-100% range (brightness 0.0-1.0)
  // Slider 70-100% = extended range (brightness 1.0-1.43 for "super bright")
  const getBrightnessVal = () => {
    if (config.starBrightness <= 1.0) {
      // Map 0.0-1.0 to slider 0-700
      return config.starBrightness * 700;
    } else {
      // Map 1.0-1.43 to slider 700-1000
      const t = (config.starBrightness - 1.0) / 0.43;
      return 700 + t * 300;
    }
  };

  const onBrightnessChange = (sliderVal: number) => {
    // 0-700 maps to brightness 0.0-1.0 (original full range)
    // 700-1000 maps to brightness 1.0-1.43 (extended super-bright range)
    let val: number;
    if (sliderVal <= 700) {
      val = sliderVal / 700; // 0-1.0
    } else {
      // 700-1000 -> 1.0-1.43 (additional ~43% boost)
      const t = (sliderVal - 700) / 300;
      val = 1.0 + t * 0.43;
    }
    config.starBrightness = val;

    // Update Manager
    const starsGroup = starsRef.value;
    if (starsGroup?.userData.manager) {
      starsGroup.userData.manager.setBrightness(val);
    }
  };

  const brightnessFormatter = () => {
    // Display relative to slider position: 0-100%
    // This shows the slider percentage, not the internal brightness value
    const sliderPct =
      config.starBrightness <= 1.0
        ? config.starBrightness * 70
        : 70 + ((config.starBrightness - 1.0) / 0.43) * 30;
    return `${sliderPct.toFixed(0)}%`;
  };

  createSliderControl(
    settingsSec,
    'Brightness',
    getBrightnessVal,
    onBrightnessChange,
    brightnessFormatter
  );

  // 2. Star Saturation (0.0 - 1.0)
  const getSaturationVal = () => {
    return (config.starSaturation || 0) * 1000; // Map 0-1.0 to 0-1000
  };

  const onSaturationChange = (sliderVal: number) => {
    // 0-1000
    const val = sliderVal / 1000; // Map back to 0-1.0
    config.starSaturation = val;

    // Update Manager
    const starsGroup = starsRef.value;
    if (starsGroup?.userData.manager) {
      starsGroup.userData.manager.setSaturation(val);
    }
  };

  const saturationFormatter = () => {
    const val = config.starSaturation !== undefined ? config.starSaturation : 0.3;
    return `${val.toFixed(1)}x`;
  };

  createSliderControl(
    settingsSec,
    'Saturation',
    getSaturationVal,
    onSaturationChange,
    saturationFormatter
  );

  // 3. Magnitude Limit (2.0 - 12.8 + "All" at max -> unlocks all 5M+ AT-HYG + Deep Gaia DR3 R2 stars)
  const minMag = 2.0;
  const maxSliderMag = 13.0; // >= 12.95 maps to 22.0 ("All", including Mag 11-21 nearby dwarfs)

  const getMagVal = () => {
    const effective = config.magnitudeLimit >= 13.0 ? maxSliderMag : config.magnitudeLimit;
    const clamped = Math.max(minMag, Math.min(maxSliderMag, effective));
    return ((clamped - minMag) / (maxSliderMag - minMag)) * 1000;
  };

  const applyMagLimit = (val: number) => {
    config.magnitudeLimit = val;
    const stars = starsRef.value;
    if (stars?.userData.manager) {
      stars.userData.manager.setMagnitudeLimit(val);
    }
  };

  const onMagChange = (sliderVal: number) => {
    const t = sliderVal / 1000;
    const rawMag = minMag + t * (maxSliderMag - minMag);
    const val = rawMag >= 12.95 ? 22.0 : rawMag;
    applyMagLimit(val);
  };

  const magFormatter = () => {
    if (config.magnitudeLimit >= 13.0) return 'All';
    return config.magnitudeLimit.toFixed(1);
  };

  const magSlider = createSliderControl(
    settingsSec,
    'Limit (Mag)',
    getMagVal,
    onMagChange,
    magFormatter
  );

  // Quick Depth Presets (Eye 6 · Binoc 8 · AT-HYG 11 · Gaia All)
  const presetRow = document.createElement('div');
  presetRow.className = 'system-row';
  presetRow.style.gap = '4px';
  presetRow.style.justifyContent = 'flex-end';

  const presets: Array<{ label: string; mag: number; title: string }> = [
    { label: 'Eye 6', mag: 6.0, title: 'Naked eye under dark sky (~5k stars)' },
    { label: 'Binoc 8', mag: 8.0, title: 'Binocular depth (~42k stars)' },
    { label: 'AT-HYG 11', mag: 11.0, title: 'Full AT-HYG v4.0 base (~860k stars)' },
    { label: 'Gaia Max', mag: 22.0, title: 'All AT-HYG + Deep Gaia DR3 R2 stars (up to Mag 12.8 + dwarfs)' },
  ];

  const presetBtns: Array<{ btn: HTMLButtonElement; mag: number }> = [];
  for (const p of presets) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'finder-toggle-pill';
    btn.style.fontSize = '10px';
    btn.style.padding = '3px 7px';
    btn.textContent = p.label;
    btn.title = p.title;
    btn.onclick = () => {
      applyMagLimit(p.mag);
      magSlider.update();
      syncStarStatus();
    };
    presetRow.appendChild(btn);
    presetBtns.push({ btn, mag: p.mag });
  }
  settingsSec.appendChild(presetRow);

  // Live Visible Star Count & Gaia R2 Streaming Readout
  const statusRow = document.createElement('div');
  statusRow.className = 'system-row';
  const statusLabel = document.createElement('div');
  statusLabel.className = 'system-label';
  statusLabel.textContent = 'Visible Stars';
  const statusVal = document.createElement('span');
  statusVal.className = 'system-value';
  statusVal.style.width = 'auto';
  statusVal.style.fontSize = '11px';
  statusVal.style.color = '#9ed8ff';
  statusRow.append(statusLabel, statusVal);
  settingsSec.appendChild(statusRow);

  const syncStarStatus = () => {
    const mgr = starsRef.value?.userData?.manager as
      | { getCounts: () => { total: number; visible: number; loading?: number } }
      | undefined;
    const skyTel = starsRef.value?.userData?.skyTileStreamer?.getTelemetry?.() as
      | { active?: boolean; starsVisible?: number; maxMagVisible?: number; loadingCount?: number }
      | undefined;
    const octTel = starsRef.value?.userData?.starOctreeStreamer?.getTelemetry?.() as
      | { active?: boolean; starsVisible?: number; loadingCount?: number }
      | undefined;
    const procTel = starsRef.value?.userData?.proceduralGalaxyStars?.getTelemetry?.() as
      | { active?: boolean; starsVisible?: number; region?: string }
      | undefined;
    if (mgr) {
      const counts = mgr.getCounts();
      const extraSky = skyTel?.active ? skyTel.starsVisible ?? 0 : 0;
      const extraOct = octTel?.active ? octTel.starsVisible ?? 0 : 0;
      const extraProc = procTel?.active ? procTel.starsVisible ?? 0 : 0;
      const grandVis = counts.visible + extraSky + extraOct + extraProc;
      const visStr = grandVis.toLocaleString('en-US');
      const anyLoading =
        (counts.loading ?? 0) + (skyTel?.loadingCount ?? 0) + (octTel?.loadingCount ?? 0);
      if (anyLoading > 0) {
        statusVal.textContent = `${visStr} (Streaming DR4…)`;
      } else if (extraSky > 0 && (skyTel?.maxMagVisible ?? 0) > 12.8) {
        statusVal.textContent = `${visStr} (DR4 Mag ${skyTel?.maxMagVisible?.toFixed(1)})`;
      } else if (extraProc > 0) {
        statusVal.textContent = `${visStr} (+${procTel?.region ?? 'Galaxy'})`;
      } else if (extraOct > 0) {
        statusVal.textContent = `${visStr} (+3D Octree)`;
      } else {
        statusVal.textContent = visStr;
      }
    } else {
      statusVal.textContent = '—';
    }
    for (const { btn, mag } of presetBtns) {
      const isMatch =
        mag >= 13.0
          ? config.magnitudeLimit >= 13.0
          : Math.abs(config.magnitudeLimit - mag) < 0.08;
      btn.classList.toggle('active', isMatch);
    }
  };
  syncStarStatus();
  window.addEventListener(STARS_CHANGED_EVENT, syncStarStatus);

  // --- SKY & DEEP SPACE (Paket B + C) ---
  const toggleSyncFns: Array<() => void> = [];
  const createToggleRow = (
    parent: HTMLElement,
    labelText: string,
    getValue: () => boolean,
    onToggle: (active: boolean) => void
  ) => {
    const row = document.createElement('div');
    row.className = 'system-row';

    const label = document.createElement('div');
    label.className = 'system-label';
    label.textContent = labelText;
    row.appendChild(label);

    const toggle = document.createElement('div');
    toggle.className = 'object-toggle';
    const sync = () => {
      const active = getValue();
      toggle.textContent = active ? 'On' : 'Off';
      if (active) toggle.classList.add('active');
      else toggle.classList.remove('active');
    };
    sync();
    toggleSyncFns.push(sync);

    toggle.addEventListener('click', () => {
      const next = !getValue();
      onToggle(next);
      sync();
      emitDisplaySyncEvent();
    });

    row.appendChild(toggle);
    parent.appendChild(row);
  };

  window.addEventListener(DISPLAY_SYNC_EVENT, () => {
    if (!document.body.contains(list)) return;
    toggleSyncFns.forEach((fn) => {
      fn();
    });
  });

  const skySec = createSection('Sky & Deep Space');

  // 4. Milky Way Backdrop Toggle
  createToggleRow(
    skySec,
    'Milky Way',
    () => config.showMilkyWay,
    (active) => {
      config.showMilkyWay = active;
      starsRef.value?.userData?.milkyWay?.setVisible(active);
      starsRef.value?.userData?.milkyWay3D?.setVisible(active);
    }
  );

  // 5. Milky Way Brightness (0% - 100%)
  createSliderControl(
    skySec,
    'MW Glow',
    () => (config.milkyWayBrightness ?? 0.45) * 1000,
    (sliderVal) => {
      const val = sliderVal / 1000;
      config.milkyWayBrightness = val;
      starsRef.value?.userData?.milkyWay?.setBrightness(val);
      starsRef.value?.userData?.milkyWay3D?.setBrightness(val);
    },
    () => `${Math.round((config.milkyWayBrightness ?? 0.45) * 100)}%`
  );

  // 6. Deep-Sky Objects (Messier 110 + Galactic Center / Magellanic Clouds)
  createToggleRow(
    skySec,
    'Deep Sky (Messier)',
    () => config.showDeepSky,
    (active) => {
      config.showDeepSky = active;
      const dsoGroup = starsRef.value?.userData?.deepSkyGroup as THREE.Group | undefined;
      if (dsoGroup) dsoGroup.visible = active;
    }
  );

  // 7. 3D Proper Motion (GPU-accelerated stellar drift with simulation date)
  createToggleRow(
    skySec,
    'Proper Motion (3D)',
    () => config.enableProperMotion,
    (active) => {
      config.enableProperMotion = active;
      starsRef.value?.userData?.manager?.setEpoch(config.date);
    }
  );

  // --- ESA GAIA DR4 STREAMING & BINARIES ---
  const dr4Sec = createSection('Gaia DR4 Streaming');

  createToggleRow(
    dr4Sec,
    'Sky Tiles (Mag 15.2)',
    () => config.enableDr4SkyStreaming !== false,
    (active) => {
      config.enableDr4SkyStreaming = active;
      syncStarStatus();
    }
  );

  createToggleRow(
    dr4Sec,
    'Live Telescope (Mag 20)',
    () => config.enableDr4LiveCone !== false,
    (active) => {
      config.enableDr4LiveCone = active;
      syncStarStatus();
    }
  );

  createToggleRow(
    dr4Sec,
    '3D Interstellar Octree',
    () => config.enableDr4Octree !== false,
    (active) => {
      config.enableDr4Octree = active;
      syncStarStatus();
    }
  );

  createToggleRow(
    dr4Sec,
    '3D Binary & BH Orbits',
    () => config.enableBinaryStarOrbits !== false,
    (active) => {
      config.enableBinaryStarOrbits = active;
      if (!active) {
        starsRef.value?.userData?.binaryStarOrbits?.clear?.();
      }
    }
  );

  createToggleRow(
    dr4Sec,
    'Procedural Galaxy',
    () => config.enableProceduralGalaxyStars !== false,
    (active) => {
      config.enableProceduralGalaxyStars = active;
      if (!active) {
        starsRef.value?.userData?.proceduralGalaxyStars?.clearAllSectors?.();
      }
      syncStarStatus();
    }
  );

  // --- EXTRAGALACTIC 3D GALAXY SURVEYS (550k+ Real Galaxies & Quasars) ---
  const galSec = createSection('Galaxies & Cosmic Web');

  createToggleRow(
    galSec,
    'Real Surveys (550k+)',
    () => config.showRealGalaxies !== false,
    (active) => {
      config.showRealGalaxies = active;
    }
  );

  createToggleRow(
    galSec,
    'Gaia DR4 Quasars',
    () => config.showGaiaQuasars !== false,
    (active) => {
      config.showGaiaQuasars = active;
    }
  );

  createToggleRow(
    galSec,
    'Procedural Galaxies',
    () => config.enableProceduralGalaxies !== false,
    (active) => {
      config.enableProceduralGalaxies = active;
      if (!active) {
        starsRef.value?.userData?.proceduralUniverseGalaxies?.clearAllSectors?.();
      }
    }
  );

  createToggleRow(
    galSec,
    'Legacy Web Lines',
    () => config.showCosmicWeb,
    (active) => {
      config.showCosmicWeb = active;
    }
  );
}
