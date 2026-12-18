import fs from 'node:fs';
import path from 'node:path';

/**
 * Fast dev-only static tile streamer for S2 3D Tiles output directories.
 * Bypasses Vite's module-graph / HTML fallback middleware so .glb/.subtree/.json tiles
 * serve in <2 ms with HTTP caching instead of contending with HMR transforms.
 */
export default function fastS2TilesPlugin() {
  const outputRoot = path.resolve(import.meta.dirname, 'scripts/texture-pipeline/output');
  const MIME = {
    '.glb': 'model/gltf-binary',
    '.subtree': 'application/octet-stream',
    '.json': 'application/json; charset=utf-8',
    '.ktx2': 'image/ktx2',
    '.webp': 'image/webp',
  };

  return {
    name: 'fast-s2-tiles',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/scripts/texture-pipeline/output', (req, res, next) => {
        if (req.method !== 'GET' && req.method !== 'HEAD') return next();
        const urlPath = (req.url || '').split('?')[0];
        let decoded;
        try {
          decoded = decodeURIComponent(urlPath).replace(/^\/+/, '');
        } catch {
          res.statusCode = 400;
          res.end();
          return;
        }
        const fullPath = path.resolve(outputRoot, decoded);
        if (!fullPath.startsWith(outputRoot)) {
          res.statusCode = 403;
          res.end();
          return;
        }
        fs.stat(fullPath, (err, stat) => {
          if (err || !stat.isFile()) return next();
          const ext = path.extname(fullPath).toLowerCase();
          const etag = `W/"${stat.size.toString(16)}-${Math.floor(stat.mtimeMs).toString(16)}"`;
          res.setHeader('ETag', etag);
          res.setHeader('Cache-Control', 'no-cache');
          if (req.headers['if-none-match'] === etag) {
            res.statusCode = 304;
            res.end();
            return;
          }
          res.statusCode = 200;
          res.setHeader('Content-Type', MIME[ext] || 'application/octet-stream');
          res.setHeader('Content-Length', stat.size);
          if (req.method === 'HEAD') {
            res.end();
            return;
          }
          const stream = fs.createReadStream(fullPath);
          stream.on('error', () => {
            if (!res.headersSent) res.statusCode = 500;
            res.end();
          });
          stream.pipe(res);
        });
      });
    },
  };
}
