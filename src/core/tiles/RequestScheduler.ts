export interface ISchedulable {
  id: string;
  zoom?: number;
  loadContent(): Promise<void>;
  abortLoad(): void;
}

export class RequestScheduler {
  private queue: Map<string, { tile: ISchedulable; priority: number }> = new Map();
  private activeRequests: Map<string, { token: number; tile: ISchedulable; isGuard: boolean }> =
    new Map();
  private wantedThisFrame: Set<string> = new Set();
  private nextToken: number = 0;
  public maxActiveRequests: number = 16;
  public cancellationMinZoom: number = 2;
  public debugMode: boolean = false;
  private batching: boolean = false;

  constructor(maxRequests: number = 16) {
    this.maxActiveRequests = maxRequests;
  }

  public beginBatch() {
    this.batching = true;
    // Drop any queued tiles from previous frames so priorities stay fresh and
    // superseded intermediate levels (e.g. L3/L5 during fast zoom) never clog the queue.
    this.queue.clear();
    this.wantedThisFrame.clear();
  }

  public flush() {
    this.batching = false;

    // Abort in-flight downloads for fine tiles (zoom > cancellationMinZoom) that are no longer
    // requested this frame (e.g. skipped past during fast zoom or moved out of guard frustum),
    // freeing HTTP sockets and KTX2 workers immediately for the current target level.
    for (const [id, entry] of Array.from(this.activeRequests.entries())) {
      if (!this.wantedThisFrame.has(id) && (entry.tile.zoom ?? 99) > this.cancellationMinZoom) {
        entry.tile.abortLoad();
        this.activeRequests.delete(id);
      }
    }

    this.process();
  }

  public setLimit(max: number) {
    this.maxActiveRequests = max;
    this.process();
  }

  public schedule(tile: ISchedulable, priority: number) {
    this.wantedThisFrame.add(tile.id);

    if (this.activeRequests.has(tile.id)) {
      // Already loading and still wanted this frame
      return;
    }

    const item = this.queue.get(tile.id);
    if (item) {
      // Keep the highest priority seen this frame
      if (priority > item.priority) {
        item.priority = priority;
      }
    } else {
      // Add to queue
      this.queue.set(tile.id, { tile, priority });
    }

    if (!this.batching) {
      this.process();
    }
  }

  public cancel(tile: ISchedulable) {
    this.queue.delete(tile.id);

    if (this.activeRequests.has(tile.id)) {
      tile.abortLoad();
      this.activeRequests.delete(tile.id);
      this.process();
    }
  }

  public clear() {
    this.queue.clear();
    for (const entry of this.activeRequests.values()) {
      entry.tile.abortLoad();
    }
    this.activeRequests.clear();
  }

  private process() {
    // Allow up to 4 express overflow slots for urgent coarse bridge tiles (L0/L2/L4, priority >= 3M)
    // so an edge bridge tile never stalls behind 20 in-flight L6 leaf downloads.
    while (this.queue.size > 0) {
      // Find highest priority
      // Priority = SSE (Higher is better/more urgent)
      let bestId: string | null = null;
      let maxPriority = -1;

      for (const [id, item] of this.queue) {
        if (item.priority > maxPriority) {
          maxPriority = item.priority;
          bestId = id;
        }
      }

      if (!bestId) break;
      const item = this.queue.get(bestId);
      if (!item) {
        this.queue.delete(bestId);
        continue;
      }

      const isUrgentBridge = item.priority >= 3_000_000;
      const effectiveLimit = isUrgentBridge ? this.maxActiveRequests + 4 : this.maxActiveRequests;
      if (this.activeRequests.size >= effectiveLimit) {
        break;
      }

      // CONCURRENCY CAP for low-priority (Guard Band) tiles:
      // - While on-screen tiles are actively downloading, keep slots free for them.
      // - Once on-screen tiles have settled, open up ~70% of workers so the surrounding
      //   guard ring preloads rapidly before the user pans into it.
      const isGuard = item.priority <= 1.0;
      if (isGuard) {
        let activeOnScreen = 0;
        for (const active of this.activeRequests.values()) {
          if (!active.isGuard) activeOnScreen++;
        }
        const guardCap =
          activeOnScreen > 0
            ? Math.max(4, Math.floor(this.maxActiveRequests / 3))
            : Math.max(6, Math.floor(this.maxActiveRequests * 0.7));
        if (this.activeRequests.size >= guardCap) {
          break;
        }
      }

      this.queue.delete(bestId);
      const token = ++this.nextToken;
      this.activeRequests.set(bestId, { token, tile: item.tile, isGuard });

      // Start Load
      if (this.debugMode) {
        console.log(
          `[Scheduler] Dispatching ${bestId} (Queue: ${this.queue.size}, Active: ${this.activeRequests.size}, Priority: ${item.priority})`
        );
      }
      item.tile
        .loadContent()
        .then(() => {
          if (this.debugMode) console.log(`[Scheduler] Finished ${bestId}`);
        })
        .catch((err) => {
          console.warn(`[Scheduler] Failed ${bestId}:`, err);
        })
        .finally(() => {
          if (bestId && this.activeRequests.get(bestId)?.token === token) {
            this.activeRequests.delete(bestId);
          }
          this.process(); // Trigger next
        });
    }
  }

  public get stats() {
    let onScreenActive = 0;
    for (const active of this.activeRequests.values()) {
      if (!active.isGuard) onScreenActive++;
    }
    let onScreenQueued = 0;
    for (const item of this.queue.values()) {
      if (item.priority > 1.0) onScreenQueued++;
    }
    return {
      queued: this.queue.size,
      active: this.activeRequests.size,
      onScreenQueued,
      onScreenActive,
    };
  }
}
