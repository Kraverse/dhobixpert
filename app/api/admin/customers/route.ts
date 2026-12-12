import { NextResponse } from "next/server";
import { requireAdminApiUser } from "../../../../lib/engagement/server";

export async function GET(request: Request) {
  const context = await requireAdminApiUser();
  if ("response" in context) return context.response;

  const params = new URL(request.url).searchParams;
  const page = Math.max(1, Number.parseInt(params.get("page") || "1", 10) || 1);
  const pageSize = Math.min(100, Math.max(1, Number.parseInt(params.get("pageSize") || "50", 10) || 50));
  const from = (page - 1) * pageSize;

  const { data: profiles, error: profilesError, count } = await context.admin
    .from("profiles")
    .select("id, full_name, phone, role, created_at", { count: "exact" })
    .eq("role", "customer")
    .order("created_at", { ascending: false })
    .range(from, from + pageSize - 1);

  if (profilesError) return NextResponse.json({ error: "Customer records could not be loaded." }, { status: 500 });
  const ids = (profiles || []).map((profile) => profile.id);
  const { data: orders, error: ordersError } = ids.length
    ? await context.admin.from("orders").select("user_id, status, total_amount, payment_status").in("user_id", ids)
    : { data: [], error: null };
  if (ordersError) return NextResponse.json({ error: "Customer order summaries could not be loaded." }, { status: 500 });

  const summaries = new Map<string, { orders: number; active: number; value: number; paid: number }>();
  for (const order of orders || []) {
    const current = summaries.get(order.user_id) || { orders: 0, active: 0, value: 0, paid: 0 };
    current.orders += 1;
    if (!["delivered", "cancelled"].includes(order.status)) current.active += 1;
    current.value += Number(order.total_amount || 0);
    if (order.payment_status === "paid") current.paid += Number(order.total_amount || 0);
    summaries.set(order.user_id, current);
  }

  return NextResponse.json({
    customers: (profiles || []).map((profile) => ({
      ...profile,
      summary: summaries.get(profile.id) || { orders: 0, active: 0, value: 0, paid: 0 },
    })),
    page,
    pageSize,
    total: count || 0,
  });
}
