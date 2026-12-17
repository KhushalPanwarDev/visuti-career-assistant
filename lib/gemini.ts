const lite = "gemini-3.1-flash-lite";

function temporary(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  if (error.name === "TimeoutError") return true;
  return "statusCode" in error && [408, 429, 500, 502, 503, 504].includes(Number(error.statusCode));
}

export async function withGeminiFallback<T>(
  primary: string,
  generate: (model: string, signal: AbortSignal) => Promise<T>,
): Promise<T> {
  const signal = AbortSignal.timeout(10_000);
  try {
    return await generate(primary, signal);
  } catch (error) {
    if (primary === lite || (!signal.aborted && !temporary(error))) throw error;
    console.warn("gemini_switch_to_flash_lite");
    return generate(lite, AbortSignal.timeout(10_000));
  }
}
