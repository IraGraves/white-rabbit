import { dirname, join, resolve, isAbsolute } from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';

// Import Routes
import configRoutes from './server/routes/config.js';
import executionRoutes from './server/routes/execution.js';
import validationRoutes from './server/routes/validation.js';
import preprocessRoutes from './server/routes/preprocess.js';
import browsingRoutes from './server/routes/browsing.js';
import downloaderRoutes from './server/routes/downloader.js';
import vrtBuilderRoutes from './server/routes/vrt_builder.js';
import fixProjectionRoutes from './server/routes/fix_projection.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const app = express();
const port = 3001;

// Run Lib Setup asynchronously on start
import('./setup_libs.js').catch((e) => console.error('Lib setup failed:', e));

// Global State (Throttle)
let currentThrottle = 0;

// --- Middleware ---
// CORS Middleware (restrict to local dev origins instead of wildcard *)
const ALLOWED_ORIGINS = new Set([
  `http://localhost:${port}`,
  `http://127.0.0.1:${port}`,
  'http://localhost:5173',
  'http://127.0.0.1:5173',
]);
app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (origin && ALLOWED_ORIGINS.has(origin)) {
    res.header('Access-Control-Allow-Origin', origin);
    res.header('Vary', 'Origin');
  }
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept');
  res.header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

// Network Throttle Middleware
app.use((req, _res, next) => {
  if (currentThrottle > 0 && (req.url.startsWith('/viewer') || req.url.startsWith('/scripts'))) {
    setTimeout(next, currentThrottle);
  } else {
    next();
  }
});

// Paths
// Paths
const ROOT_DIR = resolve(__dirname, '../../../'); // Project Root
const SCRIPT_PATH = resolve(__dirname, '../planet_tiler.py'); // Relative to this GUI text folder

app.use(express.static(join(__dirname, 'public')));
app.use(express.json());

// --- Dynamic Content Serving ---
let dynamicContentPath = null;
let dynamicStaticMiddleware = null;

// Endpoint to set the path
app.post('/api/set_content_path', (req, res) => {
  const { path } = req.body;
  if (path) {
    // If absolute, use as is. If relative, assume relative to project root (../)
    // server.js is in /gui, but tiler runs in parent dir.
    if (isAbsolute(path)) {
      dynamicContentPath = resolve(path);
    } else {
      dynamicContentPath = resolve(__dirname, '../', path);
    }
    dynamicStaticMiddleware = express.static(dynamicContentPath);
    console.log(`[SYSTEM] Viewer content root updated to: ${dynamicContentPath}`);
  } else {
    dynamicContentPath = null;
    dynamicStaticMiddleware = null;
    console.log('[SYSTEM] Viewer content root reset to default.');
  }
  res.json({ success: true, path: dynamicContentPath });
});

// Middleware to serve content from dynamic path or default
app.use('/viewer/content', (req, res, next) => {
  if (dynamicStaticMiddleware) {
    return dynamicStaticMiddleware(req, res, next);
  }
  next();
});

// Default Static Serving
app.use('/viewer', express.static(resolve(__dirname, '../'))); // Serve texture-pipeline root for viewer

// --- Mount Routes ---
// We pass dependencies (SCRIPT_PATH, ROOT_DIR, __dirname) to factories
app.use('/api', configRoutes(SCRIPT_PATH));
app.use('/api', executionRoutes(SCRIPT_PATH, __dirname)); // needs server dir for local .bat spawning
app.use('/api', validationRoutes(SCRIPT_PATH, __dirname));
app.use('/api', preprocessRoutes(SCRIPT_PATH, __dirname));
app.use('/api', browsingRoutes(SCRIPT_PATH, ROOT_DIR, __dirname));
app.use('/api/tools/download', downloaderRoutes(SCRIPT_PATH, __dirname));
app.use('/api/tools/vrt_builder', vrtBuilderRoutes(SCRIPT_PATH, __dirname)); // Corrected endpoint for VRT
app.use('/api/tools/fix_projection', fixProjectionRoutes(SCRIPT_PATH, __dirname)); // Mount Fixer

// Throttle API (Kept here as middleware is here)
app.post('/api/throttle', (req, res) => {
  const { latency } = req.body;
  currentThrottle = parseInt(latency, 10) || 0;
  console.log(`[SYSTEM] Network throttle set to ${currentThrottle}ms`);
  res.json({ success: true, latency: currentThrottle });
});

// Start Server bound strictly to loopback (127.0.0.1) so LAN hosts cannot trigger local pipeline commands
app.listen(port, '127.0.0.1', () => {
  console.log(`Planet Tiler GUI running at http://127.0.0.1:${port}`);
  console.log(`- Project Root: ${ROOT_DIR}`);
  console.log(`- Tiler Script: ${SCRIPT_PATH}`);

  // Only open an external browser window when explicitly requested (OPEN_BROWSER=1)
  if (process.env.OPEN_BROWSER === '1') {
    import('open')
      .then((open) => {
        open.default(`http://localhost:${port}`);
      })
      .catch((err) => console.error('Failed to open browser:', err));
  }
});
