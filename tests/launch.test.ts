import assert from "node:assert/strict";
import { test } from "node:test";
import { decide } from "../lib/decide.ts";
import { readBody } from "../lib/body.ts";
import { checkLimit } from "../lib/limiters.ts";
import { corpus } from "../content/corpus.ts";

const topics = [
  ["AIQ predictor", "₹499"], ["All India Quota predictor", "₹499"],
  ["State quota predictor", "₹399"], ["Details Unlock", "₹1,999"],
  ["complete package", "₹9,999"], ["premium government", "₹42,500"],
  ["premium private", "₹55,000"], ["NRI", "₹1,00,000"],
  ["NEET UG counselling", "₹9,999"], ["college predictor", "₹399"],
] as const;
for (const [topic, price] of topics) {
  for (const prefix of ["", "Hi, ", "Hello! ", "Hey ", "नमस्ते "]) {
    for (const suffix of [" fees?", " price", " ki fees kya hai?", " की फीस कितनी है?"]) {
      const question = prefix + topic + suffix;
      test(question, () => {
        const result = decide(question);
        assert.equal(result.action, "reply");
        assert.ok(result.answer.includes(price + " + GST"));
        assert.ok(corpus.some(c => c.url === result.sources[0]?.url && c.text.includes(price)));
      });
    }
  }
}

test("rejects oversized and cross-site JSON", async () => {
  const request = (site: string) => new Request("https://example.org", {
    method: "POST", headers: { "content-type": "application/json", "sec-fetch-site": site }, body: '{"a":1}',
  });
  await assert.rejects(readBody(request("same-origin"), 4));
  await assert.rejects(readBody(request("cross-site"), 20));
  assert.deepEqual(await readBody(request("same-origin"), 20), { a: 1 });
});


test("shared limiter uses opaque keys and blocks excess requests", async t => {
  process.env.UPSTASH_REDIS_REST_URL = "https://example.org";
  process.env.UPSTASH_REDIS_REST_TOKEN = "test";
  let count = 19;
  t.mock.method(globalThis, "fetch", async (_url: string, init: RequestInit) => {
    assert.ok(!String(init.body).includes("9876543210"));
    return Response.json({ result: [++count, 60] });
  });
  assert.equal((await checkLimit("chat", "9876543210"))?.ok, true);
  assert.equal((await checkLimit("chat", "9876543210"))?.ok, false);
});
