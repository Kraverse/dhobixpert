import { NextResponse } from "next/server";
import { createClient } from "../../../lib/supabase/server";

function publicHomeUrl(request: Request) {
  const origin = request.headers.get("origin");

  try {
    const requestUrl = new URL(request.url);
    const originUrl = origin ? new URL(origin) : requestUrl;
    const forwardedHost = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim();

    if (!forwardedHost || originUrl.host === forwardedHost) return new URL("/", originUrl);
  } catch {
    // The request URL is the final safe fallback for malformed proxy headers.
  }

  return new URL("/", request.url);
}

export async function POST(request: Request) {
  const supabase = await createClient();
  await supabase.auth.signOut();
  return NextResponse.redirect(publicHomeUrl(request), { status: 303 });
}
