/** Aqueous Atelier booking: live service selection, server-derived prices, and authenticated order creation. */
/* eslint-disable @next/next/no-html-link-for-pages -- Native anchors intentionally leave the Wouter bridge for App Router-owned auth/account routes. */
import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, CalendarDays, CheckCircle2, Clock3, MapPin, Minus, Plus, ShieldCheck, Shirt } from "lucide-react";
import { Link } from "wouter";
import { PageHeading } from "@/components/PageHeading";
import { PageShell } from "@/components/PageShell";

type CatalogService = { id: string; category_id: string; name: string; description: string | null; pricing_type: string };
type Catalog = { categories: Array<{ id: string; name: string; description: string | null }>; services: CatalogService[]; prices: Array<{ service_id: string; price: number; unit: string }> };
type Address = { id: string; label: string; full_name: string; phone: string; address_line: string; apartment: string | null; landmark: string | null; city: string; state: string; postal_code: string; is_default: boolean };
type Slot = { id: string; kind: "pickup" | "delivery"; starts_at: string; ends_at: string; capacity: number; booked_count: number };
type Quote = { subtotal: number; deliveryFee: number; totalAmount: number; areaName: string; items: Array<{ serviceId: string; serviceName: string; quantity: number; unit: string; unitPrice: number; lineTotal: number }> };

const money = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", minimumFractionDigits: 2 });
const dateTime = new Intl.DateTimeFormat("en-IN", { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

export default function Book() {
  const [catalog, setCatalog] = useState<Catalog | null>(null);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [slots, setSlots] = useState<{ pickupSlots: Slot[]; deliverySlots: Slot[]; area: { id: string; name: string } } | null>(null);
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [addressId, setAddressId] = useState("");
  const [pickupSlotId, setPickupSlotId] = useState("");
  const [deliverySlotId, setDeliverySlotId] = useState("");
  const [instructions, setInstructions] = useState("");
  const [step, setStep] = useState(1);
  const [quote, setQuote] = useState<Quote | null>(null);
  const [reference, setReference] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");
  const [needsSignIn, setNeedsSignIn] = useState(false);

  const items = useMemo(() => Object.entries(quantities).filter(([, quantity]) => quantity > 0).map(([serviceId, quantity]) => ({ serviceId, quantity })), [quantities]);
  const selectedAddress = addresses.find((address) => address.id === addressId);
  const selectedPickup = slots?.pickupSlots.find((slot) => slot.id === pickupSlotId);
  const selectedDelivery = slots?.deliverySlots.find((slot) => slot.id === deliverySlotId);

  const loadInitial = useCallback(async () => {
    setLoading(true);
    const [catalogResponse, addressResponse] = await Promise.all([fetch("/api/catalog"), fetch("/api/account/addresses")]);
    const catalogPayload = await catalogResponse.json();
    const addressPayload = await addressResponse.json();
    if (!catalogResponse.ok) setError(catalogPayload.error || "We could not load live care services.");
    else setCatalog(catalogPayload);
    if (addressResponse.status === 401) setNeedsSignIn(true);
    else if (!addressResponse.ok) setError(addressPayload.error || "We could not load saved pickup addresses.");
    else { setAddresses(addressPayload.addresses || []); setAddressId(addressPayload.addresses?.find((address: Address) => address.is_default)?.id || addressPayload.addresses?.[0]?.id || ""); }
    setLoading(false);
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => { void loadInitial(); }, 0);
    return () => window.clearTimeout(timer);
  }, [loadInitial]);

  function setQuantity(serviceId: string, quantity: number) {
    setQuantities((current) => ({ ...current, [serviceId]: Math.max(0, Math.min(1000, quantity)) }));
    setQuote(null);
  }

  async function fetchSlots() {
    if (!addressId) { setError("Choose a saved pickup address to continue."); return false; }
    setProcessing(true); setError("");
    try {
      const response = await fetch(`/api/scheduling?addressId=${encodeURIComponent(addressId)}`);
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || "We could not load available windows.");
      setSlots(payload); setPickupSlotId(""); setDeliverySlotId(""); return true;
    } catch (caught) { setError(caught instanceof Error ? caught.message : "We could not load available windows."); return false; }
    finally { setProcessing(false); }
  }

  async function createQuote() {
    if (!pickupSlotId || !deliverySlotId) { setError("Choose both a pickup and a delivery window."); return false; }
    setProcessing(true); setError("");
    try {
      const response = await fetch("/api/orders/quote", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ addressId, pickupSlotId, deliverySlotId, items }) });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || "We could not calculate a current price.");
      setQuote(payload.quote); return true;
    } catch (caught) { setError(caught instanceof Error ? caught.message : "We could not calculate a current price."); return false; }
    finally { setProcessing(false); }
  }

  async function nextStep() {
    setError("");
    if (step === 1) { if (!items.length) setError("Add at least one care service to continue."); else setStep(2); }
    else if (step === 2) { if (await fetchSlots()) setStep(3); }
    else if (step === 3) { if (await createQuote()) setStep(4); }
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!quote) return;
    setProcessing(true); setError("");
    try {
      const response = await fetch("/api/orders", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ addressId, pickupSlotId, deliverySlotId, items, specialInstructions: instructions }) });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || "We could not create your order.");
      setReference(payload.order.order_reference);
    } catch (caught) { setError(caught instanceof Error ? caught.message : "We could not create your order."); }
    finally { setProcessing(false); }
  }

  if (reference) return <PageShell><PageHeading eyebrow="Pickup confirmed" title="Care is officially scheduled." description="Your order is saved to your account and its status will update as it moves through care."/><section className="pb-20 sm:pb-28"><div className="container max-w-3xl"><div className="rounded-[1.7rem_1.7rem_4rem_1.7rem] border border-[#D9E9EC] bg-white p-8 text-center sm:p-12"><CheckCircle2 className="mx-auto h-14 w-14 text-[#1D67E8]"/><p className="mt-6 eyebrow">Order reference</p><h2 className="mt-3 font-display text-4xl tracking-[-0.06em] text-[#102B46]">{reference}</h2><p className="mx-auto mt-4 max-w-md text-sm leading-6 text-[#60768A]">Your pickup reservation and care status are stored in your account. Online checkout is currently unavailable while the payment provider activation is pending; no payment was attempted or recorded.</p><div className="mx-auto mt-6 max-w-md rounded-2xl border border-dashed border-[#BFD7DB] bg-[#F7FBFB] p-4 text-left"><p className="text-[10px] font-extrabold tracking-[0.16em] text-[#537685]">PAYMENT STATUS</p><p className="mt-1 text-sm font-bold text-[#31596F]">Pending · Checkout unavailable</p><p className="mt-1 text-xs leading-5 text-[#607786]">Payment status remains separate from your care status and cannot change until a verified provider integration is active.</p></div><div className="mt-8 flex flex-wrap justify-center gap-3"><Link href={`/tracking?ref=${encodeURIComponent(reference)}`} className="button-primary">Track this order <ArrowRight className="h-4 w-4" /></Link><a href="/account" className="button-secondary">View account</a></div></div></div></section></PageShell>;

  return <PageShell><PageHeading eyebrow="Book a pickup" title="Schedule your pickup." description="Build your care order, choose your saved address and live windows, then review an amount calculated directly from the active catalogue."/><section className="pb-20 sm:pb-28"><div className="container max-w-6xl"><div className="grid gap-6 lg:grid-cols-[1.25fr_0.75fr]"><div className="rounded-[1.7rem_1.7rem_4rem_1.7rem] border border-[#D9E9EC] bg-white p-6 sm:p-9">{needsSignIn ? <SignInPrompt/> : loading ? <div className="h-96 animate-pulse rounded-2xl bg-[#F2F8F9]"/> : <form onSubmit={submit}><Progress step={step}/>{step===1 && <CareStep catalog={catalog} quantities={quantities} setQuantity={setQuantity}/>} {step===2 && <AddressStep addresses={addresses} addressId={addressId} setAddressId={setAddressId}/>} {step===3 && <ScheduleStep slots={slots} pickupSlotId={pickupSlotId} setPickupSlotId={setPickupSlotId} deliverySlotId={deliverySlotId} setDeliverySlotId={setDeliverySlotId}/>} {step===4 && <ReviewStep quote={quote} instructions={instructions} setInstructions={setInstructions} address={selectedAddress} pickup={selectedPickup} delivery={selectedDelivery} onEditStep={setStep}/>}<div className="mt-7 flex flex-wrap gap-3">{step>1 && <button type="button" className="button-secondary" onClick={() => { setError(""); setStep(step - 1); }}><ArrowLeft className="h-4 w-4" /> Back</button>}{step<4 ? <button type="button" onClick={() => void nextStep()} disabled={processing} className="button-primary disabled:opacity-70">{processing ? "Checking availability…" : "Continue"} <ArrowRight className="h-4 w-4" /></button> : <button type="submit" disabled={processing || !quote} className="button-primary disabled:opacity-70">{processing ? "Creating order…" : "Confirm pickup"} <ShieldCheck className="h-4 w-4" /></button>}</div>{error && <p role="alert" className="mt-4 text-sm font-bold text-[#C14B4B]">{error}</p>}</form>}</div><BookingAside step={step} items={items} catalog={catalog} address={selectedAddress} pickup={selectedPickup} delivery={selectedDelivery} quote={quote}/></div></div></section></PageShell>;
}

function Progress({ step }: { step: number }) {
  const steps = ["Services", "Address", "Pickup & Delivery", "Review & Payment"];
  return <nav className="mb-9" aria-label="Booking progress"><ol className="grid grid-cols-4 gap-2 text-[10px] font-semibold tracking-[0.01em] sm:text-xs">{steps.map((label, index) => <li key={label} aria-current={step === index + 1 ? "step" : undefined} className={step === index + 1 ? "text-[#1D67E8]" : step > index + 1 ? "text-[#60768A]" : "text-[#91A6B1]"}><span className={`mr-1.5 inline-grid h-5 w-5 place-items-center rounded-full text-[10px] ${step >= index + 1 ? "bg-[#EAF5F8] text-[#1D67E8]" : "bg-[#F1F6F7] text-[#91A6B1]"}`}>{index + 1}</span><span className="hidden sm:inline">{label}</span><span className="sm:hidden">{label.split(" ")[0]}</span></li>)}</ol><div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[#E6F0F2]" aria-hidden="true"><div className="h-full rounded-full bg-[#1D67E8] transition-all duration-300" style={{ width: `${step * 25}%` }} /></div></nav>;
}
function CareStep({ catalog, quantities, setQuantity }: { catalog: Catalog | null; quantities: Record<string, number>; setQuantity: (serviceId: string, quantity: number) => void }) {
  if (!catalog?.services.length) return <div><p className="eyebrow">Live catalogue</p><h2 className="mt-3 font-display text-4xl tracking-[-0.06em] text-[#102B46]">Care, awaiting its opening note.</h2><p className="mt-5 max-w-lg text-sm leading-6 text-[#60768A]">There are no active services published for booking yet. This booking flow intentionally uses only the live catalogue—no placeholder prices or demo services can create an order.</p></div>;
  const priceByService = new Map(catalog.prices.map((price) => [price.service_id, price]));
  const categoryById = new Map(catalog.categories.map((category) => [category.id, category]));
  return <div>
    <p className="eyebrow">Step 01</p>
    <h2 className="mt-3 font-display text-4xl tracking-[-0.06em] text-[#102B46]">What needs care?</h2>
    <p className="mt-3 text-sm leading-6 text-[#60768A]">Choose the services and quantities that fit your order. Your final total is calculated securely from the live catalogue during review.</p>
    <div className="mt-4 rounded-xl border border-[#CDE3E7] bg-[#F7FBFB] px-4 py-3 text-xs leading-5 text-[#31596F]">
      <strong>Before pickup:</strong> note delicate fabrics, garment sensitivities, or handoff instructions in the optional care notes at review. Only services in the active catalogue can be booked; no demo prices are used.
    </div>
    <div className="mt-7 grid gap-3 sm:grid-cols-2">
      {catalog.services.map((service) => {
        const price = priceByService.get(service.id);
        const category = categoryById.get(service.category_id);
        const bestFor = service.description || category?.description || category?.name || "See the live service details before confirming.";
        return <article key={service.id} className={`rounded-[1rem_1rem_2rem_1rem] border p-4 ${quantities[service.id] ? "border-[#1D67E8] bg-[#EAF5F8]" : "border-[#D9E9EC] bg-[#FBFEFE]"}`}>
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <span className="text-sm font-extrabold text-[#102B46]">{service.name}</span>
              {category?.name && <span className="mt-1 block text-[10px] font-extrabold uppercase tracking-[0.12em] text-[#537685]">{category.name}</span>}
            </div>
            <div className="shrink-0 text-right">
              <span className="block text-[9px] font-extrabold uppercase tracking-[0.12em] text-[#60768A]">Pricing basis</span>
              {price ? <span className="mt-1 block text-sm font-extrabold text-[#1D67E8]">{money.format(price.price)}<small className="mt-0.5 block text-[10px] font-bold uppercase tracking-[0.1em] text-[#60768A]">per {price.unit}</small></span> : <span className="mt-1 block max-w-24 text-xs font-bold text-[#60768A]">Rate shown at review</span>}
            </div>
          </div>
          <div className="mt-4 rounded-xl bg-white/75 p-3">
            <p className="text-[9px] font-extrabold uppercase tracking-[0.13em] text-[#537685]">Best for</p>
            <p className="mt-1 text-xs leading-5 text-[#52677C]">{bestFor}</p>
          </div>
          <div className="mt-4 flex items-center justify-between">
            <span className="text-xs font-bold text-[#60768A]">Quantity</span>
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => setQuantity(service.id, (quantities[service.id] || 0) - 1)} aria-label={`Reduce ${service.name}`} className="grid h-8 w-8 place-items-center rounded-lg border border-[#CDE3E7] text-[#31596F]"><Minus className="h-3.5 w-3.5"/></button>
              <output className="min-w-5 text-center text-sm font-extrabold text-[#102B46]">{quantities[service.id] || 0}</output>
              <button type="button" onClick={() => setQuantity(service.id, (quantities[service.id] || 0) + 1)} aria-label={`Add ${service.name}`} className="grid h-8 w-8 place-items-center rounded-lg bg-[#1D67E8] text-white"><Plus className="h-3.5 w-3.5"/></button>
            </div>
          </div>
        </article>;
      })}
    </div>
  </div>;
}

function AddressStep({ addresses, addressId, setAddressId }: { addresses: Address[]; addressId: string; setAddressId: (id: string) => void }) { const selected = addresses.find((address) => address.id === addressId); const mapQuery = selected ? encodeURIComponent(`${selected.address_line}${selected.apartment ? `, ${selected.apartment}` : ""}, ${selected.city}, ${selected.state} ${selected.postal_code}`) : ""; return <div><p className="eyebrow">Step 02</p><h2 className="mt-3 font-display text-4xl tracking-[-0.06em] text-[#102B46]">Where should we come?</h2>{addresses.length ? <><div className="mt-7 grid gap-3">{addresses.map((address) => <button type="button" key={address.id} onClick={() => setAddressId(address.id)} className={`rounded-[1rem_1rem_2rem_1rem] border p-4 text-left ${addressId===address.id ? "border-[#1D67E8] bg-[#EAF5F8]" : "border-[#D9E9EC] bg-[#FBFEFE]"}`}><span className="flex items-center gap-2 text-sm font-extrabold text-[#102B46]"><MapPin className="h-4 w-4 text-[#1D67E8]"/>{address.label}{address.is_default && <small className="rounded-full bg-white px-2 py-0.5 text-[9px] tracking-wider text-[#1D67E8]">DEFAULT</small>}</span><span className="mt-2 block text-xs leading-5 text-[#60768A]">{address.address_line}{address.apartment ? `, ${address.apartment}` : ""}<br/>{address.city}, {address.state} {address.postal_code}</span></button>)}</div>{selected && <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#D9E9EC] bg-[#F7FBFB] p-4"><div><p className="text-sm font-bold text-[#203B50]">Address-aware map assistance</p><p className="mt-1 text-xs leading-5 text-[#607786]">Open only your selected pickup address in Maps to confirm the location before scheduling.</p></div><a href={`https://www.google.com/maps/search/?api=1&query=${mapQuery}`} target="_blank" rel="noreferrer" className="button-secondary text-sm">Open map <MapPin className="h-4 w-4"/></a></div>}</> : <div className="mt-6 rounded-2xl border border-dashed border-[#BFD7DB] p-6 text-sm leading-6 text-[#60768A]">Save a pickup address first, then return to schedule a collection. <a href="/account" className="font-bold text-[#1D67E8]">Manage addresses</a></div>}</div>; }

function ScheduleStep({ slots, pickupSlotId, setPickupSlotId, deliverySlotId, setDeliverySlotId }: { slots: { pickupSlots: Slot[]; deliverySlots: Slot[]; area: { name: string } } | null; pickupSlotId: string; setPickupSlotId: (id: string) => void; deliverySlotId: string; setDeliverySlotId: (id: string) => void }) { return <div><p className="eyebrow">Step 03</p><h2 className="mt-3 font-display text-4xl tracking-[-0.06em] text-[#102B46]">When works for you?</h2><p className="mt-3 text-sm text-[#60768A]">Available windows are reserved for your service area: {slots?.area.name || "checking area"}.</p><div className="mt-7 grid gap-6 sm:grid-cols-2"><SlotSelect label="Pickup window" slots={slots?.pickupSlots || []} value={pickupSlotId} onChange={setPickupSlotId}/><SlotSelect label="Delivery window" slots={slots?.deliverySlots || []} value={deliverySlotId} onChange={setDeliverySlotId}/></div></div>; }

function SlotSelect({ label, slots, value, onChange }: { label: string; slots: Slot[]; value: string; onChange: (id: string) => void }) { return <label className="block text-sm font-extrabold text-[#38536C]">{label}<span className="relative mt-2 block"><Clock3 className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#1D67E8]"/><select value={value} onChange={(event) => onChange(event.target.value)} className="h-12 w-full rounded-xl border border-[#CDE3E7] bg-[#FBFEFE] pl-10 pr-3 text-sm outline-none focus:border-[#1D67E8]"><option value="">Select a window</option>{slots.map((slot) => <option key={slot.id} value={slot.id}>{dateTime.format(new Date(slot.starts_at))} — {dateTime.format(new Date(slot.ends_at)).split(", ").at(-1)}</option>)}</select></span>{!slots.length && <span className="mt-2 block text-xs font-normal text-[#60768A]">No open windows are published for this area yet.</span>}</label>; }

function ReviewStep({ quote, instructions, setInstructions, address, pickup, delivery, onEditStep }: {
  quote: Quote | null;
  instructions: string;
  setInstructions: (value: string) => void;
  address: Address | undefined;
  pickup: Slot | undefined;
  delivery: Slot | undefined;
  onEditStep: (step: number) => void;
}) {
  const addressLines = address
    ? [address.address_line, address.apartment, address.landmark, `${address.city}, ${address.state} ${address.postal_code}`].filter(Boolean)
    : [];
  const formatWindow = (slot: Slot | undefined) => slot
    ? `${dateTime.format(new Date(slot.starts_at))} – ${dateTime.format(new Date(slot.ends_at))}`
    : "Not selected";
  const editButton = (stepNumber: number) => <button type="button" onClick={() => onEditStep(stepNumber)} className="rounded-lg px-3 py-1.5 text-xs font-extrabold text-[#1D67E8] transition hover:bg-[#EAF5F8]">Edit</button>;

  return <div>
    <p className="eyebrow">Step 04</p>
    <h2 className="mt-3 font-display text-4xl tracking-[-0.06em] text-[#102B46]">Review before confirming.</h2>
    <p className="mt-3 text-sm leading-6 text-[#60768A]">Check the care, handoff details, and live estimate. Use Edit to adjust any section without rebuilding your order.</p>
    <div className="mt-6 space-y-3">
      <section className="rounded-2xl border border-[#D9E9EC] bg-white p-4">
        <div className="flex items-center justify-between gap-3"><h3 className="text-sm font-extrabold text-[#102B46]">Services and quantities</h3>{editButton(1)}</div>
        {quote?.items.length ? <div className="mt-3 space-y-2">{quote.items.map((item) => <div key={item.serviceId} className="flex items-start justify-between gap-4 text-sm text-[#38536C]"><span>{item.serviceName} × {item.quantity} {item.unit}</span><strong className="shrink-0 text-[#102B46]">{money.format(item.lineTotal)}</strong></div>)}</div> : <p className="mt-2 text-sm text-[#60768A]">No services in the quote yet.</p>}
      </section>
      <section className="rounded-2xl border border-[#D9E9EC] bg-white p-4">
        <div className="flex items-center justify-between gap-3"><h3 className="text-sm font-extrabold text-[#102B46]">Pickup address and contact</h3>{editButton(2)}</div>
        {address ? <div className="mt-3 text-sm leading-6 text-[#38536C]"><p className="font-bold text-[#102B46]">{address.full_name}</p><p>{address.phone}</p><p className="mt-1">{addressLines.join(", ")}</p></div> : <p className="mt-2 text-sm text-[#60768A]">No address selected.</p>}
      </section>
      <section className="rounded-2xl border border-[#D9E9EC] bg-white p-4">
        <div className="flex items-center justify-between gap-3"><h3 className="text-sm font-extrabold text-[#102B46]">Pickup window</h3>{editButton(3)}</div>
        <p className="mt-2 text-sm leading-6 text-[#38536C]">{formatWindow(pickup)}</p>
      </section>
      <section className="rounded-2xl border border-[#D9E9EC] bg-white p-4">
        <div className="flex items-center justify-between gap-3"><h3 className="text-sm font-extrabold text-[#102B46]">Delivery window</h3>{editButton(3)}</div>
        <p className="mt-2 text-sm leading-6 text-[#38536C]">{formatWindow(delivery)}</p>
      </section>
      <section className="rounded-2xl bg-[#F4FAFA] p-5">
        <p className="text-xs font-extrabold tracking-[0.14em] text-[#60768A]">SERVER-CALCULATED ESTIMATE</p>
        {quote ? <div className="mt-4 space-y-3">
          <div className="space-y-2">{quote.items.map((item) => <div key={item.serviceId} className="flex justify-between gap-4 text-sm text-[#38536C]"><span>{item.serviceName} × {item.quantity} {item.unit}</span><strong>{money.format(item.lineTotal)}</strong></div>)}</div>
          <div className="border-t border-[#D9E9EC] pt-3 text-sm text-[#60768A]">
            <div className="flex justify-between"><span>Service subtotal</span><span>{money.format(quote.subtotal)}</span></div>
            <div className="mt-2 flex justify-between"><span>Area delivery fee</span><span>{money.format(quote.deliveryFee)}</span></div>
            <div className="mt-3 flex justify-between text-base font-extrabold text-[#102B46]"><span>Total before payment</span><span>{money.format(quote.totalAmount)}</span></div>
          </div>
        </div> : <p className="mt-3 text-sm text-[#60768A]">Return to scheduling to calculate the live price.</p>}
      </section>
      <section className="rounded-2xl border border-dashed border-[#BFD7DB] bg-[#F7FBFB] p-4">
        <p className="text-[10px] font-extrabold tracking-[0.15em] text-[#537685]">PAYMENT STATUS</p>
        <p className="mt-1 text-sm font-bold text-[#31596F]">Pending · Online checkout is not enabled</p>
        <p className="mt-1 text-xs leading-5 text-[#607786]">Confirming this pickup does not attempt payment and cannot mark the order paid. Payment status remains separate from care status.</p>
      </section>
    </div>
    <label className="mt-6 block text-sm font-extrabold text-[#38536C]">Care notes <span className="font-normal text-[#60768A]">(optional)</span><textarea value={instructions} onChange={(event) => setInstructions(event.target.value)} maxLength={600} placeholder="Delicate fabric, garment sensitivities, gate instructions, or anything helpful for the handoff." className="mt-2 min-h-28 w-full rounded-xl border border-[#CDE3E7] bg-[#FBFEFE] px-3.5 py-3 text-sm outline-none focus:border-[#1D67E8]"/></label>
    <p className="mt-4 flex gap-2 text-xs leading-5 text-[#60768A]"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#1D67E8]"/>Final totals are recalculated and stored with immutable line-item snapshots when you confirm. If you need to cancel later, cancellation is available only while the order remains pending.</p>
  </div>;
}

function BookingAside({ step, items, catalog, address, pickup, delivery, quote }: { step: number; items: Array<{ serviceId: string; quantity: number }>; catalog: Catalog | null; address?: Address; pickup?: Slot; delivery?: Slot; quote: Quote | null }) { const selectedServices = items.map((item) => ({ name: catalog?.services.find((service) => service.id === item.serviceId)?.name || "Selected service", quantity: item.quantity })); return <aside className="rounded-[1.7rem_1.7rem_4rem_1.7rem] bg-[#102B46] p-7 text-white"><p className="eyebrow text-[#8FC1FF]">Pickup summary</p><h2 className="mt-4 font-display text-3xl tracking-[-0.06em]">Your care, at a glance.</h2><div className="mt-8 grid gap-4">{[[Shirt,"Care",selectedServices.length ? selectedServices.map((service) => `${service.name} × ${service.quantity}`).join(", ") : "Not selected"],[MapPin,"Address",address ? `${address.label} · ${address.city}` : "To be added"],[CalendarDays,"Pickup",pickup ? dateTime.format(new Date(pickup.starts_at)) : "Not selected"],[Clock3,"Delivery",delivery ? dateTime.format(new Date(delivery.starts_at)) : "Not selected"]].map(([Icon,label,value]) => { const ItemIcon = Icon as typeof Shirt; return <div key={String(label)} className="flex gap-3 border-t border-white/12 pt-4"><ItemIcon className="mt-0.5 h-4 w-4 shrink-0 text-[#8FC1FF]"/><div><p className="text-[10px] font-bold uppercase tracking-[0.13em] text-white/45">{String(label)}</p><p className="mt-1 text-sm font-semibold text-white/84">{String(value)}</p></div></div>; })}{quote && <div className="border-t border-white/12 pt-4"><p className="text-[10px] font-bold uppercase tracking-[0.13em] text-white/45">Server total</p><p className="mt-1 text-xl font-extrabold text-[#9DDBFF]">{money.format(quote.totalAmount)}</p></div>}</div>{step === 4 && <p className="mt-8 text-xs leading-5 text-white/55">A payment request is not created in this phase. Your reservation is stored with a pending payment boundary.</p>}</aside>; }

function SignInPrompt() {
  const steps = [
    { number: "01", title: "Choose care" },
    { number: "02", title: "Add address" },
    { number: "03", title: "Pick windows" },
    { number: "04", title: "Review order" },
  ];
  return <div className="flex min-h-[430px] flex-col justify-center">
    <p className="eyebrow">Customer access</p>
    <h2 className="mt-3 font-display text-4xl tracking-[-0.06em] text-[#102B46]">Your pickup, step by step.</h2>
    <p className="mt-4 max-w-md text-sm leading-6 text-[#60768A]">After sign-in, choose services, address, pickup and delivery windows. Your saved address, live windows, and order history remain private to your account.</p>
    <div className="mt-6 grid grid-cols-2 gap-3">
      {steps.map((item) => <div key={item.number} className="rounded-xl border border-[#D9E9EC] bg-[#FBFEFE] p-3"><span className="text-[10px] font-extrabold tracking-[0.14em] text-[#1D67E8]">{item.number}</span><p className="mt-1 text-xs font-extrabold text-[#31596F]">{item.title}</p></div>)}
    </div>
    <div role="note" className="mt-5 max-w-md rounded-[1rem_1rem_1.75rem_1rem] border border-[#CDE3E7] bg-[#F7FBFB] p-4 text-[#31596F]">
      <div className="flex items-center gap-2 text-[10px] font-extrabold tracking-[0.15em] text-[#537685]"><ShieldCheck className="h-4 w-4 text-[#1D67E8]" /> CLEAR BEFORE YOU CONFIRM</div>
      <p className="mt-2 text-sm font-bold leading-6">Availability is checked against live service rules before a window can be reserved.</p>
      <p className="mt-1 text-xs leading-5 text-[#60768A]">Your estimate is calculated on the server during review. Online payment is not active yet, so confirming a pickup will not charge you.</p>
    </div>
    <div className="mt-7 flex flex-wrap gap-3"><a href="/auth/login?next=/book" className="button-primary">Sign in <ArrowRight className="h-4 w-4"/></a><a href="/auth/sign-up?next=/book" className="button-secondary">Create an account</a></div>
  </div>;
}
