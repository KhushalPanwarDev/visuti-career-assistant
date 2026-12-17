import { loadEnvConfig } from "@next/env";
import { google } from "@ai-sdk/google";
import { generateText } from "ai";
import { withGeminiFallback } from "../lib/gemini.ts";
import { checkLimit } from "../lib/limiters.ts";

loadEnvConfig(process.cwd());
const env = process.env;
async function verify(name: string, probe: () => Promise<string>) {
  try {
    console.log(name, await probe());
  } catch (error) {
    process.exitCode = 1;
    const status = error instanceof Error && "statusCode" in error ? error.statusCode : "";
    console.error(name, "Connection failed. Check credentials, permissions and quota.", status);
  }
}
async function main() {
  await verify("Gemini", async () => {
    if (!env.GOOGLE_GENERATIVE_AI_API_KEY?.trim()) throw new Error();
    const model = env.GOOGLE_MODEL?.trim() || "gemini-3.8-flash";
    return withGeminiFallback(model, async (id, abortSignal) => {
      const result = await generateText({ model: google(id), prompt: "Reply only with OK.",
        maxOutputTokens: 1200, maxRetries: 0, abortSignal });
      if (!result.text.trim()) throw new Error();
      return id + " answered";
    });
  });
  await verify("Shared limits", async () => {
    if (!env.UPSTASH_REDIS_REST_URL && !env.UPSTASH_REDIS_REST_TOKEN && env.REQUIRE_SHARED_LIMITS !== "1") return "Optional, using in-memory limits.";
    if (!env.UPSTASH_REDIS_REST_URL || !env.UPSTASH_REDIS_REST_TOKEN ||
      !(await checkLimit("chat", "probe-" + crypto.randomUUID()))?.ok) throw new Error();
    return "Temporary test counter created";
  });
}
void main();
