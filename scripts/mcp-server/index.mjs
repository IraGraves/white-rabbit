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
        .describe('Show/hide floating windows by id (explorer-window, visual-tools, radar-window, time-window, object-info, music-window)'),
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
      'Control guided Planetarium Tours live in the main simulation: list built-in tours, start a built-in tour by tourId or play a custom declarative TourDefinition JSON, jump to a stepIndex, pause/resume, or stop.',
    inputSchema: {
      action: z.enum(['list', 'start', 'step', 'pause', 'stop']),
      tourId: z.string().optional().describe('Built-in tour id for action="start"'),
      stepIndex: z.number().int().min(0).optional().describe('Chapter index for action="step"'),
      customTour: z
        .record(z.string(), z.unknown())
        .optional()
        .describe('Custom declarative TourDefinition JSON for action="start"'),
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
      op: z.enum(['click', 'input', 'drag', 'scroll']),
      selector: z.string().describe('CSS selector of the target DOM element'),
      value: z.string().optional().describe('Text value for op="input"'),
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

const transport = new StdioServerTransport();
await server.connect(transport);
