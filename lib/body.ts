export async function readBody(request: Request, maxBytes: number): Promise<unknown> {
  if (request.headers.get("content-type")?.split(";")[0]?.trim() !== "application/json"
    || request.headers.get("sec-fetch-site") === "cross-site") throw new Error("Invalid request");
  const reader = request.body?.getReader();
  if (!reader) throw new Error("Missing body");
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let raw = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    maxBytes -= value.length;
    if (maxBytes < 0) {
      await reader.cancel();
      throw new Error("Body too large");
    }
    raw += decoder.decode(value, { stream: true });
  }
  return JSON.parse(raw + decoder.decode());
}
