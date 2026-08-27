import { NextResponse } from "next/server";
import { z } from "zod";
import { findActiveServiceArea } from "../../../lib/orders/server";

const postalCodeQuery = z.string().trim().regex(/^\d{6}$/, "Enter a valid six-digit pickup postal code.");
const availabilityPayload = z.object({ available: z.boolean() });
const developmentAvailabilityEndpoint = "https://dhobyexpert.vercel.app/api/serviceability";

async function lookupDevelopmentAvailability(postalCode: string) {
  const endpoint = new URL(developmentAvailabilityEndpoint);
  endpoint.searchParams.set("postalCode", postalCode);
  const response = await fetch(endpoint, { cache: "no-store" });
  if (!response.ok) throw new Error("The production availability endpoint did not respond.");
  return availabilityPayload.parse(await response.json());
}

export async function GET(request: Request) {
  const parsedPostalCode = postalCodeQuery.safeParse(new URL(request.url).searchParams.get("postalCode"));
  if (!parsedPostalCode.success) return NextResponse.json({ error: parsedPostalCode.error.issues[0]?.message || "Enter a valid pickup postal code." }, { status: 400 });
  try {
    const area = await findActiveServiceArea({ postalCode: parsedPostalCode.data });
    return NextResponse.json({ available: Boolean(area) });
  } catch (error) {
    if (process.env.NODE_ENV === "development") {
      try {
        // The managed preview has a documented legacy local Supabase-key mismatch.
        // Delegate its read-only answer to the stable server endpoint rather than
        // copying postal-code rules into the browser or preview source.
        return NextResponse.json(await lookupDevelopmentAvailability(parsedPostalCode.data));
      } catch {
        // Preserve the generic public failure response below if the read-only fallback is unavailable.
      }
    }
    return NextResponse.json({ error: "We could not check pickup availability." }, { status: 500 });
  }
}
