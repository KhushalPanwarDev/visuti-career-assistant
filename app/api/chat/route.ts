import { google } from "@ai-sdk/google";
import { generateText, streamText } from "ai";
import { withGeminiFallback } from "../../../lib/gemini.ts";
import { NextResponse, type NextRequest } from "next/server";
import { chatRequestSchema } from "../../../lib/chat-request.ts";
import { readBody } from "../../../lib/body.ts";
import { decide } from "../../../lib/decide.ts";
import { checkLimit, requestKey } from "../../../lib/limiters.ts";
import { buildSystemPrompt } from "../../../lib/prompt.ts";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MODEL_PATTERN = /^[\w.-]+$/;

function chatError(error: string, status: number, retryAfterSec?: number): NextResponse {
  const headers = new Headers();
  if (retryAfterSec && retryAfterSec > 0) headers.set("retry-after", String(retryAfterSec));
  return NextResponse.json({ error }, { status, headers });
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  const limit = await checkLimit("chat", requestKey(request));
  if (!limit) return chatError("Chat is temporarily unavailable. Call 9145879646.", 503, 30);
  if (!limit.ok) {
    return chatError("Too many messages. Wait a moment and try again.", 429, limit.retryAfterSec);
  }

  let body: unknown;
  try {
    body = await readBody(request, 128000);
  } catch {
    return chatError("Request body must be JSON.", 400);
  }

  const parsed = chatRequestSchema.safeParse(body);
  if (!parsed.success) {
    return chatError("Send between 1 and 20 messages, each under 2000 characters.", 400);
  }

  const latest = parsed.data.messages.at(-1);
  if (!latest || latest.role !== "user") {
    return chatError("The latest message must be from the student.", 400);
  }

  const decision = decide(latest.content, parsed.data.messages);
  console.info("chat_route", decision.action);
  if (decision.action !== "answer") {
    const sources = decision.action === "reply" ? decision.sources : [];
    return NextResponse.json({ answer: decision.answer, sources }, {
      headers: { "x-citations": JSON.stringify(sources) },
    });
  }

  const citations = decision.hits.map(({ id, title, url }) => ({ id, title, url }));
  const headers = { "x-citations": JSON.stringify(citations) };
  const sources = citations.filter((source, index) =>
    citations.findIndex(candidate => candidate.url === source.url) === index);
  function fallback() {
    if (decision.action !== "answer" || !latest) throw new Error("Missing question");
    const top = decision.hits[0];
    const hindi = /[\u0900-\u097f]/.test(latest.content);
    let answer = hindi
      ? "अभी मैं इस सवाल का पूरा जवाब नहीं दे पा रहा हूँ। नीचे दिए गए स्रोत देखें या 9145879646 पर कॉल करें।"
      : "I can’t confirm that right now. Check the linked Visuti pages or call 9145879646.";
    if (top?.id === "contact") {
      answer = hindi ? "फ़ोन 9145879646 (सोमवार से शनिवार, सुबह 10 से शाम 6 बजे तक)। ईमेल contact@visuticareer.com" : top.text;
    } else if (top?.id.endsWith("-predictor") && /attempts?|price|fees?|cost/i.test(latest.content)) {
      answer = top.text.split(" Homepage copy")[0] ?? answer;
    } else if (top?.id === "terms-scope" && /guarantee/i.test(latest.content)) {
      answer = "Visuti provides counselling and guidance. It does not guarantee admission or a seat.";
    } else if (decision.hits.some(hit => hit.id === "plan-details-unlock") &&
               decision.hits.some(hit => hit.id === "plan-complete") && /difference|compare/i.test(latest.content)) {
      answer = decision.hits.filter(hit => ["plan-complete", "plan-details-unlock"].includes(hit.id))
        .map(hit => hit.text).join("\n\n");
    }
    console.warn("chat_fallback");
    return NextResponse.json({ answer, sources, fallback: true }, { headers });
  }
  const apiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY?.trim() ?? "";
  if (!apiKey) {
    return fallback();
  }
  const modelId = process.env.GOOGLE_MODEL?.trim() || "gemini-3.8-flash";
  if (!MODEL_PATTERN.test(modelId)) {
    return chatError("GOOGLE_MODEL is not a valid model id.", 500);
  }

  const chunks = decision.hits.map((hit) => ({
    id: hit.id,
    title: hit.title,
    url: hit.url,
    capturedAt: "2026-12-17" as const,
    text: hit.text,
    aliases: [],
  }));

  const options = (model: string, abortSignal: AbortSignal) => ({
      model: google(model),
      system: buildSystemPrompt(chunks),
      messages: parsed.data.messages.filter(m => m.role === "user").slice(-2).map((message) => ({
        role: "user" as const,
        content: message.content.replace(/[\w.+-]+@[\w.-]+|(?:\+?91[ -]?)?(?:\d[ -]?){10,}/g, "[redacted]"),
      })),
      temperature: 0.2,
      maxOutputTokens: 1200,
      maxRetries: 0,
      abortSignal,
    });
  const safe = (text: string) => text.length <= 2000 && !/https?:\/\/|www\./i.test(text) &&
    (text.match(/₹[\d,]*\d/g) ?? []).every(price => chunks.some(chunk => chunk.text.match(/₹[\d,]*\d/g)?.includes(price)));

  if (request.headers.get("accept") === "application/x-ndjson") {
    const encoder = new TextEncoder();
    const body = new ReadableStream<Uint8Array>({
      async start(controller) {
        const send = (answer: string, done: boolean) => controller.enqueue(
          encoder.encode(JSON.stringify({ answer, done, sources }) + "\n"));
        try {
          const answer = await withGeminiFallback(modelId, async (model, signal) => {
            const result = streamText({ ...options(model, AbortSignal.any([signal, request.signal])), onError: () => {} });
            let text = "";
            let finished = false;
            for await (const part of result.fullStream) {
              if (part.type === "error") throw part.error;
              if (part.type === "abort") throw new Error("Stream aborted");
              if (part.type === "finish") finished = part.finishReason === "stop";
              if (part.type !== "text-delta") continue;
              text += part.text;
              if (text.length > 2000) throw new Error("Long response");
              // Keep unfinished prices and URLs out of partial replies.
              const complete = text.slice(0, Math.max(text.lastIndexOf(". "), text.lastIndexOf("\n"), text.lastIndexOf("। ")) + 1);
              if (complete.trim() && safe(complete)) send(complete, false);
            }
            if (!finished || !safe(text) || !text.trim()) throw new Error("Invalid response");
            return text.trim();
          });
          send(answer, true);
        } catch {
          if (!request.signal.aborted) send((await fallback().json()).answer, true);
        } finally {
          if (!request.signal.aborted) controller.close();
        }
      },
    });
    return new NextResponse(body, { headers: { ...headers, "content-type": "application/x-ndjson; charset=utf-8" } });
  }
  try {
    const result = await withGeminiFallback(modelId, (model, signal) => generateText(options(model, signal)));
    const answer = result.text.trim();
    if (!answer || !safe(answer) || result.finishReason !== "stop") {
      return fallback();
    }
    return NextResponse.json({ answer, sources }, { headers });
  } catch (error) {
    console.error("chat model failed", error instanceof Error ? error.name : "unknown");
    return fallback();
  }
}
