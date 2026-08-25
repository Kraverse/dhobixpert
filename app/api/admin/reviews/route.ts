import { NextResponse } from "next/server";
import { requireAdminApiUser } from "../../../../lib/engagement/server";

export async function GET() {
  const context = await requireAdminApiUser();
  if ("response" in context) return context.response;
  const { data: reviews, error } = await context.admin.from("reviews").select("id, order_id, rating, title, body, status, moderation_note, created_at").order("created_at", { ascending: false }).limit(60);
  if (error) return NextResponse.json({ error: "We could not load review moderation." }, { status: 500 });
  const orderIds = [...new Set((reviews || []).map((review) => review.order_id))];
  const { data: orders } = orderIds.length ? await context.admin.from("orders").select("id, order_reference").in("id", orderIds) : { data: [] as Array<{ id: string; order_reference: string }> };
  const orderReferences = new Map((orders || []).map((order) => [order.id, order.order_reference]));
  return NextResponse.json({ reviews: (reviews || []).map((review) => ({ ...review, orderReference: orderReferences.get(review.order_id) || "Private order" })) });
}
