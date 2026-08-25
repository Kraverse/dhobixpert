import { NextResponse } from "next/server";
import { requireAdminApiUser } from "../../../../lib/engagement/server";

export async function GET() {
  const context = await requireAdminApiUser();
  if ("response" in context) return context.response;

  const now = new Date().toISOString();
  const [{ data: services, error: servicesError }, { data: prices, error: pricesError }, { data: areas, error: areasError }] = await Promise.all([
    context.admin.from("services").select("id, name, pricing_type").eq("is_active", true).order("name"),
    context.admin.from("service_prices").select("id, service_id, price, unit, active_from").eq("is_active", true).lte("active_from", now).or(`active_until.is.null,active_until.gte.${now}`).order("active_from", { ascending: false }),
    context.admin.from("service_areas").select("id, name, city, postal_codes").eq("active", true).order("name"),
  ]);

  if (servicesError || pricesError || areasError) return NextResponse.json({ error: "We could not load commercial controls." }, { status: 500 });

  const currentPriceByService = new Map<string, { id: string; price: number | string; unit: string; active_from: string }>();
  for (const price of prices || []) {
    if (!currentPriceByService.has(price.service_id)) currentPriceByService.set(price.service_id, price);
  }

  return NextResponse.json({
    services: (services || []).map((service) => ({ ...service, currentPrice: currentPriceByService.get(service.id) || null })),
    serviceAreas: areas || [],
  });
}
