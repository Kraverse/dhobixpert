"use client";

import Link from "next/link";
import { FormEvent, type ReactNode, useEffect, useMemo, useState } from "react";
import { AdminDashboardOverview } from "./AdminDashboardOverview";
import { BellRing, CalendarClock, CalendarPlus, CheckCircle2, ChevronLeft, ChevronRight, ClipboardList, IndianRupee, MapPin, MessageSquareHeart, Pause, Play, RefreshCw, Search, Settings2, ShieldCheck, XCircle } from "lucide-react";

type Alert = { id: string; category: string; title: string; detail: string; resolved_at: string | null; created_at: string };
type ContactMessage = { id: string; name: string; phone: string; email: string | null; topic: string; message: string; status: "new" | "read" | "resolved"; created_at: string };
type Customer = { id: string; full_name: string | null; phone: string | null; role: string; created_at: string; summary: { orders: number; active: number; value: number; paid: number } };
type Announcement = { id: string; title: string; body: string; status: "draft" | "published" | "archived"; audience: "internal" | "customers"; publish_at: string | null; created_at: string };
type Review = { id: string; orderReference: string; rating: number; title: string; body: string; status: "pending" | "approved" | "rejected"; created_at: string };
type Booking = { id: string; order_reference: string; status: string; payment_status: string; total_amount: number | string; created_at: string; items: Array<{ service_name_snapshot: string; quantity: number; unit_snapshot: string }>; pickupSlot: { starts_at: string; ends_at: string } | null };
type ManagedService = { id: string; name: string; pricing_type: string; currentPrice: { id: string; price: number | string; unit: string; active_from: string } | null };
type ServiceArea = { id: string; name: string; city: string; postal_codes: string[] };
type FutureSlot = { id: string; service_area_id: string; kind: "pickup" | "delivery"; starts_at: string; ends_at: string; capacity: number; booked_count: number; active: boolean };
type Notice = { tone: "success" | "error"; text: string } | null;
type SlotForm = { serviceAreaId: string; kind: "pickup" | "delivery"; startsAt: string; endsAt: string; capacity: string };
type OrderStatus = "pending" | "confirmed" | "pickup_scheduled" | "picked_up" | "processing" | "ready_for_delivery" | "out_for_delivery" | "delivered" | "cancelled";
type BookingDetail = { id: string; order_reference: string; status: OrderStatus; payment_status: string; subtotal: number | string; delivery_fee: number | string; total_amount: number | string; created_at: string; special_instructions: string | null; pickup_address_snapshot: { label?: string; full_name?: string; phone?: string; address_line?: string; apartment?: string; landmark?: string; city?: string; state?: string; postal_code?: string } | null; items: Array<{ service_name_snapshot: string; pricing_type_snapshot: string; unit_snapshot: string; quantity: number; unit_price_snapshot: number | string; line_total: number | string }>; pickupSlot: { starts_at: string; ends_at: string; capacity: number; booked_count: number } | null; deliverySlot: { starts_at: string; ends_at: string; capacity: number; booked_count: number } | null; history: Array<{ previous_status: string | null; next_status: string; note: string | null; created_at: string }> };

const dateTime = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" });
const monthName = new Intl.DateTimeFormat("en-IN", { month: "long", year: "numeric", timeZone: "Asia/Kolkata" });
const money = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
const weekdayNames = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const statusTransitions: Partial<Record<OrderStatus, OrderStatus[]>> = { pending: ["confirmed", "cancelled"], confirmed: ["pickup_scheduled", "cancelled"], pickup_scheduled: ["picked_up", "cancelled"], picked_up: ["processing"], processing: ["ready_for_delivery"], ready_for_delivery: ["out_for_delivery"], out_for_delivery: ["delivered"] };

function statusLabel(value: string) { return value.replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase()); }
function statusTone(status: string) { if (status === "delivered") return "bg-emerald-50 text-emerald-800"; if (status === "cancelled") return "bg-red-50 text-red-700"; if (status === "out_for_delivery") return "bg-violet-50 text-violet-800"; return "bg-[#FFF1E8] text-[#8D4A25]"; }
function calendarKey(date: Date) { return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`; }
function indiaCalendarKey(date: Date) {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(date);
  const value = (kind: Intl.DateTimeFormatPartTypes) => parts.find((part) => part.type === kind)?.value || "";
  return `${value("year")}-${value("month")}-${value("day")}`;
}
function indiaMonth() {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit" }).formatToParts(new Date());
  const value = (kind: Intl.DateTimeFormatPartTypes) => Number(parts.find((part) => part.type === kind)?.value || 0);
  return new Date(value("year"), value("month") - 1, 1);
}
function defaultSlotWindow(day: string, kind: SlotForm["kind"]) { return kind === "pickup" ? { startsAt: `${day}T10:00`, endsAt: `${day}T12:00` } : { startsAt: `${day}T17:00`, endsAt: `${day}T19:00` }; }
function indiaLocalDateTimeToIso(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) throw new Error("Enter a complete India Standard Time window.");
  return new Date(`${value}:00+05:30`).toISOString();
}

export function AdminOperations() {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [contactMessages, setContactMessages] = useState<ContactMessage[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [announcementError, setAnnouncementError] = useState("");
  const [announcementTitle, setAnnouncementTitle] = useState("");
  const [announcementBody, setAnnouncementBody] = useState("");
  const [announcementAudience, setAnnouncementAudience] = useState<"internal" | "customers">("customers");
  const [savingAnnouncement, setSavingAnnouncement] = useState(false);
  const [savingMessageId, setSavingMessageId] = useState<string | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [bookingSearch, setBookingSearch] = useState("");
  const [bookingStatusFilter, setBookingStatusFilter] = useState("");
  const [services, setServices] = useState<ManagedService[]>([]);
  const [serviceAreas, setServiceAreas] = useState<ServiceArea[]>([]);
  const [futureSlots, setFutureSlots] = useState<FutureSlot[]>([]);
  const [rateDrafts, setRateDrafts] = useState<Record<string, string>>({});
  const [slotForm, setSlotForm] = useState<SlotForm>({ serviceAreaId: "", kind: "pickup", startsAt: "", endsAt: "", capacity: "10" });
  const [calendarMonth, setCalendarMonth] = useState(indiaMonth);
  const [selectedCalendarDay, setSelectedCalendarDay] = useState<string | null>(null);
  const [notice, setNotice] = useState<Notice>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [savingRateId, setSavingRateId] = useState<string | null>(null);
  const [savingSlot, setSavingSlot] = useState(false);
  const [publishingSchedule, setPublishingSchedule] = useState(false);
  const [changingSlotId, setChangingSlotId] = useState<string | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<BookingDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState("");
  const [nextOrderStatus, setNextOrderStatus] = useState<OrderStatus | "">("");
  const [orderNote, setOrderNote] = useState("");
  const [savingOrderStatus, setSavingOrderStatus] = useState(false);

  const serviceAreaById = useMemo(() => new Map(serviceAreas.map((area) => [area.id, area])), [serviceAreas]);
  const openAlerts = alerts.filter((alert) => !alert.resolved_at);
  const pendingReviews = reviews.filter((review) => review.status === "pending");
  const bookingStatuses = useMemo(() => [...new Set(bookings.map((booking) => booking.status))].sort(), [bookings]);
  const filteredBookings = useMemo(() => {
    const normalizedSearch = bookingSearch.trim().toLowerCase();
    return bookings.filter((booking) => {
      const matchesStatus = !bookingStatusFilter || booking.status === bookingStatusFilter;
      const matchesSearch = !normalizedSearch
        || booking.order_reference.toLowerCase().includes(normalizedSearch)
        || booking.items.some((item) => item.service_name_snapshot.toLowerCase().includes(normalizedSearch));
      return matchesStatus && matchesSearch;
    });
  }, [bookings, bookingSearch, bookingStatusFilter]);
  const statusSummary = bookings.reduce<Record<string, number>>((summary, booking) => { summary[booking.status] = (summary[booking.status] || 0) + 1; return summary; }, {});
  const serviceSummary = bookings.flatMap((booking) => booking.items).reduce<Record<string, number>>((summary, item) => { summary[item.service_name_snapshot] = (summary[item.service_name_snapshot] || 0) + Number(item.quantity || 0); return summary; }, {});
  const maxStatusCount = Math.max(1, ...Object.values(statusSummary));
  const topServices = Object.entries(serviceSummary).sort((a, b) => b[1] - a[1]).slice(0, 6);
  const maxServiceCount = Math.max(1, ...topServices.map(([, count]) => count));

  async function load() {
    setIsLoading(true);
    setLoadError("");
    try {
      const [alertsResponse, reviewsResponse, bookingsResponse, catalogueResponse, slotsResponse, messagesResponse, customersResponse, announcementsResponse] = await Promise.all([
        fetch("/api/admin/operations"), fetch("/api/admin/reviews"), fetch("/api/admin/bookings"), fetch("/api/admin/catalogue"), fetch("/api/admin/slots"), fetch("/api/admin/contact-messages"), fetch("/api/admin/customers?page=1&pageSize=100"), fetch("/api/admin/announcements"),
      ]);
      if (![alertsResponse, reviewsResponse, bookingsResponse, catalogueResponse, slotsResponse, messagesResponse, customersResponse].every((response) => response.ok)) {
        setLoadError("Operational data could not be loaded. Try again before acting on the dashboard.");
        return;
      }
      const [alertsPayload, reviewsPayload, bookingsPayload, cataloguePayload, slotsPayload, messagesPayload, customersPayload] = await Promise.all([
        alertsResponse.json(), reviewsResponse.json(), bookingsResponse.json(), catalogueResponse.json(), slotsResponse.json(), messagesResponse.json(), customersResponse.json(),
      ]);
      const loadedServices = cataloguePayload.services || [];
      const loadedAreas = cataloguePayload.serviceAreas || [];
      setAlerts(alertsPayload.alerts || []);
      setContactMessages(messagesPayload.messages || []);
      setCustomers(customersPayload.customers || []);
      const announcementsPayload = announcementsResponse.ok ? await announcementsResponse.json() : { announcements: [] };
      setAnnouncements(announcementsPayload.announcements || []);
      setAnnouncementError(announcementsResponse.ok ? "" : "Apply the announcements database migration to enable this module.");
      setReviews(reviewsPayload.reviews || []);
      setBookings(bookingsPayload.bookings || []);
      setServices(loadedServices);
      setServiceAreas(loadedAreas);
      setFutureSlots(slotsPayload.slots || []);
      setRateDrafts(Object.fromEntries(loadedServices.map((service: ManagedService) => [service.id, service.currentPrice ? String(service.currentPrice.price) : ""])));
      setSlotForm((current) => ({ ...current, serviceAreaId: current.serviceAreaId || loadedAreas[0]?.id || "" }));
    } catch {
      setLoadError("Operational data could not be loaded. Check your connection and try again.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => { const timer = window.setTimeout(() => { void load(); }, 0); return () => window.clearTimeout(timer); }, []);

  async function updateRate(service: ManagedService) {
    const price = rateDrafts[service.id]?.trim();
    if (!price || !service.currentPrice) return;
    setSavingRateId(service.id);
    setNotice(null);
    try {
      const response = await fetch(`/api/admin/catalogue/${service.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ price, unit: service.currentPrice.unit }) });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || "The commercial rate could not be updated.");
      setServices((current) => current.map((candidate) => candidate.id === service.id ? { ...candidate, currentPrice: payload.price } : candidate));
      setRateDrafts((current) => ({ ...current, [service.id]: String(payload.price.price) }));
      setNotice({ tone: "success", text: `${service.name} now uses the new current rate for future server-calculated quotes. Existing orders keep their immutable price snapshots.` });
    } catch (error) {
      setNotice({ tone: "error", text: error instanceof Error ? error.message : "The commercial rate could not be updated." });
    } finally { setSavingRateId(null); }
  }

  function selectCalendarDay(day: string) {
    setSelectedCalendarDay(day);
    setSlotForm((current) => ({ ...current, ...defaultSlotWindow(day, current.kind) }));
  }

  function setSlotKind(kind: SlotForm["kind"]) {
    setSlotForm((current) => ({ ...current, kind, ...(selectedCalendarDay ? defaultSlotWindow(selectedCalendarDay, kind) : {}) }));
  }

  async function createSlot(event: FormEvent) {
    event.preventDefault();
    setSavingSlot(true);
    setNotice(null);
    try {
      const startsAt = indiaLocalDateTimeToIso(slotForm.startsAt);
      const endsAt = indiaLocalDateTimeToIso(slotForm.endsAt);
      const response = await fetch("/api/admin/slots", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ serviceAreaId: slotForm.serviceAreaId, kind: slotForm.kind, startsAt, endsAt, capacity: slotForm.capacity }) });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || "The future slot could not be created.");
      setFutureSlots((current) => [...current, payload.slot].sort((a, b) => a.starts_at.localeCompare(b.starts_at)));
      setSlotForm((current) => ({ ...current, startsAt: "", endsAt: "" }));
      setSelectedCalendarDay(null);
      setNotice({ tone: "success", text: "Future booking slot added. It is immediately available to eligible customers in that service area." });
    } catch (error) {
      setNotice({ tone: "error", text: error instanceof Error ? error.message : "The future slot could not be created." });
    } finally { setSavingSlot(false); }
  }

  async function publishStandardSchedule() {
    if (!slotForm.serviceAreaId) {
      setNotice({ tone: "error", text: "Choose an active service area before publishing booking windows." });
      return;
    }

    setPublishingSchedule(true);
    setNotice(null);
    const added: FutureSlot[] = [];
    const failures: string[] = [];
    let skipped = 0;
    const existingStarts = new Set(
      futureSlots
        .filter((slot) => slot.service_area_id === slotForm.serviceAreaId)
        .map((slot) => `${slot.kind}|${slot.starts_at}`),
    );
    const startOfToday = new Date(`${indiaCalendarKey(new Date())}T00:00:00+05:30`);
    const defaultWindows = [
      { kind: "pickup" as const, starts: "10:00", ends: "12:00" },
      { kind: "delivery" as const, starts: "17:00", ends: "19:00" },
    ];

    try {
      for (let offset = 1; offset <= 7; offset += 1) {
        const day = indiaCalendarKey(new Date(startOfToday.getTime() + offset * 24 * 60 * 60 * 1000));
        for (const window of defaultWindows) {
          const startsAt = new Date(`${day}T${window.starts}:00+05:30`).toISOString();
          const endsAt = new Date(`${day}T${window.ends}:00+05:30`).toISOString();
          const key = `${window.kind}|${startsAt}`;
          if (existingStarts.has(key)) {
            skipped += 1;
            continue;
          }

          try {
            const response = await fetch("/api/admin/slots", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                serviceAreaId: slotForm.serviceAreaId,
                kind: window.kind,
                startsAt,
                endsAt,
                capacity: 10,
              }),
            });
            const payload = await response.json().catch(() => ({}));
            if (!response.ok) throw new Error(payload.error || "The window could not be published.");
            added.push(payload.slot as FutureSlot);
            existingStarts.add(key);
          } catch (error) {
            failures.push(`${day} ${window.kind}: ${error instanceof Error ? error.message : "The window could not be published."}`);
          }
        }
      }

      if (added.length) {
        setFutureSlots((current) => [...current, ...added].sort((a, b) => a.starts_at.localeCompare(b.starts_at)));
      }

      if (failures.length) {
        setNotice({
          tone: "error",
          text: `Published ${added.length} window(s), skipped ${skipped} existing window(s), and had ${failures.length} issue(s). First issue: ${failures[0]}`,
        });
      } else if (!added.length) {
        setNotice({
          tone: "success",
          text: `No new windows needed. All ${skipped} matching windows already exist for the next seven days; paused windows were left unchanged.`,
        });
      } else {
        setNotice({
          tone: "success",
          text: `Published ${added.length} window(s) for ${serviceAreaById.get(slotForm.serviceAreaId)?.name || "the selected area"}: pickup 10:00–12:00 and delivery 17:00–19:00 IST, capacity 10 per window. ${skipped} existing window(s) were left unchanged.`,
        });
      }
    } finally {
      setPublishingSchedule(false);
    }
  }

  async function changeSlotAvailability(slot: FutureSlot) {
    setChangingSlotId(slot.id);
    setNotice(null);
    try {
      const response = await fetch(`/api/admin/slots/${slot.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ active: !slot.active }) });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || "The slot could not be updated.");
      setFutureSlots((current) => current.map((candidate) => candidate.id === slot.id ? { ...candidate, active: payload.slot.active } : candidate));
      setNotice({ tone: "success", text: `Future ${slot.kind} slot ${payload.slot.active ? "reopened" : "paused"}.` });
    } catch (error) {
      setNotice({ tone: "error", text: error instanceof Error ? error.message : "The slot could not be updated." });
    } finally { setChangingSlotId(null); }
  }

  async function openOrderDetail(orderId: string) {
    setDetailLoading(true);
    setDetailError("");
    try {
      const response = await fetch(`/api/admin/bookings/${orderId}`);
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || "The booking detail could not be loaded.");
      setSelectedOrder(payload.order);
      setNextOrderStatus(statusTransitions[payload.order.status as OrderStatus]?.[0] || "");
      setOrderNote("");
    } catch (error) {
      setSelectedOrder(null);
      setDetailError(error instanceof Error ? error.message : "The booking detail could not be loaded.");
    } finally { setDetailLoading(false); }
  }

  async function updateSelectedOrderStatus() {
    if (!selectedOrder || !nextOrderStatus) return;
    setSavingOrderStatus(true);
    setNotice(null);
    try {
      const response = await fetch(`/api/admin/bookings/${selectedOrder.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ nextStatus: nextOrderStatus, note: orderNote }) });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || "The booking status could not be updated.");
      setBookings((current) => current.map((booking) => booking.id === selectedOrder.id ? { ...booking, status: payload.order.status } : booking));
      setNotice({ tone: "success", text: `${selectedOrder.order_reference} is now ${statusLabel(payload.order.status)}. The transition was recorded in booking history.` });
      await openOrderDetail(selectedOrder.id);
    } catch (error) {
      setNotice({ tone: "error", text: error instanceof Error ? error.message : "The booking status could not be updated." });
    } finally { setSavingOrderStatus(false); }
  }

  async function resolveAlert(id: string) {
    setNotice(null);
    try {
      const response = await fetch(`/api/admin/operations/${id}`, { method: "PATCH" });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.error || "The operational alert could not be resolved.");
      setAlerts((current) => current.map((alert) => alert.id === id ? { ...alert, resolved_at: payload.alert.resolved_at } : alert));
      setNotice({ tone: "success", text: "Operational alert resolved." });
    } catch (error) {
      setNotice({ tone: "error", text: error instanceof Error ? error.message : "The operational alert could not be resolved." });
    }
  }
  async function moderate(id: string, status: "approved" | "rejected") {
    setNotice(null);
    try {
      const response = await fetch(`/api/admin/reviews/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }) });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.error || "The review could not be moderated.");
      setReviews((current) => current.map((review) => review.id === id ? { ...review, status: payload.review.status } : review));
      setNotice({ tone: "success", text: `Review ${status}.` });
    } catch (error) {
      setNotice({ tone: "error", text: error instanceof Error ? error.message : "The review could not be moderated." });
    }
  }
  async function createAnnouncement(event: FormEvent) { event.preventDefault(); setSavingAnnouncement(true); setNotice(null); try { const response = await fetch("/api/admin/announcements", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ title: announcementTitle, body: announcementBody, audience: announcementAudience, status: "draft" }) }); const payload = await response.json(); if (!response.ok) throw new Error(payload.error || "The announcement could not be saved."); setAnnouncements((current) => [payload.announcement, ...current]); setAnnouncementTitle(""); setAnnouncementBody(""); setNotice({ tone: "success", text: "Announcement saved as a draft." }); } catch (error) { setNotice({ tone: "error", text: error instanceof Error ? error.message : "The announcement could not be saved." }); } finally { setSavingAnnouncement(false); } }
  async function setAnnouncementStatus(id: string, status: Announcement["status"]) { try { const response = await fetch("/api/admin/announcements", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, status }) }); const payload = await response.json(); if (!response.ok) throw new Error(payload.error || "Announcement could not be updated."); setAnnouncements((current) => current.map((item) => item.id === id ? payload.announcement : item)); setNotice({ tone: "success", text: `Announcement ${status}.` }); } catch (error) { setNotice({ tone: "error", text: error instanceof Error ? error.message : "Announcement could not be updated." }); } }
  async function updateContactMessage(id: string, status: ContactMessage["status"]) { setSavingMessageId(id); setNotice(null); try { const response = await fetch("/api/admin/contact-messages", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, status }) }); const payload = await response.json(); if (!response.ok) throw new Error(payload.error || "The enquiry could not be updated."); setContactMessages((current) => current.map((message) => message.id === id ? payload.message : message)); setNotice({ tone: "success", text: `Enquiry marked ${status}.` }); } catch (error) { setNotice({ tone: "error", text: error instanceof Error ? error.message : "The enquiry could not be updated." }); } finally { setSavingMessageId(null); } }

  return <div className="admin-workspace"><aside className="admin-workspace__rail"><Link href="/" className="admin-workspace__brand"><span>DHOBI</span><span>XPERT</span><small>OWNER WORKSPACE</small></Link><p className="admin-workspace__label">OPERATIONS</p><nav aria-label="Admin sections"><a href="#admin-overview">Dashboard</a><a href="#admin-orders">Orders</a><a href="#admin-scheduling">Pickup & Delivery</a><a href="#admin-pipeline">Processing</a><a href="#admin-customers">Customers</a><a href="#admin-pricing">Services & Pricing</a><a href="#admin-analytics">Analytics</a><a href="#admin-payments">Payments</a><a href="#admin-enquiries">Support</a><a href="#admin-announcements">Settings</a></nav><div className="admin-workspace__rail-bottom"><span>Protected admin session</span><Link href="/">View website</Link><form action="/auth/signout" method="post"><button type="submit">Sign out</button></form></div></aside><main className="admin-workspace__main"><header className="admin-workspace__header"><div><span>DHOBIXPERT / OWNER CONSOLE</span><h1>Dashboard</h1><p>{new Intl.DateTimeFormat("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" }).format(new Date())}</p></div><a href="#admin-orders">Review orders ↓</a></header><div id="admin-overview" className="admin-workspace__notice">Administrator-only workspace · Live records from the DhobiXpert database</div><div className="admin-workspace__content space-y-8"><AdminDashboardOverview bookings={bookings} slots={futureSlots} search={bookingSearch} onSearch={setBookingSearch} />
    <div className="rounded-2xl bg-[#FFF1E8] p-5 text-sm leading-6 text-[#8D4A25]"><div className="flex gap-3"><ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#F36B1D]" /><span>This owner dashboard is administrator-only. Commercial changes apply to future server-calculated quotes; booking totals and existing order snapshots cannot be edited here. Customer contact details, addresses, and payment credentials remain outside this view.</span></div></div>
    {notice && <p role={notice.tone === "error" ? "alert" : "status"} className={`rounded-xl px-4 py-3 text-sm ${notice.tone === "error" ? "bg-[#FFF3F3] text-[#9E3B3B]" : "bg-[#F5FAFA] text-[#084387]"}`}>{notice.text}</p>}

    <section aria-label="Recent booking summary" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {[
        ["Recent bookings", String(bookings.length), "Latest 50 records"],
        ["Active orders", String(bookings.filter((booking) => !["delivered", "cancelled"].includes(booking.status)).length), "Within recent list"],
        ["Paid amount", money.format(bookings.filter((booking) => booking.payment_status === "paid").reduce((sum, booking) => sum + Number(booking.total_amount), 0)), "Verified payments only"],
        ["Pending amount", money.format(bookings.filter((booking) => booking.payment_status !== "paid").reduce((sum, booking) => sum + Number(booking.total_amount), 0)), "Not marked as paid"],
      ].map(([label, value, note]) => <article key={label} className="rounded-xl border border-[#E9E5E1] bg-white p-4 shadow-[0_4px_16px_rgba(23,43,69,.035)]"><p className="text-xs font-bold text-[#718095]">{label}</p><strong className="mt-2 block text-2xl font-black tracking-tight text-[#172B45]">{value}</strong><p className="mt-1 text-[10px] font-semibold text-[#8792A2]">{note}</p></article>)}
    </section>
    <section id="admin-pipeline" className="sr-only" aria-label="Processing pipeline" /><section id="admin-analytics" className="grid gap-4 lg:grid-cols-2">
      <article className="rounded-xl border border-[#E9E5E1] bg-white p-5"><div className="flex items-center justify-between gap-3"><div><p className="text-[10px] font-extrabold tracking-[.16em] text-[#F36B1D]">ORDER MIX</p><h2 className="mt-1 text-lg font-black text-[#172B45]">Status overview</h2></div><span className="text-[10px] font-bold text-[#8792A2]">Latest 50</span></div><div className="mt-5 grid gap-3">{Object.entries(statusSummary).sort((a,b)=>b[1]-a[1]).map(([status,count])=><div key={status}><div className="mb-1 flex justify-between gap-3 text-xs"><span className="font-semibold text-[#66758A]">{statusLabel(status)}</span><strong className="text-[#24364D]">{count}</strong></div><div className="h-2 overflow-hidden rounded-full bg-[#F2EEE9]"><div className="h-full rounded-full bg-[#F36B1D]" style={{width:`${Math.round(count/maxStatusCount*100)}%`}} /></div></div>)}{!Object.keys(statusSummary).length?<p className="text-sm text-[#66758A]">Order status data will appear after bookings arrive.</p>:null}</div></article>
      <article className="rounded-xl border border-[#E9E5E1] bg-white p-5"><div className="flex items-center justify-between gap-3"><div><p className="text-[10px] font-extrabold tracking-[.16em] text-[#F36B1D]">SERVICE DEMAND</p><h2 className="mt-1 text-lg font-black text-[#172B45]">Most requested care</h2></div><span className="text-[10px] font-bold text-[#8792A2]">Latest 50</span></div><div className="mt-5 grid gap-3">{topServices.map(([service,count])=><div key={service}><div className="mb-1 flex justify-between gap-3 text-xs"><span className="font-semibold text-[#66758A]">{service}</span><strong className="text-[#24364D]">{count}</strong></div><div className="h-2 overflow-hidden rounded-full bg-[#F2EEE9]"><div className="h-full rounded-full bg-[#084387]" style={{width:`${Math.round(count/maxServiceCount*100)}%`}} /></div></div>)}{!topServices.length?<p className="text-sm text-[#66758A]">Service demand will appear after bookings arrive.</p>:null}</div></article>
    </section>
    <section id="admin-payments" className="rounded-2xl border border-[#E9E5E1] bg-white p-5 sm:p-6"><SectionHeading icon={<IndianRupee className="h-5 w-5" />} eyebrow="PAYMENT RECONCILIATION" title="Payment status" action="Latest 50 bookings" /><div className="mt-4 rounded-xl border border-[#F3D8C8] bg-[#FFF7F1] p-4"><p className="text-sm font-extrabold text-[#8D4A25]">Cash on delivery remains the active payment method.</p><p className="mt-1 text-xs leading-5 text-[#8D4A25]">Online and UPI payments stay disabled until a verified payment-gateway integration is configured. This dashboard never marks a payment as paid without a verified server-side update.</p></div><div className="mt-5 overflow-x-auto"><table className="min-w-[640px] w-full text-left text-sm"><thead className="border-y border-[#E9E5E1] text-[10px] font-extrabold tracking-[.13em] text-[#718095]"><tr><th className="py-3 pr-4">ORDER</th><th className="py-3 pr-4">CREATED</th><th className="py-3 pr-4">PAYMENT STATE</th><th className="py-3 text-right">AMOUNT</th></tr></thead><tbody>{bookings.map((booking) => <tr key={booking.id} className="border-b border-[#F0EEEB]"><td className="py-3 pr-4 font-bold text-[#24364D]">{booking.order_reference}</td><td className="py-3 pr-4 text-[#66758A]">{dateTime.format(new Date(booking.created_at))}</td><td className="py-3 pr-4"><span className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-extrabold ${booking.payment_status === "paid" ? "bg-emerald-50 text-emerald-800" : "bg-[#FFF1E8] text-[#8D4A25]"}`}>{statusLabel(booking.payment_status)}</span></td><td className="py-3 text-right font-bold text-[#24364D]">{money.format(Number(booking.total_amount))}</td></tr>)}</tbody></table>{!bookings.length?<p className="rounded-xl border border-dashed border-[#E7D7CB] p-5 text-sm text-[#66758A]">Payment records will appear when bookings are created.</p>:null}</div></section>
    <section id="admin-pricing" className="rounded-2xl border border-[#E9E5E1] p-5 sm:p-6"><SectionHeading icon={<Settings2 className="h-5 w-5" />} eyebrow="COMMERCIAL CATALOGUE" title="Current service rates" action={isLoading ? "Loading rates…" : `${services.length} active services`} /><p className="mt-3 max-w-3xl text-sm leading-6 text-[#66758A]">Save a rate to retire the previous live rate and preserve it in pricing history. The new rate becomes the current server-side price for future quotes only.</p><div className="mt-6 grid gap-3 lg:grid-cols-2">{isLoading ? <LoadingPanel label="Loading commercial rates…" /> : loadError ? <RetryPanel message={loadError} onRetry={() => void load()} /> : services.map((service) => <article key={service.id} className="rounded-xl border border-[#E9E5E1] bg-[#FFFDFA] p-4"><div className="flex items-start justify-between gap-3"><div><h3 className="text-sm font-bold text-[#24364D]">{service.name}</h3><p className="mt-1 text-xs text-[#66758A]">{service.currentPrice ? `Per ${service.currentPrice.unit} · live since ${dateTime.format(new Date(service.currentPrice.active_from))}` : "No current price"}</p></div><IndianRupee className="h-4 w-4 text-[#F36B1D]" /></div><div className="mt-4 flex items-end gap-2"><label className="min-w-0 flex-1 text-xs font-bold text-[#718095]">Rate<input aria-label={`${service.name} rate`} type="number" min="0" max="100000" step="0.01" value={rateDrafts[service.id] || ""} onChange={(event) => setRateDrafts((current) => ({ ...current, [service.id]: event.target.value }))} disabled={!service.currentPrice || savingRateId === service.id} className="mt-1.5 h-10 w-full rounded-lg border border-[#E7D7CB] bg-white px-3 text-sm font-bold text-[#24364D] outline-none focus:border-[#F36B1D] disabled:bg-slate-50" /></label><span className="mb-2 text-xs font-bold text-[#66758A]">/{service.currentPrice?.unit || "—"}</span><button type="button" onClick={() => void updateRate(service)} disabled={!service.currentPrice || savingRateId === service.id || !rateDrafts[service.id]?.trim()} className="mb-0 h-10 rounded-lg bg-[#084387] px-3 text-xs font-extrabold text-white disabled:opacity-50">{savingRateId === service.id ? "Saving…" : "Save rate"}</button></div></article>)}</div></section>

    <section id="admin-scheduling" className="rounded-2xl border border-[#E9E5E1] p-5 sm:p-6"><SectionHeading icon={<CalendarPlus className="h-5 w-5" />} eyebrow="FUTURE AVAILABILITY" title="Booking slots" action={isLoading ? "Loading slots…" : `${futureSlots.length} future slots`} /><p className="mt-3 max-w-3xl text-sm leading-6 text-[#66758A]">Pick a future day on the calendar to prefill an operational pickup or delivery window, then adjust the time if needed. All calendar times are shown in India Standard Time. A reserved slot cannot be paused or reopened from this dashboard.</p><div className="mt-6 grid gap-6 xl:grid-cols-[1.15fr_0.85fr]"><BookingSlotCalendar month={calendarMonth} slots={futureSlots} selectedDay={selectedCalendarDay} disabled={isLoading || !!loadError} onMonthChange={(delta) => setCalendarMonth((current) => new Date(current.getFullYear(), current.getMonth() + delta, 1))} onSelectDay={selectCalendarDay} /><form onSubmit={createSlot} className="grid content-start gap-3 rounded-xl bg-[#FFFAF6] p-4"><p className="text-[11px] font-extrabold tracking-[0.16em] text-[#718095]">ADD FUTURE WINDOW</p><label className="text-xs font-bold text-[#718095]">Service area<select value={slotForm.serviceAreaId} onChange={(event) => setSlotForm((current) => ({ ...current, serviceAreaId: event.target.value }))} className="mt-1.5 h-10 w-full rounded-lg border border-[#E7D7CB] bg-white px-2 text-sm text-[#24364D] outline-none focus:border-[#F36B1D]" disabled={isLoading || !!loadError}>{serviceAreas.map((area) => <option key={area.id} value={area.id}>{area.name} · {area.postal_codes.join(", ")}</option>)}</select></label><label className="text-xs font-bold text-[#718095]">Kind<select value={slotForm.kind} onChange={(event) => setSlotKind(event.target.value as SlotForm["kind"])} className="mt-1.5 h-10 w-full rounded-lg border border-[#E7D7CB] bg-white px-2 text-sm text-[#24364D] outline-none focus:border-[#F36B1D]"><option value="pickup">Pickup</option><option value="delivery">Delivery</option></select></label><div className="grid gap-3 sm:grid-cols-2"><label className="text-xs font-bold text-[#718095]">Starts<input type="datetime-local" value={slotForm.startsAt} onChange={(event) => { const day = event.target.value.slice(0, 10); setSelectedCalendarDay(day || null); setSlotForm((current) => ({ ...current, startsAt: event.target.value })); }} required className="mt-1.5 h-10 w-full rounded-lg border border-[#E7D7CB] bg-white px-2 text-sm text-[#24364D] outline-none focus:border-[#F36B1D]" /></label><label className="text-xs font-bold text-[#718095]">Ends<input type="datetime-local" value={slotForm.endsAt} onChange={(event) => setSlotForm((current) => ({ ...current, endsAt: event.target.value }))} required className="mt-1.5 h-10 w-full rounded-lg border border-[#E7D7CB] bg-white px-2 text-sm text-[#24364D] outline-none focus:border-[#F36B1D]" /></label></div><label className="text-xs font-bold text-[#718095]">Capacity<input type="number" min="1" max="100" value={slotForm.capacity} onChange={(event) => setSlotForm((current) => ({ ...current, capacity: event.target.value }))} required className="mt-1.5 h-10 w-full rounded-lg border border-[#E7D7CB] bg-white px-2 text-sm text-[#24364D] outline-none focus:border-[#F36B1D]" /></label><button type="submit" disabled={savingSlot || isLoading || !!loadError || !slotForm.serviceAreaId} className="h-10 rounded-lg bg-[#F36B1D] px-4 text-xs font-extrabold text-white disabled:opacity-50">{savingSlot ? "Adding…" : "Add selected slot"}</button><button type="button" onClick={() => void publishStandardSchedule()} disabled={publishingSchedule || savingSlot || isLoading || !!loadError || !slotForm.serviceAreaId} className="h-10 rounded-lg border border-[#F36B1D] px-4 text-xs font-extrabold text-[#F36B1D] disabled:opacity-50">{publishingSchedule ? "Publishing windows…" : "Publish next 7 days"}</button><p className="text-[11px] leading-5 text-[#66758A]">Publishes pickup 10:00–12:00 and delivery 17:00–19:00 IST each day for the selected area, with capacity 10 per window. Existing windows are left unchanged.</p></form></div><div className="mt-6 overflow-x-auto">{isLoading ? <LoadingPanel label="Loading future booking slots…" /> : loadError ? <RetryPanel message={loadError} onRetry={() => void load()} /> : <FutureSlotTable slots={futureSlots} serviceAreaById={serviceAreaById} changingSlotId={changingSlotId} onAvailabilityChange={changeSlotAvailability} />}</div></section>

    <section id="admin-orders" className="rounded-2xl border border-[#E9E5E1] p-5 sm:p-6"><SectionHeading icon={<ClipboardList className="h-5 w-5" />} eyebrow="RECENT BOOKINGS" title="Current order status" action={isLoading ? "Loading bookings…" : bookingSearch || bookingStatusFilter ? `${filteredBookings.length} matching of ${bookings.length} recent` : `Latest ${bookings.length} of 50`} /><p className="mt-3 max-w-3xl text-sm leading-6 text-[#66758A]">Find operational bookings by order reference or care name, then narrow the privacy-minimised recent list by order status. A status can move only to the next allowed step in the secure lifecycle.</p><div className="mt-5 grid gap-3 rounded-xl bg-[#FFFAF6] p-4 md:grid-cols-[minmax(0,1fr)_12rem_auto]"><label className="min-w-0 text-xs font-bold text-[#718095]">Find booking<div className="relative mt-1.5"><Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#718095]" /><input aria-label="Search recent bookings" type="search" value={bookingSearch} onChange={(event) => setBookingSearch(event.target.value)} placeholder="Order reference or care" className="h-10 w-full rounded-lg border border-[#E7D7CB] bg-white py-2 pl-9 pr-3 text-sm text-[#24364D] outline-none focus:border-[#F36B1D]" /></div></label><label className="text-xs font-bold text-[#718095]">Order status<select aria-label="Filter recent bookings by status" value={bookingStatusFilter} onChange={(event) => setBookingStatusFilter(event.target.value)} className="mt-1.5 h-10 w-full rounded-lg border border-[#E7D7CB] bg-white px-3 text-sm text-[#24364D] outline-none focus:border-[#F36B1D]"><option value="">All statuses</option>{bookingStatuses.map((status) => <option key={status} value={status}>{statusLabel(status)}</option>)}</select></label>{bookingSearch || bookingStatusFilter ? <button type="button" onClick={() => { setBookingSearch(""); setBookingStatusFilter(""); }} className="self-end h-10 rounded-lg border border-[#E7D7CB] bg-white px-3 text-xs font-bold text-[#084387] hover:bg-[#FFF1E8]">Clear filters</button> : <span className="hidden md:block" />}</div>{!isLoading && !loadError && bookings.length ? <p role="status" className="mt-3 text-xs font-bold text-[#66758A]">{bookingSearch || bookingStatusFilter ? `${filteredBookings.length} booking${filteredBookings.length === 1 ? "" : "s"} match the active filters.` : "Showing the latest 50 privacy-minimised operational bookings."}</p> : null}<div className="mt-6 overflow-x-auto">{isLoading ? <LoadingPanel label="Loading recent customer bookings…" /> : loadError ? <RetryPanel message={loadError} onRetry={() => void load()} /> : !bookings.length ? <p className="rounded-xl border border-dashed border-[#E7D7CB] p-5 text-sm text-[#66758A]">No customer bookings have been recorded yet. Real bookings will appear here as soon as customers complete the secure scheduling flow.</p> : !filteredBookings.length ? <p role="status" className="rounded-xl border border-dashed border-[#E7D7CB] p-5 text-sm text-[#66758A]">No recent bookings match these filters. Clear them to return to the latest operational list.</p> : <table className="min-w-[880px] w-full text-left text-sm"><thead className="border-y border-[#E9E5E1] text-[11px] font-extrabold tracking-[0.14em] text-[#718095]"><tr><th className="py-3 pr-5">REFERENCE</th><th className="py-3 pr-5">CARE</th><th className="py-3 pr-5">PICKUP</th><th className="py-3 pr-5">STATUS</th><th className="py-3 pr-5">PAYMENT</th><th className="py-3 pr-5 text-right">TOTAL</th><th className="py-3 text-right">DETAIL</th></tr></thead><tbody>{filteredBookings.map((booking) => <tr key={booking.id} className="border-b border-[#E9E5E1] align-top"><td className="py-4 pr-5 font-bold text-[#24364D]">{booking.order_reference}<span className="mt-1 block text-xs font-normal text-[#7B909C]">{dateTime.format(new Date(booking.created_at))}</span></td><td className="py-4 pr-5 text-[#66758A]">{booking.items.length ? booking.items.map((item) => `${item.service_name_snapshot} × ${item.quantity} ${item.unit_snapshot}`).join(" · ") : "Service details unavailable"}</td><td className="py-4 pr-5 text-[#66758A]">{booking.pickupSlot ? <span className="inline-flex items-center gap-1.5"><CalendarClock className="h-3.5 w-3.5 text-[#F36B1D]" />{dateTime.format(new Date(booking.pickupSlot.starts_at))}</span> : "Pending scheduling"}</td><td className="py-4 pr-5"><span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-bold ${statusTone(booking.status)}`}>{statusLabel(booking.status)}</span></td><td className="py-4 pr-5 text-[#66758A]">{statusLabel(booking.payment_status)}</td><td className="py-4 pr-5 text-right font-bold text-[#24364D]">{money.format(Number(booking.total_amount))}</td><td className="py-4 text-right"><button type="button" onClick={() => void openOrderDetail(booking.id)} className="rounded-lg border border-[#E7D7CB] px-3 py-2 text-xs font-bold text-[#084387] hover:bg-[#FFFAF6]">View details</button></td></tr>)}</tbody></table>}</div>{detailLoading ? <div className="mt-6"><LoadingPanel label="Loading protected booking details…" /></div> : detailError ? <div className="mt-6"><RetryPanel message={detailError} onRetry={() => selectedOrder && void openOrderDetail(selectedOrder.id)} /></div> : selectedOrder ? <BookingDetailPanel order={selectedOrder} nextStatus={nextOrderStatus} note={orderNote} saving={savingOrderStatus} onClose={() => { setSelectedOrder(null); setDetailError(""); }} onNextStatusChange={setNextOrderStatus} onNoteChange={setOrderNote} onSubmit={() => void updateSelectedOrderStatus()} /> : null}</section>

    <section id="admin-operations" className="grid gap-7 lg:grid-cols-2"><div className="rounded-2xl border border-[#E9E5E1] p-5 sm:p-6"><SectionHeading icon={<BellRing className="h-5 w-5" />} eyebrow="OPERATIONS" title="Open alerts" /><div className="mt-6 space-y-3">{isLoading ? <LoadingPanel label="Loading operational alerts…" /> : loadError ? <RetryPanel message={loadError} onRetry={() => void load()} /> : openAlerts.length ? openAlerts.map((alert) => <article key={alert.id} className="rounded-xl border border-[#E9E5E1] p-4"><div className="flex items-start justify-between gap-3"><div><h3 className="text-sm font-bold text-[#24364D]">{alert.title}</h3><p className="mt-1 text-sm leading-6 text-[#66758A]">{alert.detail}</p><p className="mt-2 text-[11px] font-bold text-[#7B909C]">{dateTime.format(new Date(alert.created_at))}</p></div><button type="button" onClick={() => void resolveAlert(alert.id)} className="shrink-0 rounded-lg p-2 text-[#F36B1D] hover:bg-[#FFF1E8]" aria-label={`Resolve ${alert.title}`}><CheckCircle2 className="h-4 w-4" /></button></div></article>) : <p className="rounded-xl border border-dashed border-[#E7D7CB] p-5 text-sm text-[#66758A]">No open operational alerts.</p>}</div></div><div className="rounded-2xl border border-[#E9E5E1] p-5 sm:p-6"><SectionHeading icon={<MessageSquareHeart className="h-5 w-5" />} eyebrow="PUBLIC FEEDBACK" title="Review moderation" /><div className="mt-6 space-y-3">{isLoading ? <LoadingPanel label="Loading reviews awaiting moderation…" /> : loadError ? <RetryPanel message={loadError} onRetry={() => void load()} /> : pendingReviews.length ? pendingReviews.map((review) => <article key={review.id} className="rounded-xl border border-[#E9E5E1] p-4"><div className="flex items-start justify-between gap-3"><div><p className="text-xs font-bold text-[#F36B1D]">{review.orderReference} · {review.rating}/5</p><h3 className="mt-1 text-sm font-bold text-[#24364D]">{review.title}</h3><p className="mt-1 text-sm leading-6 text-[#66758A]">{review.body}</p></div><div className="flex shrink-0 gap-1"><button type="button" onClick={() => void moderate(review.id, "approved")} className="rounded-lg p-2 text-emerald-700 hover:bg-emerald-50" aria-label={`Approve ${review.title}`}><CheckCircle2 className="h-4 w-4" /></button><button type="button" onClick={() => void moderate(review.id, "rejected")} className="rounded-lg p-2 text-[#C14B4B] hover:bg-red-50" aria-label={`Reject ${review.title}`}><XCircle className="h-4 w-4" /></button></div></div></article>) : <p className="rounded-xl border border-dashed border-[#E7D7CB] p-5 text-sm text-[#66758A]">No reviews are awaiting moderation.</p>}</div></div></section>
    <section id="admin-announcements" className="rounded-2xl border border-[#E9E5E1] bg-white p-5 sm:p-6"><SectionHeading icon={<BellRing className="h-5 w-5" />} eyebrow="CUSTOMER COMMUNICATION" title="Announcements" action={`${announcements.length} saved`} /><p className="mt-3 max-w-3xl text-sm leading-6 text-[#66758A]">Create drafts for operational updates or customer-facing notices. Publishing a customer announcement makes it visible through the public announcements endpoint.</p>{announcementError ? <p role="status" className="mt-4 rounded-lg bg-[#FFF7F1] p-3 text-xs font-semibold text-[#8D4A25]">{announcementError}</p> : <form onSubmit={createAnnouncement} className="mt-5 grid gap-3 rounded-xl bg-[#FFFAF6] p-4"><label className="grid gap-1 text-xs font-bold text-[#66758A]">Title<input required maxLength={140} value={announcementTitle} onChange={(event) => setAnnouncementTitle(event.target.value)} className="h-10 rounded-lg border border-[#E7D7CB] bg-white px-3 text-sm text-[#24364D]" placeholder="e.g. Pickup schedule update" /></label><label className="grid gap-1 text-xs font-bold text-[#66758A]">Message<textarea required maxLength={2000} rows={3} value={announcementBody} onChange={(event) => setAnnouncementBody(event.target.value)} className="rounded-lg border border-[#E7D7CB] bg-white p-3 text-sm text-[#24364D]" placeholder="Write a clear customer update…" /></label><div className="flex flex-wrap items-center justify-between gap-3"><label className="flex items-center gap-2 text-xs font-bold text-[#66758A]">Audience<select value={announcementAudience} onChange={(event) => setAnnouncementAudience(event.target.value as "internal" | "customers")} className="h-9 rounded-lg border border-[#E7D7CB] bg-white px-2 text-xs"><option value="customers">Customers</option><option value="internal">Internal only</option></select></label><button type="submit" disabled={savingAnnouncement || !announcementTitle.trim() || !announcementBody.trim()} className="rounded-lg bg-[#F36B1D] px-4 py-2.5 text-xs font-extrabold text-white disabled:opacity-50">{savingAnnouncement ? "Saving…" : "Save draft"}</button></div></form>}<div className="mt-5 grid gap-3 lg:grid-cols-2">{announcements.map((item) => <article key={item.id} className="rounded-xl border border-[#E9E5E1] p-4"><div className="flex items-center justify-between gap-3"><span className="rounded-full bg-[#FFF1E8] px-2.5 py-1 text-[10px] font-extrabold uppercase text-[#8D4A25]">{item.status} · {item.audience}</span><time className="text-[10px] text-[#8792A2]">{dateTime.format(new Date(item.created_at))}</time></div><h3 className="mt-3 text-sm font-extrabold text-[#24364D]">{item.title}</h3><p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-[#66758A]">{item.body}</p><div className="mt-4 flex gap-2">{item.status !== "published" ? <button type="button" onClick={() => void setAnnouncementStatus(item.id,"published")} className="rounded-lg bg-[#F36B1D] px-3 py-2 text-xs font-bold text-white">Publish</button> : <button type="button" onClick={() => void setAnnouncementStatus(item.id,"archived")} className="rounded-lg border border-[#E7D7CB] px-3 py-2 text-xs font-bold text-[#084387]">Archive</button>}{item.status === "archived" ? <button type="button" onClick={() => void setAnnouncementStatus(item.id,"draft")} className="rounded-lg border border-[#E7D7CB] px-3 py-2 text-xs font-bold text-[#084387]">Restore draft</button> : null}</div></article>)}{!announcements.length && !announcementError ? <p className="text-sm text-[#66758A]">No announcements have been created yet.</p> : null}</div></section>
    <section id="admin-customers" className="rounded-2xl border border-[#E9E5E1] bg-white p-5 sm:p-6"><SectionHeading icon={<ShieldCheck className="h-5 w-5" />} eyebrow="CUSTOMER DIRECTORY" title="Customers" action={`${customers.length} recent profiles`} /><p className="mt-3 max-w-3xl text-sm leading-6 text-[#66758A]">Customer profiles and their order summaries are loaded from protected records. Values show order totals and verified paid totals separately.</p><div className="mt-5 overflow-x-auto"><table className="min-w-[760px] w-full text-left text-sm"><thead className="border-y border-[#E9E5E1] text-[10px] font-extrabold tracking-[0.13em] text-[#718095]"><tr><th className="py-3 pr-4">CUSTOMER</th><th className="py-3 pr-4">JOINED</th><th className="py-3 pr-4">ORDERS</th><th className="py-3 pr-4">ACTIVE</th><th className="py-3 pr-4 text-right">ORDER VALUE</th><th className="py-3 text-right">PAID</th></tr></thead><tbody>{customers.map((customer) => <tr key={customer.id} className="border-b border-[#F0EEEB]"><td className="py-3 pr-4"><strong className="block text-[#24364D]">{customer.full_name || "Unnamed customer"}</strong><span className="text-xs text-[#718095]">{customer.phone || "No phone on profile"}</span></td><td className="py-3 pr-4 text-[#66758A]">{dateTime.format(new Date(customer.created_at))}</td><td className="py-3 pr-4 font-bold text-[#24364D]">{customer.summary.orders}</td><td className="py-3 pr-4 text-[#66758A]">{customer.summary.active}</td><td className="py-3 pr-4 text-right font-bold text-[#24364D]">{money.format(customer.summary.value)}</td><td className="py-3 text-right font-bold text-emerald-700">{money.format(customer.summary.paid)}</td></tr>)}</tbody></table>{!customers.length ? <p className="rounded-xl border border-dashed border-[#E7D7CB] p-5 text-sm text-[#66758A]">No customer profiles are available yet.</p> : null}</div></section>
    <section id="admin-enquiries" className="rounded-2xl border border-[#E9E5E1] bg-white p-5 sm:p-6"><SectionHeading icon={<MessageSquareHeart className="h-5 w-5" />} eyebrow="CUSTOMER SUPPORT" title="Website enquiries" action={`${contactMessages.length} recent messages`} /><p className="mt-3 max-w-3xl text-sm leading-6 text-[#66758A]">Review customer contact requests and keep their status up to date. Reply directly using the supplied contact details; no message is sent automatically from this dashboard.</p><div className="mt-5 grid gap-3 lg:grid-cols-2">{contactMessages.length ? contactMessages.map((message) => <article key={message.id} className="rounded-xl border border-[#E9E5E1] bg-[#FFFDFA] p-4"><div className="flex flex-wrap items-start justify-between gap-3"><div><span className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wide ${message.status === "resolved" ? "bg-emerald-50 text-emerald-800" : message.status === "new" ? "bg-[#FFF1E8] text-[#8D4A25]" : "bg-slate-100 text-slate-600"}`}>{message.status}</span><h3 className="mt-2 text-sm font-extrabold text-[#24364D]">{message.topic}</h3><p className="mt-1 text-xs text-[#66758A]">{message.name} · {message.phone}{message.email ? ` · ${message.email}` : ""}</p></div><time className="text-[10px] font-semibold text-[#8792A2]">{dateTime.format(new Date(message.created_at))}</time></div><p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-[#52647A]">{message.message}</p><div className="mt-4 flex flex-wrap gap-2">{message.status === "new" ? <button type="button" disabled={savingMessageId === message.id} onClick={() => void updateContactMessage(message.id, "read")} className="rounded-lg border border-[#E7D7CB] bg-white px-3 py-2 text-xs font-bold text-[#084387] disabled:opacity-50">Mark read</button> : null}{message.status !== "resolved" ? <button type="button" disabled={savingMessageId === message.id} onClick={() => void updateContactMessage(message.id, "resolved")} className="rounded-lg bg-[#F36B1D] px-3 py-2 text-xs font-extrabold text-white disabled:opacity-50">{savingMessageId === message.id ? "Saving…" : "Resolve enquiry"}</button> : <span className="self-center text-xs font-bold text-emerald-700">Resolved</span>}</div></article>) : <p className="rounded-xl border border-dashed border-[#E7D7CB] p-5 text-sm text-[#66758A]">No website enquiries have been received yet.</p>}</div></section>
  </div></main></div>;
}

function BookingSlotCalendar({ month, slots, selectedDay, disabled, onMonthChange, onSelectDay }: { month: Date; slots: FutureSlot[]; selectedDay: string | null; disabled: boolean; onMonthChange: (delta: number) => void; onSelectDay: (day: string) => void }) {
  const slotMap = useMemo(() => slots.reduce<Map<string, FutureSlot[]>>((current, slot) => { const day = indiaCalendarKey(new Date(slot.starts_at)); current.set(day, [...(current.get(day) || []), slot]); return current; }, new Map()), [slots]);
  const today = indiaCalendarKey(new Date());
  const firstWeekday = (month.getDay() + 6) % 7;
  const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const cells = Array.from({ length: firstWeekday + daysInMonth }, (_, index) => index < firstWeekday ? null : new Date(month.getFullYear(), month.getMonth(), index - firstWeekday + 1));
  return <div className="rounded-xl border border-[#E9E5E1] bg-white p-4"><div className="flex items-center justify-between gap-3"><div><p className="text-[11px] font-extrabold tracking-[0.16em] text-[#718095]">SCHEDULING CALENDAR</p><h3 className="mt-1 font-serif text-2xl tracking-[-0.04em] text-[#24364D]">{monthName.format(month)}</h3></div><div className="flex gap-1"><button type="button" onClick={() => onMonthChange(-1)} aria-label="Previous month" className="grid h-9 w-9 place-items-center rounded-lg border border-[#E7D7CB] text-[#084387]"><ChevronLeft className="h-4 w-4" /></button><button type="button" onClick={() => onMonthChange(1)} aria-label="Next month" className="grid h-9 w-9 place-items-center rounded-lg border border-[#E7D7CB] text-[#084387]"><ChevronRight className="h-4 w-4" /></button></div></div><div className="mt-4 grid grid-cols-7 gap-1 text-center text-[10px] font-extrabold tracking-[0.11em] text-[#66758A]">{weekdayNames.map((day) => <span key={day} className="py-2">{day}</span>)}</div><div className="grid grid-cols-7 gap-1">{cells.map((date, index) => { if (!date) return <span key={`blank-${index}`} />; const day = calendarKey(date); const daySlots = slotMap.get(day) || []; const available = daySlots.filter((slot) => slot.active && slot.booked_count < slot.capacity).length; const paused = daySlots.filter((slot) => !slot.active).length; const reserved = daySlots.filter((slot) => slot.booked_count > 0).length; const past = day < today; const selected = day === selectedDay; return <button type="button" key={day} disabled={disabled || past} onClick={() => onSelectDay(day)} aria-label={`Select ${date.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}${daySlots.length ? `, ${daySlots.length} scheduled slots` : ""}`} className={`min-h-20 rounded-lg border p-1.5 text-left transition ${selected ? "border-[#F36B1D] bg-[#FFF1E8] ring-1 ring-[#F36B1D]" : past ? "border-transparent bg-slate-50 text-slate-300" : "border-[#E9E5E1] bg-[#FFFDFA] hover:border-[#8FC1FF] hover:bg-[#FFFAF6]"}`}><span className={`grid h-6 w-6 place-items-center rounded-full text-xs font-extrabold ${day === today ? "bg-[#F36B1D] text-white" : "text-[#24364D]"}`}>{date.getDate()}</span>{daySlots.length ? <span className="mt-1.5 block space-y-0.5 text-[9px] leading-3"><span className="block font-bold text-[#F36B1D]">{available} open</span>{reserved > 0 && <span className="block font-bold text-[#856404]">{reserved} reserved</span>}{paused > 0 && <span className="block font-bold text-slate-500">{paused} paused</span>}</span> : <span className="mt-2 block text-[9px] text-[#A0B3BD]">Add window</span>}</button>; })}</div><div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-[11px] text-[#66758A]"><span><i className="mr-1 inline-block h-2 w-2 rounded-full bg-[#F36B1D]" />Open slot</span><span><i className="mr-1 inline-block h-2 w-2 rounded-full bg-[#D7AD4A]" />Reserved slot</span><span><i className="mr-1 inline-block h-2 w-2 rounded-full bg-slate-400" />Paused slot</span></div></div>;
}

function FutureSlotTable({ slots, serviceAreaById, changingSlotId, onAvailabilityChange }: { slots: FutureSlot[]; serviceAreaById: Map<string, ServiceArea>; changingSlotId: string | null; onAvailabilityChange: (slot: FutureSlot) => void }) {
  if (!slots.length) return <p className="rounded-xl border border-dashed border-[#E7D7CB] p-5 text-sm text-[#66758A]">No future booking slots are published. Select a calendar day and add the next pickup or delivery window.</p>;
  return <table className="min-w-[800px] w-full text-left text-sm"><thead className="border-y border-[#E9E5E1] text-[11px] font-extrabold tracking-[0.14em] text-[#718095]"><tr><th className="py-3 pr-4">AREA</th><th className="py-3 pr-4">WINDOW</th><th className="py-3 pr-4">CAPACITY</th><th className="py-3 pr-4">AVAILABILITY</th><th className="py-3 text-right">CONTROL</th></tr></thead><tbody>{slots.map((slot) => { const area = serviceAreaById.get(slot.service_area_id); const locked = slot.booked_count > 0; return <tr key={slot.id} className="border-b border-[#E9E5E1]"><td className="py-4 pr-4 font-bold text-[#24364D]">{area?.name || "Managed service area"}<span className="mt-1 block text-xs font-normal text-[#7B909C]">{area?.postal_codes.join(", ") || ""}</span></td><td className="py-4 pr-4 text-[#66758A]"><span className="font-bold text-[#24364D]">{statusLabel(slot.kind)}</span><span className="mt-1 block text-xs">{dateTime.format(new Date(slot.starts_at))} — {dateTime.format(new Date(slot.ends_at)).split(", ").at(-1)}</span></td><td className="py-4 pr-4 text-[#66758A]">{slot.booked_count} reserved / {slot.capacity}</td><td className="py-4 pr-4"><span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-bold ${slot.active ? "bg-emerald-50 text-emerald-800" : "bg-slate-100 text-slate-600"}`}>{slot.active ? "Available" : "Paused"}</span></td><td className="py-4 text-right">{locked ? <span className="text-xs font-bold text-[#7B909C]">Reserved · locked</span> : <button type="button" onClick={() => onAvailabilityChange(slot)} disabled={changingSlotId === slot.id} className="inline-flex items-center gap-1.5 rounded-lg border border-[#E7D7CB] px-3 py-2 text-xs font-bold text-[#084387] disabled:opacity-50">{slot.active ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}{changingSlotId === slot.id ? "Saving…" : slot.active ? "Pause" : "Reopen"}</button>}</td></tr>; })}</tbody></table>;
}

function BookingDetailPanel({ order, nextStatus, note, saving, onClose, onNextStatusChange, onNoteChange, onSubmit }: { order: BookingDetail; nextStatus: OrderStatus | ""; note: string; saving: boolean; onClose: () => void; onNextStatusChange: (status: OrderStatus | "") => void; onNoteChange: (note: string) => void; onSubmit: () => void }) {
  const allowedNext = statusTransitions[order.status] || [];
  const address = order.pickup_address_snapshot;
  return <article className="mt-6 overflow-hidden rounded-2xl border border-[#B9D7DD] bg-[#FFFDFA]"><div className="flex flex-wrap items-start justify-between gap-4 bg-[#FFF1E8] px-5 py-4"><div><p className="text-[11px] font-extrabold tracking-[0.16em] text-[#718095]">OPERATIONAL BOOKING DETAIL</p><h3 className="mt-1 font-serif text-3xl tracking-[-0.04em] text-[#24364D]">{order.order_reference}</h3><p className="mt-1 text-sm text-[#66758A]">Created {dateTime.format(new Date(order.created_at))}</p></div><button type="button" onClick={onClose} className="rounded-lg border border-[#E7D7CB] bg-white px-3 py-2 text-xs font-bold text-[#084387]">Close details</button></div><div className="grid gap-6 p-5 xl:grid-cols-[1.1fr_0.9fr]"><div className="space-y-5"><div className="grid gap-3 sm:grid-cols-3"><DetailMetric label="Order status" value={statusLabel(order.status)} tone={statusTone(order.status)} /><DetailMetric label="Payment" value={statusLabel(order.payment_status)} /><DetailMetric label="Total" value={money.format(Number(order.total_amount))} /></div><div className="rounded-xl border border-[#E9E5E1] p-4"><h4 className="text-sm font-extrabold text-[#24364D]">Care snapshot</h4><div className="mt-3 space-y-2">{order.items.map((item, index) => <div key={`${item.service_name_snapshot}-${index}`} className="flex items-start justify-between gap-4 text-sm"><span className="text-[#084387]">{item.service_name_snapshot} · {item.quantity} {item.unit_snapshot}</span><span className="font-bold text-[#24364D]">{money.format(Number(item.line_total))}</span></div>)}</div><div className="mt-3 border-t border-[#E9E5E1] pt-3 text-xs text-[#66758A]">Subtotal {money.format(Number(order.subtotal))} · Delivery {money.format(Number(order.delivery_fee))}</div></div><div className="grid gap-3 sm:grid-cols-2"><ScheduleCard label="Pickup" slot={order.pickupSlot} /><ScheduleCard label="Delivery" slot={order.deliverySlot} /></div>{order.special_instructions && <div className="rounded-xl bg-[#FFF8E8] p-4 text-sm leading-6 text-[#725B22]"><span className="font-extrabold">Customer instruction: </span>{order.special_instructions}</div>}<div className="rounded-xl border border-[#E9E5E1] p-4"><h4 className="text-sm font-extrabold text-[#24364D]">Status history</h4><ol className="mt-3 space-y-3">{order.history.map((entry, index) => <li key={`${entry.created_at}-${index}`} className="border-l-2 border-[#E7D7CB] pl-3 text-sm"><p className="font-bold text-[#084387]">{entry.previous_status ? `${statusLabel(entry.previous_status)} → ` : ""}{statusLabel(entry.next_status)}</p><p className="mt-0.5 text-xs text-[#66758A]">{dateTime.format(new Date(entry.created_at))}{entry.note ? ` · ${entry.note}` : ""}</p></li>)}</ol></div></div><aside className="space-y-5"><div className="rounded-xl bg-[#084387] p-5 text-white"><div className="flex items-center gap-2 text-[#FFE2CF]"><MapPin className="h-4 w-4" /><p className="text-[11px] font-extrabold tracking-[0.14em]">PICKUP CONTACT</p></div>{address ? <div className="mt-3 text-sm leading-6"><p className="font-bold">{address.full_name || address.label || "Saved pickup address"}</p>{address.phone && <p className="text-[#C8E4EA]">{address.phone}</p>}<p className="mt-3 text-[#E7F3F5]">{[address.address_line, address.apartment, address.landmark].filter(Boolean).join(", ")}</p><p className="text-[#C8E4EA]">{[address.city, address.state, address.postal_code].filter(Boolean).join(", ")}</p></div> : <p className="mt-3 text-sm text-[#C8E4EA]">Pickup address snapshot is unavailable.</p>}</div><div className="rounded-xl border border-[#E9E5E1] p-5"><p className="text-[11px] font-extrabold tracking-[0.14em] text-[#718095]">STATUS CONTROL</p><h4 className="mt-1 text-lg font-bold text-[#24364D]">Advance this booking</h4>{allowedNext.length ? <><p className="mt-2 text-sm leading-6 text-[#66758A]">Only the next allowed lifecycle status is available. Existing payment state is not changed here.</p><label className="mt-4 block text-xs font-bold text-[#718095]">Next status<select value={nextStatus} onChange={(event) => onNextStatusChange(event.target.value as OrderStatus)} className="mt-1.5 h-10 w-full rounded-lg border border-[#E7D7CB] bg-white px-2 text-sm text-[#24364D] outline-none focus:border-[#F36B1D]"><option value="">Choose status</option>{allowedNext.map((status) => <option key={status} value={status}>{statusLabel(status)}</option>)}</select></label><label className="mt-3 block text-xs font-bold text-[#718095]">Operational note <span className="font-normal">(optional)</span><textarea value={note} onChange={(event) => onNoteChange(event.target.value)} maxLength={600} rows={3} className="mt-1.5 w-full rounded-lg border border-[#E7D7CB] bg-white p-2 text-sm text-[#24364D] outline-none focus:border-[#F36B1D]" placeholder="For example: pickup team allocated" /></label><button type="button" onClick={onSubmit} disabled={!nextStatus || saving} className="mt-4 h-10 w-full rounded-lg bg-[#F36B1D] px-4 text-xs font-extrabold text-white disabled:opacity-50">{saving ? "Updating…" : `Mark as ${statusLabel(nextStatus)}`}</button></> : <p className="mt-3 text-sm leading-6 text-[#66758A]">This booking is complete or cancelled. No further status updates are allowed.</p>}</div></aside></div></article>;
}

function DetailMetric({ label, value, tone }: { label: string; value: string; tone?: string }) { return <div className="rounded-xl border border-[#E9E5E1] p-3"><p className="text-[10px] font-extrabold tracking-[0.13em] text-[#66758A]">{label.toUpperCase()}</p><p className={`mt-2 text-sm font-bold ${tone || "text-[#24364D]"}`}>{value}</p></div>; }
function ScheduleCard({ label, slot }: { label: string; slot: BookingDetail["pickupSlot"] }) { return <div className="rounded-xl border border-[#E9E5E1] p-4"><p className="text-[10px] font-extrabold tracking-[0.13em] text-[#66758A]">{label.toUpperCase()}</p>{slot ? <><p className="mt-2 text-sm font-bold text-[#24364D]">{dateTime.format(new Date(slot.starts_at))}</p><p className="mt-1 text-xs text-[#66758A]">Ends {dateTime.format(new Date(slot.ends_at)).split(", ").at(-1)} · {slot.booked_count}/{slot.capacity} reserved</p></> : <p className="mt-2 text-sm text-[#66758A]">Not scheduled</p>}</div>; }

function SectionHeading({ icon, eyebrow, title, action }: { icon: ReactNode; eyebrow: string; title: string; action?: string }) { return <div className="flex flex-wrap items-center justify-between gap-4"><div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-[#084387] text-[#FFE2CF]">{icon}</span><div><p className="text-[11px] font-extrabold tracking-[0.18em] text-[#718095]">{eyebrow}</p><h2 className="mt-1 font-serif text-3xl tracking-[-0.045em]">{title}</h2></div></div>{action && <p className="text-sm text-[#66758A]">{action}</p>}</div>; }
function LoadingPanel({ label }: { label: string }) { return <p role="status" className="rounded-xl border border-dashed border-[#E7D7CB] bg-[#FFFAF6] p-5 text-sm text-[#66758A]">{label}</p>; }
function RetryPanel({ message, onRetry }: { message: string; onRetry: () => void }) { return <div role="alert" className="rounded-xl border border-[#F0CDCD] bg-[#FFF8F8] p-5 text-sm text-[#9E3B3B]"><p>{message}</p><button type="button" onClick={onRetry} className="mt-3 inline-flex items-center gap-2 font-bold text-[#F36B1D] underline underline-offset-4"><RefreshCw className="h-3.5 w-3.5" />Retry loading</button></div>; }
