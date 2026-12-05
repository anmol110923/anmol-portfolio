"use client";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { chatSuggestions } from "@/lib/content";
import { getState, setState, useUI } from "@/lib/store";
import { voiceLevel } from "@/lib/store";
import { pauseTour, speakText, stopSpeaking, warmSpeech } from "@/lib/tour";

type Msg = { role: "user" | "assistant"; content: string };

// What Anmol.ai says out loud when you open it.
export const HELLO = "Hi, I'm Anmol.ai! What do you want to know?";
const AGAIN = "What else do you want to know?";

const GREETING: Msg = {
  role: "assistant",
  content: HELLO + " Ask me about Anmol's work at GO24, CrackNonTech, MeraIPU, his projects or the roles he's looking for.",
};

export default function AnmolChat() {
  const open = useUI((s) => s.chatOpen);
  const [msgs, setMsgs] = useState<Msg[]>([GREETING]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  // Anmol.ai answers out loud by default; the speaker button mutes it.
  const [voice, setVoice] = useState(true);
  const greeted = useRef(false);
  const headOrb = useRef<HTMLSpanElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Have the greeting ready to play the moment someone opens the chat.
  useEffect(() => {
    const t = setTimeout(() => {
      warmSpeech(HELLO);
      warmSpeech(AGAIN);
    }, 2500);
    return () => clearTimeout(t);
  }, []);

  // Opening the chat pauses the narration and greets you out loud.
  useEffect(() => {
    if (open) {
      if (getState().tourStatus === "playing" || getState().tourStatus === "loading") pauseTour();
      setTimeout(() => inputRef.current?.focus(), 250);
      if (voice) speakText(greeted.current ? AGAIN : HELLO);
      greeted.current = true;
    } else {
      stopSpeaking();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // The orb in the header glows while Anmol.ai talks.
  useEffect(() => {
    if (!open) return;
    let raf = 0;
    const tick = () => {
      const l = voiceLevel.current;
      if (headOrb.current) {
        headOrb.current.style.transform = `scale(${1 + l * 0.18})`;
        headOrb.current.style.boxShadow = `0 0 ${18 + l * 36}px rgba(195,201,255,${0.6 + l * 0.4})`;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [open]);

  useEffect(() => {
    list.current?.scrollTo({ top: list.current.scrollHeight, behavior: "smooth" });
  }, [msgs, busy]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && getState().chatOpen) setState({ chatOpen: false });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  async function send(text: string) {
    const q = text.trim();
    if (!q || busy) return;
    const next: Msg[] = [...msgs, { role: "user", content: q }];
    setMsgs(next);
    setInput("");
    setBusy(true);
    stopSpeaking();
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next.filter((m) => m !== GREETING) }),
      });
      const data = (await res.json()) as { reply?: string };
      const reply = data.reply || "Sorry, something went wrong.";
      setMsgs((m) => [...m, { role: "assistant", content: reply }]);
      if (voice) speakText(reply);
    } catch {
      setMsgs((m) => [...m, { role: "assistant", content: "I couldn't connect just now. Please try again." }]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.aside
            className="chat"
            role="dialog"
            aria-label="Anmol.ai chat"
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.98 }}
            transition={{ duration: 0.3, ease: [0.2, 0.7, 0.2, 1] }}
          >
            <header className="chat-head">
              <span ref={headOrb} className="cl-orb" aria-hidden="true" />
              <div>
                <strong>Anmol.ai</strong>
                <span>{voice ? "Speaks every answer · tap the speaker to mute" : "Muted · tap the speaker to hear answers"}</span>
              </div>
              <button
                className={`chat-voice ${voice ? "is-on" : ""}`}
                aria-pressed={voice}
                aria-label={voice ? "Mute Anmol.ai" : "Read answers aloud"}
                title={voice ? "Mute" : "Read answers aloud"}
                onClick={() => {
                  if (voice) stopSpeaking();
                  setVoice(!voice);
                }}
              >
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                  <path d="M2 6v4h3l4 3V3L5 6H2z" strokeLinejoin="round" />
                  {voice && <path d="M11.5 5.5a3.5 3.5 0 0 1 0 5M13.5 3.5a6.5 6.5 0 0 1 0 9" strokeLinecap="round" />}
                </svg>
              </button>
              <button className="chat-close" aria-label="Close chat" onClick={() => setState({ chatOpen: false })}>
                <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M2 2 L10 10 M10 2 L2 10" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/></svg>
              </button>
            </header>

            <div className="chat-list" ref={list} data-lenis-prevent>
              {msgs.map((m, i) => (
                <div key={i} className={`msg msg-${m.role}`}>
                  {m.content}
                </div>
              ))}
              {busy && (
                <div className="msg msg-assistant msg-typing" aria-label="Anmol.ai is typing">
                  <span /><span /><span />
                </div>
              )}
              {msgs.length === 1 && !busy && (
                <div className="chat-suggest">
                  {chatSuggestions.map((s) => (
                    <button key={s} onClick={() => send(s)}>
                      {s}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <form
              className="chat-form"
              onSubmit={(e) => {
                e.preventDefault();
                send(input);
              }}
            >
              <label htmlFor="chat-input" className="sr-only">Your question</label>
              <textarea
                id="chat-input"
                ref={inputRef}
                rows={1}
                value={input}
                placeholder="Type your question — I'll answer out loud"
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    send(input);
                  }
                }}
              />
              <button type="submit" disabled={!input.trim() || busy} aria-label="Send">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M8 13V3M3.5 7.5 8 3l4.5 4.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
              </button>
            </form>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}
