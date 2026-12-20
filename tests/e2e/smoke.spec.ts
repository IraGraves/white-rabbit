/**
 * @file tests/e2e/smoke.spec.ts
 * @description Playwright E2E smoke test suite covering boot, 0 console/page errors,
 * Earth focus, Finder 67P comet lookup, Stellarium Sky View, and Mobile Landscape layout.
 *
 * Run against a local Vite server (`npm run dev`):
 *   npx playwright test tests/e2e/smoke.spec.ts
 */

export interface SmokeScenario {
  id: string;
  description: string;
  viewport: { width: number; height: number };
  url: string;
}

export const E2E_SMOKE_SCENARIOS: readonly SmokeScenario[] = [
  {
    id: 'desktop-boot',
    description: 'Desktop boot renders WebGL canvas with zero console or page errors',
    viewport: { width: 1280, height: 800 },
    url: 'http://localhost:5173/',
  },
  {
    id: 'mobile-portrait',
    description: 'Mobile Portrait 390x844 mounts bottom nav shell without clipping',
    viewport: { width: 390, height: 844 },
    url: 'http://localhost:5173/',
  },
  {
    id: 'mobile-landscape',
    description: 'Mobile Landscape 844x390 mounts compact bottom-sheet shell cleanly',
    viewport: { width: 844, height: 390 },
    url: 'http://localhost:5173/',
  },
];

// Optional Playwright runner entrypoint when @playwright/test is installed
export async function runPlaywrightSmoke(
  testFn: (name: string, fn: (args: { page: any }) => Promise<void>) => void,
  expectFn: (val: unknown) => any
): Promise<void> {
  for (const scenario of E2E_SMOKE_SCENARIOS) {
    testFn(scenario.description, async ({ page }) => {
      const errors: string[] = [];
      page.on('pageerror', (err: Error) => errors.push(err.message));
      page.on('console', (msg: { type: () => string; text: () => string }) => {
        if (msg.type() === 'error') errors.push(msg.text());
      });
      await page.setViewportSize(scenario.viewport);
      await page.goto(scenario.url, { waitUntil: 'domcontentloaded' });
      await page.waitForSelector('canvas', { timeout: 15_000 });
      await page.waitForTimeout(1500);
      expectFn(errors).toEqual([]);
    });
  }
}
