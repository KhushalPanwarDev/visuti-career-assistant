export type RateLimitResult = {
  ok: boolean;
  retryAfterSec: number;
};

export function createRateLimiter(limit: number, windowMs: number, now: () => number = Date.now) {
  const hits = new Map<string, number[]>();
  let nextSweep = 0;

  return {
    check(key: string): RateLimitResult {
      const time = now();
      if (time >= nextSweep) {
        for (const [id, times] of hits) {
          if (time - (times.at(-1) ?? 0) >= windowMs) hits.delete(id);
        }
        nextSweep = time + windowMs;
      }
      if (hits.size >= 20000 && !hits.has(key)) return { ok: false, retryAfterSec: 60 };
      const recent = (hits.get(key) ?? []).filter((stamp) => time - stamp < windowMs);
      const oldest = recent[0];
      if (recent.length >= limit && oldest !== undefined) {
        const retryAfterSec = Math.max(1, Math.ceil((oldest + windowMs - time) / 1000));
        hits.set(key, recent);
        return { ok: false, retryAfterSec };
      }
      recent.push(time);
      hits.set(key, recent);
      return { ok: true, retryAfterSec: 0 };
    },
  };
}
