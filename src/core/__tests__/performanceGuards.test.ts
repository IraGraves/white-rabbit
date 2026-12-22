import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { config } from '../../config';
import { getAstronautCatalog } from '../../data/astronauts';
import { missionData } from '../../data/missions';
import { ensureMissionLoaded, initializeMissions } from '../../features/missions/geometry';
import { missionLines } from '../../features/missions/state';
import type { AppRenderer } from '../rendererTypes';
import { CompositionManager } from '../../managers/CompositionManager';
import {
  classifyGpuRenderer,
  computeDrsPixelRatio,
  computeEffectivePixelRatio,
  computeIdlePixelRatio,
  getDrsRuntimeState,
  isDrsActive,
  isMotionLodActive,
  resetDrsRuntime,
  setDrsTargetFps,
  setGraphicsQualityMode,
  setIdleSuperResEnabled,
  setResolutionScaleOverride,
  setRuntimeMotionState,
  shouldEnableCanvasAntialias,
  stepDrsController,
} from '../qualityProfile';
import { buildSphericalTileGeometry } from '../../features/earthMapOverlay';
import { classifyEarthSatellite } from '../../features/earthSatelliteMetadata';
import {
  CURATED_SPACEPORT_LAUNCHES,
  getCuratedSpaceportManifest,
  SPACEPORT_LL2_LOCATION_IDS,
} from '../../features/spaceportLaunches';
import {
  getHdrRuntimeStatus,
  getHdrSettings,
  hdrSunBoostUniform,
  setHdrBloomStrength,
  setHdrEnabled,
  setHdrPeakLuminance,
} from '../hdrPipeline';

describe('Performance & Resource Regression Guards', () => {
  it('initializeMissions loads zero trajectories when all missions are disabled by default', async () => {
    const group = new THREE.Group();
    // Ensure default config has all missions off
    for (const k of Object.keys(config.showMissions)) {
      config.showMissions[k] = false;
    }
    const result = await initializeMissions(group);
    expect(Object.keys(result).length).toBe(0);
    expect(group.children.length).toBe(0);
    expect(typeof ensureMissionLoaded).toBe('function');
    expect(Object.keys(missionLines).length).toBe(0);
  });

  it('CompositionManager skips empty foreground render pass when only lights & light targets exist', () => {
    let renderCalls = 0;
    const mockRenderer = {
      autoClear: true,
      xr: { isPresenting: false },
      info: { render: { calls: 1, triangles: 10, points: 0, lines: 0 } },
      clear: () => {},
      clearDepth: () => {},
      setSize: () => {},
      render: () => {
        renderCalls++;
      },
    } as unknown as AppRenderer;

    const cam = new THREE.PerspectiveCamera(60, 16 / 9, 0.1, 1000);
    const comp = new CompositionManager(mockRenderer, cam);

    // Add a DirectionalLight AND its bare Object3D target (the exact bug that previously forced pass 3!)
    const light = new THREE.DirectionalLight(0xffffff, 0);
    comp.foregroundScene.add(light);
    comp.foregroundScene.add(light.target);

    comp.render();
    // Only Background + World should render (2 passes, NOT 3!)
    expect(renderCalls).toBe(2);
    expect(comp.lastFrameStats.fgCalls).toBe(0);
    expect(comp.lastFrameStats.bgCalls).toBe(1);
    expect(comp.lastFrameStats.worldCalls).toBe(1);
    expect(comp.lastFrameStats.totalCalls).toBe(2);

    // Adding an actual visible mesh should activate pass 3
    const probe = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial());
    comp.foregroundScene.add(probe);
    renderCalls = 0;
    comp.render();
    expect(renderCalls).toBe(3);
    expect(comp.lastFrameStats.fgCalls).toBe(1);
    expect(comp.lastFrameStats.totalCalls).toBe(3);
  });

  it('classifies integrated ultrawide GPUs into performance/balanced and discrete GPUs into ultra', () => {
    expect(
      classifyGpuRenderer('ANGLE (NVIDIA, NVIDIA GeForce RTX 5080 Direct3D11)', 3392 * 1280, 16)
    ).toBe('ultra');
    expect(
      classifyGpuRenderer('ANGLE (AMD, AMD Radeon RX 7900 XTX Direct3D11)', 3392 * 1280, 16)
    ).toBe('ultra');
    expect(
      classifyGpuRenderer('ANGLE (AMD, AMD Radeon(TM) Graphics Direct3D11)', 3392 * 1280, 16)
    ).toBe('performance');
    expect(
      classifyGpuRenderer('ANGLE (AMD, AMD Radeon(TM) Graphics Direct3D11)', 1920 * 1080, 16)
    ).toBe('balanced');
    expect(
      classifyGpuRenderer('ANGLE (Intel, Intel(R) UHD Graphics 620 Direct3D11)', 2560 * 1440, 8)
    ).toBe('performance');

    // WebGPU anonymized GPU adapter strings (no model name exposed by Chrome)
    expect(classifyGpuRenderer('NVIDIA BLACKWELL', 3432 * 1308, 16)).toBe('ultra');
    expect(classifyGpuRenderer('AMD RDNA-2', 3432 * 1308, 16)).toBe('performance');
    expect(classifyGpuRenderer('AMD RDNA-2', 1920 * 1080, 16)).toBe('balanced');
    expect(classifyGpuRenderer('AMD RDNA-3', 3432 * 1308, 16)).toBe('balanced');
    expect(classifyGpuRenderer('INTEL GEN-12', 3432 * 1308, 16)).toBe('performance');

    // Canvas MSAA gating on bandwidth-limited ultrawide iGPUs vs discrete GPUs
    setGraphicsQualityMode('auto');
    expect(shouldEnableCanvasAntialias('ultra')).toBe(true);
    expect(shouldEnableCanvasAntialias('balanced')).toBe(true);
    expect(shouldEnableCanvasAntialias('performance')).toBe(false);
    setGraphicsQualityMode('balanced');
    expect(shouldEnableCanvasAntialias('performance')).toBe(false);
    setGraphicsQualityMode('ultra');
    expect(shouldEnableCanvasAntialias('performance')).toBe(true);
    setGraphicsQualityMode('auto');

    setGraphicsQualityMode('performance');
    const perfDpr = computeEffectivePixelRatio(3392, 1280, 1.0);
    expect(perfDpr).toBeLessThan(0.65);
    expect(perfDpr).toBeGreaterThanOrEqual(0.5);

    // Dynamic Idle Super-Resolution promotes ultrawide iGPU cleanly to full 1.0x when stationary
    setIdleSuperResEnabled(true);
    const idleDpr = computeIdlePixelRatio(3392, 1280, 1.0);
    expect(idleDpr).toBe(1.0);
    setIdleSuperResEnabled(false);
    expect(computeIdlePixelRatio(3392, 1280, 1.0)).toBe(perfDpr);
    setIdleSuperResEnabled(true);

    // Manual resolution scale override (50%-100%) and Auto reset
    setResolutionScaleOverride(0.75);
    expect(computeEffectivePixelRatio(3392, 1280, 1.0)).toBe(0.75);
    setResolutionScaleOverride(null);
    expect(computeEffectivePixelRatio(3392, 1280, 1.0)).toBe(perfDpr);

    // FPS-driven Dynamic Resolution Scaling (DRS) + Motion-Adaptive Shader LOD
    setGraphicsQualityMode('balanced');
    setDrsTargetFps(60);
    resetDrsRuntime(1.0);
    expect(isDrsActive()).toBe(true);
    // Simulate sustained heavy frames (~32 ms -> ~31 FPS, well below 60 FPS target)
    let tNow = 1000;
    for (let i = 0; i < 18; i++) {
      tNow += 120;
      stepDrsController(32, tNow, true);
    }
    const dropped = getDrsRuntimeState().currentScale;
    expect(dropped).toBeLessThan(0.9);
    expect(dropped).toBeGreaterThanOrEqual(0.5);
    expect(computeDrsPixelRatio(3392, 1280, 1.0)).toBeCloseTo(dropped, 2);

    // Motion-LOD activates while camera is moving on DRS/non-Ultra, and turns off immediately at rest
    setRuntimeMotionState(true, false);
    expect(isMotionLodActive()).toBe(true);
    setRuntimeMotionState(false, true);
    expect(isMotionLodActive()).toBe(false);

    // Simulate sustained light frames (~10 ms -> 100 FPS) -> DRS climbs back up cleanly
    for (let i = 0; i < 40; i++) {
      tNow += 250;
      stepDrsController(10, tNow, true);
    }
    expect(getDrsRuntimeState().currentScale).toBeGreaterThan(dropped);

    // 60 Hz VSync ceiling regression guard: at 16.67 ms/frame with 60 FPS DRS (or 45 FPS DRS),
    // DRS must recover from 50% back to 100% rather than remaining trapped at 50% forever!
    setDrsTargetFps(45);
    resetDrsRuntime(0.5);
    let tVsync = 1000;
    for (let i = 0; i < 16; i++) {
      tVsync += 250;
      stepDrsController(16.67, tVsync, false);
    }
    expect(getDrsRuntimeState().currentScale).toBe(1.0);

    setDrsTargetFps(60);
    resetDrsRuntime(0.5);
    tVsync = 1000;
    for (let i = 0; i < 50; i++) {
      tVsync += 250;
      stepDrsController(16.67, tVsync, false);
    }
    expect(getDrsRuntimeState().currentScale).toBe(1.0);

    // Clean reset
    setDrsTargetFps(0);
    resetDrsRuntime(1.0);
    setGraphicsQualityMode('auto');
  });

  it('defaults HDR mode to off (zero overhead) and clamps peak luminance / bloom cleanly', () => {
    expect(getHdrSettings().enabled).toBe(false);
    expect(hdrSunBoostUniform.value).toBe(1.0);
    expect(getHdrRuntimeStatus().modeLabel).toBe('Off');

    setHdrEnabled(true);
    setHdrPeakLuminance(12.0);
    setHdrBloomStrength(-2.0);
    expect(getHdrSettings().peakLuminance).toBe(6.0);
    expect(getHdrSettings().bloomStrength).toBe(0.0);
    expect(hdrSunBoostUniform.value).toBeGreaterThan(1.5);

    setHdrPeakLuminance(3.2);
    setHdrBloomStrength(0.45);
    setHdrEnabled(false);
    expect(hdrSunBoostUniform.value).toBe(1.0);
  });

  it('builds watertight draped Earth Auto-HD tile borders with zero height step and downward skirts', () => {
    // Steep synthetic mountain slope across both longitude and latitude
    const mockTileset = {
      meanRadius: 6371000,
      ellipsoidRadii: new THREE.Vector3(6378137, 6356752.3, 6378137),
      sampleSurfaceHeightMeters: (dir: THREE.Vector3) =>
        Math.max(0, 1800 + dir.x * 2600 + dir.y * 1900 + dir.z * 2100),
    };
    const z = 9;
    const x = 294;
    const y = 197;
    const tileW = buildSphericalTileGeometry(z, x, y, 10, mockTileset, true);
    const tileE = buildSphericalTileGeometry(z, x + 1, y, 10, mockTileset, true);
    const tileS = buildSphericalTileGeometry(z, x, y + 1, 10, mockTileset, true);

    const segs = 24;
    const stride = segs + 1;
    const posW = tileW.getAttribute('position');
    const posE = tileE.getAttribute('position');
    const posS = tileS.getAttribute('position');

    // Includes 25x25 surface grid + 4x25 downward skirt vertices
    expect(posW.count).toBe(stride * stride + stride * 4);

    // Every East-edge vertex of tile (x,y) must match West-edge vertex of tile (x+1,y) to float32 precision
    for (let iy = 0; iy <= segs; iy++) {
      const iEast = iy * stride + segs;
      const iWest = iy * stride;
      expect(posW.getX(iEast)).toBeCloseTo(posE.getX(iWest), 5);
      expect(posW.getY(iEast)).toBeCloseTo(posE.getY(iWest), 5);
      expect(posW.getZ(iEast)).toBeCloseTo(posE.getZ(iWest), 5);
    }

    // Every South-edge vertex of tile (x,y) must match North-edge vertex of tile (x,y+1) to float32 precision
    for (let ix = 0; ix <= segs; ix++) {
      const iSouth = segs * stride + ix;
      const iNorth = ix;
      expect(posW.getX(iSouth)).toBeCloseTo(posS.getX(iNorth), 5);
      expect(posW.getY(iSouth)).toBeCloseTo(posS.getY(iNorth), 5);
      expect(posW.getZ(iSouth)).toBeCloseTo(posS.getZ(iNorth), 5);
    }

    tileW.dispose();
    tileE.dispose();
    tileS.dispose();
  });

  it('classifies Earth constellation satellites with accurate country, flag, operator, and function', () => {
    const bw = classifyEarthSatellite('COMSATBW-1', 'geo');
    expect(bw.country).toBe('Germany');
    expect(bw.flag).toBe('🇩🇪');
    expect(bw.purpose).toBe('Military Comms');

    const meteo = classifyEarthSatellite('METEOSAT-9 (MSG-2)', 'geo');
    expect(meteo.country).toBe('Europe');
    expect(meteo.operator).toBe('EUMETSAT');
    expect(meteo.purpose).toBe('Weather & Climate');

    const sdo = classifyEarthSatellite('SDO', 'geo');
    expect(sdo.country).toBe('USA');
    expect(sdo.operator).toBe('NASA');
    expect(sdo.purpose).toBe('Solar Observatory');

    const gal = classifyEarthSatellite('GSAT0201 (GALILEO 5)', 'galileo');
    expect(gal.flag).toBe('🇪🇺');
    expect(gal.purpose).toBe('Navigation (GNSS)');

    const gps = classifyEarthSatellite('GPS BIIF-1 (PRN 25)', 'gps');
    expect(gps.flag).toBe('🇺🇸');
    expect(gps.purpose).toBe('Navigation (GNSS)');
  });

  it('provides curated upcoming & historic launch manifests and LL2 location IDs for all 8 spaceports', () => {
    const expectedIds = [
      'ksc',
      'kourou',
      'baikonur',
      'starbase',
      'vandenberg',
      'tanegashima',
      'jiuquan',
      'sriharikota',
    ];
    for (const id of expectedIds) {
      expect(SPACEPORT_LL2_LOCATION_IDS[id]).toBeGreaterThan(0);
      expect(CURATED_SPACEPORT_LAUNCHES[id]).toBeDefined();
      const m = getCuratedSpaceportManifest(id);
      expect(m.upcoming.length).toBeGreaterThan(0);
      expect(m.past.length).toBeGreaterThan(0);
      const mPrefixed = getCuratedSpaceportManifest(`launch_${id}`);
      expect(mPrefixed.upcoming.length).toBe(m.upcoming.length);
      expect(mPrefixed.past.length).toBe(m.past.length);
    }
  });

  it('includes historic and planned crewed missions with full astronaut crew rosters', () => {
    const crewed = missionData.filter((m) => m.crewed);
    expect(crewed.length).toBeGreaterThanOrEqual(13);
    for (const m of crewed) {
      expect(Array.isArray(m.crew) && m.crew.length > 0).toBe(true);
      expect(m.waypoints.length).toBeGreaterThanOrEqual(3);
      expect(config.showMissions[m.id]).toBe(false);
    }
    const apollo11 = crewed.find((m) => m.id === 'apollo11');
    expect(apollo11?.crew?.map((c) => c.name)).toContain('Neil Armstrong');
    const artemis2 = crewed.find((m) => m.id === 'artemis2');
    expect(artemis2?.crew?.map((c) => c.name)).toContain('Christina Koch');
  });

  it('builds a deduplicated astronaut catalog with disambiguated Wikipedia portrait titles', () => {
    const catalog = getAstronautCatalog();
    expect(catalog.length).toBeGreaterThanOrEqual(30);

    const lovell = catalog.find((a) => a.name === 'Jim Lovell');
    expect(lovell).toBeDefined();
    expect(lovell?.missionIds).toContain('apollo8');
    expect(lovell?.missionIds).toContain('apollo13');
    expect(lovell?.firstFlightYear).toBe(1968);

    const collins = catalog.find((a) => a.name === 'Michael Collins');
    expect(collins?.wikiName).toBe('Michael Collins (astronaut)');

    const young = catalog.find((a) => a.name === 'John Young');
    expect(young?.wikiName).toBe('John Young (astronaut)');
  });

  it('keeps src/ 100% free of legacy WebGLRenderer, GLSL ShaderMaterial, onBeforeCompile, and LineMaterial', () => {
    const sources = import.meta.glob<string>('../../**/*.{ts,tsx}', {
      query: '?raw',
      import: 'default',
      eager: true,
    });
    const forbidden =
      /new THREE\.(?:ShaderMaterial|RawShaderMaterial|WebGLRenderer|LineLoop)\b|\.onBeforeCompile\s*=|(?!import\s+type\b).*from\s+['"]three\/examples\/jsm\/lines\/LineMaterial\.js['"]/;
    const violations: string[] = [];

    for (const [relPath, text] of Object.entries(sources)) {
      if (relPath.includes('/__tests__/')) continue;
      for (const line of text.split(/\r?\n/)) {
        const trimmed = line.trim();
        if (trimmed.startsWith('//') || trimmed.startsWith('*') || trimmed.startsWith('import type')) continue;
        if (forbidden.test(trimmed)) {
          violations.push(relPath);
          break;
        }
      }
    }
    expect(Object.keys(sources).length).toBeGreaterThan(50);
    expect(violations).toEqual([]);
  });
});
