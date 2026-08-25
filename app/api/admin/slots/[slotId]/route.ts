import { NextResponse } from "next/server";
import { requireAdminApiUser } from "../../../../../lib/engagement/server";
import { slotAvailabilitySchema } from "../../../../../lib/engagement/validation";

export async function PATCH(request: Request, { params }: { params: Promise<{ slotId: string }> }) {
  const context = await requireAdminApiUser();
  if ("response" in context) return context.response;

  const { slotId } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(slotId)) return NextResponse.json({ error: "Slot not found." }, { status: 404 });
  const parsed = slotAvailabilitySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Choose whether this future slot is available." }, { status: 400 });

  const { data: existing, error: existingError } = await context.admin.from("time_slots").select("id, starts_at, booked_count").eq("id", slotId).maybeSingle();
  if (existingError || !existing || new Date(existing.starts_at) <= new Date()) return NextResponse.json({ error: "Only a future slot can be managed." }, { status: 404 });
  if (existing.booked_count > 0) return NextResponse.json({ error: "A slot with reservations cannot be paused or reopened." }, { status: 409 });

  const { data, error } = await context.admin.from("time_slots").update({ active: parsed.data.active }).eq("id", slotId).select("id, active").single();
  if (error) return NextResponse.json({ error: "We could not update slot availability." }, { status: 500 });
  return NextResponse.json({ slot: data });
}
