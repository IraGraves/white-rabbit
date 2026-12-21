import * as THREE from 'three';
import { AU_TO_SCENE, config, PARSEC_TO_SCENE } from '../../config';
import {
  getGalacticCenterLocalPos,
  getNorthGalacticPoleLocalDir,
} from '../../core/milkyWay3D';
import { flyToExtragalacticLandmark } from '../../features/extragalacticUniverse';
import { exitFocusMode, isFocusModeActive } from '../../features/focusMode';
import type { OriginAwareControls, PlanetWrapper } from '../../types';
import type { MiniOrrery, MiniOrreryScale } from '../components/MiniOrrery';

// Interface for controls that provide virtual position and target (with optional jump support)
interface VirtualPositionProvider {
  getVirtualPosition(): { x: number; y: number; z: number };
  getVirtualTarget(): { x: number; y: number; z: number };
  setVirtualPosition?(pos: THREE.Vector3): void;
  setVirtualTarget?(target: THREE.Vector3): void;
  syncGalacticPivot?(pivot: THREE.Vector3): void;
  resetMomentum?(): void;
}

const SCALE_STAGES: Array<{
  id: MiniOrreryScale;
  label: string;
  range: string;
  jumpAU: number;
  jumpMly?: number;
}> = [
  { id: 'terrestrial', label: 'Earth Orbit', range: '0 – 1 AU', jumpAU: 0.65 },
  { id: 'planetary', label: 'Planetary System', range: '1 – 50 AU', jumpAU: 14 },
  { id: 'solar', label: 'Inner Solar System', range: '50 – 2,500 AU', jumpAU: 320 },
  { id: 'interstellar', label: 'Outer Solar System', range: '2,500 – 100k AU', jumpAU: 22000 },
  { id: 'neighborhood', label: 'Solar Neighborhood', range: '1.6 – 80 ly', jumpAU: 950000 },
  { id: 'orionArm', label: 'Orion Arm', range: '80 – 4,000 ly', jumpAU: 42000000 },
  { id: 'milkyWay', label: 'Milky Way Galaxy', range: 'Sgr A* • 200 kly', jumpAU: 10500000000 },
  { id: 'localGroup', label: 'Local Group', range: '0.5 – 15 Mly', jumpAU: 0, jumpMly: 4.5 },
  {
    id: 'virgoSupercluster',
    label: 'Virgo Supercluster',
    range: '15 – 120 Mly',
    jumpAU: 0,
    jumpMly: 58,
  },
  {
    id: 'laniakea',
    label: 'Laniakea & Cosmic Web',
    range: '120 – 750 Mly',
    jumpAU: 0,
    jumpMly: 340,
  },
  {
    id: 'deepUniverse',
    label: 'Deep Cosmic Web & Quasars',
    range: '0.75 – 12 Gly',
    jumpAU: 0,
    jumpMly: 4200,
  },
  {
    id: 'observableUniverse',
    label: 'Observable Universe & CMB',
    range: '12 – 46.3 Gly (Planck CMB)',
    jumpAU: 0,
    jumpMly: 28000,
  },
];

export function setupMiniOrreryTab(
  container: HTMLElement,
  planets: PlanetWrapper[],
  controls: VirtualPositionProvider
): { update: () => void } {
  // 1. Container Styles
  container.classList.add('mini-orrery-container');
  container.style.position = 'relative';
  container.style.display = 'flex';
  container.style.flexDirection = 'column';
  container.style.alignItems = 'center';
  container.style.height = '100%';
  container.style.minHeight = '0';
  container.style.background = 'transparent'; // Let unified .ui-window dark glass shine through seamlessly
  container.style.overflow = 'hidden';

  // 2. Lazy-loaded MiniOrrery instance (only downloaded & initialized when Radar window is visible!)
  let miniOrrery: MiniOrrery | null = null;
  let orreryLoading: Promise<void> | null = null;
  let orreryFailedUntilMs = 0;
  let errorNoticeEl: HTMLDivElement | null = null;
  let pendingShowSphere = false;
  let pendingShowGrid = true;

  const ensureMiniOrrery = () => {
    if (miniOrrery || orreryLoading) return;
    if (performance.now() < orreryFailedUntilMs) return;
    orreryLoading = import('../components/MiniOrrery')
      .then(({ MiniOrrery: Ctor }) => {
        if (errorNoticeEl) {
          errorNoticeEl.remove();
          errorNoticeEl = null;
        }
        const inst = new Ctor();
        inst.init(container);
        inst.setShowSphere(pendingShowSphere);
        inst.setShowGrid(pendingShowGrid);
        inst.setOnScaleChange(updateActiveScale);
        inst.setOnSelectSolarSystem(() => {
          if (!controls.setVirtualPosition) return;
          if (isFocusModeActive()) {
            exitFocusMode(controls as unknown as OriginAwareControls);
          }
          controls.resetMomentum?.();
          controls.setVirtualTarget?.(new THREE.Vector3(0, 0, 0));
          const homeDir = new THREE.Vector3(0, 0.45, 0.89).normalize();
          controls.setVirtualPosition(homeDir.multiplyScalar(14 * AU_TO_SCENE));
        });
        inst.setOnSelectExtragalacticLandmark((landmarkId) => {
          flyToExtragalacticLandmark(landmarkId, controls as unknown as OriginAwareControls);
        });
        miniOrrery = inst;
      })
      .catch((err) => {
        console.warn('[MiniOrrery] Failed to lazy-load:', err);
        orreryLoading = null;
        orreryFailedUntilMs = performance.now() + 8000;
        if (!errorNoticeEl) {
          errorNoticeEl = document.createElement('div');
          errorNoticeEl.style.position = 'absolute';
          errorNoticeEl.style.inset = '0';
          errorNoticeEl.style.display = 'flex';
          errorNoticeEl.style.alignItems = 'center';
          errorNoticeEl.style.justifyContent = 'center';
          errorNoticeEl.style.padding = '16px';
          errorNoticeEl.style.textAlign = 'center';
          errorNoticeEl.style.fontFamily = "'Courier New', monospace";
          errorNoticeEl.style.fontSize = '11px';
          errorNoticeEl.style.color = 'rgba(140, 235, 255, 0.85)';
          errorNoticeEl.innerHTML =
            '<button type="button" style="background:rgba(0,220,255,0.14);border:1px solid rgba(0,220,255,0.45);color:#bdf4ff;border-radius:6px;padding:6px 12px;cursor:pointer;font-family:inherit;font-size:11px;">Update available — Reload Radar</button>';
          errorNoticeEl.querySelector('button')?.addEventListener('click', (e) => {
            e.stopPropagation();
            window.location.reload();
          });
          container.appendChild(errorNoticeEl);
        }
      });
  };

  // 3. UI Overlay (Scale Label + Subtle 7-Dot Scale Ladder)
  const hud = document.createElement('div');
  hud.style.position = 'absolute';
  hud.style.top = '10px';
  hud.style.left = '22px';
  hud.style.display = 'flex';
  hud.style.flexDirection = 'column';
  hud.style.gap = '5px';
  hud.style.pointerEvents = 'none';

  const scaleIndicator = document.createElement('div');
  scaleIndicator.className = 'mini-orrery-scale';
  scaleIndicator.textContent = 'Planetary System';
  scaleIndicator.style.color = '#00ffff';
  scaleIndicator.style.fontFamily = "'Courier New', monospace";
  scaleIndicator.style.fontSize = '12px';
  scaleIndicator.style.textShadow = '0 0 5px #00ffff';
  scaleIndicator.style.opacity = '0.85';
  hud.appendChild(scaleIndicator);

  const dotsRow = document.createElement('div');
  dotsRow.className = 'mini-orrery-scale-dots';
  dotsRow.style.display = 'flex';
  dotsRow.style.alignItems = 'center';
  dotsRow.style.gap = '5px';
  dotsRow.style.pointerEvents = 'auto';

  const dotElements = new Map<MiniOrreryScale, HTMLButtonElement>();

  const updateActiveScale = (activeScale: MiniOrreryScale) => {
    const stage = SCALE_STAGES.find((s) => s.id === activeScale);
    if (stage) {
      scaleIndicator.textContent = stage.label;
    }
    for (const s of SCALE_STAGES) {
      const dot = dotElements.get(s.id);
      if (!dot) continue;
      const isActive = s.id === activeScale;
      dot.style.background = isActive ? '#00ffff' : 'rgba(0, 255, 255, 0.22)';
      dot.style.boxShadow = isActive ? '0 0 6px rgba(0, 255, 255, 0.95)' : 'none';
      dot.style.transform = isActive ? 'scale(1.25)' : 'scale(1)';
      dot.setAttribute('aria-current', isActive ? 'true' : 'false');
    }
  };

  for (const stage of SCALE_STAGES) {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.title = `${stage.label} (${stage.range})`;
    dot.setAttribute('aria-label', `${stage.label} (${stage.range})`);
    dot.style.width = '6px';
    dot.style.height = '6px';
    dot.style.padding = '0';
    dot.style.borderRadius = '50%';
    dot.style.border = '1px solid rgba(0, 255, 255, 0.45)';
    dot.style.background = 'rgba(0, 255, 255, 0.22)';
    dot.style.cursor = 'pointer';
    dot.style.transition = 'background 0.2s ease, transform 0.2s ease, box-shadow 0.2s ease';

    dot.addEventListener('click', (e) => {
      e.stopPropagation();
      if (!controls.setVirtualPosition) return;
      if (isFocusModeActive()) {
        exitFocusMode(controls as unknown as OriginAwareControls);
      }
      controls.resetMomentum?.();

      if (stage.id === 'milkyWay') {
        // Center on Sagittarius A* with an angled overview above the North Galactic Pole (~165 kly)
        const tiltX = config.referencePlane === 'Ecliptic' ? THREE.MathUtils.degToRad(-23.44) : 0;
        const rot = new THREE.Euler(tiltX, 0, 0);
        const sgrA = getGalacticCenterLocalPos().applyEuler(rot);
        const ngp = getNorthGalacticPoleLocalDir().applyEuler(rot);
        // Slightly tilt ~28° from NGP toward the Sun side so disk + bar + LMC/SMC frame cleanly
        const toSun = sgrA.clone().negate().normalize();
        const viewDir = ngp.clone().multiplyScalar(0.88).add(toSun.multiplyScalar(0.47)).normalize();
        const distScene = (165000 / 3.261563777) * PARSEC_TO_SCENE;
        controls.setVirtualTarget?.(sgrA);
        controls.syncGalacticPivot?.(sgrA);
        controls.setVirtualPosition(sgrA.clone().addScaledVector(viewDir, distScene));
        return;
      }

      if (stage.jumpMly && stage.jumpMly > 0) {
        // Extragalactic cosmic scale jump (Local Group -> Virgo -> Laniakea -> Deep Web -> Observable Universe & Planck CMB)
        config.showExtragalactic = true;
        if (stage.id === 'observableUniverse') {
          config.showCmbHorizon = true;
        }
        const distScene = (stage.jumpMly * 1_000_000 / 3.261563777) * PARSEC_TO_SCENE;
        const viewDir =
          stage.id === 'localGroup'
            ? new THREE.Vector3(-0.35, 0.55, 0.76).normalize()
            : stage.id === 'virgoSupercluster'
              ? new THREE.Vector3(0.42, 0.58, 0.70).normalize()
              : stage.id === 'laniakea'
                ? new THREE.Vector3(0.28, 0.62, 0.73).normalize()
                : stage.id === 'deepUniverse'
                  ? new THREE.Vector3(-0.22, 0.54, 0.81).normalize()
                  : new THREE.Vector3(0.18, 0.48, 0.86).normalize();
        const origin = new THREE.Vector3(0, 0, 0);
        controls.setVirtualTarget?.(origin);
        controls.syncGalacticPivot?.(origin);
        controls.setVirtualPosition(viewDir.multiplyScalar(distScene));
        return;
      }

      const cur = controls.getVirtualPosition();
      const dir = new THREE.Vector3(cur.x, cur.y, cur.z);
      if (dir.lengthSq() < 1e-6) {
        dir.set(0, 0.45, 0.89);
      }
      dir.normalize().multiplyScalar(stage.jumpAU * AU_TO_SCENE);
      controls.setVirtualTarget?.(new THREE.Vector3(0, 0, 0));
      controls.setVirtualPosition(dir);
    });

    dotsRow.appendChild(dot);
    dotElements.set(stage.id, dot);
  }

  hud.appendChild(dotsRow);
  container.appendChild(hud);

  // Subtle bottom-right icon toggles (leaves top-right completely clear for unified Hover-Chrome close button)
  const togglesBar = document.createElement('div');
  togglesBar.className = 'mini-orrery-toggles';
  togglesBar.style.position = 'absolute';
  togglesBar.style.bottom = '10px';
  togglesBar.style.right = '10px';
  togglesBar.style.display = 'flex';
  togglesBar.style.gap = '4px';
  togglesBar.style.zIndex = '12';

  const createRadarIconToggle = (
    svgMarkup: string,
    title: string,
    initial: boolean,
    onChange: (active: boolean) => void
  ) => {
    let active = initial;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.innerHTML = svgMarkup;
    btn.title = title;
    btn.setAttribute('aria-label', title);
    btn.setAttribute('aria-pressed', String(active));
    btn.style.width = '22px';
    btn.style.height = '22px';
    btn.style.padding = '0';
    btn.style.display = 'flex';
    btn.style.alignItems = 'center';
    btn.style.justifyContent = 'center';
    btn.style.borderRadius = '4px';
    btn.style.cursor = 'pointer';
    btn.style.transition = 'all 0.15s ease';
    btn.style.userSelect = 'none';

    const syncStyle = () => {
      btn.style.color = active ? '#00ffff' : 'rgba(0, 255, 255, 0.32)';
      btn.style.background = active ? 'rgba(0, 255, 255, 0.12)' : 'rgba(0, 20, 30, 0.35)';
      btn.style.border = active
        ? '1px solid rgba(0, 255, 255, 0.42)'
        : '1px solid rgba(0, 255, 255, 0.14)';
      btn.setAttribute('aria-pressed', String(active));
    };
    syncStyle();

    btn.addEventListener('mousedown', (e) => e.stopPropagation());
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      active = !active;
      syncStyle();
      onChange(active);
    });
    return btn;
  };

  const sphereSvg = `<svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3"><circle cx="8" cy="8" r="6.2"/><ellipse cx="8" cy="8" rx="2.9" ry="6.2"/><line x1="1.8" y1="8" x2="14.2" y2="8"/></svg>`;
  const gridSvg = `<svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3"><circle cx="8" cy="8" r="6.2"/><circle cx="8" cy="8" r="3.1"/><line x1="8" y1="1.8" x2="8" y2="14.2"/><line x1="1.8" y1="8" x2="14.2" y2="8"/></svg>`;

  togglesBar.appendChild(
    createRadarIconToggle(sphereSvg, 'Toggle 3D Hologram Sphere', false, (v) => {
      pendingShowSphere = v;
      miniOrrery?.setShowSphere(v);
    })
  );
  togglesBar.appendChild(
    createRadarIconToggle(gridSvg, 'Toggle Polar Grid & Labels', true, (v) => {
      pendingShowGrid = v;
      miniOrrery?.setShowGrid(v);
    })
  );
  container.appendChild(togglesBar);

  updateActiveScale('planetary');

  return {
    update: () => {
      // Skip all work (and chunk download!) while Radar window is hidden
      if (container.offsetParent === null) return;
      if (!miniOrrery) {
        ensureMiniOrrery();
        return;
      }
      miniOrrery.update(planets, controls);
    },
  };
}
