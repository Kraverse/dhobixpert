import { NextResponse } from "next/server";
import { requireAdminApiUser } from "../../../../../lib/engagement/server";
import { resolveOperationalAlertSchema } from "../../../../../lib/engagement/validation";

export async function PATCH(_request: Request, { params }: { params: Promise<{ alertId: string }> }) {
  const context = await requireAdminApiUser();
  if ("response" in context) return context.response;
  const { alertId } = await params;
  const parsed = resolveOperationalAlertSchema.safeParse({ id: alertId });
  if (!parsed.success) return NextResponse.json({ error: "Alert not found." }, { status: 404 });
  const { data, error } = await context.admin.from("operational_alerts").update({ resolved_at: new Date().toISOString() }).eq("id", parsed.data.id).is("resolved_at", null).select("id, resolved_at").maybeSingle();
  if (error) return NextResponse.json({ error: "We could not resolve that alert." }, { status: 500 });
  if (!data) return NextResponse.json({ error: "Open alert not found." }, { status: 404 });
  return NextResponse.json({ alert: data });
}
