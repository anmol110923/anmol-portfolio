import { tour } from "@/lib/content";
import { sarvamKey, sarvamTTS } from "@/lib/sarvam";
import { allow, clientIp } from "@/lib/rateLimit";
import { speechVersion } from "@/lib/pronounce";

export const runtime = "nodejs";

// Tour audio never changes between visitors, so cache it per server.
const cache = new Map<string, Buffer>();

function audioResponse(buf: Buffer, immutable: boolean) {
  return new Response(new Uint8Array(buf), {
    headers: {
      "Content-Type": "audio/wav",
      "Cache-Control": immutable
        ? "public, max-age=86400, s-maxage=604800"
        : "no-store",
    },
  });
}

// GET /api/tts?step=<tour step id>  → narration for that tour step
export async function GET(req: Request) {
  if (!sarvamKey()) return new Response("no-key", { status: 503 });
  const id = new URL(req.url).searchParams.get("step") || "";
  const step = tour.find((s) => s.id === id);
  if (!step) return new Response("unknown step", { status: 404 });

  const key = `step:${step.id}:${speechVersion(step.say)}`;
  try {
    let buf = cache.get(key);
    if (!buf) {
      buf = await sarvamTTS(step.say);
      cache.set(key, buf);
    }
    return audioResponse(buf, true);
  } catch (e) {
    console.error(e);
    return new Response("tts-failed", { status: 502 });
  }
}

// POST { text } → speak an Anmol.ai answer (short text only, rate limited)
export async function POST(req: Request) {
  if (!sarvamKey()) return new Response("no-key", { status: 503 });
  if (!allow(clientIp(req), 20, 10 * 60_000))
    return new Response("slow down", { status: 429 });

  const { text } = (await req.json().catch(() => ({}))) as { text?: string };
  const clean = (text || "").slice(0, 600).trim();
  if (!clean) return new Response("empty", { status: 400 });
  try {
    return audioResponse(await sarvamTTS(clean), false);
  } catch (e) {
    console.error(e);
    return new Response("tts-failed", { status: 502 });
  }
}
