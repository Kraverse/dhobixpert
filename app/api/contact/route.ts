import { NextResponse } from "next/server";
import { createClient } from "../../../lib/supabase/server";

function clean(value: unknown, max: number) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const name = clean(body?.name, 120);
    const phone = clean(body?.phone, 30);
    const email = clean(body?.email, 254).toLowerCase();
    const topic = clean(body?.topic, 160);
    const message = clean(body?.message, 5000);

    if (name.length < 2 || phone.length < 7 || email.length < 5 || topic.length < 2 || message.length < 2) {
      return NextResponse.json({ error: "Please complete all contact fields before sending your message." }, { status: 400 });
    }
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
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

    if (error) return NextResponse.json({ error: "We could not send your message right now. Please try again." }, { status: 500 });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "We could not process your message right now." }, { status: 400 });
  }
}
