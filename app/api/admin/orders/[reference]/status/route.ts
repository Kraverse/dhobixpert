import { NextRequest, NextResponse } from "next/server";
import { requireAdminApiUser } from "../../../../../../lib/engagement/server";
import { adminOrderStatusSchema } from "../../../../../../lib/admin/validation";

export async function PATCH(request: NextRequest, context: { params: Promise<{ reference: string }> }) {
  const auth = await requireAdminApiUser();
  if ("response" in auth) return auth.response;
  const body = await request.json().catch(() => null);
  const parsed = adminOrderStatusSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid status transition request." }, { status: 400 });
  const { reference } = await context.params;
  const order = await auth.admin.from("orders").select("id").eq("order_reference", reference).maybeSingle();
  if (order.error) return NextResponse.json({ error: "Order could not be found." }, { status: 503 });
  if (!order.data) return NextResponse.json({ error: "Order not found." }, { status: 404 });
  const result = await auth.admin.rpc("transition_order_status", { p_order_id: order.data.id, p_next_status: parsed.data.status, p_actor_id: auth.user.id, p_note: parsed.data.note || null });
  if (result.error) return NextResponse.json({ error: result.error.message.includes("Invalid") ? result.error.message : "The order status could not be changed." }, { status: 422 });
  return NextResponse.json({ order: result.data });
}
