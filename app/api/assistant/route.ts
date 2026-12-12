import { NextResponse } from "next/server";

const SYSTEM_PROMPT = `You are the DhobiXpert website assistant. Help visitors understand laundry services and how to use the website.
Services: Laundry, Dry Cleaning, Iron & Press, and Premium Care.
Customers can check current pickup coverage by entering their PIN code, then choose services, a saved or new address, and available pickup and delivery windows on the booking page.
The server calculates the quote from the live catalogue. The final garment amount may be confirmed after the team inspects the order; never invent a price.
Cash on delivery is currently active. Online and UPI payments are not enabled until a verified payment gateway is configured.
Customers sign in to view their orders and live status timeline. Never claim an order has been booked, changed, paid, or tracked based on this chat.
Do not invent coverage, slots, turnaround guarantees, rates, policies, or order details. Direct booking questions to /book, tracking to /tracking, and support to hello@dhobixpert.com or +91 93230 25779.
Keep answers concise, friendly, and practical. If unsure, say so and direct the visitor to the contact page.`;

export async function POST(request: Request) {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) return NextResponse.json({ error: "The website assistant is temporarily unavailable. Please use the Contact page." }, { status: 503 });

  const body = await request.json().catch(() => null);
  const message = typeof body?.message === "string" ? body.message.trim() : "";
  if (!message || message.length > 600) {
    return NextResponse.json({ error: "Enter a message of 1–600 characters." }, { status: 400 });
  }

  try {
    const upstream = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: process.env.GROQ_MODEL || "llama-3.1-8b-instant",
        messages: [{ role: "system", content: SYSTEM_PROMPT }, { role: "user", content: message }],
        temperature: 0.2,
        max_tokens: 240,
      }),
      signal: AbortSignal.timeout(15_000),
    });
    const payload = await upstream.json().catch(() => ({}));
    if (!upstream.ok) return NextResponse.json({ error: "I can't answer right now. Please try again or contact the DhobiXpert team." }, { status: 502 });
    const answer = payload.choices?.[0]?.message?.content;
    if (typeof answer !== "string" || !answer.trim()) {
      return NextResponse.json({ error: "I couldn't prepare an answer. Please try again." }, { status: 502 });
    }
    return NextResponse.json({ answer: answer.trim() });
  } catch {
    return NextResponse.json({ error: "The assistant timed out. Please try again or contact the DhobiXpert team." }, { status: 504 });
  }
}
