// Thin server-side wrappers around Sarvam's REST API.
// The key is read on the server only — it never reaches the browser.

import { forSpeech } from "./pronounce";

const BASE = "https://api.sarvam.ai";

export function sarvamKey() {
  return process.env.SARVAM_API_KEY || "";
}

export async function sarvamTTS(text: string): Promise<Buffer> {
  const res = await fetch(`${BASE}/text-to-speech`, {
    method: "POST",
    headers: {
      "api-subscription-key": sarvamKey(),
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      text: forSpeech(text),
      language_code: process.env.SARVAM_TTS_LANGUAGE || "en-IN",
      model: process.env.SARVAM_TTS_MODEL || "bulbul:v3",
      speaker: process.env.SARVAM_TTS_SPEAKER || "shubh",
      pace: Number(process.env.SARVAM_TTS_PACE || 1.0),
      speech_sample_rate: 24000,
    }),
  });
  if (!res.ok) {
    throw new Error(`Sarvam TTS ${res.status}: ${await res.text()}`);
  }
  const data = (await res.json()) as { audios?: string[] };
  const chunks = (data.audios || []).map((b64) => Buffer.from(b64, "base64"));
  if (!chunks.length) throw new Error("Sarvam TTS returned no audio");
  return chunks[0];
}

export type ChatMessage = { role: "system" | "user" | "assistant"; content: string };

export async function sarvamChat(messages: ChatMessage[]): Promise<string> {
  const model = process.env.SARVAM_CHAT_MODEL || "sarvam-105b-conversations";
  const body: Record<string, unknown> = {
    model,
    messages,
    temperature: 0.4,
    max_tokens: 500,
  };
  // The reasoning model thinks by default; turn it off for fast replies.
  if (model === "sarvam-105b") body.reasoning_effort = null;

  const res = await fetch(`${BASE}/v1/chat/completions`, {
    method: "POST",
    headers: {
      "api-subscription-key": sarvamKey(),
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    throw new Error(`Sarvam chat ${res.status}: ${await res.text()}`);
  }
  const data = (await res.json()) as {
    choices?: { message?: { content?: string } }[];
  };
  const text = data.choices?.[0]?.message?.content || "";
  // Strip any <think>…</think> block some models emit.
  return text.replace(/<think>[\s\S]*?<\/think>/g, "").trim();
}
