import { NextResponse } from "next/server";
import { z } from "zod";
import { findActiveServiceArea } from "../../../lib/orders/server";

const postalCodeQuery = z.string().trim().regex(/^\d{6}$/, "Enter a valid six-digit pickup postal code.");

export async function GET(request: Request) {
  const parsedPostalCode = postalCodeQuery.safeParse(new URL(request.url).searchParams.get("postalCode"));
  if (!parsedPostalCode.success) return NextResponse.json({ error: parsedPostalCode.error.issues[0]?.message || "Enter a valid pickup postal code." }, { status: 400 });
  try {
    const area = await findActiveServiceArea({ postalCode: parsedPostalCode.data });
    return NextResponse.json({ available: Boolean(area) });
  } catch {
    return NextResponse.json({ error: "We could not check pickup availability." }, { status: 500 });
  }
}
