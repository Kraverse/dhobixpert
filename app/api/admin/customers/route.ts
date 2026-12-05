import { NextRequest, NextResponse } from "next/server";
import { requireAdminApiUser } from "../../../../lib/engagement/server";
import { adminListQuerySchema } from "../../../../lib/admin/validation";

export async function GET(request: NextRequest) {
  const auth = await requireAdminApiUser();
  if ("response" in auth) return auth.response;
  const parsed = adminListQuerySchema.safeParse(Object.fromEntries(request.nextUrl.searchParams));
  if (!parsed.success) return NextResponse.json({ error: "Invalid customer filters." }, { status: 400 });
  const { q, page, pageSize } = parsed.data;
  const from = (page - 1) * pageSize;
  const result = await auth.admin.from("profiles").select("id,full_name,phone,role,created_at", { count: "exact" }).eq("role", "customer").order("created_at", { ascending: false }).range(from, from + pageSize - 1);
  if (result.error) return NextResponse.json({ error: "Customers could not be loaded." }, { status: 503 });
  let customers = result.data || [];
  if (q) customers = customers.filter((customer) => `${customer.full_name || ""} ${customer.phone || ""}`.toLowerCase().includes(q.toLowerCase()));
  const ids = customers.map((customer) => customer.id);
  const orders = ids.length ? await auth.admin.from("orders").select("user_id,status,total_amount,created_at").in("user_id", ids).limit(500) : { data: [] };
  const byUser = new Map<string, { orders: number; value: number; active: number }>();
  for (const order of orders.data || []) { const current = byUser.get(order.user_id) || { orders: 0, value: 0, active: 0 }; current.orders += 1; current.value += Number(order.total_amount); if (!["delivered", "cancelled"].includes(order.status)) current.active += 1; byUser.set(order.user_id, current); }
  return NextResponse.json({ customers: customers.map((customer) => ({ ...customer, summary: byUser.get(customer.id) || { orders: 0, value: 0, active: 0 } })), page, pageSize, total: result.count || 0 });
}
