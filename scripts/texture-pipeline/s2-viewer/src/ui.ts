import GUI from 'lil-gui';
import * as THREE from 'three';
import { S2_PLANETS, type S2PlanetId } from '../../../../src/config/tilesetUrls';
import type { S2Tile } from '../../../../src/core/tiles/S2Tile';
import type { S2Tileset } from '../../../../src/core/tiles/S2Tileset';
import type { Viewer } from './Viewer';

export class Interface {
  private gui: GUI;
  private tileset: S2Tileset;
  private viewer: Viewer;
  private mouseInfo = { face: -1, zoom: -1, x: -1, y: -1 };
  private folders: Map<string, GUI> = new Map();

  constructor(tileset: S2Tileset, viewer: Viewer) {
    this.tileset = tileset;
    this.viewer = viewer;
    this.gui = new GUI({ title: 'S2 Viewer' });

    this.init();
  }

  public setTileset(tileset: S2Tileset): void {
    const folderStates = new Map<string, boolean>();
    for (const [name, folder] of this.folders.entries()) {
      folderStates.set(name, folder._closed);
    }
    const rootClosed = this.gui._closed;

    this.gui.destroy();
    this.folders.clear();
    this.tileset = tileset;
    this.gui = new GUI({ title: 'S2 Viewer' });
    this.init();

    for (const [name, wasClosed] of folderStates.entries()) {
      const folder = this.folders.get(name);
      if (folder) {
        if (wasClosed) folder.close();
        else folder.open();
      }
    }
    if (rootClosed) this.gui.close();
  }

  private addTrackedFolder(title: string): GUI {
    const folder = this.gui.addFolder(title);
    this.folders.set(title, folder);
    return folder;
  }

  private cyclePlanet(delta: number): void {
    const idx = S2_PLANETS.findIndex((p) => p.id === this.viewer.currentPlanet);
    const baseIdx = idx >= 0 ? idx : 0;
    const nextIdx = (baseIdx + delta + S2_PLANETS.length) % S2_PLANETS.length;
    this.viewer.loadPlanet(S2_PLANETS[nextIdx].id);
  }

  private init() {
    // --- Celestial Body Selector (collapsible folder at top) ---
    const bodyFolder = this.addTrackedFolder('Body');
    const bodyOptions: Record<string, string> = {};
    if (this.viewer.currentPlanet === 'custom') {
      bodyOptions['Custom URL'] = 'custom';
    }
    for (const planet of S2_PLANETS) {
      bodyOptions[planet.label] = planet.id;
    }

    const bodyState = {
      body: this.viewer.currentPlanet,
    };

    bodyFolder
      .add(bodyState, 'body', bodyOptions)
      .name('Target')
      .onChange((value: string) => {
        if (value !== 'custom') {
          this.viewer.loadPlanet(value as S2PlanetId);
        }
      });

    // Single compact action row: ◀ Prev | Next ▶ | ↺ Reset (styled natively like lil-gui function buttons)
    const actionRow = document.createElement('div');
    actionRow.className = 'controller function';
    actionRow.style.display = 'flex';
    actionRow.style.gap = '4px';

    const makeBtn = (label: string, title: string, onClick: () => void): HTMLButtonElement => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = label;
      btn.title = title;
      Object.assign(btn.style, {
        flex: '1',
        height: 'var(--widget-height)',
        lineHeight: 'var(--widget-height)',
        padding: '0 4px',
        border: '0',
        borderRadius: 'var(--widget-border-radius)',
        background: 'var(--widget-color)',
        color: 'var(--text-color)',
        fontFamily: 'var(--font-family)',
        fontSize: 'var(--font-size)',
        cursor: 'pointer',
        textAlign: 'center',
      });
      btn.addEventListener('mouseenter', () => {
        btn.style.background = 'var(--hover-color)';
      });
      btn.addEventListener('mouseleave', () => {
        btn.style.background = 'var(--widget-color)';
      });
      btn.addEventListener('click', onClick);
      return btn;
    };

    actionRow.appendChild(makeBtn('◀ Prev', 'Previous celestial body', () => this.cyclePlanet(-1)));
    actionRow.appendChild(makeBtn('Next ▶', 'Next celestial body', () => this.cyclePlanet(1)));
    actionRow.appendChild(makeBtn('↺ Reset', 'Reset orbit view', () => this.viewer.resetView()));
    bodyFolder.$children.appendChild(actionRow);

    const debugFolder = this.addTrackedFolder('Debug').close();

    this.gui
      .add(this.viewer, 'isFocusMode')
      .name('Focus Mode')
      .onChange((v: boolean) => {
        this.viewer.setFocusMode(v);
      });

    debugFolder
      .add(this.tileset.debug, 'showBoundingBoxes')
      .name('Show Bounds')
      .onChange(() => {
        // Trigger update to refresh visibility
        // We might need a force update method or just wait for next frame loop
        this.tileset.update();
      });

    if (this.viewer.refSphere) {
      debugFolder.add(this.viewer.refSphere, 'visible').name('Show Sphere Mesh');
    }

    debugFolder
      .add(this.tileset.debug, 'wireframe')
      .name('Wireframe')
      .onChange(() => {
        // Iterate all loaded tiles and update material
        this.updateWireframeRecursive(this.tileset.rootTiles);
      });

    debugFolder
      .add(this.tileset.debug, 'colorByLevel')
      .name('Color by Level')
      .onChange(() => {
        this.updateColorRecursive(this.tileset.rootTiles);
      });

    debugFolder
      .add(this.tileset.debug, 'showNormals')
      .name('Show Normals (Debug)')
      .onChange(() => {
        // Auto-updates in render loop
        this.tileset.update();
      });

    debugFolder
      .add(this.tileset.debug, 'showOccPoints')
      .name('Show OccPointers')
      .onChange(() => {
        // Trigger update
        this.tileset.update();
      });

    debugFolder
      .add(this.tileset.debug, 'enableHorizonCulling')
      .name('Horizon Cull')
      .onChange(() => {
        this.tileset.update();
      });

    debugFolder.add(this.tileset.debug, 'disableHeightmap').name('Disable Heightmap');

    debugFolder
      .add(this.tileset.debug, 'enablePanSharpening')
      .name('Enable Pan-Sharpening')
      .onChange((v: boolean) => {
        const updateMaterialsRecursive = (tiles: S2Tile[]) => {
          for (const tile of tiles) {
            if (tile.sceneObject) {
              tile.sceneObject.traverse((child: THREE.Object3D) => {
                if ((child as THREE.Mesh).isMesh && (child as THREE.Mesh).material) {
                  const mat = (child as THREE.Mesh).material as any;
                  if (mat.uniforms && mat.uniforms.uEnablePanSharpening) {
                    mat.uniforms.uEnablePanSharpening.value = v;
                  }
                }
              });
            }
            if (tile.children.length > 0) {
              updateMaterialsRecursive(tile.children);
            }
          }
        };
        updateMaterialsRecursive(this.tileset.rootTiles);
      });

    debugFolder
      .add(this.tileset.debug, 'colorSmoothness', 0, 3, 0.1)
      .name('Color Smoothness');

    debugFolder
      .add(this.tileset.debug, 'polarUvMode', 0, 8, 1)
      .name('Polar UV Mode (0-8)')
      .onChange((v: number) => {
        // Directly update all materials with the new polar UV mode
        const updateMaterialsRecursive = (tiles: S2Tile[]) => {
          for (const tile of tiles) {
            if (tile.sceneObject) {
              tile.sceneObject.traverse((child: THREE.Object3D) => {
                if ((child as THREE.Mesh).isMesh && (child as THREE.Mesh).material) {
                  const mat = (child as THREE.Mesh).material as any;
                  if (mat.uniforms && mat.uniforms.uPolarUvMode) {
                    mat.uniforms.uPolarUvMode.value = v;
                  }
                }
              });
            }
            if (tile.children.length > 0) {
              updateMaterialsRecursive(tile.children);
            }
          }
        };
        updateMaterialsRecursive(this.tileset.rootTiles);
      });

    debugFolder
      .add(this.tileset.debug, 'globalContentScale', 0.000001, 2000000.0)
      .name('Scale (Wide Range)')
      .onChange((v: number) => {
        this.updateScaleRecursive(this.tileset.rootTiles, v);
      });

    // Seam Checker
    debugFolder
      .add(
        {
          checkSeams: () => {
            this.tileset.checkSeams();
          },
        },
        'checkSeams'
      )
      .name('Check Seams (Console)');

    debugFolder
      .add(
        {
          logPixels: () => {
            this.tileset.logHeightmapStats();
          },
        },
        'logPixels'
      )
      .name('Log Heightmap Pixels');

    // --- Refinement & Camera ---
    const tuningFolder = this.addTrackedFolder('Refinement & Camera');

    tuningFolder.add(this.tileset, 'maxScreenSpaceError', 0, 100).name('Max SSE');

    tuningFolder
      .add(this.tileset, 'maxScreenSpaceErrorHysteresis', 1.0, 2.0, 0.01)
      .name('SSE Hysteresis');

    tuningFolder
      .add(this.tileset.performance, 'guardFrustumRatio', 1.0, 2.0, 0.01)
      .name('Guard Band Ratio');

    tuningFolder
      .add(this.tileset.debug, 'horizonCullSafetyFactor', 1.0, 2.0, 0.01)
      .name('Horizon Safety');

    tuningFolder
      .add(this.viewer, 'adaptiveScalingAltitude', 0, 10000000, 1000)
      .name('Camera Scaling Alt');

    // --- Stats ---
    const statsFolder = this.addTrackedFolder('Stats');
    statsFolder.add(this.tileset.stats, 'visible').name('Visible Tiles').listen().disable();
    statsFolder.add(this.tileset.stats, 'loaded').name('Loaded Tiles').listen().disable();
    statsFolder.add(this.tileset.stats, 'refined').name('Refined (Parents)').listen().disable();
    statsFolder.add(this.tileset.stats, 'culledFrustum').name('Frustum Culled').listen().disable();
    statsFolder.add(this.tileset.stats, 'culledHorizon').name('Horizon Culled').listen().disable();
    statsFolder.add(this.tileset.stats, 'culledSSE').name('SSE Reached').listen().disable();

    // Scheduler Stats
    const schedulerFolder = this.addTrackedFolder('Scheduler');
    schedulerFolder.add(this.tileset.scheduler.stats, 'queued').name('Queued').listen().disable();
    schedulerFolder.add(this.tileset.scheduler.stats, 'active').name('Active').listen().disable();
    schedulerFolder.close();

    statsFolder.close();

    // --- Persistence ---
    const perfFolder = this.addTrackedFolder('Persistence').close();
    perfFolder
      .add(this.tileset.persistence, 'priorityLoadLevel', 0, 5, 1)
      .name('Priority Load Lvl')
      .onChange(() => {
        // Re-trigger load for roots if needed?
        // Actually priority load is mostly for startup.
      });
    perfFolder
      .add(this.tileset.persistence, 'cancellationThreshold', 0, 5, 1)
      .name('Network Persist Lvl');
    perfFolder.add(this.tileset.persistence, 'unloadThreshold', 0, 5, 1).name('Memory Persist Lvl');

    // --- Performance ---
    const perfFolder2 = this.addTrackedFolder('Performance').close();
    perfFolder2
      .add(this.tileset.performance, 'maxActiveDownloads', 1, 32, 1)
      .name('Max Downloads')
      .onChange((v: number) => {
        this.tileset.scheduler.setLimit(v);
      });
    perfFolder2
      .add(this.tileset.performance, 'maxCacheSize', 100, 5000, 100)
      .name('Max Cache Size')
      .onChange(() => {
        // Force immediate cleanup attempt
        (this.tileset as any).cleanup();
      });
    perfFolder2
      .add(this.tileset.performance, 'unloadTimeFrames', 60, 3600, 60)
      .name('Unload Time (Frames)');

    // --- Lighting & Shading ---
    if (this.viewer.dirLight) {
      const lightFolder = this.addTrackedFolder('Lighting');
      const sun = this.viewer.dirLight;

      // Intensity & Exposure
      lightFolder.add(sun, 'intensity', 0, 10, 0.1).name('Sun Intensity');

      if (this.viewer.ambLight) {
        lightFolder.add(this.viewer.ambLight, 'intensity', 0, 1, 0.002).name('Ambient Intensity');
      }

      lightFolder.add(this.viewer.renderer, 'toneMappingExposure', 0.2, 3.0, 0.05).name('Exposure');

      // Lunar Regolith & Relief Shading
      lightFolder.add(this.tileset.shading, 'roughness', 0, 1, 0.01).name('Roughness (Oren-Nayar)');
      lightFolder
        .add(this.tileset.shading, 'regolithFactor', 0, 1, 0.01)
        .name('Regolith Backscatter');
      lightFolder.add(this.tileset.shading, 'reliefStrength', 0, 3, 0.05).name('Relief Strength');
      lightFolder.add(this.tileset.shading, 'normalSharpness', 0, 1, 0.05).name('Normal Sharpness');
      lightFolder.add(this.tileset.shading, 'microBumpStrength', 0, 0.6, 0.01).name('Albedo Micro-Bump');
      lightFolder.add(this.tileset.shading, 'selfShadowStrength', 0, 1, 0.05).name('Crater Self-Shadows');
      lightFolder
        .add(this.tileset.shading, 'detailStrength', 0, 1.5, 0.05)
        .name('Surface Detail (Landing)');
      lightFolder
        .add(this.tileset.virtualLanding, 'enabled')
        .name('Virtual Landing (L7-11)');
      lightFolder
        .add(this.tileset.virtualLanding, 'maxZoom', 6, 11, 1)
        .name('Landing Max Zoom');
      lightFolder
        .add(this.tileset.virtualLanding, 'displacementStrength', 0, 2.0, 0.05)
        .name('3D Crater/Hill Relief');

      // Position (Direction)
      lightFolder.add(sun.position, 'x', -100, 100, 1).name('Sun X');
      lightFolder.add(sun.position, 'y', -100, 100, 1).name('Sun Y');
      lightFolder.add(sun.position, 'z', -100, 100, 1).name('Sun Z');
    }

    // --- Atmosphere & Clouds (shown for Earth, Mars, Venus) ---
    if (this.viewer.atmosphereLayer) {
      const atmo = this.viewer.atmosphereLayer;
      const atmoFolder = this.addTrackedFolder('Atmosphere & Clouds');
      atmoFolder.add(atmo, 'atmosphereEnabled').name('Atmosphere Halo');
      atmoFolder.add(atmo, 'atmosphereIntensity', 0, 2.0, 0.05).name('Halo Intensity');
      if (atmo.preset.hasClouds) {
        atmoFolder.add(atmo, 'cloudsEnabled').name('Cloud Layer');
        atmoFolder.add(atmo, 'cloudOpacity', 0, 1.0, 0.02).name('Cloud Opacity');
        atmoFolder.add(atmo, 'cloudDriftSpeed', 0, 0.02, 0.0005).name('Cloud Drift');
      }
    }

    const mouseFolder = this.addTrackedFolder('Mouse Over').close();
    this.mouseInfo = {
      face: -1,
      zoom: -1,
      x: -1,
      y: -1,
    };
    mouseFolder.add(this.mouseInfo, 'face').name('Face').listen().disable();
    mouseFolder.add(this.mouseInfo, 'zoom').name('Level').listen().disable();
    mouseFolder.add(this.mouseInfo, 'x').name('X').listen().disable();
    mouseFolder.add(this.mouseInfo, 'y').name('Y').listen().disable();

    // --- Tile Inspector ---
    const inspectorFolder = this.addTrackedFolder('Tile Inspector').close();
    const inspector = {
      face: 0,
      zoom: 0,
      x: 0,
      y: 0,
      reason: 'Enter tile coords...',
      frustumCulled: false,
      horizonCulled: false,
      sseMet: false,
      sse: '',
      distCam: '',
      distOcc: '',
      angleCam: '',
      angleOcc: '',
      limit: '',
      theta: '',
      sceneVisible: false,
      isRefined: false,
    };

    inspectorFolder.add(inspector, 'face', 0, 5, 1).listen();
    inspectorFolder.add(inspector, 'zoom', 0, 20, 1).listen();
    inspectorFolder.add(inspector, 'x', 0, 1000000, 1).listen();
    inspectorFolder.add(inspector, 'y', 0, 1000000, 1).listen();

    inspectorFolder.add(inspector, 'reason').name('Status/Reason').listen().disable();
    inspectorFolder.add(inspector, 'frustumCulled').name('Frustum Culled').listen().disable();
    inspectorFolder.add(inspector, 'horizonCulled').name('Horizon Culled').listen().disable();
    inspectorFolder.add(inspector, 'sseMet').name('SSE Met').listen().disable();
    inspectorFolder.add(inspector, 'sse').name('Current SSE').listen().disable();
    inspectorFolder.add(inspector, 'distCam').name('Cam Dist').listen().disable();
    inspectorFolder.add(inspector, 'distOcc').name('Occ Dist').listen().disable();
    inspectorFolder.add(inspector, 'angleCam').name('Cam Angle').listen().disable();
    inspectorFolder.add(inspector, 'angleOcc').name('Occ Angle').listen().disable();
    inspectorFolder.add(inspector, 'limit').name('Limit Angle').listen().disable();
    inspectorFolder.add(inspector, 'theta').name('Actual Angle').listen().disable();
    inspectorFolder.add(inspector, 'sceneVisible').name('In Scene').listen().disable();
    inspectorFolder.add(inspector, 'isRefined').name('Is Refined').listen().disable();

    // Attach to this instance for update
    (this as any).inspector = inspector;
  }

  public update() {
    if (this.viewer.hoveredTile) {
      const tile = this.viewer.hoveredTile;
      this.mouseInfo.face = tile.face;
      this.mouseInfo.zoom = tile.zoom;
      this.mouseInfo.x = tile.x;
      this.mouseInfo.y = tile.y;
    } else {
      this.mouseInfo.face = -1;
      this.mouseInfo.zoom = -1;
      this.mouseInfo.x = -1;
      this.mouseInfo.y = -1;
    }

    // Update Inspector
    const inspector = (this as any).inspector;
    if (inspector) {
      if (this.viewer.hoveredTile) {
        inspector.face = this.mouseInfo.face;
        inspector.zoom = this.mouseInfo.zoom;
        inspector.x = this.mouseInfo.x;
        inspector.y = this.mouseInfo.y;
      }
      const res = this.tileset.findTile(inspector.face, inspector.zoom, inspector.x, inspector.y);
      const displayTile = res.tile || res.closest;

      if (displayTile) {
        const status = this.tileset.getTileStatus(displayTile);
        inspector.reason = res.tile ? status.reason : res.reason;
        inspector.frustumCulled = status.frustumCulled;
        inspector.horizonCulled = status.horizonCulled;
        inspector.sseMet = status.sseMet;
        inspector.sse = `${status.sse} / ${status.sseThreshold}`;
        inspector.distCam = status.distCam;
        inspector.distOcc = status.distOcc;
        inspector.angleCam = status.angleCamDeg;
        inspector.angleOcc = status.angleOccDeg;
        inspector.limit = status.limitAngleDeg;
        inspector.theta = status.thetaDeg;
        inspector.sceneVisible = status.sceneVisible;
        inspector.isRefined = status.isRefined;
      } else {
        inspector.reason = res.reason || 'NOT FOUND';
        inspector.frustumCulled = false;
        inspector.horizonCulled = false;
        inspector.sseMet = false;
        inspector.sse = '-';
        inspector.distCam = '-';
        inspector.distOcc = '-';
        inspector.angleCam = '-';
        inspector.angleOcc = '-';
        inspector.limit = '-';
        inspector.theta = '-';
        inspector.sceneVisible = false;
        inspector.isRefined = false;
      }
    }
  }

  private updateWireframeRecursive(tiles: S2Tile[]) {
    for (const tile of tiles) {
      if (tile.sceneObject) {
        // Apply Wireframe
        tile.sceneObject.traverse((obj: THREE.Object3D) => {
          if ((obj as THREE.Mesh).isMesh && (obj as THREE.Mesh).material) {
            const mesh = obj as THREE.Mesh;
            // Handle array of materials or single
            if (Array.isArray(mesh.material)) {
              mesh.material.forEach((m: THREE.Material) => {
                const mat = m as THREE.MeshStandardMaterial;
                mat.wireframe = this.tileset.debug.wireframe;
              });
            } else {
              (mesh.material as THREE.MeshStandardMaterial).wireframe =
                this.tileset.debug.wireframe;
            }
          }
        });
      }
      if (tile.children.length > 0) {
        this.updateWireframeRecursive(tile.children);
      }
    }
  }

  private updateScaleRecursive(tiles: S2Tile[], scale: number) {
    for (const tile of tiles) {
      if (tile.sceneObject) {
        tile.sceneObject.scale.set(scale, scale, scale);
        tile.sceneObject.updateMatrix();
        tile.sceneObject.updateMatrixWorld(true);
      }
      if (tile.children.length > 0) {
        this.updateScaleRecursive(tile.children, scale);
      }
    }
  }

  private updateColorRecursive(tiles: S2Tile[]) {
    for (const tile of tiles) {
      if (tile.sceneObject) {
        tile.updateDebugVisuals(true);
      }
      if (tile.children.length > 0) {
        this.updateColorRecursive(tile.children);
      }
    }
  }
}
