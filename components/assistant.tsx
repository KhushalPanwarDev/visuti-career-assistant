"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { greetingReply } from "../lib/greeting.ts";

type Source = { title: string; url: string };
type Bubble = { id: string; role: "user" | "assistant"; content: string; sources: Source[] };
const PROMPTS = [
  "Counselling fees",
  "How can I contact Visuti?",
  "Can I get a refund?",
  "What is the All India Quota predictor price and how many attempts do I get?",
  "Do you guarantee a medical seat if I buy a package?",
  "What is the difference between NEET UG Details Unlock and the complete counselling package?",
  "विसुति का फोन नंबर क्या है?",
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function readSources(value: unknown): Source[] {
  if (!Array.isArray(value)) return [];
  const sources: Source[] = [];
  for (const item of value) {
    if (!isRecord(item)) continue;
    if (typeof item.title !== "string" || typeof item.url !== "string") continue;
    if (!item.url.startsWith("https://")) continue;
    sources.push({ title: item.title, url: item.url });
  }
  return sources;
}

export function Assistant({ embedded = false }: { embedded?: boolean }) {
  const thread = useRef<HTMLDivElement>(null);
  const [bubbles, setBubbles] = useState<Bubble[]>([]);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [chatError, setChatError] = useState("");
  useEffect(() => {
    const el = thread.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [bubbles, sending]);

  async function ask(text: string): Promise<void> {
    const content = text.trim();
    if (!content || sending) return;
    const history = [...bubbles, { id: crypto.randomUUID(), role: "user" as const, content, sources: [] }];
    setDraft("");
    setChatError("");
    const greeting = greetingReply(content, bubbles.at(-2)?.content);
    if (greeting) {
      setBubbles([...history, { id: crypto.randomUUID(), role: "assistant", content: greeting, sources: [] }]);
      return;
    }
    setBubbles(history);
    setSending(true);
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "content-type": "application/json", accept: "application/x-ndjson" },
        body: JSON.stringify({
          messages: history.slice(-20).map((bubble) => ({ role: bubble.role, content: bubble.content })),
        }),
      });
      if (response.ok && response.body && response.headers.get("content-type")?.includes("application/x-ndjson")) {
        const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
        const id = crypto.randomUUID();
        let buffer = "";
        for (;;) {
          const { value, done } = await reader.read();
          if (done) throw new Error("Stream interrupted");
          buffer += value;
          const lines = buffer.split("\n");
          buffer = lines.pop() ?? "";
          for (const line of lines) {
            const update = JSON.parse(line);
            setBubbles([...history, { id, role: "assistant", content: update.answer, sources: readSources(update.sources) }]);
            if (update.done) return;
          }
        }
      }
      const payload: unknown = await response.json();
      if (!isRecord(payload)) {
        setChatError("The assistant sent an unreadable response.");
        return;
      }
      if (!response.ok) {
        setChatError(typeof payload.error === "string" ? payload.error : "The assistant could not answer.");
        return;
      }
      const answer = payload.answer;
      if (typeof answer !== "string" || answer.trim().length === 0) {
        setChatError("The assistant sent an empty answer.");
        return;
      }
      setBubbles((current) => [
        ...current,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content: answer,
          sources: readSources(payload.sources),
        },
      ]);
    } catch {
      setChatError("The network request failed. Check your connection and try again.");
    } finally {
      setSending(false);
    }
  }

  function onChatSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    void ask(draft);
  }

  return (
    <main className={embedded ? "shell embedded" : "shell"} id="assistant">
      <header className="top">
        <div>
          <p className="brand">Visuti Career</p>
          <h1>Counselling assistant</h1>
          <p className="lede">
            Answers come from published Visuti pages captured on 17 Dec 2026. This chat does not
            predict a college from a rank. Counselling is advisory and does not guarantee a seat.
          </p>
        </div>
        <p className="hours">
          Call 9145879646
          <br />
          Mon–Sat, 10am–6pm
        </p>
      </header>
      <div className="layout">
        <section className="panel chat" aria-label="Chat">
          <div className="chat-actions">
            <a href="https://wa.me/919145879646" target="_blank" rel="noreferrer">WhatsApp a counsellor</a>
            <button type="button" disabled={sending || (!bubbles.length && !draft)}
              onClick={() => {
                setBubbles([]);
                setChatError("");
                setDraft("");
                document.getElementById("question")?.focus();
              }}>
              <span aria-hidden="true">＋</span> New chat
            </button>
          </div>
          <div ref={thread} className="thread" role="log" aria-label="Conversation">
            {bubbles.length === 0 ? (
              <div className="prompts">
                <p style={{ width: "100%" }}>Hi! I’m Visuti’s counselling assistant. What would you like to know?</p>
                {PROMPTS.map((prompt) => (
                  <button key={prompt} type="button" onClick={() => void ask(prompt)} disabled={sending}>
                    {prompt}
                  </button>
                ))}
              </div>
            ) : (
              bubbles.map((bubble) => (
                <article key={bubble.id} className={`bubble ${bubble.role}`}>
                  {bubble.role === "assistant" ? bubble.content.replace(/\*\*([^*]+)\*\*/g, "$1") : bubble.content}
                  {bubble.sources.length > 0 ? (
                    <div className="sources">
                      {bubble.sources.map((source) => (
                        <a key={source.url} href={source.url} target="_blank" rel="noreferrer">
                          {source.title}
                        </a>
                      ))}
                    </div>
                  ) : null}
                </article>
              ))
            )}
            {sending && bubbles.at(-1)?.role === "user" && (
              <span className="fine" role="status">Preparing your answer…</span>
            )}
          </div>
          <form className="composer" onSubmit={onChatSubmit}>
            <label className="sr-only" htmlFor="question">
              Your question
            </label>
            <textarea
              id="question"
              onKeyDown={event => {
                if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                  event.preventDefault();
                  event.currentTarget.form?.requestSubmit();
                }
              }}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder="Ask about counselling plans, fees, or upcoming steps"
              maxLength={2000}
              rows={2}
              required
            />
            <button type="submit" disabled={sending || draft.trim().length === 0}>
              Send
            </button>
            {chatError ? <p role="alert" className="fine">{chatError}</p> : null}
            <p className="fine">AI may process your questions through Google Gemini. Keep personal details out of chat.</p>
            <p className="fine">
              For a personal rank review, contact a counsellor on WhatsApp. The paid predictor stays on{" "}
              <a href="https://visuticareer.com/neetug-predictor">visuticareer.com</a>.
            </p>
          </form>
        </section>
      </div>
    </main>
  );
}
