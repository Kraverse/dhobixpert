import { NextRequest, NextResponse } from "next/server";
import { requireAdminApiUser } from "../../../../lib/engagement/server";
import { adminRateUpdateSchema } from "../../../../lib/admin/validation";

export async function GET() {
  const auth = await requireAdminApiUser();
  if ("response" in auth) return auth.response;
  const [services, prices] = await Promise.all([auth.admin.from("services").select("id,name,description,pricing_type,is_active,created_at").order("name", { ascending: true }).limit(200), auth.admin.from("service_prices").select("id,service_id,unit,price,active_from,active_until,is_active,created_at").order("active_from", { ascending: false }).limit(500)]);
  if (services.error || prices.error) return NextResponse.json({ error: "Catalogue data is unavailable." }, { status: 503 });
  return NextResponse.json({ services: services.data || [], prices: prices.data || [] });
}

export async function POST(request: NextRequest) {
  const auth = await requireAdminApiUser();
  if ("response" in auth) return auth.response;
  const body = await request.json().catch(() => null);
  const serviceId = typeof body?.serviceId === "string" ? body.serviceId : "";
  const parsed = adminRateUpdateSchema.safeParse(body);
  if (!serviceId || !parsed.success) return NextResponse.json({ error: "A valid service and rate are required." }, { status: 400 });
  const result = await auth.admin.from("service_prices").insert({ service_id: serviceId, price: parsed.data.price, unit: parsed.data.unit, active_from: parsed.data.activeFrom || new Date().toISOString(), is_active: true }).select("id,service_id,unit,price,active_from,active_until,is_active").single();
  if (result.error) return NextResponse.json({ error: "Rate could not be published." }, { status: 422 });
  return NextResponse.json({ price: result.data }, { status: 201 });
}
