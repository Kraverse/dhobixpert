import { NextResponse } from "next/server";
import { createAdminClient } from "../../../../lib/supabase/admin";
import { requireOrderUser } from "../../../../lib/orders/server";
import { orderReferenceSchema } from "../../../../lib/orders/validation";

export async function GET(_request: Request, { params }: { params: Promise<{ reference: string }> }) {
  const { user, supabase } = await requireOrderUser();
  if (!user || !supabase) return NextResponse.json({ error: "Sign in to track an order." }, { status: 401 });
  const { reference } = await params;
  if (!orderReferenceSchema.safeParse(reference).success) return NextResponse.json({ error: "Enter a valid order reference." }, { status: 400 });
  const { data: order, error } = await supabase.from("orders").select("id, order_reference, status, payment_status, subtotal, delivery_fee, total_amount, created_at, pickup_address_snapshot, special_instructions, pickup_slot_id, delivery_slot_id").eq("order_reference", reference).maybeSingle();
  if (error) return NextResponse.json({ error: "We could not load this order." }, { status: 500 });
  if (!order) return NextResponse.json({ error: "Order not found in your account." }, { status: 404 });
  const [{ data: items }, { data: history }, { data: slots }] = await Promise.all([
    supabase.from("order_items").select("service_name_snapshot, pricing_type_snapshot, unit_snapshot, quantity, unit_price_snapshot, line_total").eq("order_id", order.id),
    supabase.from("order_status_history").select("previous_status, next_status, note, created_at").eq("order_id", order.id).order("created_at"),
    createAdminClient().from("time_slots").select("id, kind, starts_at, ends_at").in("id", [order.pickup_slot_id, order.delivery_slot_id]),
  ]);
  return NextResponse.json({ order, items: items || [], history: history || [], pickupSlot: slots?.find((slot) => slot.id === order.pickup_slot_id) || null, deliverySlot: slots?.find((slot) => slot.id === order.delivery_slot_id) || null });
}
