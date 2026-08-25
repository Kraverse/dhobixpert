import { NextResponse } from "next/server";
import { calculateOrderQuote, requireOrderUser } from "../../../../lib/orders/server";
import { quoteInputSchema } from "../../../../lib/orders/validation";

export async function POST(request: Request) {
  const { user } = await requireOrderUser();
  if (!user) return NextResponse.json({ error: "Sign in to calculate your order." }, { status: 401 });
  const parsed = quoteInputSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Your booking details are invalid." }, { status: 400 });
  try { return NextResponse.json({ quote: await calculateOrderQuote(user.id, parsed.data) }); }
  catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "We could not calculate your order." }, { status: 422 }); }
}
