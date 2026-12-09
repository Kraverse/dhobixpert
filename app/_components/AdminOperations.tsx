"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  Bell,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  CreditCard,
  LayoutDashboard,
  LifeBuoy,
  LogOut,
  Menu,
  PackageCheck,
  PanelLeft,
  Plus,
  RefreshCw,
  Search,
  Settings2,
  ShieldCheck,
  Sparkles,
  Truck,
  Users,
  X,
} from "lucide-react";

 type Order = {
  id: string;
  order_reference: string;
  user_id: string;
  status: string;
  payment_status: string;
  payment_method?: string;
  total_amount: number | string;
  created_at: string;
  customer?: { full_name: string | null; phone: string | null } | null;
};
 type Overview = {
  kpis: { orders: number; openOrders: number; pendingPayments: number; paidRevenue: number };
  statusCounts: Record<string, number>;
  recentOrders: Order[];
  upcomingSlots: Array<{ id: string; kind: string; starts_at: string; ends_at: string; capacity: number; booked_count: number }>;
};
 type Customer = { id: string; full_name: string | null; phone: string | null; role: string; created_at: string; summary: { orders: number; value: number; active: number } };
 type Catalogue = { services: Array<{ id: string; name: string; description: string | null; pricing_type: string; is_active: boolean }>; prices: Array<{ id: string; service_id: string; unit: string; price: number; active_from: string; is_active: boolean }> };
 type Analytics = { totalOrders: number; bookedValue: number; paidValue: number; pendingValue: number; byStatus: Record<string, number>; byPaymentStatus: Record<string, number>; note?: string };
 type Slot = { id: string; kind: string; starts_at: string; ends_at: string; capacity: number; booked_count: number; active?: boolean };
 type SupportTicket = { id: string; subject: string; detail: string; priority: string; status: string; created_at: string };
 type Announcement = { id: string; title: string; body: string; status: string; audience: string; publish_at: string | null; created_at: string };
 type Setting = { key: string; value: string; is_public: boolean; updated_at: string };

 const nav: Array<[string, string, LucideIcon]> = [
  ["overview", "Dashboard", LayoutDashboard],
  ["orders", "Orders", ClipboardList],
  ["scheduling", "Pickup & delivery", CalendarDays],
  ["processing", "Processing", Activity],
  ["customers", "Customers", Users],
  ["services", "Services & pricing", PackageCheck],
  ["analytics", "Analytics", ArrowUpRight],
  ["payments", "Payments", CreditCard],
  ["support", "Support", LifeBuoy],
  ["announcements", "Announcements", Bell],
  ["settings", "Settings", Settings2],
 ];
 const workflow = ["pending", "confirmed", "pickup_scheduled", "picked_up", "processing", "ready_for_delivery", "out_for_delivery", "delivered"];
 const dateTime = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
 const dayTime = new Intl.DateTimeFormat("en-IN", { weekday: "short", day: "numeric", month: "short" });
 const money = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
 const label = (value: string) => value.replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());

 export function AdminOperations() {
  const [section, setSection] = useState("overview");
  const [mobileNav, setMobileNav] = useState(false);
  const [overview, setOverview] = useState<Overview | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [selected, setSelected] = useState<Order | null>(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [moduleLoading, setModuleLoading] = useState(false);
  const [moduleError, setModuleError] = useState("");
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [catalogue, setCatalogue] = useState<Catalogue | null>(null);
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [settings, setSettings] = useState<Setting[]>([]);
  const [serviceAreas, setServiceAreas] = useState<Array<{ id: string; name: string; city: string; active: boolean; postal_codes: string[] }>>([]);

  const loadOverview = useCallback(async () => {
    setLoading(true);
    const response = await fetch("/api/admin/overview", { cache: "no-store" });
    if (!response.ok) {
      setMessage("Live dashboard data is unavailable. Check the database migration and administrator session.");
      setLoading(false);
      return;
    }
    setOverview(await response.json());
    setMessage("");
    setLoading(false);
  }, []);

  const loadOrders = useCallback(async () => {
    const params = new URLSearchParams({ q: query, status, page: "1", pageSize: "50" });
    const response = await fetch(`/api/admin/orders?${params}`, { cache: "no-store" });
    if (!response.ok) {
      setMessage("Orders could not be loaded.");
      return;
    }
    setOrders((await response.json()).orders || []);
  }, [query, status]);

  const loadModule = useCallback(async (current: string) => {
    if (["overview", "orders", "processing", "payments"].includes(current)) return;
    setModuleLoading(true);
    setModuleError("");
    const endpoint = current === "customers" ? "customers?page=1&pageSize=100" : current === "services" ? "catalogue" : current;
    const response = await fetch(`/api/admin/${endpoint}`, { cache: "no-store" });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
      setModuleError(payload.error || `${label(current)} is unavailable.`);
      setModuleLoading(false);
      return;
    }
    if (current === "customers") setCustomers(payload.customers || []);
    if (current === "services") setCatalogue(payload);
    if (current === "analytics") setAnalytics(payload);
    if (current === "scheduling") setSlots(payload.slots || []);
    if (current === "support") setTickets(payload.tickets || []);
    if (current === "announcements") setAnnouncements(payload.announcements || []);
    if (current === "settings") {
      setSettings(payload.settings || []);
      setServiceAreas(payload.serviceAreas || []);
    }
    setModuleLoading(false);
  }, []);

  useEffect(() => { const timer = window.setTimeout(() => { void loadOverview(); }, 0); return () => window.clearTimeout(timer); }, [loadOverview]);
  useEffect(() => {
    if (section !== "orders" && section !== "processing") return;
    const timer = window.setTimeout(() => { void loadOrders(); }, 180);
    return () => window.clearTimeout(timer);
  }, [section, loadOrders]);
  useEffect(() => { const timer = window.setTimeout(() => { void loadModule(section); }, 0); return () => window.clearTimeout(timer); }, [section, loadModule]);

  const visibleOrders = useMemo(() => section === "processing" ? orders.filter((order) => !["delivered", "cancelled"].includes(order.status)) : orders, [orders, section]);

  async function transition(order: Order, nextStatus: string) {
    const response = await fetch(`/api/admin/orders/${encodeURIComponent(order.order_reference)}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (!response.ok) {
      setMessage((await response.json().catch(() => null))?.error || "That status transition is not allowed.");
      return;
    }
    setMessage(`${order.order_reference} moved to ${label(nextStatus)}.`);
    setSelected({ ...order, status: nextStatus });
    await Promise.all([loadOverview(), loadOrders()]);
  }

  function changeSection(next: string) {
    setSection(next);
    setMobileNav(false);
    setModuleError("");
  }

  return (
    <div className="admin-console">
      <aside className={`admin-sidebar ${mobileNav ? "is-open" : ""}`}>
        <div className="admin-sidebar__top">
          <Link href="/" className="admin-brand" aria-label="DhobiXpert customer website">
            <span className="admin-brand__mark">DX</span>
            <span><strong>Dhobi</strong><b>Xpert</b><small>Owner workspace</small></span>
          </Link>
          <button type="button" className="admin-mobile-close" onClick={() => setMobileNav(false)} aria-label="Close navigation"><X className="h-5 w-5" /></button>
        </div>
        <div className="admin-sidebar__label">Workspace</div>
        <nav className="admin-nav" aria-label="Admin modules">
          {nav.map(([id, title, Icon]) => <button key={id} type="button" onClick={() => changeSection(id)} className={section === id ? "is-active" : ""}><Icon className="h-4 w-4" /><span>{title}</span>{id === "orders" && overview?.kpis.openOrders ? <em>{overview.kpis.openOrders}</em> : null}</button>)}
        </nav>
        <div className="admin-sidebar__bottom">
          <div className="admin-security"><ShieldCheck className="h-4 w-4" /><span>Protected admin session</span></div>
          <Link href="/" className="admin-website-link">View customer website <ArrowUpRight className="h-3.5 w-3.5" /></Link>
          <form action="/auth/signout" method="post"><button className="admin-signout" type="submit"><LogOut className="h-4 w-4" /> Sign out</button></form>
        </div>
      </aside>
      {mobileNav ? <button type="button" className="admin-scrim" onClick={() => setMobileNav(false)} aria-label="Close navigation overlay" /> : null}
      <main className="admin-main">
        <header className="admin-header">
          <div className="admin-header__title"><button type="button" className="admin-menu-button" onClick={() => setMobileNav(true)} aria-label="Open navigation"><Menu className="h-5 w-5" /></button><div><span className="admin-kicker">DhobiXpert operations</span><h1>{section === "overview" ? "Dashboard" : label(section)}</h1><p>{section === "overview" ? "A live view of bookings, care stages, revenue and the next work to complete." : `Manage ${label(section).toLowerCase()} with protected live data and clear operational states.`}</p></div></div>
          <div className="admin-header__actions"><label className="admin-global-search"><Search className="h-4 w-4" /><input aria-label="Search orders" value={query} onChange={(event) => { setQuery(event.target.value); if (section !== "orders") setSection("orders"); }} placeholder="Search orders" /></label><button type="button" className="admin-button admin-button--primary" onClick={() => changeSection("orders")}><Plus className="h-4 w-4" /> New order</button><button type="button" className="admin-icon-button" onClick={() => { void loadOverview(); if (section === "orders" || section === "processing") void loadOrders(); }} aria-label="Refresh data"><RefreshCw className="h-4 w-4" /></button><span className="admin-notification"><Bell className="h-4 w-4" /><i /></span><span className="admin-avatar">K</span></div>
        </header>
        {message ? <div className="admin-alert"><AlertTriangle className="h-4 w-4" /><span>{message}</span><button type="button" onClick={() => setMessage("")} aria-label="Dismiss alert"><X className="h-4 w-4" /></button></div> : null}
        <div className="admin-content">
          {loading && section === "overview" ? <LoadingDashboard /> : section === "overview" ? <OverviewPanel overview={overview} onOpenOrders={() => changeSection("orders")} /> : section === "orders" || section === "processing" ? <OrdersPanel orders={visibleOrders} processing={section === "processing"} query={query} setQuery={setQuery} status={status} setStatus={setStatus} selected={selected} setSelected={setSelected} onTransition={transition} /> : moduleLoading ? <ModuleLoading /> : <ModulePanel section={section} overview={overview} error={moduleError} customers={customers} catalogue={catalogue} analytics={analytics} slots={slots} tickets={tickets} announcements={announcements} settings={settings} serviceAreas={serviceAreas} />}
        </div>
      </main>
    </div>
  );
 }

 function LoadingDashboard() { return <><div className="admin-alert admin-alert--info"><Sparkles className="h-4 w-4" /> Loading live operational data…</div><div className="admin-kpi-grid">{[1, 2, 3, 4].map((item) => <div key={item} className="admin-skeleton admin-skeleton--kpi" />)}</div><div className="admin-grid admin-grid--wide"><div className="admin-skeleton admin-skeleton--panel" /><div className="admin-skeleton admin-skeleton--panel" /></div></>; }
 function ModuleLoading() { return <div className="admin-skeleton admin-skeleton--large" aria-label="Loading module" />; }

 function OverviewPanel({ overview, onOpenOrders }: { overview: Overview | null; onOpenOrders: () => void }) {
  if (!overview) return <EmptyState title="No dashboard data" detail="The protected overview endpoint did not return live records." />;
  const cards: Array<[string, string, string, LucideIcon]> = [["Total orders", String(overview.kpis.orders), "All time", ClipboardList], ["Open orders", String(overview.kpis.openOrders), "Need attention", Activity], ["Pending payments", String(overview.kpis.pendingPayments), "COD visibility", CreditCard], ["Paid revenue", money.format(overview.kpis.paidRevenue), "Verified paid only", CheckCircle2]];
  return <div className="admin-stack"><div className="admin-operational-strip"><span className="admin-strip-dot" /><div><strong>Live operations overview</strong><p>Customer bookings and payment state are read from the protected admin APIs.</p></div><button type="button" onClick={onOpenOrders}>Open orders <ChevronRight className="h-4 w-4" /></button></div><div className="admin-kpi-grid">{cards.map(([title, value, note, Icon]) => <article key={title} className="admin-kpi-card"><div className="admin-kpi-card__icon"><Icon className="h-4 w-4" /></div><span>{title}</span><strong>{value}</strong><small>{note}</small></article>)}</div><div className="admin-grid admin-grid--wide"><section className="admin-card"><CardHeading eyebrow="Recent bookings" title="What needs attention" action={<button type="button" onClick={onOpenOrders} className="admin-text-button">View all <ChevronRight className="h-4 w-4" /></button>} /><div className="admin-list">{overview.recentOrders.length ? overview.recentOrders.map((order) => <OrderRow key={order.id} order={order} onClick={onOpenOrders} />) : <EmptyState title="No bookings yet" detail="New customer bookings will appear here." />}</div></section><section className="admin-card"><CardHeading eyebrow="Workshop pipeline" title="Current order flow" /><div className="admin-pipeline">{workflow.map((item) => <div key={item}><span>{label(item)}</span><strong>{overview.statusCounts[item] || 0}</strong><div className="admin-progress"><i style={{ width: `${Math.min(100, (overview.statusCounts[item] || 0) * 12)}%` }} /></div></div>)}</div></section></div><div className="admin-grid admin-grid--three"><section className="admin-card"><CardHeading eyebrow="Today&apos;s route" title="Pickup & delivery" /><div className="admin-route-summary"><Truck className="h-5 w-5" /><div><strong>{overview.upcomingSlots?.length || 0} upcoming slots</strong><p>Capacity is sourced from live scheduling data.</p></div></div><button type="button" onClick={() => onOpenOrders()} className="admin-card-link">Review bookings <ArrowUpRight className="h-4 w-4" /></button></section><section className="admin-card admin-card--accent"><CardHeading eyebrow="Owner note" title="Ask AI, later" /><p className="admin-muted">Operational recommendations can be added after the live reporting contract is approved. No fabricated insights are shown here.</p><span className="admin-disabled-chip">Unavailable</span></section><section className="admin-card"><CardHeading eyebrow="Payment boundary" title="COD active" /><p className="admin-muted">Online and UPI remain unavailable until a verified gateway integration is enabled.</p><span className="admin-status-pill">Payment-safe</span></section></div></div>;
 }

 function OrdersPanel({ orders, processing, query, setQuery, status, setStatus, selected, setSelected, onTransition }: { orders: Order[]; processing: boolean; query: string; setQuery: (value: string) => void; status: string; setStatus: (value: string) => void; selected: Order | null; setSelected: (order: Order | null) => void; onTransition: (order: Order, next: string) => void }) {
  return <div className="admin-orders-layout"><section className="admin-card admin-card--table"><CardHeading eyebrow={processing ? "Processing floor" : "Order management"} title={processing ? "Workshop pipeline" : "Recent orders"} action={<span className="admin-record-count">{orders.length} records</span>} /><div className="admin-filter-row"><label className="admin-field admin-field--search"><Search className="h-4 w-4" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search order reference or customer" /></label><select className="admin-select" value={status} onChange={(event) => setStatus(event.target.value)}><option value="all">All statuses</option>{workflow.concat("cancelled").map((item) => <option key={item} value={item}>{label(item)}</option>)}</select></div><div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Order</th><th>Customer</th><th>Status</th><th>Payment</th><th className="text-right">Total</th></tr></thead><tbody>{orders.map((order) => <tr key={order.id} onClick={() => setSelected(order)}><td><strong>{order.order_reference}</strong><small>{dateTime.format(new Date(order.created_at))}</small></td><td><strong>{order.customer?.full_name || "Customer"}</strong><small>{order.customer?.phone || "Contact protected"}</small></td><td><span className="admin-status-pill">{label(order.status)}</span></td><td><span className="admin-payment-text">{label(order.payment_status)}</span></td><td className="text-right"><strong>{money.format(Number(order.total_amount))}</strong></td></tr>)}</tbody></table>{!orders.length ? <EmptyState title="No matching orders" detail="Try another reference or clear the status filter." /> : null}</div></section>{selected ? <OrderDetail order={selected} onClose={() => setSelected(null)} onTransition={onTransition} /> : <div className="admin-selection-hint"><PanelLeft className="h-5 w-5" /><strong>Select an order</strong><p>View customer-safe details, payment state, and valid next status actions.</p></div>}</div>;
 }

 function OrderRow({ order, onClick }: { order: Order; onClick: () => void }) { return <button type="button" onClick={onClick} className="admin-order-row"><span><strong>{order.order_reference}</strong><small>{order.customer?.full_name || "Customer"} · {dateTime.format(new Date(order.created_at))}</small></span><span><strong>{money.format(Number(order.total_amount))}</strong><small>{label(order.status)}</small></span></button>; }
 function OrderDetail({ order, onClose, onTransition }: { order: Order; onClose: () => void; onTransition: (order: Order, next: string) => void }) { const index = workflow.indexOf(order.status); const next = index >= 0 ? workflow[index + 1] : undefined; return <aside className="admin-card admin-order-detail"><div className="admin-detail-title"><div><span className="admin-kicker">Order detail</span><h2>{order.order_reference}</h2></div><button type="button" className="admin-icon-button" onClick={onClose} aria-label="Close order details"><X className="h-4 w-4" /></button></div><div className="admin-detail-block"><span>Customer</span><strong>{order.customer?.full_name || "Customer profile"}</strong><small>{order.customer?.phone || "Contact details protected"}</small></div><div className="admin-detail-block"><span>Payment</span><strong>{label(order.payment_status)} · {label(order.payment_method || "cod")}</strong><small>Payment status is separate from care status. COD is the only active method.</small></div><div className="admin-detail-block"><span>Care timeline</span><div className="admin-timeline">{workflow.map((step, stepIndex) => <div key={step} className={stepIndex <= index ? "is-complete" : ""}><i />{label(step)}</div>)}</div></div><div className="admin-detail-action">{next ? <button type="button" className="admin-button admin-button--primary admin-button--full" onClick={() => onTransition(order, next)}>Move to {label(next)} <ChevronRight className="h-4 w-4" /></button> : <p className="admin-muted">No further automatic transition is available from this state.</p>}</div></aside>; }

 function ModulePanel({ section, overview, error, customers, catalogue, analytics, slots, tickets, announcements, settings, serviceAreas }: { section: string; overview: Overview | null; error: string; customers: Customer[]; catalogue: Catalogue | null; analytics: Analytics | null; slots: Slot[]; tickets: SupportTicket[]; announcements: Announcement[]; settings: Setting[]; serviceAreas: Array<{ id: string; name: string; city: string; active: boolean; postal_codes: string[] }> }) {
  if (error) return <div className="admin-stack"><div className="admin-alert"><AlertTriangle className="h-4 w-4" /><span>{error}</span></div><EmptyState title={`${label(section)} is not available`} detail="The page remains operational, but it will not display sample records while its protected migration or database contract is unavailable." /></div>;
  if (section === "scheduling") return <SchedulingPanel slots={slots} />;
  if (section === "customers") return <CustomersPanel customers={customers} />;
  if (section === "services") return <ServicesPanel catalogue={catalogue} />;
  if (section === "analytics") return <AnalyticsPanel analytics={analytics} />;
  if (section === "support") return <RecordsPanel eyebrow="Support queue" title="Customer support" rows={tickets.map((item) => [item.subject, `${label(item.priority)} priority · ${label(item.status)}`, item.detail])} empty="No support tickets are currently available." />;
  if (section === "announcements") return <RecordsPanel eyebrow="Customer communication" title="Announcements" rows={announcements.map((item) => [item.title, `${label(item.status)} · ${label(item.audience)}`, item.body])} empty="No announcements are currently available." />;
  if (section === "settings") return <SettingsPanel settings={settings} serviceAreas={serviceAreas} />;
  if (section === "payments") return <div className="admin-stack"><div className="admin-operational-strip"><span className="admin-strip-dot" /><div><strong>COD is active</strong><p>Payment state is retained separately from order state.</p></div></div><EmptyState title="Online payments are unavailable" detail="Online and UPI are intentionally disabled until a verified gateway integration is approved. No order is marked paid without verified payment." /></div>;
  return <EmptyState title={`${label(section)} is ready for live records`} detail="This module uses the protected admin boundary and will remain honest when no live records are available." />;
 }

 function SchedulingPanel({ slots }: { slots: Slot[] }) { return <div className="admin-stack"><div className="admin-section-intro"><div><span className="admin-kicker">Calendar & capacity</span><h2>Pickup & delivery slots</h2><p>Review upcoming windows and current reservations before confirming the route.</p></div><button type="button" className="admin-button admin-button--primary"><Plus className="h-4 w-4" /> New slot</button></div><div className="admin-slot-grid">{slots.length ? slots.map((slot) => <article className="admin-card admin-slot-card" key={slot.id}><div><span className="admin-status-pill">{label(slot.kind)}</span><strong>{dayTime.format(new Date(slot.starts_at))}</strong></div><p>{dateTime.format(new Date(slot.starts_at))} – {new Intl.DateTimeFormat("en-IN", { hour: "numeric", minute: "2-digit" }).format(new Date(slot.ends_at))}</p><div className="admin-slot-capacity"><span>{slot.booked_count} / {slot.capacity} booked</span><i><b style={{ width: `${Math.min(100, (slot.booked_count / Math.max(slot.capacity, 1)) * 100)}%` }} /></i></div></article>) : <EmptyState title="No upcoming slots" detail="Publish real pickup and delivery windows from the scheduling controls." />}</div></div>; }
 function CustomersPanel({ customers }: { customers: Customer[] }) { return <div className="admin-stack"><div className="admin-section-intro"><div><span className="admin-kicker">Customer directory</span><h2>Customers</h2><p>Customer records and order summaries are loaded through the protected admin API.</p></div><span className="admin-record-count">{customers.length} records</span></div><section className="admin-card admin-card--table"><div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Customer</th><th>Joined</th><th>Orders</th><th>Active</th><th className="text-right">Value</th></tr></thead><tbody>{customers.map((customer) => <tr key={customer.id}><td><strong>{customer.full_name || "Unnamed customer"}</strong><small>{customer.phone || "Phone protected"}</small></td><td>{dateTime.format(new Date(customer.created_at))}</td><td>{customer.summary.orders}</td><td>{customer.summary.active}</td><td className="text-right"><strong>{money.format(customer.summary.value)}</strong></td></tr>)}</tbody></table>{!customers.length ? <EmptyState title="No customer records" detail="New customer profiles will appear here after they complete registration." /> : null}</div></section></div>; }
 function ServicesPanel({ catalogue }: { catalogue: Catalogue | null }) { return <div className="admin-stack"><div className="admin-section-intro"><div><span className="admin-kicker">Commercial catalogue</span><h2>Services & pricing</h2><p>Manage database-backed services and rate records without changing the server pricing authority.</p></div><button type="button" className="admin-button admin-button--primary"><Plus className="h-4 w-4" /> Add rate</button></div>{catalogue ? <section className="admin-card admin-card--table"><div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Service</th><th>Pricing type</th><th>Active rates</th><th>Status</th></tr></thead><tbody>{catalogue.services.map((service) => <tr key={service.id}><td><strong>{service.name}</strong><small>{service.description || "No description"}</small></td><td>{label(service.pricing_type)}</td><td>{catalogue.prices.filter((price) => price.service_id === service.id && price.is_active).map((price) => `${money.format(Number(price.price))} / ${price.unit}`).join(", ") || "No active rates"}</td><td><span className={service.is_active ? "admin-status-pill admin-status-pill--success" : "admin-disabled-chip"}>{service.is_active ? "Active" : "Inactive"}</span></td></tr>)}</tbody></table></div></section> : <EmptyState title="Catalogue unavailable" detail="The protected catalogue endpoint did not return live services or rates." />}</div>; }
 function AnalyticsPanel({ analytics }: { analytics: Analytics | null }) { if (!analytics) return <EmptyState title="Analytics unavailable" detail="No live analytics records were returned." />; return <div className="admin-stack"><div className="admin-kpi-grid admin-kpi-grid--three">{[["Total orders", analytics.totalOrders], ["Booked value", money.format(analytics.bookedValue)], ["Paid value", money.format(analytics.paidValue)]].map(([title, value]) => <article className="admin-kpi-card" key={String(title)}><span>{title}</span><strong>{String(value)}</strong><small>From protected order records</small></article>)}</div><div className="admin-grid admin-grid--wide"><section className="admin-card"><CardHeading eyebrow="Order mix" title="By status" /><div className="admin-pipeline">{Object.entries(analytics.byStatus).map(([key, value]) => <div key={key}><span>{label(key)}</span><strong>{value}</strong><div className="admin-progress"><i style={{ width: `${Math.min(100, value * 12)}%` }} /></div></div>)}</div></section><section className="admin-card"><CardHeading eyebrow="Payment visibility" title="Separate payment state" /><p className="admin-muted">{analytics.note || "Paid and pending values remain separate."}</p><div className="admin-analytics-number">{money.format(analytics.pendingValue)}<small>pending value</small></div></section></div></div>; }
 function RecordsPanel({ eyebrow, title, rows, empty }: { eyebrow: string; title: string; rows: string[][]; empty: string }) { return <div className="admin-stack"><div className="admin-section-intro"><div><span className="admin-kicker">{eyebrow}</span><h2>{title}</h2></div><button type="button" className="admin-button admin-button--primary"><Plus className="h-4 w-4" /> New</button></div>{rows.length ? <div className="admin-record-grid">{rows.map((row, index) => <article className="admin-card admin-record-card" key={`${row[0]}-${index}`}><span className="admin-status-pill">{row[1]}</span><h3>{row[0]}</h3><p>{row[2]}</p></article>)}</div> : <EmptyState title="Nothing to show" detail={empty} />}</div>; }
 function SettingsPanel({ settings, serviceAreas }: { settings: Setting[]; serviceAreas: Array<{ id: string; name: string; city: string; active: boolean; postal_codes: string[] }> }) { return <div className="admin-stack"><div className="admin-section-intro"><div><span className="admin-kicker">Business controls</span><h2>Settings</h2><p>Review current business settings and service-area rules.</p></div><button type="button" className="admin-button admin-button--primary"><Settings2 className="h-4 w-4" /> Manage</button></div><div className="admin-grid admin-grid--wide"><section className="admin-card"><CardHeading eyebrow="Business settings" title="Configuration" />{settings.length ? <div className="admin-setting-list">{settings.map((item) => <div key={item.key}><span>{item.key}</span><strong>{item.value}</strong></div>)}</div> : <EmptyState title="No settings returned" detail="Business settings are not available from the protected endpoint." />}</section><section className="admin-card"><CardHeading eyebrow="Coverage" title="Service areas" />{serviceAreas.length ? <div className="admin-setting-list">{serviceAreas.map((area) => <div key={area.id}><span>{area.name}, {area.city}</span><strong>{area.active ? "Active" : "Inactive"}</strong><small>{area.postal_codes?.join(", ") || "Postal codes protected"}</small></div>)}</div> : <EmptyState title="No service areas returned" detail="Service-area configuration is not available from the protected endpoint." />}</section></div></div>; }
 function CardHeading({ eyebrow, title, action }: { eyebrow: string; title: string; action?: ReactNode }) { return <div className="admin-card-heading"><div><span className="admin-kicker">{eyebrow}</span><h2>{title}</h2></div>{action}</div>; }
 function EmptyState({ title, detail }: { title: string; detail: string }) { return <div className="admin-empty"><span className="admin-empty__icon"><ClipboardList className="h-4 w-4" /></span><strong>{title}</strong><p>{detail}</p></div>; }
