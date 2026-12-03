import { NextResponse } from "next/server";
import { createClient } from "../../../lib/supabase/server";

const MAX_BODY_BYTES = 8 * 1024;

function clean(value: unknown, max: number) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export async function POST(request: Request) {
  try {
    const declaredLength = Number(request.headers.get("content-length") || 0);
    if (declaredLength > MAX_BODY_BYTES) {
      return NextResponse.json({ error: "Message is too large." }, { status: 413, headers: { "Cache-Control": "no-store" } });
    }

    if (!request.headers.get("content-type")?.toLowerCase().includes("application/json")) {
      return NextResponse.json({ error: "Unsupported request format." }, { status: 415, headers: { "Cache-Control": "no-store" } });
    }

    const reader = request.body?.getReader();
    if (!reader) {
      return NextResponse.json({ error: "A message is required." }, { status: 400, headers: { "Cache-Control": "no-store" } });
    }

    const chunks: Uint8Array[] = [];
    let totalBytes = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      totalBytes += value.byteLength;
      if (totalBytes > MAX_BODY_BYTES) {
        await reader.cancel();
        return NextResponse.json({ error: "Message is too large." }, { status: 413, headers: { "Cache-Control": "no-store" } });
      }
      chunks.push(value);
    }
    reader.releaseLock();

    const bytes = new Uint8Array(totalBytes);
    let offset = 0;
    for (const chunk of chunks) {
      bytes.set(chunk, offset);
      offset += chunk.byteLength;
    }
    const body = JSON.parse(new TextDecoder().decode(bytes)) as Record<string, unknown>;

    const name = clean(body?.name, 120);
    const phone = clean(body?.phone, 30);
    const email = clean(body?.email, 254).toLowerCase();
    const topic = clean(body?.topic, 160);
    const message = clean(body?.message, 5000);

    if (name.length < 2 || phone.length < 7 || email.length < 5 || topic.length < 2 || message.length < 2) {
      return NextResponse.json({ error: "Please complete all contact fields before sending your message." }, { status: 400, headers: { "Cache-Control": "no-store" } });
    }
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400, headers: { "Cache-Control": "no-store" } });
    }

    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    const { error } = await supabase.from("contact_messages").insert({
      user_id: user?.id || null,
      name,
      phone,
      email,
      topic,
      message,
    });

    if (error) return NextResponse.json({ error: "We could not send your message right now. Please try again." }, { status: 500, headers: { "Cache-Control": "no-store" } });
    return NextResponse.json({ success: true }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "We could not process your message right now." }, { status: 400, headers: { "Cache-Control": "no-store" } });
  }
}
