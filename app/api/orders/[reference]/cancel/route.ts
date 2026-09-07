import { NextResponse } from "next/server";
import { requireOrderUser } from "../../../../../lib/orders/server";
import { orderReferenceSchema } from "../../../../../lib/orders/validation";

export async function POST(_request: Request, { params }: { params: Promise<{ reference: string }> }) {
  const { user, supabase } = await requireOrderUser();
  if (!user || !supabase) return NextResponse.json({ error: "Sign in to manage this order." }, { status: 401 });

  const { reference } = await params;
  const normalized = reference.trim().toUpperCase();
  if (!orderReferenceSchema.safeParse(normalized).success) return NextResponse.json({ error: "Enter a valid order reference." }, { status: 400 });

  const { data, error } = await supabase.rpc("cancel_order_for_customer", { p_order_reference: normalized });
  if (error) {
    const message = error.message.includes("Only pending orders")
      ? "Only pending orders can be cancelled."
      : error.message.includes("not found")
        ? "Order not found in your account."
        : "We could not cancel this order.";
    const status = error.message.includes("Only pending orders") ? 409 : error.message.includes("not found") ? 404 : 500;
    return NextResponse.json({ error: message }, { status });
  }

  return NextResponse.json({ order: data });
}
