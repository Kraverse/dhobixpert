import { NextResponse } from "next/server";
import { requireAdminApiUser } from "../../../../../lib/engagement/server";
import { commercialRateSchema } from "../../../../../lib/engagement/validation";

export async function PATCH(request: Request, { params }: { params: Promise<{ serviceId: string }> }) {
  const context = await requireAdminApiUser();
  if ("response" in context) return context.response;

  const { serviceId } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(serviceId)) return NextResponse.json({ error: "Service not found." }, { status: 404 });
  const parsed = commercialRateSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Enter a rate from ₹0 to ₹100,000 and a valid unit." }, { status: 400 });

  const { data, error } = await context.admin.rpc("admin_replace_service_price", {
    p_service_id: serviceId,
    p_price: parsed.data.price,
    p_unit: parsed.data.unit,
  });
  if (error) return NextResponse.json({ error: "We could not update that commercial rate." }, { status: 400 });
  const price = Array.isArray(data) ? data[0] : data;
  if (!price) return NextResponse.json({ error: "The commercial rate was not returned after updating." }, { status: 500 });

  return NextResponse.json({ price });
}
