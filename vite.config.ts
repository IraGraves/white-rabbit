import { defineConfig } from 'vite';
import mcpBridgePlugin from './vite.plugin.mcp-bridge.js';
import textureManifestPlugin from './vite.plugin.texture-manifest.js';

export default defineConfig({
  base: '/',
  plugins: [textureManifestPlugin(), mcpBridgePlugin()],
  build: {
    rollupOptions: {
      input: {
        main: './index.html',
        'custom-viewer': './scripts/texture-pipeline/s2-viewer/index.html',
      },
    },
  },
});
