import { NextRequest, NextResponse } from "next/server";
import { requireAdminApiUser } from "../../../../../lib/engagement/server";

export async function GET(_request: NextRequest, context: { params: Promise<{ customerId: string }> }) {
  const auth = await requireAdminApiUser();
  if ("response" in auth) return auth.response;
  const { customerId } = await context.params;
  const [profile, addresses, orders] = await Promise.all([
    auth.admin.from("profiles").select("id,full_name,phone,role,created_at,updated_at").eq("id", customerId).eq("role", "customer").maybeSingle(),
    auth.admin.from("addresses").select("id,label,full_name,phone,address_line,apartment,landmark,city,state,postal_code,is_default,created_at").eq("user_id", customerId).order("is_default", { ascending: false }).limit(50),
    auth.admin.from("orders").select("id,order_reference,status,payment_status,total_amount,created_at,updated_at").eq("user_id", customerId).order("created_at", { ascending: false }).limit(100),
  ]);
  if (profile.error || addresses.error || orders.error) return NextResponse.json({ error: "Customer detail is temporarily unavailable." }, { status: 503 });
  if (!profile.data) return NextResponse.json({ error: "Customer not found." }, { status: 404 });
  return NextResponse.json({ customer: profile.data, addresses: addresses.data || [], orders: orders.data || [] });
}
