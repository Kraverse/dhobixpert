"use client";

import { FormEvent, useEffect, useState } from "react";
import { Bell, CheckCircle2, MessageSquareHeart, Send, Star } from "lucide-react";

type Notice = { id: string; order_id: string | null; title: string; message: string; read_at: string | null; created_at: string };
type Review = { id: string; order_id: string; rating: number; title: string; body: string; status: "pending" | "approved" | "rejected"; moderation_note: string | null; created_at: string };
type EligibleOrder = { id: string; order_reference: string; created_at: string };
const dateTime = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" });

export function AccountEngagement() {
  const [notifications, setNotifications] = useState<Notice[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [eligibleOrders, setEligibleOrders] = useState<EligibleOrder[]>([]);
  const [selectedOrderId, setSelectedOrderId] = useState("");
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function load() {
    const [noticeResponse, reviewResponse] = await Promise.all([fetch("/api/notifications"), fetch("/api/reviews/mine")]);
    if (!noticeResponse.ok || !reviewResponse.ok) return;
    const noticePayload = await noticeResponse.json();
    const reviewPayload = await reviewResponse.json();
    setNotifications(noticePayload.notifications || []);
    setReviews(reviewPayload.reviews || []);
    const orders = reviewPayload.eligibleOrders || [];
    setEligibleOrders(orders);
    setSelectedOrderId((current) => current || orders[0]?.id || "");
  }

  useEffect(() => { const timer = window.setTimeout(() => { void load(); }, 0); return () => window.clearTimeout(timer); }, []);

  async function markRead(id: string) {
    const response = await fetch("/api/notifications", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) });
    if (response.ok) setNotifications((current) => current.map((notice) => notice.id === id ? { ...notice, read_at: new Date().toISOString() } : notice));
  }

  async function submitReview(event: FormEvent) {
    event.preventDefault();
    if (!selectedOrderId) return;
    setBusy(true); setMessage("");
    try {
      const response = await fetch("/api/reviews", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ orderId: selectedOrderId, rating, title, body }) });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || "We could not submit your review.");
      setMessage("Thank you. Your review is awaiting moderation before public display.");
      setTitle(""); setBody(""); await load();
    } catch (caught) { setMessage(caught instanceof Error ? caught.message : "We could not submit your review."); }
    finally { setBusy(false); }
  }

  const unread = notifications.filter((notice) => !notice.read_at);
  return <section className="space-y-8 border-t border-[#E2ECEE] pt-10">
    <div className="grid gap-7 lg:grid-cols-[0.9fr_1.1fr]">
      <div id="notifications" className="scroll-mt-28 rounded-2xl border border-[#D7E7E9] p-5 sm:p-6">
        <div className="flex items-start justify-between gap-4"><div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-[#EAF8FA] text-[#1667D9]"><Bell className="h-5 w-5" /></span><div><p className="text-[11px] font-extrabold tracking-[0.18em] text-[#537685]">PRIVATE UPDATES</p><h2 className="mt-1 font-serif text-3xl tracking-[-0.045em]">Care notifications</h2></div></div>{unread.length > 0 && <span className="rounded-full bg-[#102C45] px-2.5 py-1 text-[10px] font-extrabold tracking-wider text-[#9CE5F1]">{unread.length} NEW</span>}</div>
        <div className="mt-6 space-y-3">{notifications.length ? notifications.slice(0, 6).map((notice) => <article key={notice.id} className={`rounded-xl p-4 ${notice.read_at ? "bg-[#F7FBFB]" : "border border-cyan-100 bg-[#EAF8FA]"}`}><div className="flex items-start justify-between gap-3"><div><h3 className="text-sm font-bold text-[#203B50]">{notice.title}</h3><p className="mt-1 text-sm leading-6 text-[#607786]">{notice.message}</p><p className="mt-2 text-[11px] font-bold text-[#7B909C]">{dateTime.format(new Date(notice.created_at))}</p></div>{!notice.read_at && <button type="button" onClick={() => void markRead(notice.id)} className="shrink-0 rounded-lg p-2 text-[#1667D9] hover:bg-white" aria-label={`Mark ${notice.title} as read`}><CheckCircle2 className="h-4 w-4" /></button>}</div></article>) : <p className="rounded-xl border border-dashed border-[#BFD7DB] p-4 text-sm leading-6 text-[#607786]">Your secure care updates will appear here. They are visible only to your account.</p>}</div>
      </div>
      <div id="reviews" className="scroll-mt-28 rounded-2xl border border-[#D7E7E9] p-5 sm:p-6"><div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-[#102C45] text-[#9CE5F1]"><MessageSquareHeart className="h-5 w-5" /></span><div><p className="text-[11px] font-extrabold tracking-[0.18em] text-[#537685]">AFTER CARE</p><h2 className="mt-1 font-serif text-3xl tracking-[-0.045em]">Share a review</h2></div></div>
        {eligibleOrders.length ? <form onSubmit={submitReview} className="mt-6 space-y-4"><label className="block text-sm font-bold text-[#31596F]">Delivered order<select value={selectedOrderId} onChange={(event) => setSelectedOrderId(event.target.value)} className="mt-2 h-11 w-full rounded-xl border border-[#C9DCE1] bg-white px-3 text-[#102C45] outline-none focus:border-[#1667D9]"><option value="">Choose an order</option>{eligibleOrders.map((order) => <option key={order.id} value={order.id}>{order.order_reference}</option>)}</select></label><label className="block text-sm font-bold text-[#31596F]">Rating<div className="mt-2 flex gap-1">{[1,2,3,4,5].map((value) => <button key={value} type="button" onClick={() => setRating(value)} aria-label={`${value} star rating`} className={`rounded-lg p-1 ${value <= rating ? "text-[#1667D9]" : "text-[#BFD7DB]"}`}><Star className="h-5 w-5" fill="currentColor" /></button>)}</div></label><Field label="Short title" value={title} onChange={setTitle} maxLength={100} minLength={3}/><label className="block text-sm font-bold text-[#31596F]">Your experience<textarea value={body} onChange={(event) => setBody(event.target.value)} minLength={10} maxLength={1000} required className="mt-2 min-h-24 w-full rounded-xl border border-[#C9DCE1] bg-white px-3 py-2.5 text-[#102C45] outline-none focus:border-[#1667D9]" /></label><button disabled={busy || !selectedOrderId || title.trim().length < 3 || body.trim().length < 10} className="inline-flex items-center gap-2 rounded-xl bg-[#1667D9] px-4 py-3 text-sm font-bold text-white disabled:opacity-60"><Send className="h-4 w-4" /> {busy ? "Submitting…" : "Submit for review"}</button></form> : <p className="mt-6 rounded-xl bg-[#F5FAFA] p-5 text-sm leading-6 text-[#607786]">Reviews open only after a delivery is complete, once per order. Published feedback is moderated and never fabricated.</p>}
        {message && <p role="status" className="mt-4 rounded-xl bg-[#EAF8FA] px-4 py-3 text-sm leading-6 text-[#215269]">{message}</p>}
        {reviews.length > 0 && <div className="mt-7 border-t border-[#E2ECEE] pt-5"><h3 className="text-sm font-bold text-[#203B50]">Your review history</h3><div className="mt-3 space-y-3">{reviews.map((review) => <div key={review.id} className="rounded-xl bg-[#F7FBFB] p-4"><div className="flex items-center justify-between"><strong className="text-sm text-[#203B50]">{review.title}</strong><span className="text-xs font-bold text-[#1667D9]">{review.status}</span></div><p className="mt-1 text-sm text-[#607786]">{review.body}</p>{review.moderation_note && <p className="mt-2 text-xs text-[#607786]">Moderation note: {review.moderation_note}</p>}</div>)}</div></div>}
      </div>
    </div>
  </section>;
}

function Field({ label, value, onChange, minLength, maxLength }: { label: string; value: string; onChange: (value: string) => void; minLength: number; maxLength: number }) { return <label className="block text-sm font-bold text-[#31596F]">{label}<input value={value} onChange={(event) => onChange(event.target.value)} minLength={minLength} maxLength={maxLength} required className="mt-2 h-11 w-full rounded-xl border border-[#C9DCE1] bg-white px-3 text-[#102C45] outline-none focus:border-[#1667D9]" /></label>; }
