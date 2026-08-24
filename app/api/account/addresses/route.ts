import { NextResponse } from "next/server";
import { requireApiUser, invalidInputResponse } from "../../../../lib/account/server";
import { addressInputSchema } from "../../../../lib/account/validation";

const addressFields = "id, label, full_name, phone, address_line, apartment, landmark, city, state, postal_code, is_default, created_at";

export async function GET() {
  const context = await requireApiUser();
  if ("response" in context) return context.response;
  const { data, error } = await context.supabase.from("addresses").select(addressFields).eq("user_id", context.user.id).order("is_default", { ascending: false }).order("created_at", { ascending: false });
  if (error) return NextResponse.json({ error: "We could not load your saved addresses." }, { status: 500 });
  return NextResponse.json({ addresses: data });
}

export async function POST(request: Request) {
  const context = await requireApiUser();
  if ("response" in context) return context.response;
  const parsed = addressInputSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return invalidInputResponse(parsed.error.issues[0]?.message ?? "Your address details are invalid.");
  const input = parsed.data;
  if (input.isDefault) await context.supabase.from("addresses").update({ is_default: false }).eq("user_id", context.user.id).eq("is_default", true);
  const { data, error } = await context.supabase.from("addresses").insert({ user_id: context.user.id, label: input.label, full_name: input.fullName, phone: input.phone, address_line: input.addressLine, apartment: input.apartment || null, landmark: input.landmark || null, city: input.city, state: input.state, postal_code: input.postalCode, is_default: input.isDefault }).select(addressFields).single();
  if (error) return NextResponse.json({ error: "We could not save this address." }, { status: 500 });
  return NextResponse.json({ address: data }, { status: 201 });
}
