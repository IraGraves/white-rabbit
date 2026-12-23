let fixedMs: number | null = null;

export function isQaTimeFixed(): boolean {
  return fixedMs !== null;
}

export function setQaTimeMs(value: number | null): void {
  if (value !== null && !Number.isFinite(value)) throw new TypeError('Expected finite qaTimeMs or null');
  fixedMs = value;
}

// Keep delta-based animations on their original live timeline.
export function qaSeconds(liveSeconds?: number): number {
  if (fixedMs !== null) return fixedMs / 1000;
  return liveSeconds ?? performance.now() / 1000;
}
