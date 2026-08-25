import { NextResponse } from "next/server";
import { requireAdminApiUser } from "../../../../../lib/engagement/server";
import { reviewModerationSchema } from "../../../../../lib/engagement/validation";

export async function PATCH(request: Request, { params }: { params: Promise<{ reviewId: string }> }) {
  const context = await requireAdminApiUser();
  if ("response" in context) return context.response;
  const { reviewId } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(reviewId)) return NextResponse.json({ error: "Review not found." }, { status: 404 });
  const parsed = reviewModerationSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Choose an approval or rejection outcome." }, { status: 400 });
  const { data, error } = await context.admin.from("reviews").update({ status: parsed.data.status, moderation_note: parsed.data.moderationNote || null, moderated_by_profile_id: context.user.id, moderated_at: new Date().toISOString() }).eq("id", reviewId).eq("status", "pending").select("id, status, moderated_at").maybeSingle();
  if (error) return NextResponse.json({ error: "We could not moderate that review." }, { status: 500 });
  if (!data) return NextResponse.json({ error: "Only a pending review can be moderated once." }, { status: 404 });
  return NextResponse.json({ review: data });
}
