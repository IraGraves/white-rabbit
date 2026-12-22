import * as Astronomy from 'astronomy-engine';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { Line2NodeMaterial } from 'three/webgpu';
import { getS2TilesetUrl, resolveS2PlanetId, S2_PLANETS } from '../../config/tilesetUrls';
import { EARTH_SHELL_RADIUS, RENDER_ORDER } from '../renderLayers';
import { missionData } from '../../data/missions';
import {
  celestialEvents,
  cometEvents,
  conjunctionEvents,
  lunarEclipseEvents,
  transitEvents,
} from '../../features/events';
import { buildSmoothNonBinaryTrajectory } from '../../features/missions/trajectory';
import { createMissionLineMaterial } from '../../materials/MissionLineMaterial';
import { AlphaLine2NodeMaterial } from '../../materials/tsl/line2Nodes';
import { isFxaaEnabled, setFxaaEnabled } from '../hdrPipeline';
import {
  buildProceduralSpacecraft,
  isProceduralSpacecraftPath,
} from '../../features/missions/proceduralSpacecraft';
import { computeHorizonFootprint } from '../../features/orbitalFootprint';
import {
  CURATED_SPACEPORT_LAUNCHES,
  resolveLaunchMissionLink,
} from '../../features/spaceportLaunches';
import { EARTH_MAP_PROVIDERS, HD_SATELLITE_SOURCE_IDS } from '../../features/earthMapOverlay';
import { ICONIC_SMALL_BODY_CATALOG, getSmallBodiesComputeStats } from '../../features/smallBodies';
import { getWindComputeStats } from '../../features/earthAtmosphereFlow';
import {
  clearGraticuleOverrides,
  isGraticuleVisibleForBody,
  PlanetaryGraticuleController,
  setGraticuleVisibleForBody,
} from '../../features/planetaryGraticule';
import { config } from '../../config';
import { hdrActiveNode, setHdrEnabled } from '../hdrPipeline';
import { resolveWikiTitle } from '../../ui/modules/finderMedia';
import de from '../../i18n/locales/de';
import nl from '../../i18n/locales/nl';
import fr from '../../i18n/locales/fr';
import es from '../../i18n/locales/es';
import pt from '../../i18n/locales/pt';
import ru from '../../i18n/locales/ru';
import ar from '../../i18n/locales/ar';
import zh from '../../i18n/locales/zh';
import ja from '../../i18n/locales/ja';

describe('QA Audit Regression Suite (S2, Small Bodies, Missions, Earth Atlas & i18n)', () => {
  it('maps all 28 S2 worlds to valid tileset URLs', () => {
    expect(S2_PLANETS.length).toBe(28);
    for (const meta of S2_PLANETS) {
      expect(resolveS2PlanetId(meta.id)).toBe(meta.id);
      const url = getS2TilesetUrl(meta.id);
      expect(url).toMatch(/^https?:\/\/|^\//);
      expect(url.length).toBeGreaterThan(10);
    }
  });

  it('keeps all 9 translated locales 100% key-complete against German reference', () => {
    const refKeys = Object.keys(de);
    expect(refKeys.length).toBeGreaterThan(200);
    const locales: Record<string, Record<string, string>> = { nl, fr, es, pt, ru, ar, zh, ja };
    for (const [code, pack] of Object.entries(locales)) {
      const missing = refKeys.filter((k) => !(k in pack) || !pack[k]?.trim());
      expect(missing, `Locale "${code}" missing keys`).toEqual([]);
    }
  });

  it('resolves all 16 iconic small bodies directly without _(dwarf_planet) 404 fallbacks', () => {
    expect(ICONIC_SMALL_BODY_CATALOG.length).toBe(16);
    for (const sb of ICONIC_SMALL_BODY_CATALOG) {
      const resByWiki = resolveWikiTitle('dwarf', sb.wikiName);
      expect(resByWiki, `Missing wiki resolution for ${sb.wikiName}`).not.toBeNull();
      expect(resByWiki?.primary).not.toContain('(dwarf planet)');

      const resByFull = resolveWikiTitle('dwarf', sb.fullname);
      expect(resByFull, `Missing wiki resolution for ${sb.fullname}`).not.toBeNull();
      expect(resByFull?.primary).not.toContain('(dwarf planet)');
    }
  });

  it('verifies all 36 robotic & crewed space missions have valid ids, names, waypoints & asset paths', () => {
    expect(missionData.length).toBe(36);
    const ids = new Set<string>();
    for (const m of missionData) {
      expect(m.id).toBeTruthy();
      expect(ids.has(m.id), `Duplicate mission id ${m.id}`).toBe(false);
      ids.add(m.id);
      expect(m.name).toBeTruthy();
      expect(m.waypoints.length).toBeGreaterThanOrEqual(2);
      if (m.modelPath) {
        if (isProceduralSpacecraftPath(m.modelPath)) {
          const built = buildProceduralSpacecraft(m.modelPath);
          expect(built, `Procedural spacecraft ${m.modelPath} failed to build`).not.toBeNull();
          expect(built!.children.length).toBeGreaterThan(0);
        } else {
          expect(m.modelPath).toMatch(/^assets\/models\/.+\.glb$/);
        }
      }
      if (m.image) {
        expect(m.image).toMatch(/^assets\/missions\/.+\.(jpg|png|webp)$/);
      }
    }
  });

  it('verifies all Earth HD satellite & map overlay providers have valid zoom bounds and URLs', () => {
    expect(HD_SATELLITE_SOURCE_IDS.length).toBeGreaterThanOrEqual(5);
    for (const [id, spec] of Object.entries(EARTH_MAP_PROVIDERS)) {
      expect(spec.id).toBe(id);
      expect(spec.maxZoom).toBeGreaterThanOrEqual(spec.minZoom);
      const sampleUrl = spec.tileUrl(spec.minZoom, 0, 0);
      expect(sampleUrl).toMatch(/^https:\/\//);
      if (spec.fallbackId) {
        expect(EARTH_MAP_PROVIDERS[spec.fallbackId]).toBeDefined();
      }
    }
  });

  it('enforces Earth overlay renderOrder & radial stacking invariants', () => {
    // Base maps must ALWAYS render strictly underneath PC Globe, Borders, Science & Aurora
    expect(RENDER_ORDER.AUTO_HD_TILE_BASE).toBeLessThan(RENDER_ORDER.S2_CLOUDS);
    expect(RENDER_ORDER.S2_ATMOSPHERE_HALO).toBeLessThan(RENDER_ORDER.GLOBAL_MAP_OVERLAY_BASE);
    expect(RENDER_ORDER.GLOBAL_MAP_OVERLAY_BASE + 1).toBeLessThan(RENDER_ORDER.EARTH_PC_GLOBE);
    expect(RENDER_ORDER.EARTH_PC_GLOBE).toBeLessThan(RENDER_ORDER.EARTH_BORDERS);
    expect(RENDER_ORDER.EARTH_BORDERS).toBeLessThan(RENDER_ORDER.EARTH_SCIENCE_LINES);
    expect(RENDER_ORDER.EARTH_SCIENCE_LINES).toBeLessThan(RENDER_ORDER.EARTH_WIND_STREAMLINES);
    expect(RENDER_ORDER.EARTH_WIND_STREAMLINES).toBeLessThan(RENDER_ORDER.EARTH_AURORA_BASE);

    // Borders must clear WGS84 equatorial bulge (1.00112R) & Mt. Everest peak (1.00251R)
    expect(EARTH_SHELL_RADIUS.LAND_BORDERS).toBeGreaterThan(1.00251);
    expect(EARTH_SHELL_RADIUS.S2_CLOUDS).toBeLessThan(EARTH_SHELL_RADIUS.GLOBAL_MAP_OVERLAY);
    expect(EARTH_SHELL_RADIUS.GLOBAL_MAP_OVERLAY).toBeLessThan(EARTH_SHELL_RADIUS.PC_GLOBE);
    expect(EARTH_SHELL_RADIUS.GLOBAL_WINDS).toBeLessThan(EARTH_SHELL_RADIUS.AURORA_BASE);
  });

  it('computes physically exact Earth horizon footprints & resolves Spaceport launch links to 3D missions', () => {
    // ISS at ~420 km altitude: horizon half-angle ~20.3 deg -> ground-range radius ~2,255 km
    const issFp = computeHorizonFootprint(420);
    expect(issFp.groundRadiusKm).toBeGreaterThan(2150);
    expect(issFp.groundRadiusKm).toBeLessThan(2360);
    expect(issFp.surfaceAreaMillionKm2).toBeGreaterThan(14);
    expect(issFp.surfaceAreaMillionKm2).toBeLessThan(18);

    // Hubble at ~535 km has a strictly larger footprint than ISS at 420 km
    const hubbleFp = computeHorizonFootprint(535);
    expect(hubbleFp.groundRadiusKm).toBeGreaterThan(issFp.groundRadiusKm);

    // Spaceport launch -> mission/fleet direct links (both curated and live LL2 records)
    const kscPast = CURATED_SPACEPORT_LAUNCHES.ksc.past;
    const apollo11Launch = kscPast.find((l) => l.id === 'ksc-apollo11')!;
    expect(resolveLaunchMissionLink(apollo11Launch).missionId).toBe('apollo11');
    const demo2Launch = kscPast.find((l) => l.id === 'ksc-demo2')!;
    expect(resolveLaunchMissionLink(demo2Launch).missionId).toBe('crewDemo2');
    const liveDragon = resolveLaunchMissionLink({
      mission: 'SpaceX Crew-10 (ISS)',
      rocket: 'Falcon 9 Block 5',
    });
    expect(liveDragon.missionId).toBe('crewDemo2');
    expect(liveDragon.fleetId).toBe('iss');
    const liveJwst = resolveLaunchMissionLink({
      mission: 'James Webb Space Telescope',
      rocket: 'Ariane 5',
    });
    expect(liveJwst.fleetId).toBe('jwst');
  });

  it('preserves smooth high-precision cislunar & LEO mission trajectories without NaN or coarse decimation', () => {
    for (const missionId of ['apollo11', 'artemis2', 'vostok1']) {
      const mission = missionData.find((m) => m.id === missionId);
      expect(mission, `Missing mission ${missionId}`).toBeDefined();
      const pts = buildSmoothNonBinaryTrajectory(mission!);
      expect(pts, `Failed to build trajectory for ${missionId}`).not.toBeNull();
      // Must retain dense smooth vertices (previously decimated down to <15 chords by 1e-6 AU^2 filter)
      expect(pts!.length).toBeGreaterThanOrEqual(200);
      for (let i = 0; i < pts!.length; i++) {
        expect(Number.isFinite(pts![i].pos.x)).toBe(true);
        expect(Number.isFinite(pts![i].pos.y)).toBe(true);
        expect(Number.isFinite(pts![i].pos.z)).toBe(true);
        if (i > 0) {
          expect(pts![i].date).toBeGreaterThanOrEqual(pts![i - 1].date);
        }
      }
    }
  });

  it('keeps MissionLineMaterial on direct uViewRotationMatrix + uNearClip TSL vertexNode (no double universeGroup transform)', () => {
    const mat = createMissionLineMaterial({ color: 0xf4f8ff, linewidth: 3 });
    expect(mat.vertexNode).toBeTruthy();
    expect(mat.opacityNode).toBeTruthy();
    expect(mat.setupPosition).not.toBe(Line2NodeMaterial.prototype.setupPosition);
    expect(mat.uniforms.uViewRotationMatrix).toBeDefined();
    expect(mat.uniforms.uNearClip).toBeDefined();
    expect(mat.uniforms.uProbeSegmentIndex).toBeDefined();
    expect(mat.uniforms.uProbeScreenPx).toBeDefined();
    mat.dispose();
  });

  it('adds analytical subpixel AA feather width on AlphaLine2NodeMaterial and exposes FXAA toggle state', () => {
    const lineMat = new AlphaLine2NodeMaterial({ linewidth: 2.5 });
    expect(lineMat.linewidth).toBeGreaterThan(3.0);
    lineMat.dispose();

    const prev = isFxaaEnabled();
    expect(prev).toBe(true);
    setFxaaEnabled(false);
    expect(isFxaaEnabled()).toBe(false);
    setFxaaEnabled(true);
    expect(isFxaaEnabled()).toBe(true);
  });

  it('provides 40 astronomically verified celestial events across all 5 categories with valid timelapse & comet links', () => {
    expect(celestialEvents.length).toBeGreaterThanOrEqual(40);
    expect(lunarEclipseEvents.length).toBeGreaterThanOrEqual(8);
    expect(conjunctionEvents.length).toBeGreaterThanOrEqual(6);
    expect(transitEvents.length).toBeGreaterThanOrEqual(5);
    expect(cometEvents.length).toBeGreaterThanOrEqual(5);

    const ids = new Set<string>();
    for (const ev of celestialEvents) {
      expect(ids.has(ev.id), `Duplicate event id ${ev.id}`).toBe(false);
      ids.add(ev.id);
      expect(Number.isFinite(ev.date.getTime())).toBe(true);
      expect(ev.timelapse.leadMinutes).toBeGreaterThan(0);
      expect(ev.timelapse.speed).toBeGreaterThanOrEqual(60);
      expect(ev.bodies.length).toBeGreaterThan(0);
    }

    // Every comet perihelion event must map to a valid iconic 3D comet in smallBodies.ts
    const validSmallBodyIds = new Set(ICONIC_SMALL_BODY_CATALOG.map((b) => b.id));
    for (const ev of cometEvents) {
      expect(ev.cometId && validSmallBodyIds.has(ev.cometId), `Missing cometId ${ev.cometId}`).toBe(true);
    }

    // Cross-verify every Blood Moon peak against Astronomy Engine (within ±90 min)
    for (const ev of lunarEclipseEvents) {
      const searchStart = new Date(ev.date.getTime() - 5 * 86400_000);
      const found = Astronomy.SearchLunarEclipse(searchStart);
      expect(found.kind, `Expected total lunar eclipse for ${ev.id}`).toBe('total');
      const diffHours = Math.abs(found.peak.date.getTime() - ev.date.getTime()) / 3600_000;
      expect(diffHours, `Lunar eclipse ${ev.id} peak mismatch (${diffHours.toFixed(2)}h)`).toBeLessThan(1.5);
    }

    // Cross-verify every Venus & Mercury transit peak against Astronomy Engine (within ±90 min)
    for (const ev of transitEvents) {
      const body = ev.bodies[0] === 'Mercury' ? Astronomy.Body.Mercury : Astronomy.Body.Venus;
      const searchStart = new Date(ev.date.getTime() - 10 * 86400_000);
      const found = Astronomy.SearchTransit(body, searchStart);
      const diffHours = Math.abs(found.peak.date.getTime() - ev.date.getTime()) / 3600_000;
      expect(diffHours, `Transit ${ev.id} peak mismatch (${diffHours.toFixed(2)}h)`).toBeLessThan(1.5);
    }
  });

  it('exposes calibrated HDR uniform & WebGPU Compute stats for asteroids and global winds (Roadmap 8.5)', () => {
    const prevHdr = hdrActiveNode.value > 0.5;
    setHdrEnabled(true);
    expect(hdrActiveNode.value).toBe(1.0);
    setHdrEnabled(false);
    expect(hdrActiveNode.value).toBe(0.0);
    setHdrEnabled(prevHdr);

    const astStats = getSmallBodiesComputeStats();
    expect(typeof astStats.active).toBe('boolean');
    expect(astStats.asteroidCount).toBeGreaterThanOrEqual(0);
    expect(astStats.dispatches).toBeGreaterThanOrEqual(0);

    const windStats = getWindComputeStats();
    expect(typeof windStats.active).toBe('boolean');
    expect(windStats.particleCount).toBeGreaterThanOrEqual(0);
    expect(windStats.dispatches).toBeGreaterThanOrEqual(0);
  });

  it('toggles universal planetary lat/lon coordinate graticule per body and globally with clean disposal', () => {
    const prevGlobal = config.showLatLonGrid;
    config.showLatLonGrid = false;
    clearGraticuleOverrides();

    expect(isGraticuleVisibleForBody('Earth')).toBe(false);
    expect(isGraticuleVisibleForBody('Mars')).toBe(false);
    expect(isGraticuleVisibleForBody('Sun')).toBe(false);

    // Per-body override enables Mars only
    setGraticuleVisibleForBody('Mars', true);
    expect(isGraticuleVisibleForBody('Mars')).toBe(true);
    expect(isGraticuleVisibleForBody('Earth')).toBe(false);

    // Global toggle + override clear enables all bodies
    config.showLatLonGrid = true;
    clearGraticuleOverrides();
    expect(isGraticuleVisibleForBody('Earth')).toBe(true);
    expect(isGraticuleVisibleForBody('Sun')).toBe(true);

    // Instantiate controller against mock Sun + planet + moon and verify lazy shell creation
    const sun = new THREE.Mesh();
    const earthMesh = new THREE.Mesh();
    const moonMesh = new THREE.Mesh();
    const cam = new THREE.PerspectiveCamera(60, 16 / 9, 0.1, 1000);
    cam.position.set(0, 0, 15);
    const ctrl = new PlanetaryGraticuleController(sun, [
      {
        mesh: earthMesh,
        data: { name: 'Earth', radius: 1 },
        moons: [{ mesh: moonMesh, data: { name: 'Moon', radius: 0.27 } }],
      } as unknown as import('../../types').PlanetWrapper,
    ]);
    ctrl.update(cam);
    expect(earthMesh.children.some((c) => c.name === 'PlanetaryGraticule_Earth')).toBe(true);
    expect(moonMesh.children.some((c) => c.name === 'PlanetaryGraticule_Moon')).toBe(true);
    expect(sun.children.some((c) => c.name === 'PlanetaryGraticule_Sun')).toBe(true);

    ctrl.dispose();
    expect(earthMesh.children.length).toBe(0);
    config.showLatLonGrid = prevGlobal;
    clearGraticuleOverrides();
  });
});
