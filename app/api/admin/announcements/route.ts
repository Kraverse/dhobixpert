import { NextRequest, NextResponse } from "next/server";
import { requireAdminApiUser } from "../../../../lib/engagement/server";
import { announcementSchema } from "../../../../lib/admin/validation";

export async function GET() {
  const auth = await requireAdminApiUser();
  if ("response" in auth) return auth.response;
  const result = await auth.admin.from("announcements").select("id,title,body,status,audience,publish_at,created_by_profile_id,created_at,updated_at").order("created_at", { ascending: false }).limit(100);
  if (result.error) return NextResponse.json({ error: "Announcements are unavailable until the admin foundation migration is active.", migrationRequired: true }, { status: 503 });
  return NextResponse.json({ announcements: result.data || [] });
}

export async function POST(request: NextRequest) {
  const auth = await requireAdminApiUser();
  if ("response" in auth) return auth.response;
  const parsed = announcementSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid announcement." }, { status: 400 });
  const result = await auth.admin.from("announcements").insert({ ...parsed.data, created_by_profile_id: auth.user.id }).select("id,title,body,status,audience,publish_at,created_at").single();
  if (result.error) return NextResponse.json({ error: "Announcements are unavailable until the admin foundation migration is active.", migrationRequired: true }, { status: 503 });
  return NextResponse.json({ announcement: result.data }, { status: 201 });
}
