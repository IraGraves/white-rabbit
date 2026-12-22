import { afterEach, describe, expect, it } from 'vitest';
import { AU_TO_SCENE, config, REAL_PLANET_SCALE_FACTOR } from '../../../config';
import { missionData } from '../../../data/missions';
import {
  buildProceduralSpacecraft,
  isProceduralSpacecraftPath,
} from '../proceduralSpacecraft';
import {
  buildLiveLeoOrbitWindow,
  buildSmoothNonBinaryTrajectory,
  getAbsoluteMissionWaypointPosition,
  getBodyPosition,
  getLeoMissionHelioState,
  isLeoEarthMission,
} from '../trajectory';

describe('Missions Models & Trajectories Regression Audit', () => {
  const originalPlanetScale = config.planetScale;

  afterEach(() => {
    config.planetScale = originalPlanetScale;
  });

  it('assigns a valid GLB asset or procedural 3D model to every single mission (36/36)', () => {
    expect(missionData.length).toBeGreaterThanOrEqual(36);
    const glbAssets = import.meta.glob('../../../../public/assets/models/*.glb');
    const glbBasenames = new Set(Object.keys(glbAssets).map((k) => k.split('/').pop()));

    for (const mission of missionData) {
      expect(mission.modelPath, `Mission ${mission.id} must define modelPath`).toBeTruthy();
      const mp = mission.modelPath!;

      if (isProceduralSpacecraftPath(mp)) {
        const group = buildProceduralSpacecraft(mp);
        expect(group, `Procedural model ${mp} for ${mission.id} must build cleanly`).not.toBeNull();
        expect(group!.children.length).toBeGreaterThan(0);
      } else {
        const basename = mp.split('/').pop();
        expect(
          glbBasenames.has(basename),
          `GLB asset ${mp} for ${mission.id} must exist in public/assets/models/`
        ).toBe(true);
      }
    }

    // Specific former defects stay fixed
    expect(missionData.find((m) => m.id === 'juno')?.modelPath).toBe('assets/models/juno.glb');
    expect(missionData.find((m) => m.id === 'rosetta')?.modelPath).toBe('assets/models/rosetta.glb');
    expect(missionData.find((m) => m.id === 'newHorizons')?.modelPath).toBe(
      'procedural:new_horizons'
    );
    expect(missionData.find((m) => m.id === 'mercury6')?.modelPath).toBe(
      'procedural:mercury_capsule'
    );
    expect(missionData.find((m) => m.id === 'shenzhou5')?.modelPath).toBe('procedural:shenzhou');
  });

  it('never explodes distant mission offsets by 500x in Artistic scale (Lucy L5, Apollo, Europa Clipper)', () => {
    config.planetScale = 1.0; // Artistic 500x planet scale

    // Lucy's Jupiter L5 waypoint offset (-2.4, 0.2, -2.2) AU must stay ~3.26 AU from Jupiter, NOT 1,630 AU!
    const lucy = missionData.find((m) => m.id === 'lucy')!;
    const lastWp = lucy.waypoints[lucy.waypoints.length - 1];
    const jupPos = getBodyPosition('Jupiter', lastWp.date);
    const wpPos = getAbsoluteMissionWaypointPosition(lastWp);
    const distFromJupiterAU = wpPos.distanceTo(jupPos);
    expect(distFromJupiterAU).toBeGreaterThan(2.5);
    expect(distFromJupiterAU).toBeLessThan(4.0);

    // Apollo 11 translunar mid-course waypoint must stay near Earth-Moon (< 0.03 AU), NOT 0.6 AU!
    const apollo11 = missionData.find((m) => m.id === 'apollo11')!;
    const midWp = apollo11.waypoints[1];
    const earthPos = getBodyPosition('Earth', midWp.date);
    const midPos = getAbsoluteMissionWaypointPosition(midWp);
    expect(midPos.distanceTo(earthPos)).toBeLessThan(0.03);
  });

  it('keeps multi-month LEO crewed missions (ISS Exp 1, Crew Dragon Demo-2, STS-1) locked to Earth orbit with 0 chord sag', () => {
    config.planetScale = 1 / REAL_PLANET_SCALE_FACTOR; // 1:1 Real scale

    const cases: Array<{ id: string; iso: string; expectedMaxKm: number }> = [
      { id: 'issExp1', iso: '2000-12-15T12:00:00Z', expectedMaxKm: 7500 },
      { id: 'crewDemo2', iso: '2020-07-01T12:00:00Z', expectedMaxKm: 7500 },
      { id: 'sts1', iso: '1981-04-13T12:00:00Z', expectedMaxKm: 7500 },
      { id: 'vostok1', iso: '1961-04-12T06:55:00Z', expectedMaxKm: 7500 },
    ];

    for (const c of cases) {
      expect(isLeoEarthMission(c.id)).toBe(true);
      const t = new Date(c.iso).getTime();
      const st = getLeoMissionHelioState(c.id, t);
      expect(st).not.toBeNull();

      const earthScene = getBodyPosition('Earth', new Date(t)).multiplyScalar(AU_TO_SCENE);
      const distKm = (st!.position.distanceTo(earthScene) / AU_TO_SCENE) * 149_597_870.7;
      // Earth radius (6371 km) + LEO alt (250–620 km) => ~6620..7000 km from Earth center!
      expect(distKm).toBeGreaterThan(6450);
      expect(distKm).toBeLessThan(c.expectedMaxKm);

      const ribbon = buildLiveLeoOrbitWindow(c.id, t, 120);
      expect(ribbon).not.toBeNull();
      expect(ribbon!.length).toBeGreaterThanOrEqual(120);
    }
  });

  it('builds smooth Earth-following cislunar trajectories (Apollo 11 & Artemis II) without heliocentric chord sag', () => {
    config.planetScale = 1 / REAL_PLANET_SCALE_FACTOR;

    for (const id of ['apollo11', 'apollo8', 'apollo13', 'apollo17', 'artemis2']) {
      const m = missionData.find((item) => item.id === id)!;
      const pts = buildSmoothNonBinaryTrajectory(m);
      expect(pts).not.toBeNull();
      expect(pts!.length).toBeGreaterThan(200);

      // Every point along a cislunar mission must remain within ~650,000 km (~0.0044 AU) of Earth
      for (const p of pts!) {
        const earthAU = getBodyPosition('Earth', new Date(p.date));
        const dAU = Math.hypot(p.pos.x - earthAU.x, p.pos.y - earthAU.y, p.pos.z - earthAU.z);
        expect(dAU, `${id} drifted ${(dAU * 149597870.7).toFixed(0)} km from Earth`).toBeLessThan(
          0.005
        );
      }
    }
  });

  it('builds physically bounded prograde interplanetary trajectories without NaNs or Sun-piercing chords', () => {
    config.planetScale = 1.0;

    for (const id of [
      'europaClipper',
      'juice',
      'psyche',
      'bepiColombo',
      'lucy',
      'osirisApex',
      'hera',
      'solarOrbiter',
      'dawn',
      'messenger',
      'hayabusa2',
    ]) {
      const m = missionData.find((item) => item.id === id)!;
      const pts = buildSmoothNonBinaryTrajectory(m);
      expect(pts, `Trajectory for ${id} should build`).not.toBeNull();
      expect(pts!.length).toBeGreaterThan(50);

      let minR = Infinity;
      let maxR = 0;
      for (const p of pts!) {
        expect(Number.isFinite(p.pos.x) && Number.isFinite(p.pos.y) && Number.isFinite(p.pos.z)).toBe(
          true
        );
        const r = Math.hypot(p.pos.x, p.pos.y, p.pos.z);
        if (r < minR) minR = r;
        if (r > maxR) maxR = r;
      }
      // Must stay outside the Sun (> 0.15 AU) and within realistic Solar System bounds (< 10 AU)
      expect(minR, `${id} min radius ${minR} AU`).toBeGreaterThan(0.15);
      expect(maxR, `${id} max radius ${maxR} AU`).toBeLessThan(10.0);
    }
  });
});
