export function clientKey(getHeader: (name: string) => string | null): string {
  const forwarded = getHeader("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first.slice(0, 80);
  }
  const real = getHeader("x-real-ip")?.trim();
  if (real) return real.slice(0, 80);
  return "local";
}
