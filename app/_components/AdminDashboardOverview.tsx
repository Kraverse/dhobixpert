"use client";

import { useMemo } from "react";
import Link from "next/link";
import { ArrowRight, Bell, CalendarDays, IndianRupee, MessageCircle, PackageCheck, Search, Truck } from "lucide-react";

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
type Slot = { id: string; kind: "pickup" | "delivery"; starts_at: string; ends_at: string; capacity: number; booked_count: number; active: boolean };

const money = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
const date = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" });
const dayKey = (value: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).format(value);

export function AdminDashboardOverview({ bookings, slots, search, onSearch }: { bookings: Booking[]; slots: Slot[]; search: string; onSearch: (value: string) => void }) {
  const today = dayKey(new Date());
  const todayBookings = bookings.filter((booking) => dayKey(new Date(booking.created_at)) === today);
  const openOrders = bookings.filter((booking) => !["delivered", "cancelled"].includes(booking.status));
  const unpaid = bookings.filter((booking) => booking.payment_status !== "paid");
  const paidToday = todayBookings.filter((booking) => booking.payment_status === "paid").reduce((sum, booking) => sum + Number(booking.total_amount || 0), 0);
  const due = unpaid.reduce((sum, booking) => sum + Number(booking.total_amount || 0), 0);
  const todaySlots = slots.filter((slot) => dayKey(new Date(slot.starts_at)) === today);
  const upcoming = useMemo(() => bookings.filter((booking) => booking.pickupSlot && new Date(booking.pickupSlot.starts_at).getTime() >= Date.now()).sort((a,b) => a.pickupSlot!.starts_at.localeCompare(b.pickupSlot!.starts_at)).slice(0,5), [bookings]);
  const pipeline = [
    ["Received", bookings.filter((b) => ["pending","confirmed","pickup_scheduled","picked_up"].includes(b.status)).length],
    ["Inspection", bookings.filter((b) => b.status === "picked_up").length],
    ["Washing", bookings.filter((b) => b.status === "processing").length],
    ["Drying", 0],
    ["Ironing", 0],
    ["Ready", bookings.filter((b) => ["ready_for_delivery","out_for_delivery"].includes(b.status)).length],
  ];
  const revenue = Array.from({ length: 7 }, (_, index) => {
    const d = new Date(); d.setDate(d.getDate() - (6-index));
    const key = dayKey(d);
    const amount = bookings.filter((b) => dayKey(new Date(b.created_at)) === key && b.payment_status === "paid").reduce((sum,b) => sum + Number(b.total_amount || 0), 0);
    return { label: new Intl.DateTimeFormat("en-IN", { weekday: "short", timeZone: "Asia/Kolkata" }).format(d), amount };
  });
  const max = Math.max(1, ...revenue.map((d) => d.amount));
  return <section className="dx-proto-dashboard" aria-label="Operations overview">
    <div className="dx-proto-topline">
      <div><p className="dx-proto-eyebrow">LIVE OPERATIONS</p><h2>Good day. Here's the work ahead.</h2><p>Numbers below are calculated from the latest orders and booking slots.</p></div>
      <div className="dx-proto-actions"><label className="dx-proto-search"><Search size={17}/><input value={search} onChange={(e)=>onSearch(e.target.value)} placeholder="Search order ID or service" aria-label="Search orders"/></label><Link href="/book" className="dx-proto-primary">+ New order</Link><Link href="/#assistant" className="dx-proto-secondary"><MessageCircle size={16}/> Ask AI</Link><span className="dx-proto-icon"><Bell size={17}/></span></div>
    </div>
    <div className="dx-proto-notice"><strong>Next up:</strong> {upcoming[0] ? `Pickup ${upcoming[0].order_reference} · ${date.format(new Date(upcoming[0].pickupSlot!.starts_at))}` : "No upcoming pickups are scheduled in the loaded orders."} <a href="#admin-scheduling">Open booking calendar →</a></div>
    <div className="dx-proto-metrics">
      <article><span>Collected today</span><strong>{money.format(paidToday)}</strong><small>{todayBookings.length} new booking(s) today · paid orders only</small></article>
      <article><span>Open orders</span><strong>{openOrders.length}</strong><small>From latest loaded orders</small></article>
      <article><span>Trips left today</span><strong>{todaySlots.filter(s=>s.active && s.booked_count<s.capacity).length}</strong><small>{todaySlots.filter(s=>s.kind==="pickup").length} pickup · {todaySlots.filter(s=>s.kind==="delivery").length} delivery windows</small></article>
      <article><span>Payments due</span><strong>{money.format(due)}</strong><small>{unpaid.length} order(s) not marked paid</small></article>
    </div>
    <div className="dx-proto-middle">
      <article className="dx-proto-panel dx-proto-revenue"><div className="dx-proto-panel-heading"><div><h3>Revenue, last 7 days</h3><p>Verified paid orders only</p></div><a href="#admin-analytics">Full analytics →</a></div><div className="dx-proto-bars">{revenue.map((item)=><div key={item.label} title={`${item.label}: ${money.format(item.amount)}`}><strong>{item.amount ? money.format(item.amount) : ""}</strong><span style={{height:`${Math.max(5,item.amount/max*100)}%`}}/><small>{item.label}</small></div>)}</div></article>
      <article className="dx-proto-panel"><div className="dx-proto-panel-heading"><div><h3>Today's route</h3><p>Upcoming pickup windows</p></div><Truck size={19}/></div>{upcoming.length ? <ul className="dx-proto-route">{upcoming.map((b)=><li key={b.id}><time>{date.format(new Date(b.pickupSlot!.starts_at))}</time><span>Pickup · {b.order_reference}</span><b>{b.status.replaceAll("_"," ")}</b></li>)}</ul> : <p className="dx-proto-empty">No upcoming pickup route is available from current booking data.</p>}</article>
    </div>
    <article className="dx-proto-panel dx-proto-pipeline"><div className="dx-proto-panel-heading"><div><h3>Workshop pipeline</h3><p>Derived from the current order lifecycle; untracked workshop sub-stages are shown as zero until the workflow supports them.</p></div><PackageCheck size={19}/></div><div className="dx-proto-pipeline-grid">{pipeline.map(([label,count])=><div key={label}><strong>{count}</strong><span>{label}</span></div>)}</div></article>
  </section>;
}
