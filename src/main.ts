/**
 * @file main.ts
 * @description Main entry point for the White Rabbit solar system simulator.
 *
 * This file instantiates the Simulation class which orchestrates the application.
 */

import { Simulation } from './core/Simulation';
import './ui/styles/ui.css'; // Import UI styles

// Auto-recover once if a lazy chunk hash became stale after a new live deployment
window.addEventListener('vite:preloadError', (event) => {
  try {
    const key = 'wr_chunk_reload_ts';
    const last = Number(sessionStorage.getItem(key) || '0');
    const now = Date.now();
    if (now - last > 15_000) {
      sessionStorage.setItem(key, String(now));
      event.preventDefault();
      window.location.reload();
    }
  } catch {
    // Ignore storage restrictions
  }
});

// --- Init ---
window.onerror = (
  message: string | Event,
  source?: string,
  lineno?: number,
  _colno?: number,
  _error?: Error
) => {
  const loading = document.getElementById('loading');
  if (loading) {
    loading.textContent = `Error: ${message} at ${source}:${lineno}`;
    loading.style.color = 'red';
  }
};
(async () => {
  const sim = new Simulation();
  await sim.init();
})();
