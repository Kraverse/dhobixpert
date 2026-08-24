import { NextResponse } from "next/server";
import { createClient } from "../../../lib/supabase/server";

export async function GET() {
  const supabase = await createClient();
  const { data: categories, error: categoriesError } = await supabase.from("service_categories").select("id, name, slug, description, image_url, sort_order").eq("is_active", true).order("sort_order");
  if (categoriesError) return NextResponse.json({ error: "We could not load the service catalog." }, { status: 500 });
  const { data: services, error: servicesError } = await supabase.from("services").select("id, category_id, name, slug, description, pricing_type, image_url").eq("is_active", true).order("name");
  if (servicesError) return NextResponse.json({ error: "We could not load the service catalog." }, { status: 500 });
  const { data: prices, error: pricesError } = await supabase.from("service_prices").select("service_id, price, unit").eq("is_active", true).lte("active_from", new Date().toISOString()).or(`active_until.is.null,active_until.gte.${new Date().toISOString()}`);
  if (pricesError) return NextResponse.json({ error: "We could not load the service catalog." }, { status: 500 });
  return NextResponse.json({ categories, services, prices });
}
