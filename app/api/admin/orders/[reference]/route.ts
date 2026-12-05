import { NextRequest, NextResponse } from "next/server";
import { requireAdminApiUser } from "../../../../../lib/engagement/server";

export async function GET(_request: NextRequest, context: { params: Promise<{ reference: string }> }) {
  const auth = await requireAdminApiUser();
  if ("response" in auth) return auth.response;
  const { reference } = await context.params;
  const orderResult = await auth.admin.from("orders").select("id,order_reference,user_id,address_id,service_area_id,pickup_slot_id,delivery_slot_id,pickup_address_snapshot,special_instructions,status,payment_status,payment_method,subtotal,delivery_fee,total_amount,created_at,updated_at").eq("order_reference", reference).maybeSingle();
  if (orderResult.error) return NextResponse.json({ error: "Order detail is temporarily unavailable." }, { status: 503 });
  if (!orderResult.data) return NextResponse.json({ error: "Order not found." }, { status: 404 });
  const order = orderResult.data;
  const [items, history, slots, profile] = await Promise.all([
    auth.admin.from("order_items").select("id,service_id,service_name_snapshot,pricing_type_snapshot,unit_snapshot,quantity,unit_price_snapshot,line_total,created_at").eq("order_id", order.id).order("created_at", { ascending: true }),
    auth.admin.from("order_status_history").select("id,previous_status,next_status,changed_by_profile_id,note,created_at").eq("order_id", order.id).order("created_at", { ascending: true }),
    auth.admin.from("time_slots").select("id,kind,starts_at,ends_at,service_area_id").in("id", [order.pickup_slot_id, order.delivery_slot_id]),
    auth.admin.from("profiles").select("id,full_name,phone,created_at").eq("id", order.user_id).maybeSingle(),
  ]);
  return NextResponse.json({ order, customer: profile.data || null, items: items.data || [], history: history.data || [], slots: slots.data || [], warnings: [items.error, history.error, slots.error, profile.error].filter(Boolean).map((error) => error?.message) });
}
