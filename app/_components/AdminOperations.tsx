"use client";

import { useEffect, useState } from "react";
import { BellRing, CalendarClock, CheckCircle2, ClipboardList, MessageSquareHeart, ShieldCheck, XCircle } from "lucide-react";

type Alert = { id: string; category: string; title: string; detail: string; resolved_at: string | null; created_at: string };
type Review = { id: string; orderReference: string; rating: number; title: string; body: string; status: "pending" | "approved" | "rejected"; created_at: string };
type Booking = {
  id: string;
  order_reference: string;
  status: string;
  payment_status: string;
  total_amount: number | string;
  created_at: string;
  items: Array<{ service_name_snapshot: string; quantity: number; unit_snapshot: string }>;
  pickupSlot: { starts_at: string; ends_at: string } | null;
};

const dateTime = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
const money = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

function statusLabel(value: string) {
  return value.replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function statusTone(status: string) {
  if (status === "delivered") return "bg-emerald-50 text-emerald-800";
  if (status === "cancelled") return "bg-red-50 text-red-700";
  if (status === "out_for_delivery") return "bg-violet-50 text-violet-800";
  return "bg-[#EAF8FA] text-[#215269]";
}

export function AdminOperations() {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  async function load() {
    setIsLoading(true);
    setLoadError("");
    try {
      const [alertsResponse, reviewsResponse, bookingsResponse] = await Promise.all([
        fetch("/api/admin/operations"),
        fetch("/api/admin/reviews"),
        fetch("/api/admin/bookings"),
      ]);

      if (!alertsResponse.ok || !reviewsResponse.ok || !bookingsResponse.ok) {
        setLoadError("Operational data could not be loaded. Try again before acting on the dashboard.");
        return;
      }

      const [alertsPayload, reviewsPayload, bookingsPayload] = await Promise.all([
        alertsResponse.json(),
        reviewsResponse.json(),
        bookingsResponse.json(),
      ]);
      setAlerts(alertsPayload.alerts || []);
      setReviews(reviewsPayload.reviews || []);
      setBookings(bookingsPayload.bookings || []);
    } catch {
      setLoadError("Operational data could not be loaded. Check your connection and try again.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void load();
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  async function resolveAlert(id: string) {
    const response = await fetch(`/api/admin/operations/${id}`, { method: "PATCH" });
    if (response.ok) {
      setAlerts((current) => current.map((alert) => alert.id === id ? { ...alert, resolved_at: new Date().toISOString() } : alert));
    }
  }

  async function moderate(id: string, status: "approved" | "rejected") {
    const response = await fetch(`/api/admin/reviews/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (response.ok) {
      setReviews((current) => current.map((review) => review.id === id ? { ...review, status } : review));
      setMessage(`Review ${status}.`);
    }
  }

  const openAlerts = alerts.filter((alert) => !alert.resolved_at);
  const pendingReviews = reviews.filter((review) => review.status === "pending");

  return (
    <div className="space-y-8">
      <div className="rounded-2xl bg-[#EAF8FA] p-5 text-sm leading-6 text-[#215269]">
        <div className="flex gap-3">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#1667D9]" />
          <span>This owner dashboard is administrator-only. Recent bookings show operational summaries only; customer contact details, addresses, and payment credentials remain outside this view.</span>
        </div>
      </div>

      {message && <p role="status" className="rounded-xl bg-[#F5FAFA] px-4 py-3 text-sm text-[#31596F]">{message}</p>}

      <section className="rounded-2xl border border-[#D7E7E9] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#102C45] text-[#9CE5F1]"><ClipboardList className="h-5 w-5" /></span>
            <div>
              <p className="text-[11px] font-extrabold tracking-[0.18em] text-[#537685]">RECENT BOOKINGS</p>
              <h2 className="mt-1 font-serif text-3xl tracking-[-0.045em]">Current order status</h2>
            </div>
          </div>
          <p className="text-sm text-[#607786]">{isLoading ? "Loading recent bookings…" : `Latest ${bookings.length} of 50`}</p>
        </div>

        <div className="mt-6 overflow-x-auto">
          {isLoading ? (
            <LoadingPanel label="Loading recent customer bookings…" />
          ) : loadError ? (
            <RetryPanel message={loadError} onRetry={() => void load()} />
          ) : bookings.length ? (
            <table className="min-w-[760px] w-full text-left text-sm">
              <thead className="border-y border-[#D7E7E9] text-[11px] font-extrabold tracking-[0.14em] text-[#537685]">
                <tr>
                  <th className="py-3 pr-5">REFERENCE</th>
                  <th className="py-3 pr-5">CARE</th>
                  <th className="py-3 pr-5">PICKUP</th>
                  <th className="py-3 pr-5">STATUS</th>
                  <th className="py-3 pr-5">PAYMENT</th>
                  <th className="py-3 text-right">TOTAL</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((booking) => (
                  <tr key={booking.id} className="border-b border-[#E4EEF0] align-top">
                    <td className="py-4 pr-5 font-bold text-[#203B50]">{booking.order_reference}<span className="mt-1 block text-xs font-normal text-[#7B909C]">{dateTime.format(new Date(booking.created_at))}</span></td>
                    <td className="py-4 pr-5 text-[#607786]">{booking.items.length ? booking.items.map((item) => `${item.service_name_snapshot} × ${item.quantity} ${item.unit_snapshot}`).join(" · ") : "Service details unavailable"}</td>
                    <td className="py-4 pr-5 text-[#607786]">{booking.pickupSlot ? <span className="inline-flex items-center gap-1.5"><CalendarClock className="h-3.5 w-3.5 text-[#1667D9]" />{dateTime.format(new Date(booking.pickupSlot.starts_at))}</span> : "Pending scheduling"}</td>
                    <td className="py-4 pr-5"><span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-bold ${statusTone(booking.status)}`}>{statusLabel(booking.status)}</span></td>
                    <td className="py-4 pr-5 text-[#607786]">{statusLabel(booking.payment_status)}</td>
                    <td className="py-4 text-right font-bold text-[#203B50]">{money.format(Number(booking.total_amount))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="rounded-xl border border-dashed border-[#BFD7DB] p-5 text-sm text-[#607786]">No customer bookings have been recorded yet. Real bookings will appear here as soon as customers complete the secure scheduling flow.</p>
          )}
        </div>
      </section>

      <section className="grid gap-7 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#D7E7E9] p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#102C45] text-[#9CE5F1]"><BellRing className="h-5 w-5" /></span>
            <div><p className="text-[11px] font-extrabold tracking-[0.18em] text-[#537685]">OPERATIONS</p><h2 className="mt-1 font-serif text-3xl tracking-[-0.045em]">Open alerts</h2></div>
          </div>
          <div className="mt-6 space-y-3">
            {isLoading ? <LoadingPanel label="Loading operational alerts…" /> : loadError ? <RetryPanel message={loadError} onRetry={() => void load()} /> : openAlerts.length ? openAlerts.map((alert) => <article key={alert.id} className="rounded-xl border border-[#D7E7E9] p-4"><div className="flex items-start justify-between gap-3"><div><h3 className="text-sm font-bold text-[#203B50]">{alert.title}</h3><p className="mt-1 text-sm leading-6 text-[#607786]">{alert.detail}</p><p className="mt-2 text-[11px] font-bold text-[#7B909C]">{dateTime.format(new Date(alert.created_at))}</p></div><button type="button" onClick={() => void resolveAlert(alert.id)} className="shrink-0 rounded-lg p-2 text-[#1667D9] hover:bg-[#EAF8FA]" aria-label={`Resolve ${alert.title}`}><CheckCircle2 className="h-4 w-4" /></button></div></article>) : <p className="rounded-xl border border-dashed border-[#BFD7DB] p-5 text-sm text-[#607786]">No open operational alerts.</p>}
          </div>
        </div>

        <div className="rounded-2xl border border-[#D7E7E9] p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#EAF8FA] text-[#1667D9]"><MessageSquareHeart className="h-5 w-5" /></span>
            <div><p className="text-[11px] font-extrabold tracking-[0.18em] text-[#537685]">PUBLIC FEEDBACK</p><h2 className="mt-1 font-serif text-3xl tracking-[-0.045em]">Review moderation</h2></div>
          </div>
          <div className="mt-6 space-y-3">
            {isLoading ? <LoadingPanel label="Loading reviews awaiting moderation…" /> : loadError ? <RetryPanel message={loadError} onRetry={() => void load()} /> : pendingReviews.length ? pendingReviews.map((review) => <article key={review.id} className="rounded-xl border border-[#D7E7E9] p-4"><div className="flex items-start justify-between gap-3"><div><p className="text-xs font-bold text-[#1667D9]">{review.orderReference} · {review.rating}/5</p><h3 className="mt-1 text-sm font-bold text-[#203B50]">{review.title}</h3><p className="mt-1 text-sm leading-6 text-[#607786]">{review.body}</p></div><div className="flex shrink-0 gap-1"><button type="button" onClick={() => void moderate(review.id, "approved")} className="rounded-lg p-2 text-emerald-700 hover:bg-emerald-50" aria-label={`Approve ${review.title}`}><CheckCircle2 className="h-4 w-4" /></button><button type="button" onClick={() => void moderate(review.id, "rejected")} className="rounded-lg p-2 text-[#C14B4B] hover:bg-red-50" aria-label={`Reject ${review.title}`}><XCircle className="h-4 w-4" /></button></div></div></article>) : <p className="rounded-xl border border-dashed border-[#BFD7DB] p-5 text-sm text-[#607786]">No reviews are awaiting moderation.</p>}
          </div>
        </div>
      </section>
    </div>
  );
}

function LoadingPanel({ label }: { label: string }) {
  return <p role="status" className="rounded-xl border border-dashed border-[#BFD7DB] bg-[#F7FBFB] p-5 text-sm text-[#607786]">{label}</p>;
}

function RetryPanel({ message, onRetry }: { message: string; onRetry: () => void }) {
  return <div role="alert" className="rounded-xl border border-[#F0CDCD] bg-[#FFF8F8] p-5 text-sm text-[#9E3B3B]"><p>{message}</p><button type="button" onClick={onRetry} className="mt-3 font-bold text-[#1667D9] underline underline-offset-4">Retry loading</button></div>;
}
