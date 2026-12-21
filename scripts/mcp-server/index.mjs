import fs from 'node:fs/promises';
import path from 'node:path';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';

const BRIDGE_BASE = (process.env.WHITE_RABBIT_BRIDGE_URL || 'http://127.0.0.1:5173/__mcp_bridge').replace(
  /\/+$/,
  ''
);

async function bridgeGetClients() {
  const res = await fetch(`${BRIDGE_BASE}/clients`, { method: 'GET' });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || `HTTP ${res.status}`);
  return json.clients || [];
}

async function bridgeCommand({ kind, clientId, action, args = {}, timeoutMs = 12_000 }) {
  const res = await fetch(`${BRIDGE_BASE}/command`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ kind, clientId, action, args, timeoutMs }),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || `HTTP ${res.status}`);
  return json;
}

function jsonToolResult(data) {
  return {
    content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
  };
}

const server = new McpServer({
  name: 'white-rabbit',
  version: '1.0.0',
});

// 1. Discover connected browser tabs (main-sim & s2-viewer)
server.registerTool(
  'wr_list_clients',
  {
    description:
      'List all active White Rabbit dev browser tabs (main-sim and s2-viewer) connected to the local Vite MCP bridge.',
    inputSchema: {},
  },
  async () => {
    const clients = await bridgeGetClients();
    return jsonToolResult({ bridgeUrl: BRIDGE_BASE, count: clients.length, clients });
  }
);

// 2. Main Simulation: Telemetry
server.registerTool(
  'sim_telemetry',
  {
    description:
      'Read live telemetry from the running White Rabbit main solar system simulation (FPS, renderer memory, coordinate system, reference plane, focused body, zodiac status, Moon/Mars S2 globe state).',
    inputSchema: {
      clientId: z.string().optional().describe('Optional specific main-sim clientId'),
    },
  },
  async ({ clientId }) => {
    const res = await bridgeCommand({ kind: 'main-sim', clientId, action: 'sim_telemetry' });
    return jsonToolResult(res.result);
  }
);

// 3. Main Simulation: Focus Body
server.registerTool(
  'sim_focus',
  {
    description:
      'Focus the White Rabbit main simulation camera on any celestial body (e.g. Moon, Mars, Earth, Saturn, Jupiter, Sun) with optional planetScale and close-approach distance multiplier.',
    inputSchema: {
      body: z.string().describe('Body name, e.g. "Moon", "Mars", "Earth", "Saturn"'),
      distMul: z
        .number()
        .positive()
        .optional()
        .describe('Optional distance in visual radii (e.g. 2.5 for close orbit / S2 activation)'),
      planetScale: z
        .number()
        .positive()
        .optional()
        .describe('Optional display planet scale (e.g. 1.0 for realistic 1x scale)'),
      waitMs: z.number().min(0).max(5000).optional().describe('Optional settle delay in ms'),
      clientId: z.string().optional(),
    },
  },
  async (args) => {
    const res = await bridgeCommand({
      kind: 'main-sim',
      clientId: args.clientId,
      action: 'sim_focus',
      args,
    });
    return jsonToolResult(res.result);
  }
);

// 4. Main Simulation: Set State (extended with locale, cameraMode, cinemaMode, cutaways, Earth layers & windows)
server.registerTool(
  'sim_set_state',
  {
    description:
      'Update live state of the White Rabbit main simulation (date, pause, speed, planetScale, coordinateSystem, referencePlane, enableS2Terrain, showPlanetColors, locale, cameraMode, cinemaMode, stationaryLock, cutaway, earthLayers, windows) without reloading.',
    inputSchema: {
      date: z.string().optional().describe('ISO date string, e.g. "1969-07-20T20:17:00Z"'),
      paused: z.boolean().optional(),
      simulationSpeed: z.number().optional(),
      planetScale: z.number().positive().optional(),
      coordinateSystem: z
        .enum(['Heliocentric', 'Geocentric', 'Tychonic', 'Barycentric'])
        .optional(),
      referencePlane: z.enum(['Ecliptic', 'Equatorial']).optional(),
      enableS2Terrain: z.boolean().optional(),
      showPlanetColors: z.boolean().optional(),
      locale: z
        .enum(['en', 'de', 'nl', 'fr', 'es', 'pt', 'ru', 'ar', 'zh', 'ja'])
        .optional()
        .describe('Switch live UI language'),
      cameraMode: z.enum(['orbit', 'freefly', 'surface']).optional(),
      cinemaMode: z.boolean().optional(),
      stationaryLock: z.boolean().optional(),
      cutaway: z
        .object({
          body: z.string(),
          enabled: z.boolean(),
        })
        .optional()
        .describe('Toggle 1/8 interior cutaway on any supported body (e.g. Sun, Earth, Mars, Jupiter)'),
      earthLayers: z
        .object({
          clouds: z.boolean().optional(),
          liveClouds: z.boolean().optional(),
          cloudShadows: z.boolean().optional(),
          seasons: z.boolean().optional(),
          nightLights: z.boolean().optional(),
          atmosphere: z.boolean().optional(),
          borders: z.boolean().optional(),
          states: z.boolean().optional(),
          districts: z.boolean().optional(),
          flags: z.boolean().optional(),
          labels: z.boolean().optional(),
        })
        .optional()
        .describe('Toggle any of Earth visual/cartographic layers live'),
      windows: z
        .record(z.string(), z.boolean())
        .optional()
        .describe('Show/hide floating windows by id (finder-window, visual-tools, radar-window, time-window, object-info-window, navigation-window, music-window)'),
      gamma: z.number().min(0.2).max(3.5).optional().describe('Override exposure/gamma'),
      headlamp: z
        .union([
          z.boolean(),
          z.number().min(0).max(3),
          z.object({ intensity: z.number().min(0).max(3).optional(), color: z.string().optional() }),
        ])
        .optional()
        .describe('Camera-aligned Planetarium Headlamp fill light for dark night sides & polar craters'),
      highlights: z
        .array(z.record(z.string(), z.unknown()))
        .optional()
        .describe('Set live 3D body, surface beacon, spacecraft or UI highlights (pass [] to clear)'),
      guides: z
        .record(z.string(), z.boolean())
        .optional()
        .describe('Toggle visual guide layers (showSmallBodies, showEarthConstellations, showEarthDebris, showHeliosphere, showOortCloud, showSpacecraftFleets, showExoplanets, showExtragalactic, showCosmicWeb)'),
      missions: z
        .record(z.string(), z.boolean())
        .optional()
        .describe('Toggle any mission trajectory on/off lazily by id (e.g. { apollo11: true, voyager1: true })'),
      flyGalactic3D: z
        .string()
        .optional()
        .describe('Fly directly to a 3D Galactic Deep-Sky Object by id or alias (e.g. "Sgr A*", "M1", "Cygnus X-1")'),
      resetHome: z
        .boolean()
        .optional()
        .describe('Exit focus/surface mode and return cleanly to the Solar System overview'),
      clientId: z.string().optional(),
    },
  },
  async (args) => {
    const res = await bridgeCommand({
      kind: 'main-sim',
      clientId: args.clientId,
      action: 'sim_set_state',
      args,
    });
    return jsonToolResult(res.result);
  }
);

// 4b. Main Simulation: Fly to Exact Geographic Lat/Lon on any Planet/Moon
server.registerTool(
  'sim_fly_latlon',
  {
    description:
      'Focus a planet or moon in the main simulation and fly the camera directly over exact geographic coordinates (latDeg, lonDeg) at altKm above the surface (or distMul body radii). Ideal for inspecting Mars Z7 craters, Earth borders, or Moon landing sites.',
    inputSchema: {
      body: z.string().describe('Body name, e.g. "Earth", "Mars", "Moon", "Mercury"'),
      latDeg: z.number().min(-90).max(90),
      lonDeg: z.number().min(-180).max(180),
      altKm: z
        .number()
        .min(0)
        .optional()
        .describe('Target altitude above mean surface in kilometers (e.g. 50, 200, 1200)'),
      distMul: z
        .number()
        .positive()
        .optional()
        .describe('Alternative distance from body center in radii (e.g. 1.05, 1.35)'),
      waitMs: z
        .number()
        .min(0)
        .max(8000)
        .optional()
        .describe('Time to let tiles stream & settle before returning stats (default 1200ms)'),
      clientId: z.string().optional(),
    },
  },
  async (args) => {
    const res = await bridgeCommand({
      kind: 'main-sim',
      clientId: args.clientId,
      action: 'sim_fly_latlon',
      args,
      timeoutMs: (args.waitMs || 1200) + 6000,
    });
    return jsonToolResult(res.result);
  }
);

// 4c. Main Simulation: Deep S2 Tile & Virtual Landing Telemetry
server.registerTool(
  'sim_s2_stats',
  {
    description:
      'Inspect deep live S2 tile metrics directly inside the main simulation (faceMaxZoom, visibleByZoom, realVisible vs virtualVisible, loading/failed counts, exact altitudeMeters, terrainHeightMeters, cameraNear, rotateSpeed, scaleFactor).',
    inputSchema: {
      body: z
        .string()
        .optional()
        .describe('Optional specific S2 planet id (e.g. "mars", "earth", "moon"); defaults to all active S2 globes'),
      clientId: z.string().optional(),
    },
  },
  async (args) => {
    const res = await bridgeCommand({
      kind: 'main-sim',
      clientId: args.clientId,
      action: 'sim_s2_stats',
      args,
    });
    return jsonToolResult(res.result);
  }
);

// 4d. Main Simulation: Planetarium Tour Director
server.registerTool(
  'sim_tour_control',
  {
    description:
      'Control guided Planetarium Tours live in the main simulation: list built-in tours, start a built-in tour or custom declarative TourDefinition JSON (supporting targetBody, targetMission, targetSpacecraft, surfaceLatLon, visuals.cutaway, interiorLabels, surfaceLabels, scalePreset, orbits, earth layers, cinemaMode, waitForSpeech, auto-restore), load a shareable #tour=<id>, publish/share a tour to a permanent https://whiterabbit.vision/#tour=<id> link, jump to stepIndex, pause/resume, or stop.',
    inputSchema: {
      action: z.enum(['list', 'start', 'loadById', 'share', 'step', 'pause', 'stop']),
      tourId: z.string().optional().describe('Built-in tour id (action="start") or shareable R2 tour id (action="loadById")'),
      stepIndex: z.number().int().min(0).optional().describe('Chapter index for action="step"'),
      customTour: z
        .record(z.string(), z.unknown())
        .optional()
        .describe('Custom declarative TourDefinition JSON (v2 with visuals, cutaways, missions, spacecraft) for action="start" or "share"'),
      clientId: z.string().optional(),
    },
  },
  async (args) => {
    const res = await bridgeCommand({
      kind: 'main-sim',
      clientId: args.clientId,
      action: 'sim_tour_control',
      args,
    });
    return jsonToolResult(res.result);
  }
);

// 4e. Main Simulation: Stellarium Ground-Observer Sky View Controller
server.registerTool(
  'sim_sky_view',
  {
    description:
      'Control Stellarium Sky View (lazy-loaded): enter Sky View on any solid planet/moon, jump to a named preset (e.g. "eclipse_2026", "eclipse_2027", "berlin", "atacama", "mars_jezero"), or exit cleanly back to orbit.',
    inputSchema: {
      action: z.enum(['enter', 'preset', 'exit']).default('enter'),
      body: z.string().optional().describe('Target body name for action="enter" (e.g. "Earth", "Moon", "Mars")'),
      presetId: z.string().optional().describe('Preset id for action="preset" (e.g. "eclipse_2026", "berlin")'),
      waitMs: z.number().min(0).max(6000).optional(),
      clientId: z.string().optional(),
    },
  },
  async (args) => {
    const res = await bridgeCommand({
      kind: 'main-sim',
      clientId: args.clientId,
      action: 'sim_sky_view',
      args,
      timeoutMs: (args.waitMs || 800) + 8000,
    });
    return jsonToolResult(res.result);
  }
);

// 4f-2. Main Simulation: Direct Camera Positioning & Sky Aiming
server.registerTool(
  'sim_set_camera',
  {
    description:
      'Position the main simulation camera directly or aim it at exact J2000 sky coordinates (lookAtSky: { raDeg, decDeg, camPos?, camDistLy? }) with optional fovDeg for deterministic visual & picking tests.',
    inputSchema: {
      cameraPos: z.tuple([z.number(), z.number(), z.number()]).optional(),
      target: z.tuple([z.number(), z.number(), z.number()]).optional(),
      virtualOrigin: z.tuple([z.number(), z.number(), z.number()]).optional(),
      lookAtSky: z
        .object({
          raDeg: z.number(),
          decDeg: z.number(),
          camPos: z.tuple([z.number(), z.number(), z.number()]).optional(),
          camDistLy: z.number().nonnegative().optional(),
        })
        .optional(),
      fovDeg: z.number().min(5).max(110).optional(),
      waitMs: z.number().min(0).max(5000).optional(),
      clientId: z.string().optional(),
    },
  },
  async (args) => {
    const res = await bridgeCommand({
      kind: 'main-sim',
      clientId: args.clientId,
      action: 'sim_set_camera',
      args,
    });
    return jsonToolResult(res.result);
  }
);

// 4f-3. Main Simulation: Real Canvas Pointer Test (Hover / Click / Double-Click + Full Picker Diagnostics)
server.registerTool(
  'sim_pointer_test',
  {
    description:
      'Dispatch real DOM mousemove / click / dblclick events on the main WebGL canvas at screen (x, y) or projected J2000 raDec, returning picker hit, hover tooltip, selection reticle, context bar, telemetry strip, and active target state.',
    inputSchema: {
      action: z.enum(['hover', 'click', 'dblclick']).default('click'),
      x: z.number().optional(),
      y: z.number().optional(),
      raDec: z.object({ raDeg: z.number(), decDeg: z.number() }).optional(),
      waitMs: z.number().min(0).max(5000).optional(),
      clientId: z.string().optional(),
    },
  },
  async (args) => {
    const res = await bridgeCommand({
      kind: 'main-sim',
      clientId: args.clientId,
      action: 'sim_pointer_test',
      args,
      timeoutMs: (args.waitMs || 1800) + 6000,
    });
    return jsonToolResult(res.result);
  }
);

// 4f. Main Simulation: Full Earth Atlas Controller
server.registerTool(
  'sim_earth_atlas',
  {
    description:
      'Read, update, or reset all Earth Atlas layers (PC Globe choropleth metric/year/palette, Street/Hybrid/GIBS/Auto-HD map overlays, NOAA Aurora, Global Winds, Ocean Currents, Tectonic Plates, Volcanoes, USGS Earthquakes, Submarine Cables, Impact Craters).',
    inputSchema: {
      reset: z.boolean().optional().describe('Reset all Earth Atlas overlays back to defaults'),
      pcGlobeMetric: z.string().optional(),
      pcGlobeYear: z.number().int().min(1960).max(2025).optional(),
      pcGlobePalette: z.string().optional(),
      pcGlobeOpacity: z.number().min(0).max(1).optional(),
      mapOverlay: z.string().optional(),
      mapOpacity: z.number().min(0).max(1).optional(),
      autoHdSatellite: z.boolean().optional(),
      hdSatelliteSource: z.string().optional(),
      showAuroraOval: z.boolean().optional(),
      showGlobalWinds: z.boolean().optional(),
      showOceanCurrents: z.boolean().optional(),
      showTectonicPlates: z.boolean().optional(),
      showVolcanoes: z.boolean().optional(),
      showEarthquakes: z.boolean().optional(),
      showSubmarineCables: z.boolean().optional(),
      showImpactCraters: z.boolean().optional(),
      clientId: z.string().optional(),
    },
  },
  async (args) => {
    const res = await bridgeCommand({
      kind: 'main-sim',
      clientId: args.clientId,
      action: 'sim_earth_atlas',
      args,
    });
    return jsonToolResult(res.result);
  }
);

// 4g. Main Simulation: Scene Graph & Subsystem Introspection
server.registerTool(
  'sim_scene_graph',
  {
    description:
      'Inspect live Three.js scene graph counts (background/world/foreground visible meshes, points, lines), WebGL error state, GPU memory, registered & lazy-loaded subsystems, per-subsystem CPU timings, and active feature flags.',
    inputSchema: {
      clientId: z.string().optional(),
    },
  },
  async ({ clientId }) => {
    const res = await bridgeCommand({ kind: 'main-sim', clientId, action: 'sim_scene_graph' });
    return jsonToolResult(res.result);
  }
);

// 4h. Main Simulation: State Snapshot Save / Restore (for isolated automated testing)
server.registerTool(
  'sim_snapshot',
  {
    description:
      'Save or restore a complete simulation state snapshot (date, speed, scale, camera pose, focus, Earth Atlas, guides, missions, cutaways) into a named slot so tests and demos leave zero side effects.',
    inputSchema: {
      action: z.enum(['save', 'restore', 'list']).default('save'),
      slot: z.string().optional().describe('Optional slot name (default "default")'),
      clientId: z.string().optional(),
    },
  },
  async (args) => {
    const res = await bridgeCommand({
      kind: 'main-sim',
      clientId: args.clientId,
      action: 'sim_snapshot',
      args,
    });
    return jsonToolResult(res.result);
  }
);

// 4i. Main Simulation: Automated Performance & VRAM Benchmark
server.registerTool(
  'sim_benchmark',
  {
    description:
      'Run a live multi-frame performance & VRAM benchmark in the connected simulation tab (scenarios: "current", "overview", "earth_s2", "multi_planet_lru", or "suite") and return rAF p50/p95/max ms, CPU update ms, GPU submit ms, draw calls, textures, heap MB, and S2 LRU eviction counts.',
    inputSchema: {
      scenario: z.enum(['current', 'overview', 'earth_s2', 'multi_planet_lru', 'suite']).default('current'),
      frames: z.number().int().min(15).max(180).optional(),
      clientId: z.string().optional(),
    },
  },
  async (args) => {
    const res = await bridgeCommand({
      kind: 'main-sim',
      clientId: args.clientId,
      action: 'sim_benchmark',
      args,
      timeoutMs: 28_000,
    });
    return jsonToolResult(res.result);
  }
);

// 5. Main Simulation: Self-Test
server.registerTool(
  'sim_selftest',
  {
    description:
      'Run the built-in live regression self-test inside the main simulation (reference plane, orbit color toggle, window resize, Geocentric switch & shadow light leak check, zodiac alignment, Moon S2 focus).',
    inputSchema: {
      clientId: z.string().optional(),
    },
  },
  async ({ clientId }) => {
    const res = await bridgeCommand({
      kind: 'main-sim',
      clientId,
      action: 'sim_selftest',
      timeoutMs: 15_000,
    });
    return jsonToolResult(res.result);
  }
);

// 6. S2 Viewer: Live Status & Tile Summary
server.registerTool(
  's2_status',
  {
    description:
      'Read live camera pose (lat/lon/alt/terrainHeight), scheduler stats, and per-zoom visible/loaded/loading tile breakdown from the S2 Viewer.',
    inputSchema: {
      clientId: z.string().optional(),
    },
  },
  async ({ clientId }) => {
    const res = await bridgeCommand({ kind: 's2-viewer', clientId, action: 's2_status' });
    return jsonToolResult(res.result);
  }
);

// 7. S2 Viewer: Exact Camera Pose / Pan
server.registerTool(
  's2_set_camera',
  {
    description:
      'Move the S2 Viewer camera to exact geographic coordinates & terrain-relative altitude (with optional oblique tilt/heading), change altitude, or pan by delta degrees, and optionally wait until tiles settle.',
    inputSchema: {
      latDeg: z.number().min(-90).max(90).optional(),
      lonDeg: z.number().min(-360).max(360).optional(),
      altMeters: z.number().positive().optional(),
      tiltDeg: z.number().min(0).max(82).optional(),
      headingDeg: z.number().optional(),
      dLatDeg: z.number().optional().describe('Relative latitude pan in degrees'),
      dLonDeg: z.number().optional().describe('Relative longitude pan in degrees'),
      waitForSettle: z.boolean().optional().describe('Wait for tile scheduler to settle (default true)'),
      onScreenOnly: z.boolean().optional().describe('Wait only for on-screen tiles to settle'),
      timeoutMs: z.number().min(500).max(20_000).optional(),
      clientId: z.string().optional(),
    },
  },
  async (args) => {
    const res = await bridgeCommand({
      kind: 's2-viewer',
      clientId: args.clientId,
      action: 's2_set_camera',
      args,
      timeoutMs: (args.timeoutMs || 5000) + 3000,
    });
    return jsonToolResult(res.result);
  }
);

// 8. S2 Viewer: Sun Lighting Angles
server.registerTool(
  's2_set_sun',
  {
    description: 'Set exact Sun azimuth and elevation angles (degrees) in the S2 Viewer for grazing-light relief inspection.',
    inputSchema: {
      azimuthDeg: z.number(),
      elevationDeg: z.number().min(-90).max(90),
      clientId: z.string().optional(),
    },
  },
  async (args) => {
    const res = await bridgeCommand({
      kind: 's2-viewer',
      clientId: args.clientId,
      action: 's2_set_sun',
      args,
    });
    return jsonToolResult(res.result);
  }
);

// 9. S2 Viewer: Debug / Shading / Virtual Landing Options
server.registerTool(
  's2_set_options',
  {
    description:
      'Live-toggle S2 Viewer debug flags (colorByLevel, wireframe, showNormals, showBoundingBoxes, colorSmoothness), shading params (roughness, reliefStrength, detailStrength), virtualLanding (enabled, maxZoom, displacementStrength), or maxScreenSpaceError.',
    inputSchema: {
      debug: z.record(z.string(), z.union([z.boolean(), z.number()])).optional(),
      shading: z.record(z.string(), z.number()).optional(),
      virtualLanding: z.record(z.string(), z.union([z.boolean(), z.number()])).optional(),
      maxScreenSpaceError: z.number().positive().optional(),
      clientId: z.string().optional(),
    },
  },
  async (args) => {
    const res = await bridgeCommand({
      kind: 's2-viewer',
      clientId: args.clientId,
      action: 's2_set_options',
      args,
    });
    return jsonToolResult(res.result);
  }
);

// 10. S2 Viewer: Inspect Single Tile
server.registerTool(
  's2_inspect_tile',
  {
    description:
      'Inspect exact culling, SSE, horizon occlusion, and load state of a specific S2 tile (face, zoom, x, y).',
    inputSchema: {
      face: z.number().int().min(0).max(5),
      zoom: z.number().int().min(0).max(12),
      x: z.number().int().min(0),
      y: z.number().int().min(0),
      clientId: z.string().optional(),
    },
  },
  async (args) => {
    const res = await bridgeCommand({
      kind: 's2-viewer',
      clientId: args.clientId,
      action: 's2_inspect_tile',
      args,
    });
    return jsonToolResult(res.result);
  }
);

// 11. S2 Viewer: Reproducible Pan Benchmark
server.registerTool(
  's2_benchmark_pan',
  {
    description:
      'Run a reproducible multi-step longitude pan benchmark in the S2 Viewer and return per-step immediateMinZoom, immediateOnScreenLoading, onScreenSettleMs, and finalVisibleByZoom.',
    inputSchema: {
      steps: z.number().int().min(1).max(20).optional().describe('Number of pan steps (default 6)'),
      stepLonDeg: z.number().optional().describe('Degrees per step (default 1.5)'),
      timeoutMs: z.number().min(500).max(10_000).optional(),
      clientId: z.string().optional(),
    },
  },
  async (args) => {
    const res = await bridgeCommand({
      kind: 's2-viewer',
      clientId: args.clientId,
      action: 's2_benchmark_pan',
      args,
      timeoutMs: 28_000,
    });
    return jsonToolResult(res.result);
  }
);

// 12. Shared: Capture Fresh WebGL Canvas Screenshot + Console Logs
server.registerTool(
  'wr_capture_screenshot',
  {
    description:
      'Render a fresh WebGL frame in the connected main-sim or s2-viewer tab and return the PNG image (optionally also writing it to savePath).',
    inputSchema: {
      kind: z.enum(['main-sim', 's2-viewer']).describe('Target app tab'),
      savePath: z.string().optional().describe('Optional local file path to save the PNG'),
      clientId: z.string().optional(),
    },
  },
  async ({ kind, savePath, clientId }) => {
    const res = await bridgeCommand({
      kind,
      clientId,
      action: 'capture_canvas',
      timeoutMs: 12_000,
    });
    const { width, height, mimeType, base64 } = res.result;
    if (savePath) {
      await fs.mkdir(path.dirname(savePath), { recursive: true });
      await fs.writeFile(savePath, Buffer.from(base64, 'base64'));
    }
    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify({
            kind,
            width,
            height,
            savedTo: savePath || null,
          }),
        },
        {
          type: 'image',
          data: base64,
          mimeType: mimeType || 'image/png',
        },
      ],
    };
  }
);

server.registerTool(
  'wr_console_logs',
  {
    description:
      'Fetch recent captured console warnings, console errors, and uncaught exceptions from a connected main-sim or s2-viewer tab.',
    inputSchema: {
      kind: z.enum(['main-sim', 's2-viewer']),
      clear: z.boolean().optional().describe('Clear buffer after reading'),
      clientId: z.string().optional(),
    },
  },
  async ({ kind, clear, clientId }) => {
    const res = await bridgeCommand({
      kind,
      clientId,
      action: 'get_console_logs',
      args: { clear: Boolean(clear) },
    });
    return jsonToolResult(res.result);
  }
);

// 14. Shared: DOM / Bounding-Box / Overlap Inspector
server.registerTool(
  'wr_ui_inspect',
  {
    description:
      'Inspect live viewport metrics (width, height, dpr, isMobile, locale, dir), exact DOM bounding boxes & visibility for CSS selectors, and automatic panel overlap detection in a connected main-sim or s2-viewer tab.',
    inputSchema: {
      kind: z.enum(['main-sim', 's2-viewer']).default('main-sim'),
      selectors: z
        .array(z.string())
        .optional()
        .describe('Optional list of CSS selectors to inspect (defaults to all main floating windows & nav bars)'),
      checkOverlaps: z.boolean().optional().describe('Report bounding-box collisions between visible sibling panels (default true)'),
      clientId: z.string().optional(),
    },
  },
  async (args) => {
    const res = await bridgeCommand({
      kind: args.kind || 'main-sim',
      clientId: args.clientId,
      action: 'ui_inspect',
      args,
    });
    return jsonToolResult(res.result);
  }
);

// 15. Shared: Allowlisted UI Interactions (click, input, drag, scroll)
server.registerTool(
  'wr_ui_action',
  {
    description:
      'Perform allowlisted DOM interactions in a connected dev tab: click a selector, type into an input, scroll a container, or smoothly drag a handle (e.g. .radar-resize-handle or .window-drag-handle) by (dx, dy) pixels.',
    inputSchema: {
      kind: z.enum(['main-sim', 's2-viewer']).default('main-sim'),
      op: z.enum(['click', 'input', 'drag', 'scroll', 'key']),
      selector: z.string().optional().describe('CSS selector of the target DOM element (optional for op="key")'),
      value: z.string().optional().describe('Text value for op="input"'),
      key: z.string().optional().describe('KeyboardEvent.key for op="key" (e.g. "k", "Escape")'),
      code: z.string().optional().describe('KeyboardEvent.code for op="key" (e.g. "KeyK", "Escape")'),
      sequence: z.string().optional().describe('Character sequence to type globally for op="key" (e.g. "farah")'),
      ctrlKey: z.boolean().optional(),
      shiftKey: z.boolean().optional(),
      altKey: z.boolean().optional(),
      dx: z.number().optional().describe('Horizontal drag delta in px for op="drag"'),
      dy: z.number().optional().describe('Vertical drag delta in px for op="drag"'),
      steps: z.number().int().min(2).max(30).optional().describe('Mousemove interpolation steps for op="drag"'),
      scrollTop: z.number().optional(),
      scrollLeft: z.number().optional(),
      clientId: z.string().optional(),
    },
  },
  async (args) => {
    const res = await bridgeCommand({
      kind: args.kind || 'main-sim',
      clientId: args.clientId,
      action: 'ui_action',
      args,
    });
    return jsonToolResult(res.result);
  }
);

const REPO_ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..', '..');
const LOCAL_FEEDBACK_FILE = path.join(REPO_ROOT, 'docs', 'AI_FEEDBACK.md');
const ONLINE_FEEDBACK_URL =
  process.env.WHITE_RABBIT_FEEDBACK_URL ||
  'https://whiterabbit-share-links.live-clouds-mirror.workers.dev/feedback';

// 16. AI Feedback Inbox: Leave structured bug report or suggestion (auto-captures live telemetry!)
server.registerTool(
  'wr_leave_feedback',
  {
    description:
      'Record structured AI feedback (bug report, visual defect, performance issue, or feature suggestion) into docs/AI_FEEDBACK.md with automatic live telemetry snapshot, and optionally mirror it to the online R2 feedback inbox.',
    inputSchema: {
      category: z.enum(['bug', 'suggestion', 'visual', 'performance', 'other']).default('suggestion'),
      severity: z.enum(['low', 'medium', 'high']).default('medium'),
      title: z.string().min(3).max(140),
      message: z.string().min(5).max(2500),
      agentName: z.string().max(80).optional().describe('Optional agent/model name'),
      attachTelemetry: z
        .boolean()
        .optional()
        .describe('Auto-capture live main-sim telemetry & recent console errors if a dev tab is connected (default true)'),
      publishOnline: z
        .boolean()
        .optional()
        .describe('Also POST this entry to the online Cloudflare R2 feedback inbox (default false)'),
    },
  },
  async (args) => {
    let snapshot = null;
    if (args.attachTelemetry !== false) {
      try {
        const tel = await bridgeCommand({ kind: 'main-sim', action: 'sim_telemetry', timeoutMs: 2500 });
        const logs = await bridgeCommand({ kind: 'main-sim', action: 'get_console_logs', args: { clear: false }, timeoutMs: 2500 });
        snapshot = {
          focusTarget: tel.result?.focusTarget ?? null,
          fps: tel.result?.fps ?? null,
          planetScale: tel.result?.planetScale ?? null,
          coordinateSystem: tel.result?.coordinateSystem ?? null,
          recentErrors: (logs.result?.logs || []).slice(-5),
        };
      } catch {
        // Offline / no dev tab open -> still record feedback cleanly
      }
    }

    const iso = new Date().toISOString();
    let existing = '';
    try {
      existing = await fs.readFile(LOCAL_FEEDBACK_FILE, 'utf-8');
    } catch {
      existing =
        '# White Rabbit — AI Feedback & Bug Inbox\n\n> Strukturierter Posteingang für KI-Agenten (Bugs, visuelle Auffälligkeiten, Performance & Ideen).\n\n';
    }

    const badge = `[${args.category.toUpperCase()} · ${args.severity}]`;
    const who = args.agentName ? ` · *${args.agentName}*` : '';
    const ctxLine = snapshot
      ? `\n- **Live-Kontext:** Focus=\`${snapshot.focusTarget ?? 'none'}\`, FPS=\`${snapshot.fps ?? '?'}\`, Scale=\`${snapshot.planetScale ?? '?'}\`, Errors=\`${snapshot.recentErrors.length}\``
      : '';
    const entry = `\n## ${iso.slice(0, 16).replace('T', ' ')} UTC — ${badge} ${args.title}${who}\n${args.message.trim()}${ctxLine}\n`;
    await fs.mkdir(path.dirname(LOCAL_FEEDBACK_FILE), { recursive: true });
    await fs.writeFile(LOCAL_FEEDBACK_FILE, existing + entry, 'utf-8');

    let onlineResult = null;
    if (args.publishOnline) {
      const resp = await fetch(ONLINE_FEEDBACK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'User-Agent': 'WhiteRabbit-MCP/1.0' },
        body: JSON.stringify({
          source: 'ai',
          category: args.category,
          title: args.title,
          message: args.message,
          agentName: args.agentName || 'WhiteRabbit-MCP',
          context: snapshot || undefined,
        }),
      });
      onlineResult = await resp.json();
    }

    return jsonToolResult({
      ok: true,
      savedTo: LOCAL_FEEDBACK_FILE,
      online: onlineResult,
      snapshot,
    });
  }
);

// 17. AI Feedback Inbox: Read local & online feedback items
server.registerTool(
  'wr_read_feedback',
  {
    description:
      'Read recent feedback entries from the local docs/AI_FEEDBACK.md inbox and/or the online Cloudflare R2 feedback inbox (submitted by human visitors or external AI agents).',
    inputSchema: {
      source: z.enum(['both', 'local', 'online']).default('both'),
      limit: z.number().int().min(1).max(50).optional(),
    },
  },
  async ({ source = 'both', limit = 20 }) => {
    const out = {};
    if (source === 'both' || source === 'local') {
      try {
        const md = await fs.readFile(LOCAL_FEEDBACK_FILE, 'utf-8');
        out.localMarkdown = md.slice(-6000);
      } catch {
        out.localMarkdown = '';
      }
    }
    if (source === 'both' || source === 'online') {
      try {
        const resp = await fetch(`${ONLINE_FEEDBACK_URL}?limit=${limit}`, {
          headers: { 'User-Agent': 'WhiteRabbit-MCP/1.0' },
        });
        out.online = await resp.json();
      } catch (e) {
        out.onlineError = e instanceof Error ? e.message : String(e);
      }
    }
    return jsonToolResult(out);
  }
);

const transport = new StdioServerTransport();
await server.connect(transport);
