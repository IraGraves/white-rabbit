import type * as THREE from 'three';
import { config } from '../../../config';
import { clearSurfaceLabelOverrides } from '../../../features/planetaryNomenclature';
import { clearGraticuleOverrides } from '../../../features/planetaryGraticule';
import { setOrbitTrailLength } from '../../../materials/OrbitLineMaterial';
import type { Config, PlanetWrapper } from '../../../types';
import {
  updateAsterismsVisibility,
  updateAxesVisibility,
  updateConstellationsBoundariesVisibility,
  updateDwarfVisibility,
  updateEarthDisplay,
  updateHabitableZoneVisibility,
  updateMagneticFieldScales,
  updateMagneticFieldsVisibility,
  updateMoonVisibility,
  updateOrbitColors,
  updateOrbitsVisibility,
  updatePlanetNineVisibility,
  updatePlanetVisibility,
  updateSunVisibility,
  updateZodiacSignsVisibility,
} from './sceneUpdates';

type BooleanConfigKey = {
  [K in keyof Config]: Config[K] extends boolean ? K : never;
}[keyof Config];

interface ControlItem {
  configKey: BooleanConfigKey;
  label: string;
  icon: string;
  updateFn: (val: boolean) => void;
  childToggle?: {
    configKey: BooleanConfigKey;
    label: string;
    updateFn?: () => void;
  };
}

export function setupObjectsControlsCustom(
  container: HTMLElement,
  planets: PlanetWrapper[],
  sun: THREE.Mesh
) {
  const cfg = config as unknown as Config;
  const items: ControlItem[] = [
    {
      configKey: 'showSun',
      label: 'Sun',
      icon: '☀️',
      updateFn: (val: boolean) => updateSunVisibility(val, sun),
    },
    {
      configKey: 'showPlanets',
      label: 'Planets',
      icon: '🪐',
      updateFn: (val: boolean) => updatePlanetVisibility(val, planets),
    },
    {
      configKey: 'showDwarfPlanets',
      label: 'Dwarf Planets',
      icon: '🪨',
      updateFn: (val: boolean) => updateDwarfVisibility(val, planets),
    },
    {
      configKey: 'showLargestMoons',
      label: 'Largest Moons',
      icon: '🌕',
      updateFn: (val: boolean) => updateMoonVisibility(val, planets, 'largest'),
    },
    {
      configKey: 'showMajorMoons',
      label: 'Major Moons',
      icon: '🌖',
      updateFn: (val: boolean) => updateMoonVisibility(val, planets, 'major'),
    },
    {
      configKey: 'showSmallMoons',
      label: 'Small Moons',
      icon: '🥔',
      updateFn: (val: boolean) => updateMoonVisibility(val, planets, 'small'),
    },
  ];

  const list = document.createElement('div');
  list.className = 'object-list';

  const itemButtons: Array<{ el: HTMLDivElement; key: string }> = [];
  items.forEach((item) => {
    const el = document.createElement('div');
    el.className = 'object-item';
    if (cfg[item.configKey]) el.classList.add('active');

    el.innerHTML = `
        <div class="object-icon">${item.icon}</div>
        <div class="object-label">${item.label}</div>
    `;

    el.addEventListener('click', () => {
      // Toggle config
      cfg[item.configKey] = !cfg[item.configKey];
      const isActive = cfg[item.configKey];

      // Update UI
      if (isActive) el.classList.add('active');
      else el.classList.remove('active');

      // Trigger update
      item.updateFn(isActive as boolean);
    });

    itemButtons.push({ el, key: item.configKey });
    list.appendChild(el);
  });

  // Keep Guides toggles visually synced whenever programmatic actions (Finder, Tours, Sky View) update config
  window.addEventListener('whiterabbit:display-sync', () => {
    const rec = cfg as unknown as Record<string, unknown>;
    for (const btn of itemButtons) {
      btn.el.classList.toggle('active', Boolean(rec[btn.key]));
    }
  });

  container.appendChild(list);
}

export function setupAsterismsControlsCustom(
  container: HTMLElement,
  zodiacGroup: THREE.Group,
  asterismsGroup: THREE.Group,
  zodiacSignsGroup: THREE.Group,
  constellationsGroup: THREE.Group
) {
  const cfg = config as unknown as Config;
  const items: ControlItem[] = [
    {
      configKey: 'showConstellations',
      label: 'Constellations',
      icon: '🌐',
      updateFn: () => updateConstellationsBoundariesVisibility(constellationsGroup),
    },
    {
      configKey: 'showAsterisms',
      label: 'Asterisms',
      icon: '☆',
      updateFn: () => updateAsterismsVisibility(zodiacGroup, asterismsGroup),
    },
    {
      configKey: 'showZodiacs',
      label: 'Zodiacs',
      icon: '⁂',
      updateFn: () => updateAsterismsVisibility(zodiacGroup, asterismsGroup),
    },
    {
      configKey: 'showZodiacSigns',
      label: 'Zodiac Signs',
      icon: '🦁',
      updateFn: (val: boolean) => updateZodiacSignsVisibility(val, zodiacSignsGroup),
    },
  ];

  const list = document.createElement('div');
  list.className = 'object-list';

  const itemButtons: Array<{ el: HTMLDivElement; key: string }> = [];
  items.forEach((item) => {
    const el = document.createElement('div');
    el.className = 'object-item';
    if (cfg[item.configKey]) el.classList.add('active');

    el.innerHTML = `
        <div class="object-icon">${item.icon}</div>
        <div class="object-label">${item.label}</div>
    `;

    el.addEventListener('click', () => {
      // Toggle config
      cfg[item.configKey] = !cfg[item.configKey];
      const isActive = cfg[item.configKey];

      // Update UI
      if (isActive) el.classList.add('active');
      else el.classList.remove('active');

      // Trigger update
      item.updateFn(isActive as boolean);
    });

    itemButtons.push({ el, key: item.configKey });
    list.appendChild(el);
  });

  // Keep Guides toggles visually synced whenever programmatic actions (Finder, Tours, Sky View) update config
  window.addEventListener('whiterabbit:display-sync', () => {
    const rec = cfg as unknown as Record<string, unknown>;
    for (const btn of itemButtons) {
      btn.el.classList.toggle('active', Boolean(rec[btn.key]));
    }
  });

  container.appendChild(list);
}

export function setupOrbitsControlsCustom(
  container: HTMLElement,
  orbitGroup: THREE.Group,
  planets: PlanetWrapper[],
  relativeOrbitGroup: THREE.Group
) {
  const cfg = config as unknown as Config;
  const items: ControlItem[] = [
    {
      configKey: 'showSunOrbits',
      label: 'Sun',
      icon: '☀️',
      updateFn: () => updateOrbitsVisibility(orbitGroup, planets, null),
    },
    {
      configKey: 'showPlanetOrbits',
      label: 'Planets',
      icon: '🪐',
      updateFn: () => updateOrbitsVisibility(orbitGroup, planets, null),
      childToggle: {
        configKey: 'showPlanetColors',
        label: 'Colors',
        updateFn: () => updateOrbitColors(orbitGroup, relativeOrbitGroup, planets),
      },
    },
    {
      configKey: 'showDwarfPlanetOrbits',
      label: 'Dwarf Planets',
      icon: '🪨',
      updateFn: () => updateOrbitsVisibility(orbitGroup, planets, null),
      childToggle: {
        configKey: 'showDwarfPlanetColors',
        label: 'Colors',
        updateFn: () => updateOrbitColors(orbitGroup, relativeOrbitGroup, planets),
      },
    },
    {
      configKey: 'showMoonOrbits',
      label: 'Moons',
      icon: '🌕',
      updateFn: () => updateOrbitsVisibility(orbitGroup, planets, null),
      childToggle: {
        configKey: 'capMoonOrbits',
        label: 'Cap',
        updateFn: () => {}, // Handled in animation loop or updateOrbitsVisibility
      },
    },
  ];

  const list = document.createElement('div');
  list.className = 'object-list';

  items.forEach((item) => {
    const el = document.createElement('div');
    el.className = 'object-item';
    if (cfg[item.configKey]) el.classList.add('active');

    // Main Content
    const leftPart = document.createElement('div');
    leftPart.style.display = 'flex';
    leftPart.style.alignItems = 'center';
    leftPart.style.flexGrow = '1';
    leftPart.innerHTML = `
        <div class="object-icon">${item.icon}</div>
        <div class="object-label">${item.label}</div>
    `;
    el.appendChild(leftPart);

    // Child Toggle (if any)
    let toggleEl: HTMLElement | null = null;

    if (item.childToggle) {
      toggleEl = document.createElement('div');
      toggleEl.className = 'object-toggle';
      if (cfg[item.childToggle.configKey]) toggleEl.classList.add('active');
      toggleEl.textContent = item.childToggle.label;

      toggleEl.style.display = cfg[item.configKey] ? 'flex' : 'none';

      toggleEl.addEventListener('click', (e) => {
        e.stopPropagation();
        if (!item.childToggle) return;
        cfg[item.childToggle.configKey] = !cfg[item.childToggle.configKey];
        const isToggleActive = cfg[item.childToggle.configKey];

        if (toggleEl) {
          if (isToggleActive) toggleEl.classList.add('active');
          else toggleEl.classList.remove('active');
        }

        if (item.childToggle.updateFn) item.childToggle.updateFn();
      });

      el.appendChild(toggleEl);
    }

    // Main Click
    leftPart.addEventListener('click', () => {
      cfg[item.configKey] = !cfg[item.configKey];
      const isActive = cfg[item.configKey];

      if (isActive) {
        el.classList.add('active');
        if (toggleEl) toggleEl.style.display = 'flex';
      } else {
        el.classList.remove('active');
        if (toggleEl) toggleEl.style.display = 'none';
      }

      item.updateFn(isActive as boolean);
    });

    list.appendChild(el);
  });

  // Orbit Trail Length Slider (5% short comet tail .. 100% full closed loop)
  const trailRow = document.createElement('div');
  trailRow.className = 'system-row';
  trailRow.style.marginTop = '8px';
  trailRow.style.paddingTop = '8px';
  trailRow.style.borderTop = '1px solid rgba(255, 255, 255, 0.08)';

  const trailLabel = document.createElement('div');
  trailLabel.className = 'system-label';
  trailLabel.textContent = 'Trail Length';
  trailRow.appendChild(trailLabel);

  const trailSliderCont = document.createElement('div');
  trailSliderCont.className = 'system-slider-container';

  const trailInput = document.createElement('input');
  trailInput.type = 'range';
  trailInput.className = 'system-slider';
  trailInput.min = '5';
  trailInput.max = '100';
  trailInput.step = '1';
  trailInput.value = Math.round(config.orbitTrailLength * 100).toString();

  const trailVal = document.createElement('span');
  trailVal.className = 'system-value';
  const formatTrail = (pct: number) => (pct >= 100 ? 'Full' : `${pct}%`);
  trailVal.textContent = formatTrail(Math.round(config.orbitTrailLength * 100));

  trailInput.addEventListener('input', (e) => {
    const pct = parseInt((e.target as HTMLInputElement).value, 10);
    setOrbitTrailLength(pct / 100);
    trailVal.textContent = formatTrail(pct);
  });

  trailSliderCont.appendChild(trailInput);
  trailSliderCont.appendChild(trailVal);
  trailRow.appendChild(trailSliderCont);
  list.appendChild(trailRow);

  container.appendChild(list);
}

export function setupMagneticFieldsControlsCustom(
  container: HTMLElement,
  magneticFieldsGroup: THREE.Group,
  planets: PlanetWrapper[],
  universeGroup: THREE.Group
) {
  const cfg = config as unknown as Config;
  const items: ControlItem[] = [
    {
      configKey: 'showSunMagneticFieldBasic',
      label: 'Sun',
      icon: '🔆',
      updateFn: () => {
        if (universeGroup) {
          const field = universeGroup.children.find((c) => c.name === 'SunMagneticFieldBasic');
          if (field) field.visible = config.showSunMagneticFieldBasic;
        }
      },
    },
    {
      configKey: 'showSunMagneticField',
      label: 'Solar Wind',
      icon: '🌬️',
      updateFn: () => {
        if (universeGroup) {
          const field = universeGroup.children.find((c) => c.name === 'MagneticField');
          if (field) field.visible = config.showSunMagneticField;
        }
      },
      childToggle: {
        configKey: 'showSunMagneticFieldBasic',
        label: 'Basic',
        updateFn: () => {
          if (universeGroup) {
            const field = universeGroup.children.find((c) => c.name === 'SunMagneticFieldBasic');
            if (field) field.visible = cfg.showSunMagneticFieldBasic;
          }
        },
      },
    },
    {
      configKey: 'showMagneticFields',
      label: 'Planets, Moons',
      icon: '🧲',
      updateFn: () =>
        updateMagneticFieldsVisibility(
          config.showMagneticFields,
          magneticFieldsGroup,
          planets,
          null
        ),
      childToggle: {
        configKey: 'capMagneticFields',
        label: 'Cap',
        updateFn: () => updateMagneticFieldScales(planets),
      },
    },
  ];

  const list = document.createElement('div');
  list.className = 'object-list';

  items.forEach((item) => {
    const el = document.createElement('div');
    el.className = 'object-item';
    if (cfg[item.configKey]) el.classList.add('active');

    // Main Content
    const leftPart = document.createElement('div');
    leftPart.style.display = 'flex';
    leftPart.style.alignItems = 'center';
    leftPart.style.flexGrow = '1';
    leftPart.innerHTML = `
        <div class="object-icon">${item.icon}</div>
        <div class="object-label">${item.label}</div>
    `;
    el.appendChild(leftPart);

    // Child Toggle (if any)
    let toggleEl: HTMLElement | null = null;

    if (item.childToggle) {
      toggleEl = document.createElement('div');
      toggleEl.className = 'object-toggle';
      if (cfg[item.childToggle.configKey]) toggleEl.classList.add('active');
      toggleEl.textContent = item.childToggle.label;

      toggleEl.style.display = cfg[item.configKey] ? 'flex' : 'none';

      toggleEl.addEventListener('click', (e) => {
        e.stopPropagation();
        if (!item.childToggle) return;
        cfg[item.childToggle.configKey] = !cfg[item.childToggle.configKey];
        const isToggleActive = cfg[item.childToggle.configKey];

        if (toggleEl) {
          if (isToggleActive) toggleEl.classList.add('active');
          else toggleEl.classList.remove('active');
        }

        if (item.childToggle.updateFn) item.childToggle.updateFn();
      });

      el.appendChild(toggleEl);
    }

    // Main Click
    leftPart.addEventListener('click', () => {
      cfg[item.configKey] = !cfg[item.configKey];
      const isActive = cfg[item.configKey];

      if (isActive) {
        el.classList.add('active');
        if (toggleEl) toggleEl.style.display = 'flex';
      } else {
        el.classList.remove('active');
        if (toggleEl) toggleEl.style.display = 'none';
      }

      item.updateFn(isActive as boolean);
    });

    list.appendChild(el);
  });
  container.appendChild(list);
}

export function setupGuidesControlsCustom(
  container: HTMLElement,
  sun: { axisLine?: THREE.Line },
  planets: PlanetWrapper[],
  habitableZone: THREE.Object3D
) {
  const cfg = config as unknown as Config;
  const emitLayerToggle = (key: string, visible: boolean) => {
    window.dispatchEvent(
      new CustomEvent('whiterabbit:layer-toggle', { detail: { key, visible } })
    );
  };
  const items: ControlItem[] = [
    {
      configKey: 'showAxes',
      label: 'Axes',
      icon: '📏',
      updateFn: (val: boolean) => updateAxesVisibility(val, sun, planets),
    },
    {
      configKey: 'showHabitableZone',
      label: 'Habitable Zone',
      icon: '🟢',
      updateFn: (val: boolean) => updateHabitableZoneVisibility(val, habitableZone),
    },
    {
      configKey: 'showPlanetNine',
      label: 'Planet Nine (Hyp.)',
      icon: '🔵',
      updateFn: (val: boolean) => updatePlanetNineVisibility(val, planets),
    },
    {
      configKey: 'showHeliosphere',
      label: 'Heliosphere (~120 AU)',
      icon: '🛡️',
      updateFn: (val: boolean) => emitLayerToggle('showHeliosphere', val),
    },
    {
      configKey: 'showOortCloud',
      label: 'Oort Cloud',
      icon: '❄️',
      updateFn: (val: boolean) => emitLayerToggle('showOortCloud', val),
    },
    {
      configKey: 'showEarthDebris',
      label: 'LEO Space Debris',
      icon: '🛰️',
      updateFn: (val: boolean) => emitLayerToggle('showEarthDebris', val),
    },
    {
      configKey: 'showNomenclature',
      label: 'Surface Labels (IAU)',
      icon: '🏷️',
      updateFn: () => clearSurfaceLabelOverrides(),
    },
    {
      configKey: 'showLatLonGrid',
      label: 'Lat/Lon Grid',
      icon: '🌐',
      updateFn: () => clearGraticuleOverrides(),
    },
    {
      configKey: 'showSpacecraftFleets',
      label: 'Spacecraft & DSN',
      icon: '🛰️',
      updateFn: (val: boolean) => emitLayerToggle('showSpacecraftFleets', val),
    },
    {
      configKey: 'showEarthConstellations',
      label: 'Earth Satellites',
      icon: '📡',
      updateFn: (val: boolean) => emitLayerToggle('showEarthConstellations', val),
    },
    {
      configKey: 'showSpacecraftTrails',
      label: 'Satellite Trails',
      icon: '🌠',
      updateFn: () => {},
    },
    {
      configKey: 'showSmallBodies',
      label: 'Asteroids & Comets',
      icon: '☄️',
      updateFn: (val: boolean) => emitLayerToggle('showSmallBodies', val),
    },
    {
      configKey: 'showExoplanets',
      label: 'Exoplanets (404)',
      icon: '🪐',
      updateFn: (val: boolean) => emitLayerToggle('showExoplanets', val),
    },
    {
      configKey: 'showExtragalactic',
      label: 'Galaxies & Superclusters',
      icon: '🌌',
      updateFn: () => {},
    },
    {
      configKey: 'showExtragalacticLabels',
      label: 'Galaxy Labels',
      icon: '🏷️',
      updateFn: () => {},
    },
  ];

  const list = document.createElement('div');
  list.className = 'object-list';

  const itemButtons: Array<{ el: HTMLDivElement; key: string }> = [];
  items.forEach((item) => {
    const el = document.createElement('div');
    el.className = 'object-item';
    if (cfg[item.configKey]) el.classList.add('active');

    el.innerHTML = `
        <div class="object-icon">${item.icon}</div>
        <div class="object-label">${item.label}</div>
    `;

    el.addEventListener('click', () => {
      // Toggle config
      cfg[item.configKey] = !cfg[item.configKey];
      const isActive = cfg[item.configKey];

      // Update UI
      if (isActive) el.classList.add('active');
      else el.classList.remove('active');

      // Trigger update
      item.updateFn(isActive as boolean);
    });

    itemButtons.push({ el, key: item.configKey });
    list.appendChild(el);
  });

  // Keep Guides toggles visually synced whenever programmatic actions (Finder, Tours, Sky View) update config
  window.addEventListener('whiterabbit:display-sync', () => {
    const rec = cfg as unknown as Record<string, unknown>;
    for (const btn of itemButtons) {
      btn.el.classList.toggle('active', Boolean(rec[btn.key]));
    }
  });

  // ALICE Cockpit & Headlamp quick toggles (lazy-loaded on first activation by Simulation)
  const cockpitEl = document.createElement('div');
  cockpitEl.className = 'object-item';
  cockpitEl.innerHTML = `<div class="object-icon">🛸</div><div class="object-label">ALICE Cockpit (K)</div>`;
  cockpitEl.onclick = () => window.dispatchEvent(new CustomEvent('whiterabbit:toggle-cockpit'));
  list.appendChild(cockpitEl);

  const lampEl = document.createElement('div');
  lampEl.className = 'object-item';
  lampEl.innerHTML = `<div class="object-icon">🔦</div><div class="object-label">Ship Headlamp (L)</div>`;
  lampEl.onclick = () => window.dispatchEvent(new CustomEvent('whiterabbit:toggle-headlamp'));
  list.appendChild(lampEl);

  window.addEventListener('whiterabbit:cockpit-changed', (ev: Event) => {
    const detail = (ev as CustomEvent<{ active?: boolean; headlamp?: boolean }>).detail;
    if (!detail) return;
    cockpitEl.classList.toggle('active', Boolean(detail.active));
    lampEl.classList.toggle('active', Boolean(detail.headlamp));
  });

  container.appendChild(list);
}

export const DISPLAY_SYNC_EVENT = 'whiterabbit:display-changed';

export function emitDisplaySyncEvent(): void {
  window.dispatchEvent(new CustomEvent(DISPLAY_SYNC_EVENT));
}

export function setupEarthControlsCustom(container: HTMLElement, planets: PlanetWrapper[]) {
  const cfg = config as unknown as Config;
  const items: ControlItem[] = [
    {
      configKey: 'earthClouds',
      label: 'Clouds',
      icon: '☁️',
      updateFn: () => updateEarthDisplay(planets),
      childToggle: {
        configKey: 'earthCloudShadows',
        label: 'Shadows',
        updateFn: () => updateEarthDisplay(planets),
      },
    },
    {
      configKey: 'earthLiveClouds',
      label: 'Live Weather',
      icon: '🛰️',
      updateFn: (val: boolean) => {
        if (val && !config.earthClouds) {
          config.earthClouds = true;
        }
        updateEarthDisplay(planets);
      },
    },
    {
      configKey: 'earthSeasons',
      label: 'Seasons',
      icon: '🍂',
      updateFn: () => updateEarthDisplay(planets),
    },
    {
      configKey: 'earthNightLights',
      label: 'Night Lights',
      icon: '✨',
      updateFn: () => updateEarthDisplay(planets),
    },
    {
      configKey: 'earthAtmosphere',
      label: 'Atmosphere',
      icon: '🔵',
      updateFn: () => updateEarthDisplay(planets),
    },
    {
      configKey: 'earthBorders',
      label: 'Nations & Borders',
      icon: '🗺️',
      updateFn: () => {},
    },
    {
      configKey: 'earthSubNations',
      label: 'States & Cities',
      icon: '🏛️',
      updateFn: () => {},
    },
    {
      configKey: 'earthDistricts',
      label: 'Districts & Towns',
      icon: '🏘️',
      updateFn: () => {},
    },
    {
      configKey: 'earthCapitalFlags',
      label: 'Capital Flags',
      icon: '🚩',
      updateFn: () => {
        if (config.earthCapitalFlags && !config.earthBorders) {
          config.earthBorders = true;
        }
      },
    },
    {
      configKey: 'earthCutaway',
      label: 'Interior Cutaway (1/8)',
      icon: '🌋',
      updateFn: () => updateEarthDisplay(planets),
    },
  ];

  const list = document.createElement('div');
  list.className = 'object-list';

  const syncCallbacks: Array<() => void> = [];

  items.forEach((item) => {
    const el = document.createElement('div');
    el.className = 'object-item';

    const leftPart = document.createElement('div');
    leftPart.style.display = 'flex';
    leftPart.style.alignItems = 'center';
    leftPart.style.flexGrow = '1';
    leftPart.innerHTML = `
        <div class="object-icon">${item.icon}</div>
        <div class="object-label">${item.label}</div>
    `;
    el.appendChild(leftPart);

    let toggleEl: HTMLElement | null = null;
    if (item.childToggle) {
      toggleEl = document.createElement('div');
      toggleEl.className = 'object-toggle';
      toggleEl.textContent = item.childToggle.label;
      toggleEl.addEventListener('click', (e) => {
        e.stopPropagation();
        if (!item.childToggle) return;
        cfg[item.childToggle.configKey] = !cfg[item.childToggle.configKey];
        item.childToggle.updateFn?.();
        emitDisplaySyncEvent();
      });
      el.appendChild(toggleEl);
    }

    const syncRow = () => {
      const isActive = Boolean(cfg[item.configKey]);
      el.classList.toggle('active', isActive);
      if (toggleEl && item.childToggle) {
        toggleEl.style.display = isActive ? 'flex' : 'none';
        toggleEl.classList.toggle('active', Boolean(cfg[item.childToggle.configKey]));
      }
    };
    syncRow();
    syncCallbacks.push(syncRow);

    leftPart.addEventListener('click', () => {
      cfg[item.configKey] = !cfg[item.configKey];
      item.updateFn(Boolean(cfg[item.configKey]));
      emitDisplaySyncEvent();
    });

    list.appendChild(el);
  });

  // 3-state Eclipse Shadow cycle row (synced with Eclipse Events detail card!)
  const eclipseEl = document.createElement('div');
  eclipseEl.className = 'object-item';
  const eclipseLeft = document.createElement('div');
  eclipseLeft.style.display = 'flex';
  eclipseLeft.style.alignItems = 'center';
  eclipseLeft.style.flexGrow = '1';
  const eclipseIcon = document.createElement('div');
  eclipseIcon.className = 'object-icon';
  const eclipseLabel = document.createElement('div');
  eclipseLabel.className = 'object-label';
  eclipseLabel.textContent = 'Eclipse Shadow';
  eclipseLeft.appendChild(eclipseIcon);
  eclipseLeft.appendChild(eclipseLabel);
  const eclipseBadge = document.createElement('div');
  eclipseBadge.className = 'object-toggle';
  eclipseBadge.style.display = 'flex';
  eclipseEl.appendChild(eclipseLeft);
  eclipseEl.appendChild(eclipseBadge);

  const syncEclipseRow = () => {
    const mode = config.eclipseShadowMode;
    eclipseEl.classList.toggle('active', mode !== 'off');
    eclipseBadge.classList.toggle('active', mode === 'highlight');
    if (mode === 'highlight') {
      eclipseIcon.textContent = '🎯';
      eclipseBadge.textContent = 'Highlight';
    } else if (mode === 'off') {
      eclipseIcon.textContent = '☀️';
      eclipseBadge.textContent = 'Off';
    } else {
      eclipseIcon.textContent = '🌑';
      eclipseBadge.textContent = 'Realistic';
    }
  };
  syncEclipseRow();
  syncCallbacks.push(syncEclipseRow);

  eclipseEl.addEventListener('click', () => {
    const order: Array<'realistic' | 'highlight' | 'off'> = ['realistic', 'highlight', 'off'];
    config.eclipseShadowMode = order[(order.indexOf(config.eclipseShadowMode) + 1) % order.length];
    emitDisplaySyncEvent();
  });

  list.appendChild(eclipseEl);
  container.appendChild(list);

  window.addEventListener(DISPLAY_SYNC_EVENT, () => {
    syncCallbacks.forEach((fn) => {
      fn();
    });
  });
}
