import { NextResponse } from "next/server";
import { requireAdminApiUser } from "../../../../lib/engagement/server";

export async function GET() {
  const context = await requireAdminApiUser();
  if ("response" in context) return context.response;
  const { data, error } = await context.admin.from("operational_alerts").select("id, category, order_id, review_id, title, detail, resolved_at, created_at").order("created_at", { ascending: false }).limit(40);
  if (error) return NextResponse.json({ error: "We could not load operational alerts." }, { status: 500 });
  return NextResponse.json({ alerts: data || [] });
}
