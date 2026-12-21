#!/usr/bin/env node
/**
 * @file scripts/qa-live-runner.mjs
 * @description Zero-dependency automated Live E2E QA, UI Overlap & Performance Budget Runner.
 *
 * Talks directly to Vite's loopback dev MCP bridge (`http://127.0.0.1:5173/__mcp_bridge`)
 * so a single command (`npm run qa:live`) verifies:
 *   1. 10 built-in runtime regression checks (`sim_selftest`, snapshot-isolated)
 *   2. Zero console errors, uncaught exceptions, WebGL errors & HTTP 4xx/5xx failures
 *   3. Zero sibling UI panel bounding-box overlaps (`ui_inspect`)
 *   4. Multi-scenario performance & S2 VRAM LRU eviction budgets (`sim_benchmark`)
 *   5. Optional canvas screenshots (`--screenshots`) saved under `.cache/qa-live/`
 */
import fs from 'node:fs/promises';
import path from 'node:path';

const BRIDGE_BASE = (process.env.WHITE_RABBIT_BRIDGE_URL || 'http://127.0.0.1:5173/__mcp_bridge').replace(
  /\/+$/,
  ''
);
const args = new Set(process.argv.slice(2));
const wantJson = args.has('--json');
const wantScreenshots = args.has('--screenshots');
const skipBench = args.has('--fast');

async function bridgeClients() {
  const res = await fetch(`${BRIDGE_BASE}/clients`);
  if (!res.ok) throw new Error(`Bridge /clients HTTP ${res.status}`);
  const data = await res.json();
  return data.clients || [];
}

async function cmd(action, payload = {}, timeoutMs = 20_000) {
  const res = await fetch(`${BRIDGE_BASE}/command`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ kind: 'main-sim', action, args: payload, timeoutMs }),
  });
  const data = await res.json();
  if (!res.ok || data.error) {
    throw new Error(data.error || `Command ${action} failed (HTTP ${res.status})`);
  }
  return data.result;
}

function log(msg) {
  if (!wantJson) console.log(msg);
}

async function main() {
  const clients = await bridgeClients();
  const mainClient = clients.find((c) => c.kind === 'main-sim');
  if (!mainClient) {
    console.error(
      `No active main-sim tab connected at ${BRIDGE_BASE}.\nOpen http://localhost:5173/ in a browser while \`npm run dev\` is running, then re-run \`npm run qa:live\`.`
    );
    process.exit(2);
  }

  log(`\n🐇 White Rabbit Live QA Runner — connected to ${mainClient.clientId} (${mainClient.url})`);

  // Clear log buffer before starting so we measure errors produced during QA cleanly
  await cmd('get_console_logs', { clear: true });

  // 1. Run 10-check runtime self-test (auto-saves & restores snapshot)
  log('  [1/4] Running 10-check runtime sim_selftest...');
  const selfTest = await cmd('sim_selftest', {}, 25_000);
  for (const c of selfTest.checks || []) {
    log(`    ${c.ok ? '✅' : '❌'} ${c.name}: ${c.detail}`);
  }

  // 2. Inspect UI layout overlaps, scene graph & new control APIs (snapshot + Sky View + Earth Atlas)
  log('  [2/4] Auditing UI layout overlaps, scene graph & control APIs...');
  const ui = await cmd('ui_inspect', { checkOverlaps: true });
  const sceneGraph = await cmd('sim_scene_graph');
  const overlapsOk = (ui.overlaps || []).length === 0;
  const glOk = sceneGraph.glError === 'NO_ERROR';
  log(
    `    ${overlapsOk ? '✅' : '❌'} UI Overlaps: ${(ui.overlaps || []).length} (viewport ${ui.viewport?.width}x${ui.viewport?.height})`
  );
  log(
    `    ${glOk ? '✅' : '❌'} WebGL Status: ${sceneGraph.glError} | Registered Subsystems: ${sceneGraph.subsystems?.registered?.length ?? 0}`
  );

  // Exercise sim_snapshot + sim_earth_atlas + sim_sky_view (enter/exit) cleanly
  await cmd('sim_snapshot', { action: 'save', slot: '__qa_ctrl__' });
  const atlasRes = await cmd('sim_earth_atlas', { pcGlobeMetric: 'life', showAuroraOval: true });
  const atlasOk = atlasRes.ok && atlasRes.state?.pcGlobeMetric === 'life' && atlasRes.state?.showAuroraOval === true;
  await cmd('sim_earth_atlas', { reset: true });
  const skyEnter = await cmd('sim_sky_view', { action: 'preset', presetId: 'berlin', waitMs: 500 }, 15_000);
  const skyExit = await cmd('sim_sky_view', { action: 'exit' });
  const skyOk = Boolean(skyEnter.ok && skyEnter.cameraMode === 'surface' && skyExit.ok && skyExit.cameraMode === 'orbit');
  await cmd('sim_snapshot', { action: 'restore', slot: '__qa_ctrl__' });
  const telSnap = await cmd('sim_telemetry');
  const dr4Tel = telSnap?.starStreaming;
  const dr4IdleOk = Boolean(
    dr4Tel &&
      dr4Tel.skyTiles?.active === false &&
      dr4Tel.octree?.active === false &&
      dr4Tel.proceduralGalaxy?.active === false &&
      dr4Tel.binaryOrbits?.visible === false &&
      dr4Tel.realGalaxies?.active === false &&
      dr4Tel.proceduralGalaxies?.active === false &&
      dr4Tel.galaxyCloseup?.visible === false
  );
  log(
    `    ${atlasOk ? '✅' : '❌'} Control API sim_earth_atlas | ${skyOk ? '✅' : '❌'} Control API sim_sky_view | ${dr4IdleOk ? '✅' : '❌'} Gaia DR4 0-cost Solar System idle`
  );

  // 3. Multi-scenario Performance & S2 VRAM LRU benchmark
  let bench = null;
  const budgetChecks = [];
  if (!skipBench) {
    log('  [3/4] Running performance & S2 VRAM LRU benchmark suite...');
    bench = await cmd('sim_benchmark', { scenario: 'suite', frames: 30 }, 28_000);
    for (const r of bench.results || []) {
      const cpuAvg = r.perf?.cpuUpdate?.avgMs ?? 0;
      const tex = r.memory?.textures ?? 0;
      log(
        `    📊 ${r.scenario}: fps=${r.fps} | rAF avg=${r.rafAvgMs}ms p95=${r.rafP95Ms}ms | cpu=${cpuAvg}ms | calls=${r.render?.calls} | tex=${tex} | heap=${r.memory?.heapUsedMB ?? '?'}MB`
      );
      budgetChecks.push({
        name: `budget_cpu_${r.scenario}`,
        ok: cpuAvg < 8.0,
        detail: `cpuUpdate=${cpuAvg}ms (< 8.0ms)`,
      });
      if (r.s2LoadedSummary) {
        const lruOk = r.s2LoadedSummary.earth <= 6 && r.s2LoadedSummary.moon <= 6;
        log(
          `    ${lruOk ? '✅' : '❌'} S2 LRU Eviction: earth=${r.s2LoadedSummary.earth} moon=${r.s2LoadedSummary.moon} mars=${r.s2LoadedSummary.mars}`
        );
        budgetChecks.push({
          name: 'budget_s2_lru_eviction',
          ok: lruOk,
          detail: `earth=${r.s2LoadedSummary.earth} moon=${r.s2LoadedSummary.moon} mars=${r.s2LoadedSummary.mars}`,
        });
      }
    }
  } else {
    log('  [3/4] Skipping benchmark (--fast)');
  }

  // Optional screenshot capture
  let screenshotPath = null;
  if (wantScreenshots) {
    const shot = await cmd('capture_canvas', {}, 12_000);
    const outDir = path.resolve('.cache', 'qa-live');
    await fs.mkdir(outDir, { recursive: true });
    screenshotPath = path.join(outDir, `qa-live-${Date.now()}.png`);
    await fs.writeFile(screenshotPath, Buffer.from(shot.base64, 'base64'));
    log(`    📸 Saved screenshot: ${screenshotPath}`);
  }

  // 4. Verify 0 console errors & 0 HTTP 4xx/5xx failures
  log('  [4/4] Checking captured console & network errors...');
  const logSnap = await cmd('get_console_logs', { clear: false });
  const consoleErrors = (logSnap.logs || []).filter((l) => l.level === 'error');
  const networkErrors = logSnap.networkErrors || [];
  log(
    `    ${consoleErrors.length === 0 ? '✅' : '❌'} Console Errors: ${consoleErrors.length} | ${networkErrors.length === 0 ? '✅' : '❌'} HTTP/Network Errors: ${networkErrors.length}`
  );

  const allChecks = [
    ...(selfTest.checks || []),
    { name: 'uiZeroOverlaps', ok: overlapsOk, detail: `${(ui.overlaps || []).length} overlaps` },
    { name: 'sceneGraphGlOk', ok: glOk, detail: sceneGraph.glError },
    { name: 'controlApiEarthAtlas', ok: atlasOk, detail: `ok=${atlasOk}` },
    { name: 'controlApiSkyView', ok: skyOk, detail: `enter=${skyEnter.cameraMode} exit=${skyExit.cameraMode}` },
    { name: 'gaiaDr4ZeroCostIdle', ok: dr4IdleOk, detail: `sky=${dr4Tel?.skyTiles?.active} octree=${dr4Tel?.octree?.active} bin=${dr4Tel?.binaryOrbits?.visible}` },
    { name: 'zeroConsoleErrors', ok: consoleErrors.length === 0, detail: `${consoleErrors.length} errors` },
    { name: 'zeroNetworkErrors', ok: networkErrors.length === 0, detail: `${networkErrors.length} errors` },
    ...budgetChecks,
  ];
  const passed = allChecks.filter((c) => c.ok).length;
  const failed = allChecks.length - passed;

  const summary = {
    ok: failed === 0,
    passed,
    failed,
    checks: allChecks,
    consoleErrors,
    networkErrors,
    bench,
    screenshotPath,
  };

  if (wantJson) {
    console.log(JSON.stringify(summary, null, 2));
  } else {
    log(`\n🏁 Result: ${passed}/${allChecks.length} checks passed (${failed} failed)\n`);
  }

  process.exit(failed === 0 ? 0 : 1);
}

main().catch((err) => {
  console.error('❌ Live QA Runner error:', err instanceof Error ? err.message : String(err));
  process.exit(1);
});
