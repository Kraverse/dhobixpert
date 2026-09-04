"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { CheckCircle2, MapPin, PackageCheck, Pencil, Plus, Save, Sparkles, Trash2, UserRound } from "lucide-react";
import Link from "next/link";

type Profile = { full_name: string | null; phone: string | null; role: string; created_at: string };
type Address = { id: string; label: string; full_name: string; phone: string; address_line: string; apartment: string | null; landmark: string | null; city: string; state: string; postal_code: string; is_default: boolean };
type Catalog = { categories: Array<{ id: string; name: string; description: string | null }>; services: Array<{ id: string; category_id: string; name: string; description: string | null; pricing_type: string }>; prices: Array<{ service_id: string; price: number; unit: string }> };
type AddressForm = { label: string; fullName: string; phone: string; addressLine: string; apartment: string; landmark: string; city: string; state: string; postalCode: string; isDefault: boolean };
type OrderSummary = { id: string; order_reference: string; status: string; payment_status: string; total_amount: number; created_at: string; items: Array<{ service_name_snapshot: string; quantity: number; unit_snapshot: string }> };

const emptyAddress: AddressForm = { label: "Home", fullName: "", phone: "", addressLine: "", apartment: "", landmark: "", city: "", state: "", postalCode: "", isDefault: false };
const money = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", minimumFractionDigits: 2 });
const orderDate = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" });
const statusLabel = (value: string) => value.replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());

export function AccountManager({ email }: { email: string | null }) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [catalog, setCatalog] = useState<Catalog | null>(null);
  const [orders, setOrders] = useState<OrderSummary[]>([]);
  const [profileDraft, setProfileDraft] = useState({ fullName: "", phone: "" });
  const [addressDraft, setAddressDraft] = useState<AddressForm>(emptyAddress);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function loadAccount() {
    setLoading(true);
    const [profileResponse, addressResponse, catalogResponse, orderResponse] = await Promise.all([fetch("/api/account/profile"), fetch("/api/account/addresses"), fetch("/api/catalog"), fetch("/api/orders")]);
    const profilePayload = await profileResponse.json();
    const addressPayload = await addressResponse.json();
    const catalogPayload = await catalogResponse.json();
    const orderPayload = await orderResponse.json();
    if (!profileResponse.ok || !addressResponse.ok || !catalogResponse.ok || !orderResponse.ok) {
      setError(profilePayload.error || addressPayload.error || catalogPayload.error || orderPayload.error || "We could not load your account details.");
      setLoading(false);
      return;
    }
    setProfile(profilePayload.profile);
    setProfileDraft({ fullName: profilePayload.profile.full_name || "", phone: profilePayload.profile.phone || "" });
    setAddresses(addressPayload.addresses || []);
    setCatalog(catalogPayload);
    setOrders(orderPayload.orders || []);
    setLoading(false);
  }

  useEffect(() => {
    const timer = window.setTimeout(() => { void loadAccount(); }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const groupedCatalog = useMemo(() => (catalog?.categories || []).map((category) => ({ ...category, services: (catalog?.services || []).filter((service) => service.category_id === category.id) })), [catalog]);

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await send("/api/account/profile", "PATCH", profileDraft, "Your profile details are saved.", async () => { await loadAccount(); });
  }

  async function saveAddress(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const url = editingId ? `/api/account/addresses/${editingId}` : "/api/account/addresses";
    await send(url, editingId ? "PATCH" : "POST", addressDraft, editingId ? "Your address has been updated." : "Your address has been saved.", async () => {
      setAddressDraft(emptyAddress); setEditingId(null); await loadAccount();
    });
  }

  async function removeAddress(id: string) {
    if (!window.confirm("Remove this saved address?")) return;
    await send(`/api/account/addresses/${id}`, "DELETE", undefined, "Address removed.", async () => { await loadAccount(); });
  }

  async function send(url: string, method: "POST" | "PATCH" | "DELETE", body: unknown, successMessage: string, onSuccess: () => Promise<void>) {
    setSaving(true); setError(null); setNotice(null);
    try {
      const response = await fetch(url, { method, headers: body ? { "Content-Type": "application/json" } : undefined, body: body ? JSON.stringify(body) : undefined });
      const payload = response.status === 204 ? {} : await response.json();
      if (!response.ok) throw new Error(payload.error || "We could not save that change.");
      await onSuccess(); setNotice(successMessage);
    } catch (caught) { setError(caught instanceof Error ? caught.message : "We could not save that change."); }
    finally { setSaving(false); }
  }

  function beginEdit(address: Address) {
    setEditingId(address.id);
    setAddressDraft({ label: address.label, fullName: address.full_name, phone: address.phone, addressLine: address.address_line, apartment: address.apartment || "", landmark: address.landmark || "", city: address.city, state: address.state, postalCode: address.postal_code, isDefault: address.is_default });
    setNotice(null); setError(null);
    document.getElementById("address-form")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  if (loading) return <div className="space-y-5" aria-busy="true"><div className="h-40 animate-pulse rounded-2xl bg-[#EEF6F7]" /><div className="h-56 animate-pulse rounded-2xl bg-[#EEF6F7]" /></div>;

  return <div className="space-y-10">
    <div className="flex flex-wrap items-center gap-3 rounded-2xl bg-[#EAF8FA] px-5 py-4 text-sm text-[#215269]"><CheckCircle2 className="h-5 w-5 text-[#1667D9]" /><span>Signed in as <strong>{email}</strong>. Your private profile and addresses are protected by account-level access rules.</span></div>
    {(notice || error) && <p role={error ? "alert" : "status"} className={`rounded-xl px-4 py-3 text-sm ${error ? "border border-red-200 bg-red-50 text-red-700" : "border border-cyan-100 bg-cyan-50 text-[#215269]"}`}>{error || notice}</p>}

    <section id="profile" className="scroll-mt-28 grid gap-7 lg:grid-cols-[1fr_1.1fr]">
      <div className="rounded-2xl border border-[#D7E7E9] p-5 sm:p-6"><div className="mb-6 flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-[#EAF8FA] text-[#1667D9]"><UserRound className="h-5 w-5" /></span><div><h2 className="font-serif text-3xl tracking-[-0.045em]">Profile details</h2><p className="mt-1 text-sm text-[#607786]">The essentials we use to make every pickup feel familiar.</p></div></div><form onSubmit={saveProfile} className="space-y-4"><Field label="Full name" value={profileDraft.fullName} onChange={(fullName) => setProfileDraft((value) => ({ ...value, fullName }))} required /><Field label="Phone" value={profileDraft.phone} onChange={(phone) => setProfileDraft((value) => ({ ...value, phone }))} inputMode="tel" /><button disabled={saving} className="inline-flex items-center gap-2 rounded-xl bg-[#1667D9] px-4 py-3 text-sm font-bold text-white disabled:opacity-70"><Save className="h-4 w-4" /> Save profile</button></form></div>
      <div className="rounded-2xl border border-[#D7E7E9] p-5 sm:p-6"><div className="mb-6 flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-[#102C45] text-[#9CE5F1]"><Sparkles className="h-5 w-5" /></span><div><h2 className="font-serif text-3xl tracking-[-0.045em]">Care catalogue</h2><p className="mt-1 text-sm text-[#607786]">Live service data will appear here as it is approved for booking.</p></div></div>{groupedCatalog.length ? <div className="space-y-3">{groupedCatalog.map((category) => <div key={category.id} className="rounded-xl bg-[#F5FAFA] p-4"><h3 className="font-bold">{category.name}</h3><p className="mt-1 text-sm text-[#607786]">{category.description}</p><ul className="mt-3 space-y-2">{category.services.map((service) => <li key={service.id} className="text-sm text-[#31596F]">{service.name} <span className="text-[#7B909C]">· {service.pricing_type.replace("_", " ")}</span></li>)}</ul></div>)}</div> : <div className="rounded-xl border border-dashed border-[#BFD7DB] bg-[#FBFDFD] p-5 text-sm leading-6 text-[#607786]">No live catalogue entries are available yet. The booking page remains unchanged until active services and prices are approved.</div>}</div>
    </section>

    <section id="orders" className="scroll-mt-28 border-t border-[#E2ECEE] pt-10"><div className="mb-6 flex flex-wrap items-end justify-between gap-3"><div><p className="text-[11px] font-extrabold tracking-[0.18em] text-[#537685]">CARE JOURNAL</p><h2 className="mt-2 font-serif text-4xl tracking-[-0.05em]">Order history</h2></div><Link href="/book" className="inline-flex items-center gap-2 rounded-xl border border-[#BFD7DB] px-4 py-3 text-sm font-bold text-[#31596F] hover:border-[#1667D9] hover:text-[#1667D9]"><Plus className="h-4 w-4" /> Book a pickup</Link></div>{orders.length ? <div className="grid gap-4 md:grid-cols-2">{orders.map((order) => <article key={order.id} className="rounded-2xl border border-[#D7E7E9] p-5"><div className="flex items-start justify-between gap-3"><div><div className="flex items-center gap-2"><PackageCheck className="h-4 w-4 text-[#1667D9]"/><h3 className="font-bold">{order.order_reference}</h3></div><p className="mt-2 text-sm leading-6 text-[#607786]">{order.items.map((item) => `${item.service_name_snapshot} × ${item.quantity} ${item.unit_snapshot}`).join(" · ") || "Care details loading"}</p></div><span className="rounded-full bg-[#EAF8FA] px-2.5 py-1 text-[10px] font-extrabold tracking-wider text-[#1667D9]">{statusLabel(order.status)}</span></div><div className="mt-5 flex items-end justify-between border-t border-[#E2ECEE] pt-4"><p className="text-xs leading-5 text-[#607786]">{orderDate.format(new Date(order.created_at))}<br/><strong className="text-[#31596F]">{money.format(Number(order.total_amount))}</strong> · Payment {statusLabel(order.payment_status)}</p><Link href={`/tracking?ref=${encodeURIComponent(order.order_reference)}`} className="text-sm font-bold text-[#1667D9]">Track order</Link></div></article>)}</div> : <div className="rounded-2xl border border-dashed border-[#BFD7DB] bg-[#FBFDFD] p-6 text-sm leading-6 text-[#607786]">Your confirmed pickups will appear here with their current care state. There are no stored orders in this account yet.</div>}</section>

    <section id="addresses" className="scroll-mt-28 border-t border-[#E2ECEE] pt-10"><div className="mb-6 flex flex-wrap items-end justify-between gap-3"><div><p className="text-[11px] font-extrabold tracking-[0.18em] text-[#537685]">PICKUP LOCATIONS</p><h2 className="mt-2 font-serif text-4xl tracking-[-0.05em]">Saved addresses</h2></div><button type="button" onClick={() => { setEditingId(null); setAddressDraft({ ...emptyAddress, fullName: profile?.full_name || "", phone: profile?.phone || "" }); }} className="inline-flex items-center gap-2 rounded-xl border border-[#BFD7DB] px-4 py-3 text-sm font-bold text-[#31596F] hover:border-[#1667D9] hover:text-[#1667D9]"><Plus className="h-4 w-4" /> Add address</button></div><div className="grid gap-4 md:grid-cols-2">{addresses.map((address) => <article key={address.id} className="rounded-2xl border border-[#D7E7E9] p-5"><div className="flex items-start justify-between gap-3"><div><div className="flex items-center gap-2"><MapPin className="h-4 w-4 text-[#1667D9]" /><h3 className="font-bold">{address.label}</h3>{address.is_default && <span className="rounded-full bg-[#EAF8FA] px-2 py-0.5 text-[10px] font-extrabold tracking-wider text-[#1667D9]">DEFAULT</span>}</div><p className="mt-3 text-sm leading-6 text-[#607786]">{address.full_name}<br />{address.address_line}{address.apartment ? `, ${address.apartment}` : ""}<br />{address.city}, {address.state} {address.postal_code}<br />{address.phone}</p></div><div className="flex gap-2"><button type="button" onClick={() => beginEdit(address)} aria-label={`Edit ${address.label}`} className="rounded-lg p-2 text-[#31596F] hover:bg-[#EAF8FA] hover:text-[#1667D9]"><Pencil className="h-4 w-4" /></button><button type="button" onClick={() => void removeAddress(address.id)} aria-label={`Remove ${address.label}`} className="rounded-lg p-2 text-[#31596F] hover:bg-red-50 hover:text-red-600"><Trash2 className="h-4 w-4" /></button></div></div></article>)}{!addresses.length && <div className="rounded-2xl border border-dashed border-[#BFD7DB] p-6 text-sm leading-6 text-[#607786]">Add a saved pickup address when you are ready. Only you can view or update it.</div>}</div>
      <form id="address-form" onSubmit={saveAddress} className="mt-7 rounded-2xl bg-[#F5FAFA] p-5 sm:p-6"><div className="mb-5 flex items-center justify-between gap-4"><div><h3 className="font-serif text-3xl tracking-[-0.045em]">{editingId ? "Edit address" : "Add an address"}</h3><p className="mt-1 text-sm text-[#607786]">Use a clear location so pickup details remain simple.</p></div>{editingId && <button type="button" onClick={() => { setEditingId(null); setAddressDraft(emptyAddress); }} className="text-sm font-bold text-[#1667D9]">Cancel</button>}</div><div className="grid gap-4 md:grid-cols-2"><Field label="Label" value={addressDraft.label} onChange={(label) => setAddressDraft((value) => ({ ...value, label }))} required /><Field label="Full name" value={addressDraft.fullName} onChange={(fullName) => setAddressDraft((value) => ({ ...value, fullName }))} required /><Field label="Phone" value={addressDraft.phone} onChange={(phone) => setAddressDraft((value) => ({ ...value, phone }))} required inputMode="tel" /><Field label="Apartment / suite" value={addressDraft.apartment} onChange={(apartment) => setAddressDraft((value) => ({ ...value, apartment }))} /><Field label="Address line" value={addressDraft.addressLine} onChange={(addressLine) => setAddressDraft((value) => ({ ...value, addressLine }))} required className="md:col-span-2" /><Field label="Landmark" value={addressDraft.landmark} onChange={(landmark) => setAddressDraft((value) => ({ ...value, landmark }))} /><Field label="City" value={addressDraft.city} onChange={(city) => setAddressDraft((value) => ({ ...value, city }))} required /><Field label="State" value={addressDraft.state} onChange={(state) => setAddressDraft((value) => ({ ...value, state }))} required /><Field label="Postal code" value={addressDraft.postalCode} onChange={(postalCode) => setAddressDraft((value) => ({ ...value, postalCode }))} required /><label className="flex items-center gap-3 text-sm font-bold text-[#31596F]"><input type="checkbox" checked={addressDraft.isDefault} onChange={(event) => setAddressDraft((value) => ({ ...value, isDefault: event.target.checked }))} className="h-4 w-4 accent-[#1667D9]" /> Set as my default pickup address</label></div><button disabled={saving} className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#1667D9] px-4 py-3 text-sm font-bold text-white disabled:opacity-70"><Save className="h-4 w-4" /> {editingId ? "Update address" : "Save address"}</button></form></section>
  </div>;
}

function Field({ label, value, onChange, required, inputMode, className = "" }: { label: string; value: string; onChange: (value: string) => void; required?: boolean; inputMode?: "tel"; className?: string }) { return <label className={`block text-sm font-bold text-[#31596F] ${className}`}><span className="mb-2 block">{label}</span><input value={value} onChange={(event) => onChange(event.target.value)} required={required} inputMode={inputMode} className="h-11 w-full rounded-xl border border-[#C9DCE1] bg-white px-3 text-[#102C45] outline-none focus:border-[#1667D9] focus:ring-4 focus:ring-blue-100" /></label>; }
