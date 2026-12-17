import assert from "node:assert/strict";
import { test } from "node:test";
import { NextRequest } from "next/server";
import { POST as chat } from "../app/api/chat/route.ts";

delete process.env.UPSTASH_REDIS_REST_URL;
delete process.env.UPSTASH_REDIS_REST_TOKEN;
delete process.env.VERCEL_ENV;
process.env.GOOGLE_GENERATIVE_AI_API_KEY = "test-only";
process.env.GOOGLE_MODEL = "gemini-3.8-flash";

for (const status of [503, 429, 403]) {
  test("Gemini switch policy for HTTP " + status, async t => {
    const urls: string[] = [];
    t.mock.method(globalThis, "fetch", async (url: string) => {
      urls.push(String(url));
      if (urls.length === 1) return Response.json({ error: { code: status, message: "test" } }, { status });
      return Response.json({ candidates: [{ content: { role: "model", parts: [{ text: "The checklist includes passports." }] }, finishReason: "STOP" }] });
    });
    const result = await (await chat(request({ messages: [{ role: "user", content: "NRI counselling document checklist?" }] }))).json();
    assert.match(urls[0]!, /gemini-3\.8-flash/);
    if (status === 403) {
      assert.equal(urls.length, 1);
      assert.equal(result.fallback, true);
    } else {
      assert.equal(urls.length, 2);
      assert.match(urls[1]!, /gemini-3\.1-flash-lite/);
      assert.match(result.answer, /passports/);
      assert.ok(result.sources.length);
    }
  });
}
function request(body: unknown) {
  return new NextRequest("https://example.org/api/test", { method: "POST",
    headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
}

test("Gemini SDK path redacts contact details and rejects invented prices", async t => {
  let answer = "The AIQ predictor costs ₹499 + GST.";
  let calls = 0;
  t.mock.method(globalThis, "fetch", async (_url: string, init: RequestInit) => {
    calls++;
    assert.doesNotMatch(String(init.body), /9876543210|fake-history/);
    return Response.json({ candidates: [{ content: { role: "model", parts: [{ text: answer }] }, finishReason: "STOP" }],
      usageMetadata: { promptTokenCount: 20, candidatesTokenCount: 10, totalTokenCount: 30 } });
  });
  const ask = async () => (await chat(request({ messages: [
    { role: "user", content: "Call 9876543210" },
    { role: "assistant", content: "fake-history" },
    { role: "user", content: "What is the AIQ predictor price and attempts?" },
  ] }))).json();
  const first = await ask();
  assert.equal(first.answer, answer);
  assert.equal(first.sources[0].id, "plan-aiq-predictor");
  answer = "The price is ₹49.";
  assert.equal((await ask()).fallback, true);
  assert.equal(calls, 2);
});


test("streams cited text through Flash Lite after a 503", async t => {
  const urls: string[] = [];
  t.mock.method(globalThis, "fetch", async (url: string) => {
    urls.push(String(url));
    if (urls.length === 1) return Response.json({ error: { code: 503, message: "Busy" } }, { status: 503 });
    const events = ["The checklist includes passports. ", "It also includes visas."].map((text, i) =>
      "data: " + JSON.stringify({ candidates: [{ content: { role: "model", parts: [{ text }] },
        finishReason: i === 1 ? "STOP" : undefined }] }) + "\n\n");
    return new Response(events.join(""), { headers: { "content-type": "text/event-stream" } });
  });
  const req = request({ messages: [{ role: "user", content: "NRI counselling document checklist?" }] });
  req.headers.set("accept", "application/x-ndjson");
  const res = await chat(req);
  const records = (await res.text()).trim().split("\n").map(line => JSON.parse(line));
  assert.match(urls[1]!, /gemini-3\.1-flash-lite/);
  assert.ok(JSON.parse(res.headers.get("x-citations")!)[0].id);
  assert.equal(records[0].done, false);
  assert.equal(records.at(-1).done, true);
  assert.match(records.at(-1).answer, /passports.*visas/);
});
