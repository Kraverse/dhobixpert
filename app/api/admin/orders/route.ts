import { NextRequest, NextResponse } from "next/server";
import { requireAdminApiUser } from "../../../../lib/engagement/server";
import { adminListQuerySchema } from "../../../../lib/admin/validation";

type OrderRow = { id: string; order_reference: string; user_id: string; status: string; payment_status: string; payment_method: string; subtotal: number | string; delivery_fee: number | string; total_amount: number | string; pickup_address_snapshot: unknown; pickup_slot_id: string; delivery_slot_id: string; created_at: string; updated_at: string };
type ProfileRow = { id: string; full_name: string | null; phone: string | null };

export async function GET(request: NextRequest) {
  const auth = await requireAdminApiUser();
  if ("response" in auth) return auth.response;
  const parsed = adminListQuerySchema.safeParse(Object.fromEntries(request.nextUrl.searchParams));
  if (!parsed.success) return NextResponse.json({ error: "Invalid order filters." }, { status: 400 });
  const { q, status, page, pageSize } = parsed.data;
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;
  let query = auth.admin.from("orders").select("id,order_reference,user_id,status,payment_status,payment_method,subtotal,delivery_fee,total_amount,pickup_address_snapshot,pickup_slot_id,delivery_slot_id,created_at,updated_at", { count: "exact" }).order("created_at", { ascending: false }).range(from, to);
  if (status !== "all") query = query.eq("status", status);
  if (q) query = query.ilike("order_reference", `%${q}%`);
  const result = await query;
  if (result.error) return NextResponse.json({ error: "Orders could not be loaded." }, { status: 503 });
  const rows = (result.data || []) as OrderRow[];
  const ids = [...new Set(rows.map((row: OrderRow) => row.user_id))];
  const profiles = ids.length ? await auth.admin.from("profiles").select("id,full_name,phone").in("id", ids).limit(100) : { data: [] };
  const profileMap = new Map(((profiles.data || []) as ProfileRow[]).map((profile: ProfileRow) => [profile.id, profile]));
  return NextResponse.json({ orders: rows.map((row: OrderRow) => ({ ...row, customer: profileMap.get(row.user_id) || null })), page, pageSize, total: result.count || 0 });
}
