/**
 * @file starsTab.ts
 * @description Logic for the "Stars" tab in Visual Tools (Custom UI).
 *
 * Consolidates star-related controls:
 * - Star Brightness
 * - Magnitude Limit
 */
import type * as THREE from 'three';
import { config } from '../../config';

export function setupStarsTab(
  container: HTMLElement,
  starsRef: { value: THREE.Group | null },
  _renderer: THREE.WebGLRenderer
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

  // 3. Magnitude Limit (2.0 - 11.0, matching complete AT-HYG v4.0 Gaia DR3 depth)
  const minMag = 2.0;
  const maxMag = 11.0;

  const getMagVal = () => {
    const clamped = Math.max(minMag, Math.min(maxMag, config.magnitudeLimit));
    return ((clamped - minMag) / (maxMag - minMag)) * 1000;
  };

  const onMagChange = (sliderVal: number) => {
    // 0-1000
    const t = sliderVal / 1000;
    const val = minMag + t * (maxMag - minMag);
    config.magnitudeLimit = val;

    const stars = starsRef.value;
    if (stars?.userData.manager) {
      stars.userData.manager.setMagnitudeLimit(val);
    }
  };

  const magFormatter = () => {
    return config.magnitudeLimit.toFixed(1);
  };

  createSliderControl(settingsSec, 'Limit (Mag)', getMagVal, onMagChange, magFormatter);

  // --- SKY & DEEP SPACE (Paket B + C) ---
  const createToggleRow = (
    parent: HTMLElement,
    labelText: string,
    getInitial: () => boolean,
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
    let active = getInitial();
    const sync = () => {
      toggle.textContent = active ? 'On' : 'Off';
      if (active) toggle.classList.add('active');
      else toggle.classList.remove('active');
    };
    sync();

    toggle.addEventListener('click', () => {
      active = !active;
      sync();
      onToggle(active);
    });

    row.appendChild(toggle);
    parent.appendChild(row);
  };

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
}
