/**
 * @file index.ts
 * @description Interactive tooltip system with multi-mode object detection for celestial bodies, stars, and constellations.
 */
import * as THREE from 'three';
import { config } from '../../config';
import { getActiveExoplanetPickerState } from '../../features/exoplanets';
import {
  DEEP_SPACE_FOCUS_EVENT,
  getActiveDeepSpaceTarget,
  type DeepSpaceFocusTarget,
} from '../../features/extragalacticUniverse';
import { FOCUS_CHANGE_EVENT, getFocusedObject } from '../../features/focusMode';
import {
  pickAnyExtragalacticGalaxyAtScreen,
  pickBrightSkyNamedGalaxyAtScreen,
  type PickedGalaxyHit,
} from '../../features/galaxyCloseup3D';
import {
  formatCatalogDsoName,
  formatCatalogStarName,
  pickCatalogDsoAtScreen,
  pickCatalogStarAtScreen,
} from '../../features/skyPicker';
import {
  clearSelectedEarthSatellite,
  INSPECT_EARTH_SATELLITE_EVENT,
  pickVisibleEarthSatelliteAtScreen,
  type PickedEarthSatellite,
} from '../../features/earthConstellations';
import {
  INSPECT_FLEET_ENTRY_EVENT,
  pickVisibleSpacecraftAtScreen,
  type FleetObjectEntry,
} from '../../features/spacecraftFleets';
import { getUIPreferences } from '../../ui/modules/uiPreferences';
import { escapeHtml } from '../../utils/safeHtml';
import type {
  CelestialBodyData,
  DeepSkyObjectData,
  MoonData,
  ObjectHitResult,
  PlanetWrapper,
  SpacecraftTooltipData,
  StarData,
} from '../../types';
import { WINDOW_VISIBILITY_EVENT, windowManager } from '../../ui/WindowManager';
import { getCosmicSearchProvider } from '../../ui/modules/cosmicSearch';
import { distToSegmentSquared, findClosestObjectScreenSpace } from '../../utils/screenSpace';
import { formatTooltip } from './formatters';

const SCREEN_HIT_RADIUS = 10; // Pixels on screen for hit detection

/**
 * Sets up the interactive tooltip system for celestial objects
 * @param {THREE.Camera} camera - The scene camera
 * @param {Array} planets - Array of planet objects
 * @param {THREE.Mesh} sun - The sun mesh
 * @param {Object} starsRef - Reference to the starfield points object
 * @param {THREE.Group} zodiacGroup - Group containing zodiac lines
 * @param {THREE.Group} constellationsGroup - Group containing other constellation lines
 */
export function setupTooltipSystem(
  camera: THREE.Camera,
  planets: PlanetWrapper[],
  sun: THREE.Mesh,
  starsRef: { value: THREE.Group | null },
  zodiacGroup: THREE.Group,
  asterismsGroup: THREE.Group
): void {
  const tooltip = document.getElementById('tooltip');
  let currentInfoObjectName = '';
  let pinnedEarthSatActive = false;

  // Create Info Window via WindowManager
  const infoWindowObj = windowManager.createWindow('object-info', 'Object Info', {
    x: 20,
    y: 20,
    width: '300px',
    snap: { x: 'left', y: 'top' },
    resizable: {
      minWidth: 250,
      maxWidth: 500,
      minHeight: 200,
      corner: 'bottom-right',
    },
    onClose: () => {
      pinnedEarthSatActive = false;
      clearSelectedEarthSatellite();
    },
  });

  // Start hidden
  windowManager.hideWindow('object-info');

  const infoWindow = infoWindowObj?.element; // Keep reference for existing logic checking .info-window class

  // Compact "Explorer ↗" shortcut in the Object Info header so users can jump straight from
  // quick telemetry into the rich Finder entry (photos, overview, moons, surface features).
  const finderJumpBtn = document.createElement('button');
  finderJumpBtn.type = 'button';
  finderJumpBtn.className = 'wr-info-finder-btn';
  finderJumpBtn.title = 'Open in Explorer';
  finderJumpBtn.innerHTML = '<span>Explorer</span><span aria-hidden="true">↗</span>';
  finderJumpBtn.style.display = 'none';
  finderJumpBtn.addEventListener('mousedown', (e) => e.stopPropagation());
  finderJumpBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (!currentInfoObjectName) return;
    getCosmicSearchProvider()?.openObjectInExplorer(currentInfoObjectName);
  });
  if (infoWindowObj?.header && infoWindowObj.closeBtn) {
    infoWindowObj.header.insertBefore(finderJumpBtn, infoWindowObj.closeBtn);
  }

  const updateFinderJumpTarget = (objectName: string) => {
    const clean = objectName.trim();
    currentInfoObjectName = clean && clean !== 'Object Info' ? clean : '';
    finderJumpBtn.style.display = currentInfoObjectName ? 'inline-flex' : 'none';
  };

  const formatDeepSpaceCard = (
    name: string,
    kind: string,
    distMly: number,
    summary: string,
    diameterMly?: number,
    hint?: string
  ): string => {
    const distStr =
      distMly >= 1000
        ? `${(distMly / 1000).toFixed(2)} Gly`
        : distMly >= 1
          ? `${distMly.toFixed(2)} Mly`
          : distMly >= 0.01
            ? `${Math.round(distMly * 1000).toLocaleString('en-US')}k ly`
            : `${Math.round(distMly * 1_000_000).toLocaleString('en-US')} ly`;
    const diamStr =
      diameterMly && diameterMly > 0
        ? diameterMly >= 1
          ? `${diameterMly.toFixed(1)} Mly`
          : diameterMly >= 0.001
            ? `${Math.round(diameterMly * 1000).toLocaleString('en-US')} kly`
            : `${Math.max(0.1, diameterMly * 1_000_000).toFixed(diameterMly * 1_000_000 >= 10 ? 0 : 1)} ly`
        : '';
    return `
      <div class="tooltip-header" style="margin-bottom:6px;">
        <strong style="color:#7ce8ff;font-size:13.5px;">${escapeHtml(name)}</strong>
        <div style="font-size:11px;opacity:0.75;margin-top:2px;">${escapeHtml(kind)}</div>
      </div>
      <div style="display:grid;grid-template-columns:auto 1fr;gap:4px 10px;font-size:11.5px;margin-bottom:8px;">
        <span style="opacity:0.65;">Distance:</span><span>${escapeHtml(distStr)}</span>
        ${diamStr ? `<span style="opacity:0.65;">Diameter:</span><span>~${escapeHtml(diamStr)}</span>` : ''}
      </div>
      <div style="font-size:11.5px;line-height:1.45;opacity:0.88;">${escapeHtml(summary)}</div>
      ${hint ? `<div style="font-size:10.5px;opacity:0.6;margin-top:6px;color:#8de8ff;">${escapeHtml(hint)}</div>` : ''}
    `;
  };

  const setInfoWindowContent = (title: string, htmlContent: string, finderTargetName?: string) => {
    if (!infoWindowObj?.content) return;
    infoWindowObj.content.innerHTML = htmlContent;
    const titleEl = infoWindowObj.header?.querySelector('.window-title');
    if (titleEl) titleEl.textContent = title;
    updateFinderJumpTarget(finderTargetName ?? title);
  };

  const populateInfoWindowFromCurrentFocus = (forceFallback = false) => {
    if (!infoWindowObj?.content) return;
    const focused = getFocusedObject();
    if (focused) {
      let hit: ObjectHitResult | null = null;
      let title = 'Object Info';
      if (focused.type === 'sun') {
        hit = { type: 'sun', data: {} as CelestialBodyData };
        title = 'Sun';
      } else if (focused.type === 'planet') {
        const pData = focused.data as CelestialBodyData;
        hit = { type: 'planet', data: pData };
        title = pData.name || 'Planet';
      } else if (focused.type === 'moon') {
        const mData = focused.data as MoonData;
        let parentName: string | undefined;
        for (const p of planets) {
          if (p.moons?.some((m) => m.mesh === focused.mesh || m.data.name === mData.name)) {
            parentName = p.data.name;
            break;
          }
        }
        hit = { type: 'moon', data: mData, parentName };
        title = mData.name || 'Moon';
      } else if (focused.type === 'star') {
        const sData = focused.data as StarData;
        hit = { type: 'star', data: sData };
        title = sData.name || `HD ${sData.id}`;
      } else if (focused.type === 'probe') {
        const pInfo = focused.data as { name?: string; description?: string; agency?: string };
        title = pInfo.name || 'Spacecraft';
        setInfoWindowContent(
          title,
          `<div class="tooltip-container"><div class="tooltip-header">${escapeHtml(title)}</div><div class="tooltip-content">${
            pInfo.agency
              ? `<div class="tooltip-row"><span class="tooltip-label">Agency</span><span class="tooltip-value">${escapeHtml(pInfo.agency)}</span></div>`
              : ''
          }${
            pInfo.description
              ? `<div style="font-size:11.5px;line-height:1.45;opacity:0.88;margin-top:6px;">${escapeHtml(pInfo.description)}</div>`
              : ''
          }</div></div>`
        );
        return;
      }
      if (hit) {
        setInfoWindowContent(title, formatTooltip(hit));
        return;
      }
    }

    const deepTarget = getActiveDeepSpaceTarget();
    if (deepTarget) {
      setInfoWindowContent(
        deepTarget.name,
        formatDeepSpaceCard(
          deepTarget.name,
          deepTarget.kind,
          deepTarget.distMly,
          deepTarget.summary,
          deepTarget.diameterMly
        )
      );
      return;
    }

    if (forceFallback && infoWindowObj.content.innerHTML.trim() === '') {
      setInfoWindowContent(
        'Object Info',
        `<div style="padding:12px 14px;font-size:12px;opacity:0.78;line-height:1.45;">Hover or focus any celestial body to inspect its physical &amp; orbital data.</div>`
      );
    }
  };

  const formatEarthSatelliteCard = (sat: PickedEarthSatellite, includeHint = false): string => {
    const altStr = `${Math.round(sat.altitudeKm).toLocaleString()} km`;
    const velStr = `${sat.velocityKmS.toFixed(2)} km/s`;
    const periodStr =
      sat.periodMinutes >= 120
        ? `${(sat.periodMinutes / 60).toFixed(2)} h`
        : `${sat.periodMinutes.toFixed(1)} min`;
    const incStr = `${sat.inclinationDeg.toFixed(1)}°`;
    const latStr = `${Math.abs(sat.subLatDeg).toFixed(1)}° ${sat.subLatDeg >= 0 ? 'N' : 'S'}`;
    const lonStr = `${Math.abs(sat.subLonDeg).toFixed(1)}° ${sat.subLonDeg >= 0 ? 'E' : 'W'}`;
    const footprintStr = `±${Math.round(sat.footprintRadiusKm).toLocaleString()} km`;
    return `
      <div class="tooltip-container">
        <div class="tooltip-header" style="display:flex;align-items:center;gap:6px;">
          <span style="width:8px;height:8px;border-radius:50%;background:${sat.constellationColor};box-shadow:0 0 8px ${sat.constellationColor};flex-shrink:0;"></span>
          <span>${escapeHtml(sat.name)}</span>
        </div>
        <div class="tooltip-content">
          <div class="tooltip-row"><span class="tooltip-label">Country</span><span class="tooltip-value">${sat.flag} ${escapeHtml(sat.country)}</span></div>
          <div class="tooltip-row"><span class="tooltip-label">Operator</span><span class="tooltip-value">${escapeHtml(sat.operator)}</span></div>
          <div class="tooltip-row"><span class="tooltip-label">Function</span><span class="tooltip-value">${escapeHtml(sat.purpose)}</span></div>
          <div class="tooltip-row"><span class="tooltip-label">Satellite System</span><span class="tooltip-value">${escapeHtml(sat.groupLabel)}</span></div>
          ${sat.noradId > 0 ? `<div class="tooltip-row"><span class="tooltip-label">NORAD ID</span><span class="tooltip-value">#${sat.noradId}</span></div>` : ''}
          <div class="tooltip-row"><span class="tooltip-label">Altitude</span><span class="tooltip-value">${altStr}</span></div>
          <div class="tooltip-row"><span class="tooltip-label">Velocity</span><span class="tooltip-value">${velStr}</span></div>
          <div class="tooltip-row"><span class="tooltip-label">Period</span><span class="tooltip-value">${periodStr}</span></div>
          <div class="tooltip-row"><span class="tooltip-label">Inclination</span><span class="tooltip-value">${incStr}</span></div>
          <div class="tooltip-row"><span class="tooltip-label">Sub-Satellite</span><span class="tooltip-value">${latStr}, ${lonStr}</span></div>
          <div class="tooltip-row"><span class="tooltip-label">Horizon Footprint</span><span class="tooltip-value">${footprintStr}</span></div>
          ${includeHint ? `<div style="font-size:10.5px;opacity:0.65;margin-top:6px;color:#8de8ff;">Click for Quick Info &amp; Full Orbit</div>` : ''}
        </div>
      </div>
    `;
  };

  window.addEventListener(INSPECT_EARTH_SATELLITE_EVENT, (ev: Event) => {
    const sat = (ev as CustomEvent<{ satellite?: PickedEarthSatellite }>).detail?.satellite;
    if (!sat || !infoWindowObj?.content) return;
    pinnedEarthSatActive = true;
    setInfoWindowContent(sat.name, formatEarthSatelliteCard(sat, false), sat.name);
    windowManager.showWindow('object-info');
  });

  window.addEventListener(INSPECT_FLEET_ENTRY_EVENT, (ev: Event) => {
    const fe = (ev as CustomEvent<{ entry?: FleetObjectEntry }>).detail?.entry;
    if (!fe || !infoWindowObj?.content) return;
    pinnedEarthSatActive = false;
    clearSelectedEarthSatellite();
    const winState = windowManager.getWindow('object-info');
    if (winState && winState.element.style.display !== 'none') {
      const scData: SpacecraftTooltipData = {
        id: fe.id,
        name: fe.name,
        category: fe.category,
        parentBody: fe.parentBody,
        agency: fe.agency,
        country: fe.country,
        summary: fe.summary,
        realSizeMeters: fe.realSizeMeters,
        surface: fe.surface,
      };
      setInfoWindowContent(fe.name, formatTooltip({ type: 'spacecraft', data: scData }), fe.name);
    }
  });

  window.addEventListener(DEEP_SPACE_FOCUS_EVENT, (ev: Event) => {
    const target = (ev as CustomEvent<{ target?: DeepSpaceFocusTarget | null }>).detail?.target;
    if (!target || !infoWindowObj?.content) return;
    pinnedEarthSatActive = false;
    clearSelectedEarthSatellite();
    setInfoWindowContent(
      target.name,
      formatDeepSpaceCard(
        target.name,
        target.kind,
        target.distMly,
        target.summary,
        target.diameterMly
      )
    );
  });

  window.addEventListener(FOCUS_CHANGE_EVENT, () => {
    populateInfoWindowFromCurrentFocus(false);
  });

  window.addEventListener(WINDOW_VISIBILITY_EVENT, (ev: Event) => {
    const detail = (ev as CustomEvent<{ id?: string; visible?: boolean }>).detail;
    if (detail?.id === 'object-info' && detail.visible && !pinnedEarthSatActive) {
      populateInfoWindowFromCurrentFocus(true);
    }
  });

  const raycaster = new THREE.Raycaster();
  const mouse = new THREE.Vector2();
  const tmpHoverPos = new THREE.Vector3();
  const tmpHoverProj = new THREE.Vector3();
  let lastGalaxyPickMs = 0;
  let lastGalaxyHit: PickedGalaxyHit | null = null;
  let isPointerDragging = false;

  // Subtle Hover Reticle (#wr-hover-reticle): instant visual cue for EVERY clickable sky/space object
  // so users never have to guess which stars, nebulae, clusters, or galaxies can be selected.
  const hoverReticle = document.createElement('div');
  hoverReticle.id = 'wr-hover-reticle';
  hoverReticle.className = 'wr-hover-reticle';
  hoverReticle.innerHTML = `
    <span class="wr-hover-corner tl"></span>
    <span class="wr-hover-corner tr"></span>
    <span class="wr-hover-corner bl"></span>
    <span class="wr-hover-corner br"></span>
    <span class="wr-hover-tag"></span>
  `;
  document.body.appendChild(hoverReticle);
  const hoverReticleTag = hoverReticle.querySelector<HTMLSpanElement>('.wr-hover-tag')!;

  const hideHoverReticle = () => {
    if (hoverReticle.classList.contains('visible')) {
      hoverReticle.classList.remove('visible');
    }
  };

  const showHoverReticle = (sx: number, sy: number, label: string, boxSize: number, showTag: boolean) => {
    if (
      isPointerDragging ||
      !getUIPreferences().showSelectionReticle ||
      document.body.classList.contains('cinema-mode') ||
      document.body.classList.contains('is-mobile')
    ) {
      hideHoverReticle();
      return;
    }
    const size = Math.round(Math.max(26, Math.min(54, boxSize)));
    hoverReticle.style.width = `${size}px`;
    hoverReticle.style.height = `${size}px`;
    hoverReticle.style.transform = `translate3d(${Math.round(sx - size / 2)}px, ${Math.round(sy - size / 2)}px, 0)`;
    if (showTag && label) {
      if (hoverReticleTag.textContent !== label) hoverReticleTag.textContent = label;
      hoverReticleTag.style.display = 'block';
    } else {
      hoverReticleTag.style.display = 'none';
    }
    hoverReticle.classList.add('visible');
  };

  window.addEventListener('mousedown', () => {
    isPointerDragging = true;
    hideHoverReticle();
  });
  window.addEventListener('mouseup', () => {
    isPointerDragging = false;
  });
  window.addEventListener('wheel', () => {
    hideHoverReticle();
  }, { passive: true });
  document.addEventListener('mouseleave', () => {
    hideHoverReticle();
  });

  window.addEventListener('mousemove', (event) => {
    // Calculate mouse position in normalized device coordinates
    // (-1 to +1) for both components
    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

    const mouseX = event.clientX;
    const mouseY = event.clientY;

    // Block tooltips if hovering over the GUI, Info Window, or Mini-Orrery radar
    const target = event.target as HTMLElement;
    if (
      target &&
      (target.closest('.lil-gui') ||
        target.closest('.mini-orrery-container') ||
        target.closest('.menu-dock') ||
        target.closest('.wr-context-bar') ||
        target.closest('.wr-quickbar') ||
        (target.closest('.ui-window') && config.objectInfoMode === 'window'))
    ) {
      if (tooltip) {
        tooltip.style.display = 'none';
      }
      hideHoverReticle();
      document.body.style.cursor = 'default';
      return;
    }

    if (!tooltip) return;

    // Check Mode
    if (config.objectInfoMode === 'off') {
      tooltip.style.display = 'none';
      if (infoWindow) infoWindow.style.display = 'none';
      hideHoverReticle();
      document.body.style.cursor = 'default';
      return;
    }

    let closestObject: ObjectHitResult | null = null;
    let hoverAnchorX: number | null = null;
    let hoverAnchorY: number | null = null;
    let hoverBoxPx = 30;
    let hoverLabel = '';
    let hoverSuppressReticle = false;

    raycaster.setFromCamera(mouse, camera);

    // 0. Active 3D Exoplanet System (host star & orbiting exoplanets)
    const exoState = getActiveExoplanetPickerState();
    if (exoState) {
      const exoMeshes: THREE.Object3D[] = [exoState.hostMesh, ...exoState.planets.map((p) => p.mesh)];
      exoMeshes.forEach((m) => {
        m.updateWorldMatrix(true, false);
      });
      const exoHits = raycaster.intersectObjects(exoMeshes, false);
      const resolveExoHit = (obj: THREE.Object3D): ObjectHitResult | null => {
        if (obj === exoState.hostMesh) {
          return {
            type: 'star',
            data: {
              name: `${exoState.system.host} (${exoState.system.planets.length} exoplanets)`,
              dist: exoState.system.distPc,
              mag: exoState.system.vmag ?? undefined,
            } as StarData,
          };
        }
        const pl = exoState.planets.find((p) => p.mesh === obj);
        if (pl) {
          return {
            type: 'planet',
            data: {
              name: pl.rec.name,
              type: 'Exoplanet',
              radius: pl.rec.radiusEarth ?? 1,
              period: pl.rec.periodDays,
              details: {
                temp: pl.rec.eqTempK ? `${Math.round(pl.rec.eqTempK)} K` : undefined,
              },
            } as CelestialBodyData,
          };
        }
        return null;
      };

      if (exoHits.length > 0) {
        closestObject = resolveExoHit(exoHits[0].object);
      }
      if (!closestObject) {
        let minExoDist = 20;
        const proj = new THREE.Vector3();
        for (const m of exoMeshes) {
          m.getWorldPosition(proj);
          proj.project(camera);
          if (proj.z > 1 || proj.z < -1) continue;
          const sx = (proj.x * 0.5 + 0.5) * window.innerWidth;
          const sy = (-(proj.y * 0.5) + 0.5) * window.innerHeight;
          const d = Math.hypot(mouseX - sx, mouseY - sy);
          if (d < minExoDist) {
            minExoDist = d;
            closestObject = resolveExoHit(m);
          }
        }
      }
    }

    // 0b. Active Orbital Spacecraft & Surface Fleet Objects (ISS, Hubble, Tiangong, LRO, MRO, DSN, Launchpads)
    if (!closestObject) {
      const fe = pickVisibleSpacecraftAtScreen(mouseX, mouseY, camera);
      if (fe) {
        const scData: SpacecraftTooltipData = {
          id: fe.id,
          name: fe.name,
          category: fe.category,
          parentBody: fe.parentBody,
          agency: fe.agency,
          country: fe.country,
          summary: fe.summary,
          realSizeMeters: fe.realSizeMeters,
          surface: fe.surface,
        };
        closestObject = {
          type: 'spacecraft',
          data: scData,
        };
      }
    }

    // 0c. 260 Live Earth Satellite Constellations (GPS, Galileo, GLONASS, GEO, Space Stations)
    let hoveredEarthSat: PickedEarthSatellite | null = null;
    if (!closestObject) {
      hoveredEarthSat = pickVisibleEarthSatelliteAtScreen(mouseX, mouseY, camera, 14);
      if (hoveredEarthSat) {
        hoverAnchorX = hoveredEarthSat.screenX;
        hoverAnchorY = hoveredEarthSat.screenY;
        hoverBoxPx = 22;
        hoverLabel = `${hoveredEarthSat.flag} ${hoveredEarthSat.name} · ${hoveredEarthSat.purpose}`;
      }
    }

    // 1. Check Planets, Sun, and Moons using Raycaster (3D, non-recursive on visible body spheres only
    // so invisible overlays like Jupiter's 65-radii magnetic field lines never intercept hover tooltips)
    const isEffectivelyVisible = (obj: THREE.Object3D): boolean => {
      for (let curr: THREE.Object3D | null = obj; curr; curr = curr.parent) {
        if (!curr.visible) return false;
      }
      return true;
    };
    const interactableObjects: THREE.Object3D[] = [];
    if (!closestObject) {
      if (isEffectivelyVisible(sun)) {
        interactableObjects.push(sun);
      }
      planets.forEach((p) => {
        if (isEffectivelyVisible(p.mesh)) {
          interactableObjects.push(p.mesh);
        }
        if (p.moons) {
          for (const m of p.moons) {
            if (isEffectivelyVisible(m.mesh)) {
              interactableObjects.push(m.mesh);
            }
          }
        }
      });

      const intersects = raycaster.intersectObjects(interactableObjects, false);

      if (intersects.length > 0) {
        // Found a 3D object (Planet/Sun/Moon)
        const hit = intersects[0];
        const objectData = getObjectData(hit.object, planets, sun);
        if (objectData) {
          closestObject = objectData;
          // Suppress hover reticle when body fills a large portion of the viewport (close orbit inspection)
          hit.object.getWorldPosition(tmpHoverPos);
          const bodyDist = camera.position.distanceTo(tmpHoverPos);
          const bodyData = objectData.data as Partial<CelestialBodyData>;
          const bodyRadius =
            objectData.type === 'sun'
              ? 4.65 * config.sunScale
              : (bodyData.radius || 1) * config.planetScale;
          const fovRad =
            camera instanceof THREE.PerspectiveCamera
              ? THREE.MathUtils.degToRad(camera.fov)
              : Math.PI / 4;
          const apparentFrac =
            bodyDist > 1e-6 ? (bodyRadius / bodyDist) / Math.tan(fovRad * 0.5) : 1;
          if (apparentFrac > 0.16) {
            hoverSuppressReticle = true;
          } else {
            tmpHoverProj.copy(tmpHoverPos).project(camera);
            if (tmpHoverProj.z >= -1 && tmpHoverProj.z <= 1) {
              hoverAnchorX = (tmpHoverProj.x * 0.5 + 0.5) * window.innerWidth;
              hoverAnchorY = (-tmpHoverProj.y * 0.5 + 0.5) * window.innerHeight;
              hoverBoxPx = Math.max(30, apparentFrac * window.innerHeight * 1.2);
            }
          }
        }
      }
    }

    // 1.5 Screen Space Fallback for Planets/Moons (Generous Hit)
    if (!closestObject) {
      const fallbackObject = findClosestObjectScreenSpace(
        mouseX,
        mouseY,
        camera,
        planets,
        sun
      ) as ObjectHitResult | null;
      if (fallbackObject) {
        closestObject = fallbackObject;
        let matchedMesh: THREE.Object3D | null = null;
        if (fallbackObject.type === 'sun') matchedMesh = sun;
        else if (fallbackObject.type === 'planet') {
          matchedMesh = planets.find((p) => p.data === fallbackObject.data)?.mesh ?? null;
        } else if (fallbackObject.type === 'moon') {
          for (const p of planets) {
            const m = p.moons?.find((mn) => mn.data === fallbackObject.data);
            if (m) {
              matchedMesh = m.mesh;
              break;
            }
          }
        }
        if (matchedMesh) {
          matchedMesh.getWorldPosition(tmpHoverPos);
          tmpHoverProj.copy(tmpHoverPos).project(camera);
          if (tmpHoverProj.z >= -1 && tmpHoverProj.z <= 1) {
            hoverAnchorX = (tmpHoverProj.x * 0.5 + 0.5) * window.innerWidth;
            hoverAnchorY = (-tmpHoverProj.y * 0.5 + 0.5) * window.innerHeight;
          }
        }
      }
    }

    // 1.6 Check Curated 3D Galactic DSOs + Extragalactic Landmarks + 3D Survey Galaxies
    let hoveredExtragalactic: PickedGalaxyHit | null = null;
    if (!closestObject) {
      const nowMs = performance.now();
      if (nowMs - lastGalaxyPickMs >= 28) {
        lastGalaxyPickMs = nowMs;
        lastGalaxyHit = pickAnyExtragalacticGalaxyAtScreen(mouseX, mouseY, camera, 22);
      }
      hoveredExtragalactic = lastGalaxyHit;
      if (hoveredExtragalactic) {
        hoverAnchorX = hoveredExtragalactic.screenX ?? mouseX;
        hoverAnchorY = hoveredExtragalactic.screenY ?? mouseY;
        hoverBoxPx = hoveredExtragalactic.kind === 'galacticDso' || hoveredExtragalactic.kind === 'landmark' ? 36 : 30;
        hoverLabel = hoveredExtragalactic.name;
      }
    }

    // 1.7 Check ALL 114 Messier / Catalog Deep-Sky Objects (both with markers on AND on Milky Way sky backdrop)
    if (!closestObject && !hoveredExtragalactic) {
      const dsoHit = pickCatalogDsoAtScreen(mouseX, mouseY, camera, starsRef, undefined, 22);
      if (dsoHit) {
        closestObject = { data: dsoHit.dso, type: 'dso' } as ObjectHitResult;
        hoverAnchorX = dsoHit.screenX;
        hoverAnchorY = dsoHit.screenY;
        hoverBoxPx = 34;
        hoverLabel = formatCatalogDsoName(dsoHit.dso);
      }
    }

    // 2. Check ALL Visible Catalog Stars (~9,000+ HYG/Gaia Octree)
    if (!closestObject && !hoveredExtragalactic) {
      const starHit = pickCatalogStarAtScreen(mouseX, mouseY, camera, starsRef, undefined, 16);
      if (starHit) {
        closestObject = { data: starHit.star, type: 'star' } as ObjectHitResult;
        hoverAnchorX = starHit.screenX;
        hoverAnchorY = starHit.screenY;
        hoverBoxPx = 28;
        const ly = starHit.star.distance ? starHit.star.distance * 3.261563777 : 0;
        const distPart =
          ly > 0
            ? ` · ${ly.toLocaleString('en-US', { maximumFractionDigits: ly < 20 ? 1 : 0 })} ly`
            : '';
        hoverLabel = `${formatCatalogStarName(starHit.star)}${distPart}`;
      }
    }

    // 2.5 Bright Named NGC/IC Galaxies on Solar System Sky Backdrop (mag <= 10.5)
    if (!closestObject && !hoveredExtragalactic) {
      const brightSkyGal = pickBrightSkyNamedGalaxyAtScreen(mouseX, mouseY, camera, 18);
      if (brightSkyGal) {
        hoveredExtragalactic = brightSkyGal;
        hoverAnchorX = brightSkyGal.screenX ?? mouseX;
        hoverAnchorY = brightSkyGal.screenY ?? mouseY;
        hoverBoxPx = 32;
        hoverLabel = brightSkyGal.name;
      }
    }

    // 3. Check Constellations (Screen Space) - Only if no planet or star hit
    if (!closestObject) {
      const groupsToCheck = [];
      if (zodiacGroup?.visible) groupsToCheck.push(zodiacGroup);
      if (asterismsGroup?.visible) groupsToCheck.push(asterismsGroup);

      let minLineDist = SCREEN_HIT_RADIUS;

      const p1 = new THREE.Vector3();
      const p2 = new THREE.Vector3();
      const checkSegment = (lineObj: THREE.Object3D) => {
        p1.applyMatrix4(lineObj.matrixWorld);
        p2.applyMatrix4(lineObj.matrixWorld);

        const s1 = p1.project(camera);
        const s2 = p2.project(camera);
        if (s1.z < -1 || s1.z > 1 || s2.z < -1 || s2.z > 1) return;

        const x1 = (s1.x * 0.5 + 0.5) * window.innerWidth;
        const y1 = (-(s1.y * 0.5) + 0.5) * window.innerHeight;
        const x2 = (s2.x * 0.5 + 0.5) * window.innerWidth;
        const y2 = (-(s2.y * 0.5) + 0.5) * window.innerHeight;

        const dist = distToSegmentSquared(mouseX, mouseY, x1, y1, x2, y2);
        if (dist < minLineDist * minLineDist) {
          minLineDist = Math.sqrt(dist);
          closestObject = { type: 'asterism', data: lineObj.userData } as ObjectHitResult;
        }
      };

      groupsToCheck.forEach((group) => {
        group.children.forEach((line) => {
          const segs = line.userData?.segments as Float32Array | undefined;
          if (segs && segs.length >= 6) {
            for (let i = 0; i < segs.length; i += 6) {
              p1.set(segs[i], segs[i + 1], segs[i + 2]);
              p2.set(segs[i + 3], segs[i + 4], segs[i + 5]);
              checkSegment(line);
            }
            return;
          }
          if (!(line instanceof THREE.Line)) return;
          const positions = (line as THREE.Line).geometry.attributes.position;
          for (let i = 0; i < positions.count - 1; i++) {
            p1.fromBufferAttribute(positions, i);
            p2.fromBufferAttribute(positions, i + 1);
            checkSegment(line);
          }
        });
      });
    }

    // Display based on mode
    if (hoveredEarthSat && !closestObject) {
      document.body.style.cursor = 'pointer';
      if (hoverAnchorX !== null && hoverAnchorY !== null) {
        showHoverReticle(hoverAnchorX, hoverAnchorY, hoverLabel || hoveredEarthSat.name, hoverBoxPx, false);
      }
      const satHtml = formatEarthSatelliteCard(hoveredEarthSat, true);
      const winState = windowManager.getWindow('object-info');
      const isInfoWindowOpen = Boolean(winState && winState.element.style.display !== 'none');
      if (config.objectInfoMode === 'tooltip' || !isInfoWindowOpen || pinnedEarthSatActive) {
        tooltip.innerHTML = satHtml;
        tooltip.style.display = 'block';
        const tooltipWidth = tooltip.offsetWidth;
        const tooltipHeight = tooltip.offsetHeight;
        const margin = 15;
        let left = mouseX + margin;
        let top = mouseY + margin;
        if (left + tooltipWidth > window.innerWidth) left = mouseX - tooltipWidth - margin;
        if (top + tooltipHeight > window.innerHeight) top = mouseY - tooltipHeight - margin;
        tooltip.style.left = `${Math.max(margin, left)}px`;
        tooltip.style.top = `${Math.max(margin, top)}px`;
      } else {
        tooltip.style.display = 'none';
        setInfoWindowContent(hoveredEarthSat.name, formatEarthSatelliteCard(hoveredEarthSat, true), '');
      }
      return;
    }

    if (hoveredExtragalactic && !closestObject) {
      document.body.style.cursor = 'pointer';
      const activeDeep = getActiveDeepSpaceTarget();
      const sameAsSelected = Boolean(activeDeep && activeDeep.name === hoveredExtragalactic.name);
      if (!sameAsSelected && hoverAnchorX !== null && hoverAnchorY !== null) {
        showHoverReticle(
          hoverAnchorX,
          hoverAnchorY,
          hoverLabel || hoveredExtragalactic.name,
          hoverBoxPx,
          config.objectInfoMode !== 'tooltip'
        );
      } else {
        hideHoverReticle();
      }
      const content = formatDeepSpaceCard(
        hoveredExtragalactic.name,
        hoveredExtragalactic.typeLabel,
        hoveredExtragalactic.distMly,
        hoveredExtragalactic.summary,
        hoveredExtragalactic.diameterMly,
        'Click to select · Double-click to fly there'
      );
      if (config.objectInfoMode === 'tooltip') {
        tooltip.innerHTML = content;
        tooltip.style.display = 'block';
        if (infoWindow) infoWindow.style.display = 'none';
        const tooltipWidth = tooltip.offsetWidth;
        const tooltipHeight = tooltip.offsetHeight;
        const margin = 15;
        let left = mouseX + margin;
        let top = mouseY + margin;
        if (left + tooltipWidth > window.innerWidth) left = mouseX - tooltipWidth - margin;
        if (top + tooltipHeight > window.innerHeight) top = mouseY - tooltipHeight - margin;
        tooltip.style.left = `${Math.max(margin, left)}px`;
        tooltip.style.top = `${Math.max(margin, top)}px`;
      } else if (config.objectInfoMode === 'window') {
        tooltip.style.display = 'none';
        const winState = windowManager.getWindow('object-info');
        if (
          winState &&
          winState.element.style.display !== 'none' &&
          !pinnedEarthSatActive &&
          infoWindowObj?.content
        ) {
          setInfoWindowContent(hoveredExtragalactic.name, content);
        }
      }
      return;
    }

    if (closestObject) {
      document.body.style.cursor = 'pointer';
      const content = formatTooltip(closestObject);
      const winState = windowManager.getWindow('object-info');
      const isInfoWindowOpen = Boolean(winState && winState.element.style.display !== 'none');
      // Always show a floating hover tooltip for spacecraft/spaceport/DSN markers when the Object Info
      // window is closed so users immediately see what an unfamiliar surface ring or orbiter icon is.
      const useFloatingTooltip =
        config.objectInfoMode === 'tooltip' ||
        (config.objectInfoMode === 'window' && !isInfoWindowOpen && closestObject.type === 'spacecraft');

      // Show subtle hover reticle + compact name pill on every selectable target (skip constellation lines,
      // huge close-up planets, or objects that already carry the active Selection Reticle)
      if (!hoverSuppressReticle && closestObject.type !== 'asterism' && hoverAnchorX !== null && hoverAnchorY !== null) {
        if (!hoverLabel) {
          if (closestObject.type === 'sun') hoverLabel = 'Sun';
          else if (closestObject.type === 'planet' || closestObject.type === 'moon') {
            hoverLabel = (closestObject.data as CelestialBodyData | MoonData).name;
          } else if (closestObject.type === 'star') {
            hoverLabel = formatCatalogStarName(closestObject.data as StarData);
          } else if (closestObject.type === 'dso') {
            hoverLabel = formatCatalogDsoName(closestObject.data as DeepSkyObjectData);
          } else if (closestObject.type === 'spacecraft') {
            hoverLabel = (closestObject.data as SpacecraftTooltipData).name;
          }
        }
        const focused = getFocusedObject();
        const activeDeep = getActiveDeepSpaceTarget();
        const focusedName =
          focused?.data && 'name' in focused.data && typeof focused.data.name === 'string'
            ? focused.data.name
            : '';
        const baseHoverName = hoverLabel.split(' · ')[0];
        const sameAsSelected =
          (focusedName && focusedName === baseHoverName) ||
          (activeDeep && activeDeep.name === baseHoverName);
        if (!sameAsSelected) {
          showHoverReticle(hoverAnchorX, hoverAnchorY, hoverLabel, hoverBoxPx, !useFloatingTooltip);
        } else {
          hideHoverReticle();
        }
      } else {
        hideHoverReticle();
      }

      if (useFloatingTooltip) {
        tooltip.innerHTML = content;
        tooltip.style.display = 'block';
        if (config.objectInfoMode === 'tooltip' && infoWindow) infoWindow.style.display = 'none';

        // Smart positioning to keep tooltip on screen
        const tooltipWidth = tooltip.offsetWidth;
        const tooltipHeight = tooltip.offsetHeight;
        const margin = 15;

        let left = mouseX + margin;
        let top = mouseY + margin;

        // Check right edge
        if (left + tooltipWidth > window.innerWidth) {
          left = mouseX - tooltipWidth - margin;
        }

        // Check bottom edge
        if (top + tooltipHeight > window.innerHeight) {
          top = mouseY - tooltipHeight - margin;
        }

        // Ensure it doesn't go off top/left
        if (left < 0) left = margin;
        if (top < 0) top = margin;

        tooltip.style.left = `${left}px`;
        tooltip.style.top = `${top}px`;
      } else if (config.objectInfoMode === 'window') {
        tooltip.style.display = 'none';

        // Only update if window is open (Inspector mode) and not pinned to a clicked Earth satellite
        if (isInfoWindowOpen && !pinnedEarthSatActive) {
          // Window is open, we can update it.
          if (infoWindowObj?.content) {
            infoWindowObj.content.innerHTML = content;
          }
        } else {
          // Window is closed or showing a clicked Earth satellite. Do not overwrite.
          return;
        }

        // Update Title
        let title = 'Object Info';
        if (closestObject.type === 'planet' || closestObject.type === 'moon') {
          title = (closestObject.data as CelestialBodyData | MoonData).name;
        } else if (closestObject.type === 'sun') {
          title = 'Sun';
        } else if (closestObject.type === 'star') {
          const sData = closestObject.data as StarData;
          title = sData.name || `HD ${sData.id}`;
        } else if (closestObject.type === 'dso') {
          const dData = closestObject.data as DeepSkyObjectData;
          title = dData.name && dData.name !== dData.id ? `${dData.id} — ${dData.name}` : dData.id;
        } else if (closestObject.type === 'asterism') {
          title = (closestObject.data as { id: string }).id;
        } else if (closestObject.type === 'spacecraft') {
          title = (closestObject.data as SpacecraftTooltipData).name;
        }

        if (infoWindowObj?.header) {
          const titleEl = infoWindowObj.header.querySelector('.window-title');
          if (titleEl) titleEl.textContent = title;
        }
        const finderName =
          closestObject.type === 'dso'
            ? (closestObject.data as DeepSkyObjectData).id
            : title;
        updateFinderJumpTarget(finderName);
      }
    } else {
      tooltip.style.display = 'none';
      hideHoverReticle();
      document.body.style.cursor = 'default';
    }
  });
}

/**
 * Helper to map mesh back to data object
 */
function getObjectData(
  mesh: THREE.Object3D,
  planets: PlanetWrapper[],
  sun: THREE.Mesh
): ObjectHitResult | null {
  if (mesh.userData && mesh.userData.type === 'asterism') {
    return { type: 'asterism', data: mesh.userData };
  }

  // Walk up parent chain so nested meshes (e.g. S2 3D tile meshes under parentMesh) resolve cleanly
  let curr: THREE.Object3D | null = mesh;
  while (curr) {
    if (curr === sun) {
      return { type: 'sun', data: {} as CelestialBodyData };
    }
    for (const p of planets) {
      if (p.mesh === curr) {
        return { type: 'planet', data: p.data, parentName: undefined };
      }
      if (p.moons) {
        for (const m of p.moons) {
          if (m.mesh === curr) {
            return { type: 'moon', data: m.data, parentName: p.data.name };
          }
        }
      }
    }
    curr = curr.parent;
  }
  return null;
}
