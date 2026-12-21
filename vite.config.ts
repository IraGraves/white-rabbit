import { defineConfig } from 'vite';
import fastS2TilesPlugin from './vite.plugin.fast-s2-tiles.js';
import mcpBridgePlugin from './vite.plugin.mcp-bridge.js';
import textureManifestPlugin from './vite.plugin.texture-manifest.js';

export default defineConfig({
  base: '/',
  plugins: [fastS2TilesPlugin(), textureManifestPlugin(), mcpBridgePlugin()],
  optimizeDeps: {
    entries: ['index.html', 'scripts/texture-pipeline/s2-viewer/index.html'],
  },
  server: {
    watch: {
      // CRITICAL (Chokidar v4 / Vite 8): Glob strings like '**/output/**' are NOT matched by Chokidar v4!
      // Use a predicate function so Chokidar NEVER crawls 70,000+ generated S2 .glb/.subtree tiles
      // (prevents 3.4 GB RAM / 100% CPU watcher stalls on E:\ junctions).
      ignored: (filePath: string) => {
        const p = filePath.replace(/\\/g, '/');
        return (
          p.includes('/scripts/texture-pipeline/output') ||
          p.includes('/scripts/texture-pipeline/gui/node_modules') ||
          p.includes('/public/assets/stars_data_') ||
          p.includes('/public/assets/stars_meta_') ||
          p.endsWith('/dist') ||
          p.includes('/dist/')
        );
      },
    },
  },
  build: {
    chunkSizeWarningLimit: 700,
    rolldownOptions: {
      input: {
        main: './index.html',
        'custom-viewer': './scripts/texture-pipeline/s2-viewer/index.html',
      },
      output: {
        codeSplitting: {
          groups: [
            {
              name: 'vendor-three-core',
              test: /node_modules[\\/]three[\\/]build[\\/]/,
              priority: 20,
            },
            {
              name: 'vendor-three-addons',
              test: /node_modules[\\/]three[\\/]examples[\\/]/,
              priority: 15,
            },
            { name: 'vendor-astronomy', test: /node_modules[\\/]astronomy-engine[\\/]/, priority: 15 },
            { name: 'vendor-stats', test: /node_modules[\\/]stats\.js[\\/]/, priority: 15 },
            { name: 'vendor-lilgui', test: /node_modules[\\/]lil-gui[\\/]/, priority: 15 },
            {
              name: 'engine-s2',
              test: /src[\\/](core[\\/]tiles[\\/]|systems[\\/]lod[\\/]|materials[\\/]S2)/,
              priority: 12,
            },
            {
              name: 'feature-earth-atlas',
              test: /src[\\/](features[\\/]earth(PcGlobe|ScienceLayers|AtmosphereFlow|GeoLayers|MapOverlay)|ui[\\/]modules[\\/]earthAtlasWindow)/,
              priority: 10,
            },
            {
              name: 'feature-deepspace',
              test: /src[\\/]features[\\/](galacticDeepSky3D|galactic[\\/]|extragalacticUniverse|exoplanets)/,
              priority: 10,
            },
            {
              name: 'feature-tours',
              test: /src[\\/](features[\\/](tourEngine|tours[\\/])|ui[\\/]modules[\\/]toursTab)/,
              priority: 10,
            },
          ],
        },
      },
    },
  },
});
