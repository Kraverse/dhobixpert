import { NextRequest, NextResponse } from "next/server";
import { requireAdminApiUser } from "../../../../lib/engagement/server";
import { supportTicketSchema } from "../../../../lib/admin/validation";

export async function GET() {
  const auth = await requireAdminApiUser();
  if ("response" in auth) return auth.response;
  const result = await auth.admin.from("support_tickets").select("id,user_id,order_id,subject,detail,priority,status,assigned_to_profile_id,created_at,updated_at,resolved_at").order("created_at", { ascending: false }).limit(100);
  if (result.error) return NextResponse.json({ error: "Support records are unavailable until the admin foundation migration is active.", migrationRequired: true }, { status: 503 });
  return NextResponse.json({ tickets: result.data || [] });
}

export async function POST(request: NextRequest) {
  const auth = await requireAdminApiUser();
  if ("response" in auth) return auth.response;
  const parsed = supportTicketSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid support ticket." }, { status: 400 });
  const result = await auth.admin.from("support_tickets").insert({ ...parsed.data }).select("id,subject,detail,priority,status,created_at").single();
  if (result.error) return NextResponse.json({ error: "Support records are unavailable until the admin foundation migration is active.", migrationRequired: true }, { status: 503 });
  return NextResponse.json({ ticket: result.data }, { status: 201 });
}
