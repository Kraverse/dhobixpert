import { NextRequest, NextResponse } from "next/server";
import { requireAdminApiUser } from "../../../../../lib/engagement/server";

export async function GET(_request: NextRequest, context: { params: Promise<{ ticketId: string }> }) {
  const auth = await requireAdminApiUser();
  if ("response" in auth) return auth.response;
  const { ticketId } = await context.params;
  const [ticket, messages] = await Promise.all([
    auth.admin.from("support_tickets").select("id,user_id,order_id,subject,detail,priority,status,assigned_to_profile_id,created_at,updated_at,resolved_at").eq("id", ticketId).maybeSingle(),
    auth.admin.from("support_messages").select("id,ticket_id,author_profile_id,body,internal,created_at").eq("ticket_id", ticketId).order("created_at", { ascending: true }),
  ]);
  if (ticket.error || messages.error) return NextResponse.json({ error: "Support detail is unavailable until the admin foundation migration is active.", migrationRequired: true }, { status: 503 });
  if (!ticket.data) return NextResponse.json({ error: "Support ticket not found." }, { status: 404 });
  return NextResponse.json({ ticket: ticket.data, messages: messages.data || [] });
}

export async function PATCH(request: NextRequest, context: { params: Promise<{ ticketId: string }> }) {
  const auth = await requireAdminApiUser();
  if ("response" in auth) return auth.response;
  const { ticketId } = await context.params;
  const body = await request.json().catch(() => null);
  const status = typeof body?.status === "string" && ["open", "pending_customer", "resolved", "closed"].includes(body.status) ? body.status : null;
  const priority = typeof body?.priority === "string" && ["low", "normal", "high", "urgent"].includes(body.priority) ? body.priority : null;
  if (!status && !priority) return NextResponse.json({ error: "Provide a valid support status or priority." }, { status: 400 });
  const update = { ...(status ? { status, resolved_at: ["resolved", "closed"].includes(status) ? new Date().toISOString() : null } : {}), ...(priority ? { priority } : {}) };
  const result = await auth.admin.from("support_tickets").update(update).eq("id", ticketId).select("id,status,priority,resolved_at,updated_at").single();
  if (result.error) return NextResponse.json({ error: "Support detail is unavailable until the admin foundation migration is active.", migrationRequired: true }, { status: 503 });
  return NextResponse.json({ ticket: result.data });
}
