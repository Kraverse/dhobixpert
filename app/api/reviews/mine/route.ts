import { NextResponse } from "next/server";
import { requireApiUser } from "../../../../lib/account/server";

export async function GET() {
  const context = await requireApiUser();
  if ("response" in context) return context.response;
  const [reviewsResult, deliveredOrdersResult] = await Promise.all([
    context.supabase.from("reviews").select("id, order_id, rating, title, body, status, moderation_note, created_at").eq("user_id", context.user.id).order("created_at", { ascending: false }),
    context.supabase.from("orders").select("id, order_reference, created_at").eq("user_id", context.user.id).eq("status", "delivered").order("created_at", { ascending: false }),
  ]);
  if (reviewsResult.error || deliveredOrdersResult.error) return NextResponse.json({ error: "We could not load your review history." }, { status: 500 });
  const reviewedOrderIds = new Set((reviewsResult.data || []).map((review) => review.order_id));
  return NextResponse.json({ reviews: reviewsResult.data || [], eligibleOrders: (deliveredOrdersResult.data || []).filter((order) => !reviewedOrderIds.has(order.id)) });
}
