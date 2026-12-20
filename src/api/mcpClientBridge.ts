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

        if (action === 'ui_inspect') {
          const defaultSelectors = [
            '#lang-switcher',
            '#settings-popover-root',
            '#visual-tools',
            '#radar-window',
            '#explorer-window',
            '#object-info',
            '#time-window',
            '.menu-dock',
            '#mobile-nav-bar',
            '#mobile-sheet',
          ];
          const selectors =
            Array.isArray(args.selectors) && args.selectors.length > 0
              ? args.selectors.map(String)
              : defaultSelectors;

          const elements: Record<
            string,
            {
              found: boolean;
              visible: boolean;
              rect?: { x: number; y: number; width: number; height: number; right: number; bottom: number };
              text?: string;
            }
          > = {};

          const visibleBoxes: Array<{ sel: string; rect: DOMRect }> = [];
          for (const sel of selectors) {
            const el = document.querySelector(sel) as HTMLElement | null;
            if (!el) {
              elements[sel] = { found: false, visible: false };
              continue;
            }
            const style = window.getComputedStyle(el);
            const rect = el.getBoundingClientRect();
            const visible =
              style.display !== 'none' &&
              style.visibility !== 'hidden' &&
              Number(style.opacity) > 0.01 &&
              rect.width > 0 &&
              rect.height > 0;
            elements[sel] = {
              found: true,
              visible,
              rect: {
                x: Math.round(rect.x * 10) / 10,
                y: Math.round(rect.y * 10) / 10,
                width: Math.round(rect.width * 10) / 10,
                height: Math.round(rect.height * 10) / 10,
                right: Math.round(rect.right * 10) / 10,
                bottom: Math.round(rect.bottom * 10) / 10,
              },
              text: (el.innerText || el.textContent || '').trim().slice(0, 180),
            };
            if (visible) visibleBoxes.push({ sel, rect });
          }

          const overlaps: Array<{ a: string; b: string; width: number; height: number }> = [];
          if (args.checkOverlaps !== false) {
            for (let i = 0; i < visibleBoxes.length; i++) {
              for (let j = i + 1; j < visibleBoxes.length; j++) {
                const a = visibleBoxes[i];
                const b = visibleBoxes[j];
                // Skip parent-child nesting (e.g. docked window inside #mobile-sheet)
                const elA = document.querySelector(a.sel);
                const elB = document.querySelector(b.sel);
                if (elA && elB && (elA.contains(elB) || elB.contains(elA))) continue;
                const ox = Math.min(a.rect.right, b.rect.right) - Math.max(a.rect.left, b.rect.left);
                const oy = Math.min(a.rect.bottom, b.rect.bottom) - Math.max(a.rect.top, b.rect.top);
                if (ox > 1 && oy > 1) {
                  overlaps.push({
                    a: a.sel,
                    b: b.sel,
                    width: Math.round(ox),
                    height: Math.round(oy),
                  });
                }
              }
            }
          }

          hot.send('wr:mcp:response', {
            requestId,
            clientId,
            result: {
              viewport: {
                width: window.innerWidth,
                height: window.innerHeight,
                dpr: window.devicePixelRatio || 1,
                isMobile: document.body.classList.contains('is-mobile'),
                cinemaMode: document.body.classList.contains('cinema-mode'),
                locale: document.documentElement.lang || 'en',
                dir: document.documentElement.dir || 'ltr',
              },
              elements,
              overlaps,
            },
          });
          return;
        }

        if (action === 'ui_action') {
          const op = String(args.op || '');
          const sel = typeof args.selector === 'string' ? args.selector : '';
          const el = sel ? (document.querySelector(sel) as HTMLElement | null) : null;
          if (!el) {
            throw new Error(`Element not found for selector "${sel}"`);
          }

          if (op === 'click') {
            el.click();
          } else if (op === 'input') {
            const val = String(args.value ?? '');
            if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) {
              el.focus();
              el.value = val;
              el.dispatchEvent(new Event('input', { bubbles: true }));
              el.dispatchEvent(new Event('change', { bubbles: true }));
            } else {
              throw new Error(`Selector "${sel}" is not an input/textarea`);
            }
          } else if (op === 'scroll') {
            if (typeof args.scrollTop === 'number') el.scrollTop = args.scrollTop;
            if (typeof args.scrollLeft === 'number') el.scrollLeft = args.scrollLeft;
          } else if (op === 'drag') {
            const rect = el.getBoundingClientRect();
            const sx = rect.left + rect.width * 0.5;
            const sy = rect.top + rect.height * 0.5;
            const dx = Number(args.dx ?? 0);
            const dy = Number(args.dy ?? 0);
            const steps = Math.max(2, Math.min(30, Number(args.steps ?? 8)));
            el.dispatchEvent(
              new MouseEvent('mousedown', {
                bubbles: true,
                cancelable: true,
                button: 0,
                buttons: 1,
                clientX: sx,
                clientY: sy,
              })
            );
            for (let i = 1; i <= steps; i++) {
              const t = i / steps;
              document.dispatchEvent(
                new MouseEvent('mousemove', {
                  bubbles: true,
                  cancelable: true,
                  button: 0,
                  buttons: 1,
                  clientX: sx + dx * t,
                  clientY: sy + dy * t,
                })
              );
              await new Promise((r) => requestAnimationFrame(r));
            }
            document.dispatchEvent(
              new MouseEvent('mouseup', {
                bubbles: true,
                cancelable: true,
                button: 0,
                buttons: 0,
                clientX: sx + dx,
                clientY: sy + dy,
              })
            );
          } else {
            throw new Error(`Unknown ui_action op "${op}"`);
          }

          await new Promise((r) => requestAnimationFrame(r));
          const after = el.getBoundingClientRect();
          hot.send('wr:mcp:response', {
            requestId,
            clientId,
            result: {
              ok: true,
              op,
              selector: sel,
              rectAfter: {
                x: Math.round(after.x * 10) / 10,
                y: Math.round(after.y * 10) / 10,
                width: Math.round(after.width * 10) / 10,
                height: Math.round(after.height * 10) / 10,
              },
            },
          });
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
