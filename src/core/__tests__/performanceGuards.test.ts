import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { config } from '../../config';
import { ensureMissionLoaded, initializeMissions } from '../../features/missions/geometry';
import { missionLines } from '../../features/missions/state';
import { CompositionManager } from '../../managers/CompositionManager';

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
    } as unknown as THREE.WebGLRenderer;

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
});
