import { NextResponse } from "next/server";
import { createClient } from "../supabase/server";

export async function requireApiUser() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { response: NextResponse.json({ error: "Authentication is required." }, { status: 401 }) };
  return { supabase, user };
}

export function invalidInputResponse(message: string) {
  return NextResponse.json({ error: message }, { status: 400 });
}
