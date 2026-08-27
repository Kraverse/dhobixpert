import "server-only";
import { createAdminClient } from "../supabase/admin";
import { createClient } from "../supabase/server";
import type { BookingInput } from "./validation";

export type OrderQuote = { subtotal: number; deliveryFee: number; totalAmount: number; areaName: string; items: Array<{ serviceId: string; serviceName: string; quantity: number; unit: string; unitPrice: number; lineTotal: number }> };

export async function requireOrderUser() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { user: null, supabase: null };
  return { user, supabase };
}

export async function findActiveServiceArea(input: { postalCode: string }) {
  const admin = createAdminClient();
  let query = admin.from("service_areas").select("id, name, delivery_fee, minimum_order, postal_codes").eq("active", true);
  const { data: areas, error } = await query;
  if (error) throw new Error("We could not check current service availability.");
  return areas?.find((candidate) => candidate.postal_codes.includes(input.postalCode)) || null;
}

export async function calculateOrderQuote(userId: string, input: Pick<BookingInput, "addressId" | "pickupSlotId" | "deliverySlotId" | "items">): Promise<OrderQuote> {
  const admin = createAdminClient();
  const { data: address, error: addressError } = await admin.from("addresses").select("id, city, state, postal_code").eq("id", input.addressId).eq("user_id", userId).maybeSingle();
  if (addressError || !address) throw new Error("Choose one of your saved pickup addresses.");
  const area = await findActiveServiceArea({ postalCode: address.postal_code });
  if (!area) throw new Error("This saved address is outside the current service area.");
  const { data: slots, error: slotError } = await admin.from("time_slots").select("id, kind, service_area_id, starts_at, ends_at, active, capacity, booked_count").in("id", [input.pickupSlotId, input.deliverySlotId]);
  const pickup = slots?.find((slot) => slot.id === input.pickupSlotId && slot.kind === "pickup");
  const delivery = slots?.find((slot) => slot.id === input.deliverySlotId && slot.kind === "delivery");
  const now = Date.now();
  const validSlot = (slot: typeof pickup) => slot && slot.active && slot.service_area_id === area.id && slot.booked_count < slot.capacity && new Date(slot.starts_at).getTime() > now;
  if (slotError || !validSlot(pickup) || !validSlot(delivery) || new Date(delivery!.starts_at).getTime() <= new Date(pickup!.ends_at).getTime()) throw new Error("Choose currently available pickup and delivery windows.");
  const serviceIds = [...new Set(input.items.map((item) => item.serviceId))];
  const { data: services, error: servicesError } = await admin.from("services").select("id, name, pricing_type").in("id", serviceIds).eq("is_active", true);
  if (servicesError || services?.length !== serviceIds.length) throw new Error("One or more selected services are unavailable.");
  const { data: prices, error: priceError } = await admin.from("service_prices").select("service_id, price, unit, active_from, active_until").in("service_id", serviceIds).eq("is_active", true).lte("active_from", new Date().toISOString()).or(`active_until.is.null,active_until.gte.${new Date().toISOString()}`);
  if (priceError) throw new Error("We could not calculate a current price.");
  const quoteItems = input.items.map((item) => {
    const service = services.find((candidate) => candidate.id === item.serviceId);
    const price = prices?.sort((a, b) => new Date(b.active_from).getTime() - new Date(a.active_from).getTime()).find((candidate) => candidate.service_id === item.serviceId);
    if (!service || !price) throw new Error("One or more selected services have no active price.");
    const quantity = Number(item.quantity);
    const unitPrice = Number(price.price);
    return { serviceId: service.id, serviceName: service.name, quantity, unit: price.unit, unitPrice, lineTotal: Math.round(quantity * unitPrice * 100) / 100 };
  });
  const subtotal = Math.round(quoteItems.reduce((sum, item) => sum + item.lineTotal, 0) * 100) / 100;
  if (subtotal < Number(area.minimum_order)) throw new Error(`This area requires a minimum service subtotal of ₹${Number(area.minimum_order).toFixed(2)}.`);
  const deliveryFee = Number(area.delivery_fee);
  return { subtotal, deliveryFee, totalAmount: subtotal + deliveryFee, areaName: area.name, items: quoteItems };
}

export function presentationStatus(status: string) {
  return status.replaceAll("_", " ").replace(/\b\w/g, (character) => character.toUpperCase());
}
