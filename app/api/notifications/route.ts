import { NextResponse } from "next/server";
import { requireApiUser, invalidInputResponse } from "../../../lib/account/server";
import { createAdminClient } from "../../../lib/supabase/admin";
import { notificationReadSchema } from "../../../lib/engagement/validation";

export async function GET() {
  const context = await requireApiUser();
  if ("response" in context) return context.response;
  const { data, error } = await context.supabase.from("notifications").select("id, order_id, kind, title, message, read_at, created_at").eq("user_id", context.user.id).order("created_at", { ascending: false }).limit(30);
  if (error) return NextResponse.json({ error: "We could not load your notifications." }, { status: 500 });
  return NextResponse.json({ notifications: data || [] });
}

export async function PATCH(request: Request) {
  const context = await requireApiUser();
  if ("response" in context) return context.response;
  const parsed = notificationReadSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return invalidInputResponse("Choose a valid notification.");
  const admin = createAdminClient();
  const { data, error } = await admin.from("notifications").update({ read_at: new Date().toISOString() }).eq("id", parsed.data.id).eq("user_id", context.user.id).is("read_at", null).select("id, read_at").maybeSingle();
  if (error) return NextResponse.json({ error: "We could not update that notification." }, { status: 500 });
  if (!data) return NextResponse.json({ error: "Notification not found." }, { status: 404 });
  return NextResponse.json({ notification: data });
}
