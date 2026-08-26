import { NextResponse } from "next/server";
import { z } from "zod";
import { createAdminClient } from "../../../lib/supabase/admin";
import { requireOrderUser } from "../../../lib/orders/server";

const addressQuery = z.string().uuid();

export async function GET(request: Request) {
  const { user } = await requireOrderUser();
  if (!user) return NextResponse.json({ error: "Sign in to view available windows." }, { status: 401 });
  const addressId = addressQuery.safeParse(new URL(request.url).searchParams.get("addressId"));
  if (!addressId.success) return NextResponse.json({ error: "Choose a saved address." }, { status: 400 });
  const admin = createAdminClient();
  const { data: address } = await admin.from("addresses").select("city, state, postal_code").eq("id", addressId.data).eq("user_id", user.id).maybeSingle();
  if (!address) return NextResponse.json({ error: "Selected address is unavailable." }, { status: 404 });
  const { data: areas } = await admin.from("service_areas").select("id, name, postal_codes").eq("active", true).ilike("city", address.city).ilike("state", address.state);
  const area = areas?.find((candidate) => candidate.postal_codes.includes(address.postal_code));
  if (!area) return NextResponse.json({ error: "This saved address is outside the current service area." }, { status: 422 });
  const { data: slots, error } = await admin.from("time_slots").select("id, kind, starts_at, ends_at, capacity, booked_count").eq("service_area_id", area.id).eq("active", true).gt("starts_at", new Date().toISOString()).order("starts_at");
  if (error) return NextResponse.json({ error: "We could not load available windows." }, { status: 500 });
  return NextResponse.json({ area: { id: area.id, name: area.name }, pickupSlots: slots.filter((slot) => slot.kind === "pickup" && slot.booked_count < slot.capacity), deliverySlots: slots.filter((slot) => slot.kind === "delivery" && slot.booked_count < slot.capacity) });
}
