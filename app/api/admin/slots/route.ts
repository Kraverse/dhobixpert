import { NextResponse } from "next/server";
import { requireAdminApiUser } from "../../../../lib/engagement/server";
import { futureSlotSchema } from "../../../../lib/engagement/validation";

export async function GET() {
  const context = await requireAdminApiUser();
  if ("response" in context) return context.response;

  const { data: slots, error } = await context.admin
    .from("time_slots")
    .select("id, service_area_id, kind, starts_at, ends_at, capacity, booked_count, active")
    .gt("starts_at", new Date().toISOString())
    .order("starts_at")
    .limit(60);
  if (error) return NextResponse.json({ error: "We could not load future booking slots." }, { status: 500 });
  return NextResponse.json({ slots: slots || [] });
}

export async function POST(request: Request) {
  const context = await requireAdminApiUser();
  if ("response" in context) return context.response;

  const parsed = futureSlotSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Choose an active service area, future time window, and capacity from 1 to 100." }, { status: 400 });

  const startsAt = new Date(parsed.data.startsAt);
  const endsAt = new Date(parsed.data.endsAt);
  if (startsAt.getTime() <= Date.now() + 5 * 60 * 1000 || endsAt <= startsAt) return NextResponse.json({ error: "A new slot must start at least five minutes from now and end after it begins." }, { status: 400 });

  const { data: area, error: areaError } = await context.admin.from("service_areas").select("id").eq("id", parsed.data.serviceAreaId).eq("active", true).maybeSingle();
  if (areaError || !area) return NextResponse.json({ error: "Choose an active service area." }, { status: 400 });

  const { data, error } = await context.admin
    .from("time_slots")
    .insert({ service_area_id: area.id, kind: parsed.data.kind, starts_at: startsAt.toISOString(), ends_at: endsAt.toISOString(), capacity: parsed.data.capacity, booked_count: 0, active: true })
    .select("id, service_area_id, kind, starts_at, ends_at, capacity, booked_count, active")
    .single();
  if (error) return NextResponse.json({ error: "A matching future slot may already exist, or the slot could not be created." }, { status: 400 });
  return NextResponse.json({ slot: data }, { status: 201 });
}
