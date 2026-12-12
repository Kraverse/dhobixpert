"use client";

import { FormEvent, useState } from "react";
import { MessageCircle, Send, X } from "lucide-react";

type ChatMessage = { role: "assistant" | "user"; content: string };

export function CustomerAssistant() {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: "assistant", content: "Hi! I can help with DhobiXpert services, booking, pickup coverage and order tracking." },
  ]);
  const [error, setError] = useState("");

  async function send(event: FormEvent) {
    event.preventDefault();
    const message = draft.trim();
    if (!message || sending) return;
    setMessages((current) => [...current, { role: "user", content: message }]);
    setDraft("");
    setSending(true);
    setError("");
    try {
      const response = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || "The assistant is unavailable.");
      setMessages((current) => [...current, { role: "assistant", content: payload.answer }]);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "The assistant is unavailable.");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="fixed bottom-5 right-5 z-[60]">
      {open ? (
        <section aria-label="DhobiXpert assistant" className="mb-3 flex h-[min(520px,70vh)] w-[min(360px,calc(100vw-2.5rem))] flex-col overflow-hidden rounded-2xl border border-[#E9E5E1] bg-white shadow-[0_22px_70px_rgba(23,43,69,.2)]">
          <header className="flex items-center justify-between bg-[#084387] px-4 py-3 text-white">
            <div><p className="text-sm font-extrabold">DhobiXpert assistant</p><p className="mt-0.5 text-[10px] text-white/70">Service and booking help</p></div>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close assistant" className="rounded-lg p-2 hover:bg-white/10"><X className="h-4 w-4" /></button>
          </header>
          <div className="flex-1 space-y-3 overflow-y-auto bg-[#FFFAF6] p-3" aria-live="polite">
            {messages.map((message, index) => <div key={index} className={`max-w-[88%] rounded-xl px-3 py-2.5 text-sm leading-5 ${message.role === "user" ? "ml-auto bg-[#F36B1D] text-white" : "border border-[#E9E5E1] bg-white text-[#24364D]"}`}>{message.content}</div>)}
            {sending ? <p className="text-xs font-semibold text-[#718095]">Thinking…</p> : null}
            {error ? <p role="alert" className="rounded-lg bg-[#FFF1E8] p-2 text-xs text-[#8D4A25]">{error}</p> : null}
          </div>
          <form onSubmit={send} className="flex items-center gap-2 border-t border-[#E9E5E1] bg-white p-3">
            <input value={draft} onChange={(event) => setDraft(event.target.value)} maxLength={600} placeholder="Ask about services or booking…" aria-label="Message the DhobiXpert assistant" className="h-10 min-w-0 flex-1 rounded-lg border border-[#E7D7CB] px-3 text-sm text-[#24364D] outline-none focus:border-[#F36B1D]" />
            <button type="submit" disabled={!draft.trim() || sending} aria-label="Send message" className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-[#F36B1D] text-white disabled:opacity-45"><Send className="h-4 w-4" /></button>
          </form>
        </section>
      ) : null}
      <button type="button" onClick={() => setOpen((value) => !value)} aria-expanded={open} aria-label={open ? "Close DhobiXpert assistant" : "Open DhobiXpert assistant"} className="ml-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#F36B1D] text-white shadow-[0_12px_30px_rgba(243,107,29,.35)] transition hover:-translate-y-0.5 hover:bg-[#D95512]">
        {open ? <X className="h-6 w-6" /> : <MessageCircle className="h-6 w-6" />}
      </button>
    </div>
  );
}
