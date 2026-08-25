import { NextResponse } from "next/server";
import { requireAdminApiUser } from "../../../../lib/engagement/server";

export async function GET() {
  const context = await requireAdminApiUser();
  if ("response" in context) return context.response;

  const { data: orders, error: ordersError } = await context.admin
    .from("orders")
    .select("id, order_reference, status, payment_status, total_amount, created_at, pickup_slot_id")
    .order("created_at", { ascending: false })
    .limit(50);

  if (ordersError) {
    return NextResponse.json({ error: "We could not load recent bookings." }, { status: 500 });
  }

  const recentOrders = orders || [];
  const orderIds = recentOrders.map((order) => order.id);
  const pickupSlotIds = [...new Set(recentOrders.map((order) => order.pickup_slot_id).filter(Boolean))];

  const [{ data: items, error: itemsError }, { data: pickupSlots, error: slotsError }] = await Promise.all([
    orderIds.length
      ? context.admin.from("order_items").select("order_id, service_name_snapshot, quantity, unit_snapshot").in("order_id", orderIds)
      : Promise.resolve({ data: [], error: null }),
    pickupSlotIds.length
      ? context.admin.from("time_slots").select("id, starts_at, ends_at").in("id", pickupSlotIds)
      : Promise.resolve({ data: [], error: null }),
  ]);

  if (itemsError || slotsError) {
    return NextResponse.json({ error: "We could not prepare recent booking details." }, { status: 500 });
  }

  return NextResponse.json({
    bookings: recentOrders.map((order) => ({
      ...order,
      items: (items || []).filter((item) => item.order_id === order.id),
      pickupSlot: (pickupSlots || []).find((slot) => slot.id === order.pickup_slot_id) || null,
    })),
  });
}
