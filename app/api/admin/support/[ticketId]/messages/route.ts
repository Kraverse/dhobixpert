import { NextRequest, NextResponse } from "next/server";
import { requireAdminApiUser } from "../../../../../../lib/engagement/server";

export async function POST(request: NextRequest, context: { params: Promise<{ ticketId: string }> }) {
  const auth = await requireAdminApiUser();
  if ("response" in auth) return auth.response;
  const { ticketId } = await context.params;
  const body = await request.json().catch(() => null);
  const text = typeof body?.body === "string" ? body.body.trim() : "";
  if (!text || text.length > 4000) return NextResponse.json({ error: "Message must be between 1 and 4000 characters." }, { status: 400 });
  const result = await auth.admin.from("support_messages").insert({ ticket_id: ticketId, author_profile_id: auth.user.id, body: text, internal: body?.internal === true }).select("id,ticket_id,author_profile_id,body,internal,created_at").single();
  if (result.error) return NextResponse.json({ error: "Support messages are unavailable until the admin foundation migration is active.", migrationRequired: true }, { status: 503 });
  return NextResponse.json({ message: result.data }, { status: 201 });
}
