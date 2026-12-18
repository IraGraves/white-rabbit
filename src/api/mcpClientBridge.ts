/**
 * Dev-only browser client for the White Rabbit MCP Bridge.
 * Uses Vite's built-in `import.meta.hot` WebSocket channel so production builds strip this completely (0 bytes).
 * Only dispatches strictly allowlisted action handlers — never evaluates arbitrary code.
 */

export type McpClientKind = 'main-sim' | 's2-viewer';

export type McpActionHandler = (args: Record<string, unknown>) => unknown | Promise<unknown>;

interface LogEntry {
  ts: number;
  level: 'warn' | 'error';
  message: string;
}

const LOG_BUFFER_MAX = 80;
const capturedLogs: LogEntry[] = [];
let logHookInstalled = false;

function installConsoleCapture(): void {
  if (logHookInstalled) return;
  logHookInstalled = true;

  const push = (level: 'warn' | 'error', args: unknown[]) => {
    const message = args
      .map((a) => {
        if (a instanceof Error) return a.stack || a.message;
        if (typeof a === 'string') return a;
        try {
          return JSON.stringify(a);
        } catch {
          return String(a);
        }
      })
      .join(' ');
    capturedLogs.push({ ts: Date.now(), level, message: message.slice(0, 1200) });
    if (capturedLogs.length > LOG_BUFFER_MAX) capturedLogs.shift();
  };

  const origWarn = console.warn.bind(console);
  const origError = console.error.bind(console);
  console.warn = (...args: unknown[]) => {
    push('warn', args);
    origWarn(...args);
  };
  console.error = (...args: unknown[]) => {
    push('error', args);
    origError(...args);
  };
  window.addEventListener('error', (ev) => {
    push('error', [`Uncaught: ${ev.message} (${ev.filename}:${ev.lineno})`]);
  });
  window.addEventListener('unhandledrejection', (ev) => {
    push('error', [`UnhandledRejection: ${String(ev.reason)}`]);
  });
}

export function getCapturedConsoleLogs(clear = false): LogEntry[] {
  const out = capturedLogs.slice();
  if (clear) capturedLogs.length = 0;
  return out;
}

/**
 * Registers this dev browser tab with Vite's MCP bridge plugin and wires allowlisted action handlers.
 * Completely no-ops in production builds (`!import.meta.hot`).
 */
export function attachMcpClientBridge(
  kind: McpClientKind,
  handlers: Record<string, McpActionHandler>
): void {
  const hot = import.meta.hot;
  if (!hot) return;

  installConsoleCapture();

  const clientId = `${kind}-${Math.random().toString(36).slice(2, 10)}`;
  const announce = () => {
    hot.send('wr:mcp:hello', {
      clientId,
      kind,
      url: window.location.href,
    });
  };

  // Announce immediately and keep alive via heartbeat & server pings
  announce();
  const heartbeat = window.setInterval(announce, 20_000);
  window.addEventListener('beforeunload', () => {
    window.clearInterval(heartbeat);
    hot.send('wr:mcp:bye', { clientId });
  });

  hot.on('wr:mcp:ping', () => {
    announce();
  });

  hot.on(
    'wr:mcp:command',
    async (msg: {
      requestId: string;
      clientId: string;
      action: string;
      args?: Record<string, unknown>;
    }) => {
      if (!msg || msg.clientId !== clientId) return;

      const { requestId, action, args = {} } = msg;
      try {
        if (action === 'get_console_logs') {
          const logs = getCapturedConsoleLogs(Boolean(args.clear));
          hot.send('wr:mcp:response', { requestId, clientId, result: { logs } });
          return;
        }

        const handler = handlers[action];
        if (!handler) {
          hot.send('wr:mcp:response', {
            requestId,
            clientId,
            error: `Unknown action "${action}" for client kind "${kind}"`,
          });
          return;
        }

        const result = await handler(args);
        hot.send('wr:mcp:response', { requestId, clientId, result });
      } catch (err) {
        hot.send('wr:mcp:response', {
          requestId,
          clientId,
          error: err instanceof Error ? err.message : String(err),
        });
      }
    }
  );
}
