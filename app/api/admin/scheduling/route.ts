import { NextRequest, NextResponse } from "next/server";
import { requireAdminApiUser } from "../../../../lib/engagement/server";

export async function GET(request: NextRequest) {
  const auth = await requireAdminApiUser();
  if ("response" in auth) return auth.response;
  const start = request.nextUrl.searchParams.get("from") || new Date().toISOString();
  const result = await auth.admin.from("time_slots").select("id,service_area_id,kind,starts_at,ends_at,capacity,booked_count,active,created_at").gte("starts_at", start).order("starts_at", { ascending: true }).limit(200);
  if (result.error) return NextResponse.json({ error: "Scheduling data could not be loaded." }, { status: 503 });
  return NextResponse.json({ slots: result.data || [] });
}
