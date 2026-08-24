import { NextResponse } from "next/server";
import { requireApiUser, invalidInputResponse } from "../../../../../lib/account/server";
import { addressInputSchema } from "../../../../../lib/account/validation";

const addressFields = "id, label, full_name, phone, address_line, apartment, landmark, city, state, postal_code, is_default, created_at";

export async function PATCH(request: Request, { params }: { params: Promise<{ addressId: string }> }) {
  const context = await requireApiUser();
  if ("response" in context) return context.response;
  const parsed = addressInputSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return invalidInputResponse(parsed.error.issues[0]?.message ?? "Your address details are invalid.");
  const { addressId } = await params;
  const input = parsed.data;
  if (input.isDefault) await context.supabase.from("addresses").update({ is_default: false }).eq("user_id", context.user.id).eq("is_default", true).neq("id", addressId);
  const { data, error } = await context.supabase.from("addresses").update({ label: input.label, full_name: input.fullName, phone: input.phone, address_line: input.addressLine, apartment: input.apartment || null, landmark: input.landmark || null, city: input.city, state: input.state, postal_code: input.postalCode, is_default: input.isDefault }).eq("id", addressId).eq("user_id", context.user.id).select(addressFields).maybeSingle();
  if (error) return NextResponse.json({ error: "We could not update this address." }, { status: 500 });
  if (!data) return NextResponse.json({ error: "Address not found." }, { status: 404 });
  return NextResponse.json({ address: data });
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ addressId: string }> }) {
  const context = await requireApiUser();
  if ("response" in context) return context.response;
  const { addressId } = await params;
  const { data, error } = await context.supabase.from("addresses").delete().eq("id", addressId).eq("user_id", context.user.id).select("id").maybeSingle();
  if (error) return NextResponse.json({ error: "We could not remove this address." }, { status: 500 });
  if (!data) return NextResponse.json({ error: "Address not found." }, { status: 404 });
  return new NextResponse(null, { status: 204 });
}
