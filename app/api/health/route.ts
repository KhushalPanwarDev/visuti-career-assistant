
export const dynamic = "force-dynamic";
export function GET() {
  const env = process.env;
  const needsRedis = env.REQUIRE_SHARED_LIMITS === "1" || env.UPSTASH_REDIS_REST_URL || env.UPSTASH_REDIS_REST_TOKEN;
  const configured = Boolean(env.GOOGLE_GENERATIVE_AI_API_KEY?.trim() &&
    (!needsRedis || (env.UPSTASH_REDIS_REST_URL && env.UPSTASH_REDIS_REST_TOKEN)));
  return Response.json({ status: configured ? "configured" : "incomplete" },
    { status: configured ? 200 : 503 });
}
