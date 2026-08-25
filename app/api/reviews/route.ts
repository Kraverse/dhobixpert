import { NextResponse } from "next/server";
import { requireApiUser, invalidInputResponse } from "../../../lib/account/server";
import { createAdminClient } from "../../../lib/supabase/admin";
import { reviewSubmissionSchema } from "../../../lib/engagement/validation";

export async function GET() {
  const admin = createAdminClient();
  const { data, error } = await admin.from("reviews").select("id, rating, title, body, created_at").eq("status", "approved").order("created_at", { ascending: false }).limit(24);
  if (error) return NextResponse.json({ error: "We could not load customer reviews." }, { status: 500 });
  return NextResponse.json({ reviews: data || [] });
}

export async function POST(request: Request) {
  const context = await requireApiUser();
  if ("response" in context) return context.response;
  const parsed = reviewSubmissionSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return invalidInputResponse("Provide a rating, title, and review within the permitted limits.");
  const { data, error } = await context.supabase.from("reviews").insert({ order_id: parsed.data.orderId, user_id: context.user.id, rating: parsed.data.rating, title: parsed.data.title, body: parsed.data.body }).select("id, order_id, rating, title, body, status, created_at").single();
  if (error) return NextResponse.json({ error: "Reviews are available only once for your delivered orders." }, { status: 403 });
  return NextResponse.json({ review: data }, { status: 201 });
}
