/** Aqueous Atelier tracking: authenticated, customer-isolated order state from Supabase. */
import { FormEvent, useCallback, useEffect, useState } from "react";
import { Check, CircleDot, MapPin, Search, ShieldCheck, Sparkles } from "lucide-react";
import { Link, useLocation } from "wouter";
import { PageHeading } from "@/components/PageHeading";
import { PageShell } from "@/components/PageShell";

type TrackedOrder = { order: { order_reference: string; status: string; payment_status: string; total_amount: number; pickup_address_snapshot: { label?: string; address_line?: string; city?: string; state?: string; postal_code?: string } }; items: Array<{ service_name_snapshot: string; quantity: number; unit_snapshot: string; line_total: number }>; history: Array<{ previous_status: string | null; next_status: string; note: string | null; created_at: string }>; pickupSlot: { starts_at: string; ends_at: string } | null; deliverySlot: { starts_at: string; ends_at: string } | null };
const money = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", minimumFractionDigits: 2 });
const timestamp = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
const title = (value: string) => value.replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());

export default function Tracking() {
  const [location] = useLocation();
  const [reference, setReference] = useState("");
  const [tracked, setTracked] = useState<TrackedOrder | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [needsSignIn, setNeedsSignIn] = useState(false);

  const lookup = useCallback(async (value: string) => {
    const normalized = value.trim().toUpperCase();
    if (!normalized) { setError("Enter the order reference from your confirmation."); return; }
    setLoading(true); setTracked(null); setError(""); setNeedsSignIn(false);
    try {
      const response = await fetch(`/api/orders/${encodeURIComponent(normalized)}`);
      const payload = await response.json();
      if (response.status === 401) { setNeedsSignIn(true); return; }
      if (!response.ok) throw new Error(payload.error || "We could not locate that order.");
      setTracked(payload);
    } catch (caught) { setError(caught instanceof Error ? caught.message : "We could not locate that order."); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => {
    const initialReference = new URLSearchParams(window.location.search).get("ref")?.trim().toUpperCase() || "";
    if (!initialReference) return;
    setReference(initialReference);
    void lookup(initialReference);
  }, [location, lookup]);

  function submit(event: FormEvent) { event.preventDefault(); void lookup(reference); }

  return <PageShell><PageHeading eyebrow="Order tracking" title="See care in motion." description="Track a confirmed order reference from your secure DhobiXpert account. Only your own orders can be displayed."/><section className="pb-20 sm:pb-28"><div className="container max-w-3xl"><form onSubmit={submit} className="tracking-search rounded-[1.5rem_1.5rem_3.5rem_1.5rem] border border-[#D9E9EC] bg-white p-4 shadow-[0_14px_40px_rgba(30,79,103,0.07)] sm:flex sm:items-center sm:gap-3 sm:p-5"><label className="sr-only" htmlFor="order-id">Order reference</label><div className="relative flex-1"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#1D67E8]"/><input id="order-id" value={reference} onChange={(event) => setReference(event.target.value.toUpperCase())} className="h-12 w-full rounded-xl bg-[#F5FAFB] pl-10 pr-3 text-sm font-bold text-[#102B46] outline-none focus:ring-2 focus:ring-[#1D67E8]/25" placeholder="DE-240825-ABC1234" /></div><button className="button-primary mt-3 w-full sm:mt-0 sm:w-auto" type="submit">{loading ? "Checking…" : "Track order"}</button></form>{needsSignIn && <SignInPrompt next={reference ? `/tracking?ref=${encodeURIComponent(reference)}` : "/tracking"}/>} {error && <p role="alert" className="mt-5 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm font-bold text-[#C14B4B]">{error}</p>} {tracked && <TrackingCard tracked={tracked}/>} {!tracked && !loading && !error && !needsSignIn && <div className="tracking-empty mt-7 rounded-[1.5rem] bg-[#EAF5F8] p-8 text-center"><Sparkles className="relative mx-auto h-8 w-8 text-[#1D67E8]"/><h2 className="relative mt-4 font-display text-3xl tracking-[-0.06em] text-[#102B46]">Your order reference tells the story.</h2><p className="relative mx-auto mt-2 max-w-md text-sm leading-6 text-[#60768A]">References are created only after a live booking succeeds. They begin with <strong>DE-</strong> and are visible in your account history.</p></div>}</div></section></PageShell>;
}

function TrackingCard({ tracked }: { tracked: TrackedOrder }) { const { order, items, history, pickupSlot, deliverySlot } = tracked; return <div className="tracking-record mt-7 overflow-hidden rounded-[1.7rem_1.7rem_4rem_1.7rem] bg-[#102B46] p-6 text-white sm:p-9"><div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/12 pb-6"><div><p className="eyebrow text-[#8FC1FF]">Live order</p><h2 className="mt-2 font-display text-4xl tracking-[-0.06em]">#{order.order_reference}</h2></div><span className="tracking-record__status rounded-full bg-[#8FC1FF]/12 px-3 py-2 text-xs font-bold text-[#BDEAF2]">{title(order.status)}</span></div><h3 id="tracking-timeline-heading" className="mt-7 text-[10px] font-extrabold uppercase tracking-[0.15em] text-white/50">Status timeline</h3><ol aria-labelledby="tracking-timeline-heading" className="tracking-record__timeline mt-4 grid gap-0">{history.map((entry, index) => { const isCurrent = index === history.length - 1; return <li key={`${entry.next_status}-${entry.created_at}`} aria-current={isCurrent ? "step" : undefined} className="tracking-record__event relative flex min-h-16 items-start gap-3">{index<history.length-1 && <span className="absolute left-[9px] top-7 h-10 w-px bg-[#5FC8D8]"/>}<span className={`tracking-record__marker relative z-10 mt-0.5 grid h-[19px] w-[19px] place-items-center rounded-full bg-[#5FC8D8] text-[#102B46]${isCurrent ? " tracking-record__marker--current" : ""}`}><Check className="h-3 w-3" strokeWidth={3}/></span><span className="text-sm"><strong>{title(entry.next_status)}</strong><small className="mt-1 block text-white/55">{timestamp.format(new Date(entry.created_at))}{entry.note ? ` · ${entry.note}` : ""}</small></span>{isCurrent && <span className="tracking-now ml-auto text-[10px] font-bold uppercase tracking-[0.13em] text-[#8FC1FF]"><CircleDot className="h-3 w-3"/>Now</span>}</li>; })}</ol><div className="mt-6 grid gap-4 border-t border-white/12 pt-6 sm:grid-cols-2"><div className="text-sm text-white/72"><p className="text-[10px] font-bold uppercase tracking-[0.13em] text-white/45">Pickup</p><p className="mt-1 font-semibold text-white">{pickupSlot ? timestamp.format(new Date(pickupSlot.starts_at)) : "Pending scheduling"}</p></div><div className="text-sm text-white/72"><p className="text-[10px] font-bold uppercase tracking-[0.13em] text-white/45">Delivery</p><p className="mt-1 font-semibold text-white">{deliverySlot ? timestamp.format(new Date(deliverySlot.starts_at)) : "Pending scheduling"}</p></div></div><div className="mt-5 flex items-start gap-3 rounded-xl bg-white/7 p-4 text-sm text-white/64"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#8FC1FF]"/><span>{order.pickup_address_snapshot?.label || "Pickup"} · {order.pickup_address_snapshot?.address_line}, {order.pickup_address_snapshot?.city} {order.pickup_address_snapshot?.postal_code}<br/><span className="mt-1 block font-bold text-white/80">{items.map((item) => `${item.service_name_snapshot} × ${item.quantity} ${item.unit_snapshot}`).join(" · ")} · {money.format(Number(order.total_amount))}</span></span></div><p className="mt-5 flex gap-2 text-xs leading-5 text-white/50"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#8FC1FF]"/>Payment is intentionally pending until the later payment phase. Tracking reflects the current database state only.</p></div>; }

function SignInPrompt({ next }: { next: string }) { return <div className="tracking-signin mt-7 rounded-[1.5rem] border border-[#D9E9EC] bg-white p-7"><p className="eyebrow">Customer access</p><h2 className="mt-3 font-display text-3xl tracking-[-0.06em] text-[#102B46]">Sign in to track your own care.</h2><p className="mt-3 text-sm leading-6 text-[#60768A]">Order state and address details are kept private to the account that created the order.</p><a href={`/auth/login?next=${encodeURIComponent(next)}`} className="button-primary mt-6">Sign in <ShieldCheck className="h-4 w-4"/></a></div>; }
