import { NextResponse } from "next/server";
import { requireAdminApiUser } from "../../../../lib/engagement/server";

export async function GET() {
  const auth = await requireAdminApiUser();
  if ("response" in auth) return auth.response;
  const result = await auth.admin.from("orders").select("status,payment_status,subtotal,delivery_fee,total_amount,created_at").order("created_at", { ascending: false }).limit(1000);
  if (result.error) return NextResponse.json({ error: "Analytics data is unavailable." }, { status: 503 });
  const rows = result.data || [];
  const byStatus = rows.reduce<Record<string, number>>((map, row) => { map[row.status] = (map[row.status] || 0) + 1; return map; }, {});
  const byPaymentStatus = rows.reduce<Record<string, number>>((map, row) => { map[row.payment_status] = (map[row.payment_status] || 0) + 1; return map; }, {});
  const bookedValue = rows.reduce((total, row) => total + Number(row.total_amount), 0);
  const paidValue = rows.filter((row) => row.payment_status === "paid").reduce((total, row) => total + Number(row.total_amount), 0);
  return NextResponse.json({ totalOrders: rows.length, bookedValue, paidValue, pendingValue: bookedValue - paidValue, byStatus, byPaymentStatus, note: "Booked value and paid value are intentionally separate; no pending payment is treated as paid." });
}
