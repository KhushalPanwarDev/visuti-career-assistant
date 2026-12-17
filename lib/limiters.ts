import { createRateLimiter } from "./rate-limit.ts";
import { createHash } from "node:crypto";
import { clientKey } from "./client-key.ts";

export const chatLimiter = createRateLimiter(20, 10 * 60 * 1000);
const limits = {
  chat: [chatLimiter, 20, 600],
} as const;

export function requestKey(request: Request) {
  if (process.env.VERCEL) return request.headers.get("x-vercel-forwarded-for") || "unknown";
  return process.env.TRUST_PROXY === "1" ? clientKey(name => request.headers.get(name)) : "local";
}

const increment = "local n=redis.call('INCR',KEYS[1]); if n==1 then redis.call('EXPIRE',KEYS[1],ARGV[1]) end; return {n,redis.call('TTL',KEYS[1])}";

export async function checkLimit(kind: keyof typeof limits, identity: string) {
  const [local, max, seconds] = limits[kind];
  const key = "visuti:" + kind + ":" + createHash("sha256").update(identity).digest("hex");
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url && !token && process.env.REQUIRE_SHARED_LIMITS !== "1") return local.check(key);
  try {
    if (!url || !token || new URL(url).protocol !== "https:") throw new Error();
    const res = await fetch(url, {
      method: "POST", redirect: "error", cache: "no-store",
      headers: { authorization: "Bearer " + token, "content-type": "application/json" },
      body: JSON.stringify(["EVAL", increment, 1, key, seconds]),
      signal: AbortSignal.timeout(3000),
    });
    const data = await res.json();
    if (!res.ok || !Array.isArray(data.result) || !data.result.every(Number.isInteger)
      || data.result.length !== 2 || data.result[1] < 0) throw new Error();
    return { ok: data.result[0] <= max, retryAfterSec: Math.max(1, data.result[1]) };
  } catch {
    console.error("shared_limit_unavailable", kind);
    return null;
  }
}
