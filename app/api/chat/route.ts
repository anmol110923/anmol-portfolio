import { buildSystemPrompt } from "@/lib/knowledge";
import { sarvamChat, sarvamKey, type ChatMessage } from "@/lib/sarvam";
import { allow, clientIp } from "@/lib/rateLimit";

export const runtime = "nodejs";

const SYSTEM = buildSystemPrompt();

export async function POST(req: Request) {
  if (!sarvamKey()) {
    return Response.json({
      reply:
        "Anmol.ai isn't connected yet. Add SARVAM_API_KEY to the server's environment to turn it on.",
    });
  }
  if (!allow(clientIp(req), 30, 10 * 60_000)) {
    return Response.json(
      { reply: "You're asking faster than I can keep up. Give it a minute and try again." },
      { status: 429 }
    );
  }

  const body = (await req.json().catch(() => ({}))) as { messages?: ChatMessage[] };
  const history = (body.messages || [])
    .filter((m) => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
    .slice(-8)
    .map((m) => ({ role: m.role, content: m.content.slice(0, 1200) }));

  if (!history.length || history[history.length - 1].role !== "user") {
    return Response.json({ reply: "Ask me anything about Anmol's work." }, { status: 400 });
  }

  try {
    const raw = await sarvamChat([{ role: "system", content: SYSTEM }, ...history]);
    // The prompt asks for no em dashes; this catches any that slip through.
    const reply = raw?.replace(/\s*\u2014\s*/g, ", ");
    return Response.json({ reply: reply || "Sorry, I didn't catch that. Could you say it another way?" });
  } catch (e) {
    console.error(e);
    return Response.json(
      { reply: "I'm having trouble reaching my brain right now. Please try again in a moment." },
      { status: 502 }
    );
  }
}
