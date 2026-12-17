import assert from "node:assert/strict";
import { test } from "node:test";
import { createRateLimiter } from "../lib/rate-limit.ts";
import { chatRequestSchema } from "../lib/chat-request.ts";

test("blocks the request after the limit inside the window", () => {
  let now = 1_000;
  const limiter = createRateLimiter(2, 10_000, () => now);
  assert.equal(limiter.check("1.1.1.1").ok, true);
  assert.equal(limiter.check("1.1.1.1").ok, true);
  const blocked = limiter.check("1.1.1.1");
  assert.equal(blocked.ok, false);
  assert.ok(blocked.retryAfterSec > 0);
  now += 10_001;
  assert.equal(limiter.check("1.1.1.1").ok, true);
});

test("rejects an empty chat body and an oversized message", () => {
  assert.equal(chatRequestSchema.safeParse({ messages: [] }).success, false);
  assert.equal(
    chatRequestSchema.safeParse({
      messages: [{ role: "user", content: "x".repeat(2001) }],
    }).success,
    false,
  );
  assert.equal(
    chatRequestSchema.safeParse({
      messages: [{ role: "user", content: "What is the AIQ price?" }],
    }).success,
    true,
  );
});
