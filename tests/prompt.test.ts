import assert from "node:assert/strict";
import { test } from "node:test";
import { buildSystemPrompt } from "../lib/prompt.ts";
import { corpus } from "../content/corpus.ts";
import { predictCollege } from "../lib/predictor.ts";

test("system prompt contains only the supplied chunks and the no-invention rule", () => {
  const chunk = corpus.find((item) => item.id === "plan-aiq-predictor");
  assert.ok(chunk);
  const prompt = buildSystemPrompt([chunk]);
  assert.match(prompt, /plan-aiq-predictor/);
  assert.match(prompt, /₹499 \+ GST/);
  assert.match(prompt, /Do not invent/);
  assert.doesNotMatch(prompt, /₹399 \+ GST/);
});

test("predictor stub never returns a college list", () => {
  const result = predictCollege({ rank: 15000, state: "Rajasthan", category: "OBC" });
  assert.equal(result.ok, false);
  if (result.ok) return;
  assert.equal(result.reason, "predictor_api_unavailable");
});
