export interface ISchedulable {
  id: string;
  loadContent(): Promise<void>;
  abortLoad(): void;
}

export class RequestScheduler {
  private queue: Map<string, { tile: ISchedulable; priority: number }> = new Map();
  private activeRequests: Map<string, number> = new Map();
  private nextToken: number = 0;
  public maxActiveRequests: number = 16;
  public debugMode: boolean = false;
  private batching: boolean = false;

  constructor(maxRequests: number = 16) {
    this.maxActiveRequests = maxRequests;
  }

  public beginBatch() {
    this.batching = true;
  }

  public flush() {
    this.batching = false;
    this.process();
  }

  public setLimit(max: number) {
    this.maxActiveRequests = max;
    this.process();
  }

  public schedule(tile: ISchedulable, priority: number) {
    if (this.activeRequests.has(tile.id)) {
      // Already loading, do nothing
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
    this.activeRequests.clear();
  }

  private process() {
    // If slots available
    while (this.activeRequests.size < this.maxActiveRequests && this.queue.size > 0) {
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

      if (bestId) {
        const item = this.queue.get(bestId);
        if (!item) {
          this.queue.delete(bestId);
          continue;
        }

        // CONCURRENCY CAP for low-priority (Guard Band) tiles
        // Keep most slots free for high-priority on-screen tiles discovered next frame
        if (item.priority <= 1.0) {
          const guardCap = Math.max(2, Math.floor(this.maxActiveRequests / 4));
          if (this.activeRequests.size >= guardCap) {
            break;
          }
        }

        this.queue.delete(bestId);
        const token = ++this.nextToken;
        this.activeRequests.set(bestId, token);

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
            if (bestId && this.activeRequests.get(bestId) === token) {
              this.activeRequests.delete(bestId);
            }
            this.process(); // Trigger next
          });
      } else {
        break;
      }
    }
  }

  public get stats() {
    return {
      queued: this.queue.size,
      active: this.activeRequests.size,
    };
  }
}
