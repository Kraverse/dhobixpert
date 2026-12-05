import { NextResponse } from "next/server";
import { requireAdminApiUser } from "../../../../lib/engagement/server";

type OrderRow = { id: string; order_reference: string; user_id: string; status: string; payment_status: string; subtotal: number | string; delivery_fee: number | string; total_amount: number | string; created_at: string; updated_at: string };
type ProfileRow = { id: string; full_name: string | null; phone: string | null };

export async function GET() {
  const auth = await requireAdminApiUser();
  if ("response" in auth) return auth.response;
  const { admin } = auth;
  const [ordersResult, slotsResult] = await Promise.all([
    admin.from("orders").select("id,order_reference,user_id,status,payment_status,subtotal,delivery_fee,total_amount,created_at,updated_at").order("created_at", { ascending: false }).limit(200),
    admin.from("time_slots").select("id,kind,starts_at,ends_at,capacity,booked_count,active,service_area_id").eq("active", true).gt("starts_at", new Date().toISOString()).order("starts_at", { ascending: true }).limit(20),
  ]);
  if (ordersResult.error || slotsResult.error) return NextResponse.json({ error: "Dashboard data is temporarily unavailable." }, { status: 503 });
  const orders = (ordersResult.data || []) as OrderRow[];
  const userIds = [...new Set(orders.map((order: OrderRow) => order.user_id))];
  const profilesResult = userIds.length ? await admin.from("profiles").select("id,full_name,phone").in("id", userIds).limit(200) : { data: [], error: null };
  const profileMap = new Map((profilesResult.data as ProfileRow[] | null || []).map((profile: ProfileRow) => [profile.id, profile]));
  const statusCounts = orders.reduce<Record<string, number>>((counts, order: OrderRow) => { counts[order.status] = (counts[order.status] || 0) + 1; return counts; }, {});
  const revenue = orders.filter((order: OrderRow) => order.payment_status === "paid").reduce((total: number, order: OrderRow) => total + Number(order.total_amount), 0);
  const recent = orders.slice(0, 12).map((order: OrderRow) => ({ ...order, customer: profileMap.get(order.user_id) || null }));
  return NextResponse.json({ kpis: { orders: orders.length, openOrders: orders.filter((order: OrderRow) => !["delivered", "cancelled"].includes(order.status)).length, pendingPayments: orders.filter((order: OrderRow) => order.payment_status === "pending").length, paidRevenue: revenue }, statusCounts, recentOrders: recent, upcomingSlots: slotsResult.data || [] });
}
