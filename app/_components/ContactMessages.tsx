"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Mail, MessageSquareText, Phone, RefreshCw } from "lucide-react";

type ContactMessage = {
  id: string;
  name: string;
  phone: string;
  email: string;
  topic: string;
  message: string;
  status: "new" | "read" | "resolved";
  read_at: string | null;
  resolved_at: string | null;
  created_at: string;
};

const dateTime = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
  timeZone: "Asia/Kolkata",
});

export function ContactMessages() {
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [savingId, setSavingId] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/admin/contact-messages", { cache: "no-store" });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || "Contact messages could not be loaded.");
      setMessages(payload.messages || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Contact messages could not be loaded.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const timer = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(timer);
  }, []);

  async function setStatus(id: string, status: ContactMessage["status"]) {
    setSavingId(id);
    try {
      const response = await fetch("/api/admin/contact-messages", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || "The message could not be updated.");
      setMessages((current) => current.map((message) => message.id === id ? payload.message : message));
    } catch (err) {
      setError(err instanceof Error ? err.message : "The message could not be updated.");
    } finally {
      setSavingId(null);
    }
  }

  const newCount = messages.filter((message) => message.status === "new").length;

  return (
    <section className="rounded-2xl border border-[#D7E7E9] p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-[#1667D9]"><MessageSquareText className="h-5 w-5" /><p className="text-[11px] font-extrabold tracking-[0.16em] text-[#537685]">CUSTOMER ENQUIRIES</p></div>
          <h2 className="mt-1 font-serif text-3xl tracking-[-0.04em] text-[#203B50]">Contact messages</h2>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-[#607786]">Messages submitted from the public Contact page appear here. Open one to see the customer&apos;s complete message and use the contact actions.</p>
        </div>
        <button type="button" onClick={() => void load()} disabled={loading} className="inline-flex items-center gap-2 rounded-lg border border-[#CDE3E7] px-3 py-2 text-xs font-bold text-[#31596F] disabled:opacity-50"><RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} /> Refresh</button>
      </div>

      <div className="mt-5 flex flex-wrap gap-2 text-xs font-bold">
        <span className="rounded-full bg-[#EAF8FA] px-3 py-1.5 text-[#215269]">{messages.length} total</span>
        <span className="rounded-full bg-amber-50 px-3 py-1.5 text-amber-800">{newCount} new</span>
      </div>

      {error && <div className="mt-5 rounded-xl bg-[#FFF3F3] px-4 py-3 text-sm text-[#9E3B3B]">{error}</div>}
      {loading ? <div className="mt-5 rounded-xl border border-dashed border-[#BFD7DB] p-5 text-sm text-[#607786]">Loading customer messages…</div> : !messages.length ? <div className="mt-5 rounded-xl border border-dashed border-[#BFD7DB] p-5 text-sm text-[#607786]">No customer contact messages yet.</div> : (
        <div className="mt-5 space-y-3">
          {messages.map((message) => (
            <article key={message.id} className={`rounded-xl border p-4 ${message.status === "new" ? "border-[#8FC1FF] bg-[#FBFEFE]" : "border-[#D7E7E9] bg-white"}`}>
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-extrabold text-[#203B50]">{message.name}</h3>
                    <span className={`rounded-full px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.1em] ${message.status === "new" ? "bg-amber-50 text-amber-800" : message.status === "read" ? "bg-[#EAF8FA] text-[#215269]" : "bg-emerald-50 text-emerald-800"}`}>{message.status}</span>
                  </div>
                  <p className="mt-1 text-sm font-bold text-[#31596F]">{message.topic}</p>
                  <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-[#607786]">{message.message}</p>
                  <p className="mt-3 text-[11px] font-bold text-[#7B909C]">Received {dateTime.format(new Date(message.created_at))}</p>
                </div>
                <div className="flex shrink-0 flex-wrap gap-2">
                  <a href={`tel:${message.phone.replace(/\s/g, "")}`} aria-label={`Call ${message.name}`} className="inline-flex items-center gap-1.5 rounded-lg border border-[#CDE3E7] px-3 py-2 text-xs font-bold text-[#31596F]"><Phone className="h-3.5 w-3.5" /> Call</a>
                  <a href={`mailto:${message.email}?subject=${encodeURIComponent(`DhobiXpert enquiry: ${message.topic}`)}`} aria-label={`Email ${message.name}`} className="inline-flex items-center gap-1.5 rounded-lg border border-[#CDE3E7] px-3 py-2 text-xs font-bold text-[#31596F]"><Mail className="h-3.5 w-3.5" /> Email</a>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#E4EEF0] pt-3">
                <p className="text-xs text-[#607786]">{message.phone} · {message.email}</p>
                <div className="flex flex-wrap gap-2">
                  {message.status === "new" && <button type="button" onClick={() => void setStatus(message.id, "read")} disabled={savingId === message.id} className="rounded-lg bg-[#102C45] px-3 py-2 text-xs font-extrabold text-white disabled:opacity-50">Mark read</button>}
                  {message.status !== "resolved" && <button type="button" onClick={() => void setStatus(message.id, "resolved")} disabled={savingId === message.id} className="inline-flex items-center gap-1.5 rounded-lg border border-[#BFD7DB] px-3 py-2 text-xs font-bold text-[#31596F] disabled:opacity-50"><CheckCircle2 className="h-3.5 w-3.5" /> Resolve</button>}
                  {message.status === "resolved" && <button type="button" onClick={() => void setStatus(message.id, "read")} disabled={savingId === message.id} className="rounded-lg border border-[#BFD7DB] px-3 py-2 text-xs font-bold text-[#31596F] disabled:opacity-50">Reopen</button>}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
