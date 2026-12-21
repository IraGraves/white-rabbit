/**
 * @file index.ts
 * @description Interactive tooltip system with multi-mode object detection for celestial bodies, stars, and constellations.
 */
import * as THREE from 'three';
import { config, PARSEC_TO_SCENE } from '../../config';
import { DSO_SHELL_RADIUS } from '../../core/deepSky';
import { getActiveExoplanetPickerState } from '../../features/exoplanets';
import {
  DEEP_SPACE_FOCUS_EVENT,
  getActiveDeepSpaceTarget,
  type DeepSpaceFocusTarget,
} from '../../features/extragalacticUniverse';
import { FOCUS_CHANGE_EVENT, getFocusedObject } from '../../features/focusMode';
import {
  pickAnyExtragalacticGalaxyAtScreen,
  type PickedGalaxyHit,
} from '../../features/galaxyCloseup3D';
import { pickVisibleSpacecraftAtScreen } from '../../features/spacecraftFleets';
import { escapeHtml } from '../../utils/safeHtml';
import type {
  CelestialBodyData,
  DeepSkyObjectData,
  MoonData,
  ObjectHitResult,
  OctreePoint,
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
      // Optional: Update config or dock state if needed
    },
  });

  // Start hidden
  windowManager.hideWindow('object-info');

  const infoWindow = infoWindowObj?.element; // Keep reference for existing logic checking .info-window class
  let currentInfoObjectName = '';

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

  window.addEventListener(DEEP_SPACE_FOCUS_EVENT, (ev: Event) => {
    const target = (ev as CustomEvent<{ target?: DeepSpaceFocusTarget | null }>).detail?.target;
    if (!target || !infoWindowObj?.content) return;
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
    if (detail?.id === 'object-info' && detail.visible) {
      populateInfoWindowFromCurrentFocus(true);
    }
  });

  const raycaster = new THREE.Raycaster();
  const mouse = new THREE.Vector2();
  let lastGalaxyPickMs = 0;
  let lastGalaxyHit: PickedGalaxyHit | null = null;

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
        (target.closest('.ui-window') && config.objectInfoMode === 'window'))
    ) {
      if (tooltip) {
        tooltip.style.display = 'none';
      }
      document.body.style.cursor = 'default';
      return;
    }

    if (!tooltip) return;

    // Check Mode
    if (config.objectInfoMode === 'off') {
      tooltip.style.display = 'none';
      if (infoWindow) infoWindow.style.display = 'none';
      document.body.style.cursor = 'default';
      return;
    }

    let closestObject: ObjectHitResult | null = null;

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
      }
    }

    // 1.5 Check ALL Extragalactic Galaxies (24 Hero Landmarks + 6.5k Named + 594k Real Surveys + Procedural)
    let hoveredExtragalactic: PickedGalaxyHit | null = null;
    if (!closestObject) {
      const nowMs = performance.now();
      if (nowMs - lastGalaxyPickMs >= 32) {
        lastGalaxyPickMs = nowMs;
        lastGalaxyHit = pickAnyExtragalacticGalaxyAtScreen(mouseX, mouseY, camera, 20);
      }
      hoveredExtragalactic = lastGalaxyHit;
    }

    if (!closestObject && !hoveredExtragalactic && starsRef.value?.userData?.deepSkyGroup) {
      const dsoGroup = starsRef.value.userData.deepSkyGroup as THREE.Group;
      const dsoList = dsoGroup.userData?.dsoData as DeepSkyObjectData[] | undefined;
      if (dsoGroup.visible && dsoList && dsoList.length > 0) {
        let minDsoDist = SCREEN_HIT_RADIUS + 4;
        const dsoPos = new THREE.Vector3();
        for (let i = 0; i < dsoList.length; i++) {
          const d = dsoList[i];
          dsoPos.set(
            (d.dirX ?? 0) * DSO_SHELL_RADIUS,
            (d.dirY ?? 0) * DSO_SHELL_RADIUS,
            (d.dirZ ?? 0) * DSO_SHELL_RADIUS
          );
          dsoPos.applyMatrix4(dsoGroup.matrixWorld);
          const projected = dsoPos.project(camera);
          if (projected.z > 1 || projected.z < -1) continue;
          const sx = (projected.x * 0.5 + 0.5) * window.innerWidth;
          const sy = (-(projected.y * 0.5) + 0.5) * window.innerHeight;
          const dist = Math.hypot(mouseX - sx, mouseY - sy);
          if (dist < minDsoDist) {
            minDsoDist = dist;
            closestObject = { data: d, type: 'dso' } as ObjectHitResult;
          }
        }
      }
    }

    // 2. Check Stars (only if no 3D object, extragalactic landmark, or DSO found)
    if (!closestObject && !hoveredExtragalactic) {
      const starsGroup = starsRef.value;
      if (starsGroup) {
        const manager = starsGroup.userData.manager;

        const STAR_HIT_RADIUS = 15;
        let minScreenDist = STAR_HIT_RADIUS;

        const candidates: OctreePoint[] = [];

        if (manager) {
          const octrees = manager.getOctrees();
          if (octrees.length > 0) {
            raycaster.setFromCamera(mouse, camera);

            // Transform ray to local octree space
            const inverseMatrix = new THREE.Matrix4().copy(starsGroup.matrixWorld).invert();
            const localOrigin = raycaster.ray.origin.clone().applyMatrix4(inverseMatrix);
            const normalMatrix = new THREE.Matrix3().getNormalMatrix(inverseMatrix);
            const localDirection = raycaster.ray.direction
              .clone()
              .applyMatrix3(normalMatrix)
              .normalize();
            const localRay = new THREE.Ray(localOrigin, localDirection);

            // Use very large threshold - we'll filter by screen space anyway
            // 50000 scene units ensures we catch distant stars
            for (const octree of octrees) {
              const results = octree.queryRay(localRay, 50000);
              for (let r = 0; r < results.length; r++) {
                candidates.push(results[r]);
              }
            }
          }
        }

        // Screen-space filtering of candidates
        for (const candidate of candidates) {
          const star = candidate.data;
          if (!star) continue;

          // Visibility check
          if (star.mag !== undefined && config.magnitudeLimit !== undefined) {
            if (star.mag > config.magnitudeLimit) continue;
          }

          // Get position - either from octree or calculate
          let starPos: THREE.Vector3;
          if (candidate.position) {
            starPos = candidate.position.clone();
          } else {
            starPos = new THREE.Vector3(
              (star.x ?? 0) * PARSEC_TO_SCENE,
              (star.z ?? 0) * PARSEC_TO_SCENE,
              -(star.y ?? 0) * PARSEC_TO_SCENE
            );
          }

          // Transform to world space and project
          starPos.applyMatrix4(starsGroup.matrixWorld);
          const projected = starPos.clone().project(camera);

          // Skip stars behind camera
          if (projected.z > 1 || projected.z < -1) continue;

          // Screen-space distance check
          const screenX = (projected.x * 0.5 + 0.5) * window.innerWidth;
          const screenY = (-(projected.y * 0.5) + 0.5) * window.innerHeight;

          const dx = mouseX - screenX;
          const dy = mouseY - screenY;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < minScreenDist) {
            minScreenDist = dist;
            closestObject = { data: star, type: 'star' } as ObjectHitResult;
          }
        }
      }
    }

    // 3. Check Constellations (Screen Space) - Only if no planet or star hit
    if (!closestObject) {
      const groupsToCheck = [];
      if (zodiacGroup?.visible) groupsToCheck.push(zodiacGroup);
      if (asterismsGroup?.visible) groupsToCheck.push(asterismsGroup);

      let minLineDist = SCREEN_HIT_RADIUS;

      groupsToCheck.forEach((group) => {
        group.children.forEach((line) => {
          if (!(line instanceof THREE.Line)) return;

          const positions = (line as THREE.Line).geometry.attributes.position;
          const p1 = new THREE.Vector3();
          const p2 = new THREE.Vector3();

          // Iterate segments
          for (let i = 0; i < positions.count - 1; i++) {
            p1.fromBufferAttribute(positions, i);
            p2.fromBufferAttribute(positions, i + 1);

            // Transform to world space then project
            p1.applyMatrix4(line.matrixWorld);
            p2.applyMatrix4(line.matrixWorld);

            const s1 = p1.clone().project(camera);
            const s2 = p2.clone().project(camera);

            // Check if in front of camera
            if (s1.z < -1 || s1.z > 1 || s2.z < -1 || s2.z > 1) continue;

            // Convert to screen coords
            const x1 = (s1.x * 0.5 + 0.5) * window.innerWidth;
            const y1 = (-(s1.y * 0.5) + 0.5) * window.innerHeight;
            const x2 = (s2.x * 0.5 + 0.5) * window.innerWidth;
            const y2 = (-(s2.y * 0.5) + 0.5) * window.innerHeight;

            // Distance from point (mouseX, mouseY) to segment (x1,y1)-(x2,y2)
            const dist = distToSegmentSquared(mouseX, mouseY, x1, y1, x2, y2);

            if (dist < minLineDist * minLineDist) {
              minLineDist = Math.sqrt(dist);
              closestObject = { type: 'asterism', data: line.userData } as ObjectHitResult;
            }
          }
        });
      });
    }

    // Display based on mode
    if (hoveredExtragalactic && !closestObject) {
      document.body.style.cursor = 'pointer';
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
        if (winState && winState.element.style.display !== 'none' && infoWindowObj?.content) {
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

        // Only update if window is open (Inspector mode)
        if (isInfoWindowOpen) {
          // Window is open, we can update it.
          if (infoWindowObj?.content) {
            infoWindowObj.content.innerHTML = content;
          }
        } else {
          // Window is closed. Do not force open.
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
