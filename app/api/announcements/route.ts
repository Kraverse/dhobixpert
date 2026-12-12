import { NextResponse } from "next/server";
import { createClient } from "../../../lib/supabase/server";

export async function GET() {
  const supabase = await createClient();
  const now = new Date().toISOString();
  const { data, error } = await supabase.from("announcements")
    .select("id, title, body, publish_at")
    .eq("status", "published").eq("audience", "customers")
    .or(`publish_at.is.null,publish_at.lte.${now}`)
    .order("created_at", { ascending: false }).limit(5);
  if (error) return NextResponse.json({ announcements: [] });
  return NextResponse.json({ announcements: data || [] });
}
