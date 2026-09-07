import { NextResponse } from "next/server";
import { requireAdminApiUser } from "../../../../lib/engagement/server";

export async function GET() {
  const context = await requireAdminApiUser();
  if ("response" in context) return context.response;

  const { data, error } = await context.admin
    .from("contact_messages")
    .select("id, name, phone, email, topic, message, status, read_at, resolved_at, created_at")
    .order("created_at", { ascending: false })
    .limit(100);

  if (error) return NextResponse.json({ error: "We could not load contact messages." }, { status: 500 });
  return NextResponse.json({ messages: data || [] });
}

export async function PATCH(request: Request) {
  const context = await requireAdminApiUser();
  if ("response" in context) return context.response;

  try {
    const body = await request.json();
    const id = typeof body?.id === "string" ? body.id : "";
    const status = body?.status;
    if (!id || !["new", "read", "resolved"].includes(status)) {
      return NextResponse.json({ error: "Invalid contact message update." }, { status: 400 });
    }

    const now = new Date().toISOString();
    const patch = status === "new"
      ? { status, read_at: null, resolved_at: null }
      : status === "read"
        ? { status, read_at: now, resolved_at: null }
        : { status, read_at: now, resolved_at: now };

    const { data, error } = await context.admin
      .from("contact_messages")
      .update(patch)
      .eq("id", id)
      .select("id, name, phone, email, topic, message, status, read_at, resolved_at, created_at")
      .single();

    if (error || !data) return NextResponse.json({ error: "The contact message could not be updated." }, { status: 500 });
    return NextResponse.json({ message: data });
  } catch {
    return NextResponse.json({ error: "The contact message update could not be processed." }, { status: 400 });
  }
}
