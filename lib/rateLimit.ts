// Small in-memory limiter so a public site can't drain the Sarvam key.
// Per server instance; good enough for a portfolio.
const hits = new Map<string, number[]>();

export function allow(ip: string, limit: number, windowMs: number) {
  const now = Date.now();
  const list = (hits.get(ip) || []).filter((t) => now - t < windowMs);
  if (list.length >= limit) {
    hits.set(ip, list);
    return false;
  }
  list.push(now);
  hits.set(ip, list);
  return true;
}

export function clientIp(req: Request) {
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0].trim() ||
    req.headers.get("x-real-ip") ||
    "local"
  );
}
