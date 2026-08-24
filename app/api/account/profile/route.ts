import { NextResponse } from "next/server";
import { requireApiUser, invalidInputResponse } from "../../../../lib/account/server";
import { profileInputSchema } from "../../../../lib/account/validation";

export async function GET() {
  const context = await requireApiUser();
  if ("response" in context) return context.response;
  const { data, error } = await context.supabase.from("profiles").select("id, full_name, phone, avatar_url, role, created_at").eq("id", context.user.id).single();
  if (error) return NextResponse.json({ error: "We could not load your profile." }, { status: 500 });
  return NextResponse.json({ profile: data, email: context.user.email });
}

export async function PATCH(request: Request) {
  const context = await requireApiUser();
  if ("response" in context) return context.response;
  const parsed = profileInputSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return invalidInputResponse(parsed.error.issues[0]?.message ?? "Your profile details are invalid.");
  const { data, error } = await context.supabase.from("profiles").update({ full_name: parsed.data.fullName, phone: parsed.data.phone || null }).eq("id", context.user.id).select("id, full_name, phone, role").single();
  if (error) return NextResponse.json({ error: "We could not save your profile." }, { status: 500 });
  return NextResponse.json({ profile: data });
}
