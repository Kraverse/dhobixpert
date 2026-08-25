import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApiUser } from "../../../../../lib/engagement/server";
import { adminOrderStatusSchema } from "../../../../../lib/engagement/validation";

const orderIdSchema = z.string().uuid();

export async function GET(_request: Request, context: { params: Promise<{ orderId: string }> }) {
  const adminContext = await requireAdminApiUser();
  if ("response" in adminContext) return adminContext.response;
  const parsedId = orderIdSchema.safeParse((await context.params).orderId);
  if (!parsedId.success) return NextResponse.json({ error: "Choose a valid booking." }, { status: 400 });

  const { data: order, error: orderError } = await adminContext.admin
    .from("orders")
    .select("id, order_reference, status, payment_status, subtotal, delivery_fee, total_amount, created_at, special_instructions, pickup_address_snapshot, pickup_slot_id, delivery_slot_id")
    .eq("id", parsedId.data)
    .maybeSingle();
  if (orderError) return NextResponse.json({ error: "We could not load this booking." }, { status: 500 });
  if (!order) return NextResponse.json({ error: "Booking not found." }, { status: 404 });

  const [{ data: items, error: itemsError }, { data: slots, error: slotsError }, { data: history, error: historyError }] = await Promise.all([
    adminContext.admin.from("order_items").select("service_name_snapshot, pricing_type_snapshot, unit_snapshot, quantity, unit_price_snapshot, line_total").eq("order_id", order.id),
    adminContext.admin.from("time_slots").select("id, kind, starts_at, ends_at, capacity, booked_count").in("id", [order.pickup_slot_id, order.delivery_slot_id].filter(Boolean)),
    adminContext.admin.from("order_status_history").select("previous_status, next_status, note, created_at").eq("order_id", order.id).order("created_at"),
  ]);
  if (itemsError || slotsError || historyError) return NextResponse.json({ error: "We could not prepare booking operations details." }, { status: 500 });

  return NextResponse.json({
    order: {
      ...order,
      items: items || [],
      pickupSlot: (slots || []).find((slot) => slot.id === order.pickup_slot_id) || null,
      deliverySlot: (slots || []).find((slot) => slot.id === order.delivery_slot_id) || null,
      history: history || [],
    },
  }, { headers: { "Cache-Control": "private, no-store" } });
}

export async function PATCH(request: Request, context: { params: Promise<{ orderId: string }> }) {
  const adminContext = await requireAdminApiUser();
  if ("response" in adminContext) return adminContext.response;
  const parsedId = orderIdSchema.safeParse((await context.params).orderId);
  if (!parsedId.success) return NextResponse.json({ error: "Choose a valid booking." }, { status: 400 });
  const parsed = adminOrderStatusSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message || "Choose a valid next order status." }, { status: 400 });

  const { data: order, error } = await adminContext.admin.rpc("transition_order_status", {
    p_order_id: parsedId.data,
    p_next_status: parsed.data.nextStatus,
    p_actor_id: adminContext.user.id,
    p_note: parsed.data.note,
  });
  if (error) return NextResponse.json({ error: error.message === "Invalid order status transition" ? "That status cannot follow the current booking state." : "We could not update this booking status." }, { status: 400 });
  return NextResponse.json({ order: { id: order.id, status: order.status } });
}
