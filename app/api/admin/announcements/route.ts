import { NextResponse } from "next/server";
import { requireAdminApiUser } from "../../../../lib/engagement/server";

const validStatus = ["draft", "published", "archived"] as const;
const validAudience = ["internal", "customers"] as const;

export async function GET() {
  const context = await requireAdminApiUser();
  if ("response" in context) return context.response;
  const { data, error } = await context.admin.from("announcements")
    .select("id, title, body, status, audience, publish_at, created_at")
    .order("created_at", { ascending: false }).limit(100);
  if (error) return NextResponse.json({ error: "Announcements could not be loaded. Apply the announcements database migration first." }, { status: 500 });
  return NextResponse.json({ announcements: data || [] });
}

export async function POST(request: Request) {
  const context = await requireAdminApiUser();
  if ("response" in context) return context.response;
  const body = await request.json().catch(() => null);
  const title = typeof body?.title === "string" ? body.title.trim() : "";
  const detail = typeof body?.body === "string" ? body.body.trim() : "";
  const status = body?.status;
  const audience = body?.audience;
  const publishAt = body?.publishAt ? new Date(body.publishAt) : null;
  if (!title || title.length > 140 || !detail || detail.length > 2000
    || !validStatus.includes(status) || !validAudience.includes(audience)
    || (body?.publishAt && (!publishAt || Number.isNaN(publishAt.getTime())))) {
    return NextResponse.json({ error: "Enter a title (1–140 characters), message (1–2000 characters), audience and valid status." }, { status: 400 });
  }
  const { data, error } = await context.admin.from("announcements").insert({
    title, body: detail, status, audience, publish_at: publishAt?.toISOString() || null,
    created_by_profile_id: context.user.id,
  }).select("id, title, body, status, audience, publish_at, created_at").single();
  if (error || !data) return NextResponse.json({ error: "The announcement could not be saved. Check that the database migration is applied." }, { status: 500 });
  return NextResponse.json({ announcement: data }, { status: 201 });
}

export async function PATCH(request: Request) {
  const context = await requireAdminApiUser();
  if ("response" in context) return context.response;
  const body = await request.json().catch(() => null);
  const id = typeof body?.id === "string" ? body.id : "";
  const status = body?.status;
  if (!id || !validStatus.includes(status)) return NextResponse.json({ error: "Choose an announcement and valid status." }, { status: 400 });
  const { data, error } = await context.admin.from("announcements").update({ status })
    .eq("id", id).select("id, title, body, status, audience, publish_at, created_at").single();
  if (error || !data) return NextResponse.json({ error: "The announcement status could not be updated." }, { status: 500 });
  return NextResponse.json({ announcement: data });
}
