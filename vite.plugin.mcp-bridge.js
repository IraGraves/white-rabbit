import crypto from 'node:crypto';

/**
 * Dev-only Vite plugin bridging the local White Rabbit MCP server (HTTP on 127.0.0.1)
 * with any open main-sim or s2-viewer browser tabs via Vite's built-in HMR WebSocket.
 *
 * - Strictly `apply: 'serve'` (zero code shipped in production builds).
 * - Strictly rejects non-loopback HTTP clients (only 127.0.0.1 / ::1).
 * - No eval: only relays typed command payloads to browser-side allowlisted handlers.
 */
export default function mcpBridgePlugin() {
  /** @type {Map<string, { clientId: string, kind: string, url: string, lastSeen: number }>} */
  const clients = new Map();
  /** @type {Map<string, { resolve: (val: any) => void, reject: (err: Error) => void, timer: ReturnType<typeof setTimeout> }>} */
  const pending = new Map();

  function isLoopback(req) {
    const addr = req.socket?.remoteAddress || '';
    return addr === '127.0.0.1' || addr === '::1' || addr === '::ffff:127.0.0.1';
  }

  function readJsonBody(req) {
    return new Promise((resolve, reject) => {
      let body = '';
      req.on('data', (chunk) => {
        body += chunk;
        if (body.length > 15 * 1024 * 1024) {
          reject(new Error('Payload too large'));
          req.destroy();
        }
      });
      req.on('end', () => {
        try {
          resolve(body ? JSON.parse(body) : {});
        } catch (err) {
          reject(err);
        }
      });
      req.on('error', reject);
    });
  }

  return {
    name: 'white-rabbit-mcp-bridge',
    apply: 'serve',
    configureServer(server) {
      // Receive client registrations & command responses over Vite's HMR WebSocket
      server.ws.on('wr:mcp:hello', (data) => {
        if (!data?.clientId || !data?.kind) return;
        clients.set(data.clientId, {
          clientId: String(data.clientId),
          kind: String(data.kind),
          url: String(data.url || ''),
          lastSeen: Date.now(),
        });
      });

      server.ws.on('wr:mcp:bye', (data) => {
        if (data?.clientId) clients.delete(String(data.clientId));
      });

      server.ws.on('wr:mcp:response', (data) => {
        if (!data?.requestId) return;
        const entry = pending.get(data.requestId);
        if (!entry) return;
        clearTimeout(entry.timer);
        pending.delete(data.requestId);
        if (data.clientId && clients.has(data.clientId)) {
          clients.get(data.clientId).lastSeen = Date.now();
        }
        if (data.error) {
          entry.reject(new Error(String(data.error)));
        } else {
          entry.resolve(data.result);
        }
      });

      // Localhost-only HTTP bridge endpoints consumed by scripts/mcp-server/index.mjs
      server.middlewares.use('/__mcp_bridge', async (req, res, next) => {
        if (!isLoopback(req)) {
          res.statusCode = 403;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ error: 'Loopback access only' }));
          return;
        }

        const now = Date.now();
        for (const [id, c] of clients.entries()) {
          if (now - c.lastSeen > 60_000) clients.delete(id);
        }

        const sendJson = (status, obj) => {
          res.statusCode = status;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify(obj));
        };

        try {
          if (req.method === 'GET' && (req.url === '/clients' || req.url === '/clients/')) {
            // Ping connected clients so stale tabs drop out quickly
            server.ws.send('wr:mcp:ping', { ts: now });
            sendJson(200, { clients: Array.from(clients.values()) });
            return;
          }

          if (req.method === 'POST' && (req.url === '/command' || req.url === '/command/')) {
            const payload = await readJsonBody(req);
            const { kind, clientId, action, args = {}, timeoutMs = 10_000 } = payload;

            let target = null;
            if (clientId && clients.has(clientId)) {
              target = clients.get(clientId);
            } else if (kind) {
              // Pick most recently active client matching requested kind ('main-sim' | 's2-viewer')
              const matching = Array.from(clients.values())
                .filter((c) => c.kind === kind)
                .sort((a, b) => b.lastSeen - a.lastSeen);
              target = matching[0] || null;
            } else {
              const all = Array.from(clients.values()).sort((a, b) => b.lastSeen - a.lastSeen);
              target = all[0] || null;
            }

            if (!target) {
              sendJson(503, {
                error: `No active browser tab connected for kind="${kind || 'any'}". Open http://localhost:5173/${kind === 's2-viewer' ? 'scripts/texture-pipeline/s2-viewer/index.html' : ''} in a browser first.`,
              });
              return;
            }

            const requestId = crypto.randomUUID();
            const safeTimeout = Math.max(1000, Math.min(30_000, Number(timeoutMs) || 10_000));

            const resultPromise = new Promise((resolve, reject) => {
              const timer = setTimeout(() => {
                pending.delete(requestId);
                reject(
                  new Error(`Timed out waiting for browser tab (${target.kind}) on action "${action}"`)
                );
              }, safeTimeout);
              pending.set(requestId, { resolve, reject, timer });
            });

            server.ws.send('wr:mcp:command', {
              requestId,
              clientId: target.clientId,
              action,
              args,
            });

            const result = await resultPromise;
            sendJson(200, { ok: true, clientId: target.clientId, kind: target.kind, result });
            return;
          }

          next();
        } catch (err) {
          sendJson(500, { error: err instanceof Error ? err.message : String(err) });
        }
      });
    },
  };
}
