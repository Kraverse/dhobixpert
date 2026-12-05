import { NextRequest, NextResponse } from "next/server";
import { requireAdminApiUser } from "../../../../lib/engagement/server";

export async function GET() {
  const auth = await requireAdminApiUser();
  if ("response" in auth) return auth.response;
  const [settings, areas] = await Promise.all([
    auth.admin.from("business_settings").select("key,value,is_public,updated_at").order("key", { ascending: true }).limit(100),
    auth.admin.from("service_areas").select("id,name,city,state,postal_codes,active,delivery_fee,minimum_order,created_at,updated_at").order("name", { ascending: true }).limit(100),
  ]);
  if (settings.error || areas.error) return NextResponse.json({ error: "Settings are temporarily unavailable." }, { status: 503 });
  return NextResponse.json({ settings: settings.data || [], serviceAreas: areas.data || [] });
}

export async function PATCH(request: NextRequest) {
  const auth = await requireAdminApiUser();
  if ("response" in auth) return auth.response;
  const body = await request.json().catch(() => null);
  const key = typeof body?.key === "string" && /^[a-z0-9_]{1,80}$/.test(body.key) ? body.key : "";
  const value = typeof body?.value === "string" ? body.value.trim().slice(0, 2000) : "";
  if (!key || !value) return NextResponse.json({ error: "A valid setting key and value are required." }, { status: 400 });
  const result = await auth.admin.from("business_settings").upsert({ key, value, is_public: body?.isPublic === true }, { onConflict: "key" }).select("key,value,is_public,updated_at").single();
  if (result.error) return NextResponse.json({ error: "Settings could not be updated." }, { status: 422 });
  return NextResponse.json({ setting: result.data });
}
