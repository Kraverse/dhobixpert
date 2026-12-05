import { NextResponse } from "next/server";
import { createAdminClient } from "../../../lib/supabase/admin";
import { requireOrderUser } from "../../../lib/orders/server";
import { bookingInputSchema } from "../../../lib/orders/validation";
import { customerOrderPaymentSchema } from "../../../lib/admin/validation";
import { z } from "zod";

export async function GET() {
  const { user, supabase } = await requireOrderUser();
  if (!user || !supabase) return NextResponse.json({ error: "Sign in to view your orders." }, { status: 401 });
  const { data: orders, error } = await supabase.from("orders").select("id, order_reference, status, payment_status, subtotal, delivery_fee, total_amount, created_at, pickup_slot_id, delivery_slot_id").order("created_at", { ascending: false });
  if (error) return NextResponse.json({ error: "We could not load your order history." }, { status: 500 });
  const ids = orders.map((order) => order.id);
  const { data: items } = ids.length ? await supabase.from("order_items").select("order_id, service_name_snapshot, quantity, unit_snapshot, line_total").in("order_id", ids) : { data: [] };
  const { data: slots } = ids.length ? await createAdminClient().from("time_slots").select("id, kind, starts_at, ends_at").in("id", [...new Set(orders.flatMap((order) => [order.pickup_slot_id, order.delivery_slot_id]))]) : { data: [] };
  return NextResponse.json({ orders: orders.map((order) => ({ ...order, items: items?.filter((item) => item.order_id === order.id) || [], pickupSlot: slots?.find((slot) => slot.id === order.pickup_slot_id) || null, deliverySlot: slots?.find((slot) => slot.id === order.delivery_slot_id) || null })) });
}

export async function POST(request: Request) {
  const { user } = await requireOrderUser();
  if (!user) return NextResponse.json({ error: "Sign in to create an order." }, { status: 401 });
  const parsed = z.object({ ...bookingInputSchema.shape, ...customerOrderPaymentSchema.shape }).safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Your booking details are invalid." }, { status: 400 });
  if (parsed.data.paymentMethod !== "cod") return NextResponse.json({ error: "Online and UPI payments are not active yet. Choose Cash on Delivery." }, { status: 422 });
  try {
    const admin = createAdminClient();
    const { data, error } = await admin.rpc("create_order_from_quote", { p_user_id: user.id, p_address_id: parsed.data.addressId, p_pickup_slot_id: parsed.data.pickupSlotId, p_delivery_slot_id: parsed.data.deliverySlotId, p_items: parsed.data.items.map((item) => ({ service_id: item.serviceId, quantity: item.quantity })), p_special_instructions: parsed.data.specialInstructions, p_payment_method: parsed.data.paymentMethod });
    if (error || !data?.[0]) return NextResponse.json({ error: error?.message || "We could not create your order." }, { status: 422 });
    return NextResponse.json({ order: data[0] }, { status: 201 });
  } catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "We could not create your order." }, { status: 500 }); }
}
