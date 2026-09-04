import { NextResponse, type NextRequest } from "next/server";
import { getLocalDevelopmentAssetFallback } from "../../../lib/marketing-assets";

const ALLOWED_ASSET_PREFIXES = [
  "dhobyexpert-",
  "foldingdhobixpert_",
  "drycleaningdh_",
  "ironpressdb_",
  "premiumcare_",
] as const;

export async function GET(request: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  const { path } = await context.params;
  const assetPath = path.join("/");

  if (!ALLOWED_ASSET_PREFIXES.some((prefix) => assetPath.startsWith(prefix))) {
    return NextResponse.json({ error: "Asset not found" }, { status: 404 });
  }

  const forgeBaseUrl = process.env.BUILT_IN_FORGE_API_URL?.replace(/\/+$/, "");
  const forgeKey = process.env.BUILT_IN_FORGE_API_KEY;

  if (!forgeBaseUrl || !forgeKey) {
    const localFallback = getLocalDevelopmentAssetFallback(assetPath);
    if (localFallback) {
      return NextResponse.redirect(localFallback, { status: 307 });
    }

    return NextResponse.json({ error: "Asset service is not configured" }, { status: 503 });
  }

  const presignUrl = new URL("v1/storage/presign/get", `${forgeBaseUrl}/`);
  presignUrl.searchParams.set("path", assetPath);

  const response = await fetch(presignUrl, {
    headers: { Authorization: `Bearer ${forgeKey}` },
    cache: "no-store",
  });

  if (!response.ok) {
    return NextResponse.json({ error: "Asset not found" }, { status: 404 });
  }

  const payload = (await response.json()) as { url?: string };
  if (!payload.url) {
    return NextResponse.json({ error: "Asset service returned an invalid response" }, { status: 502 });
  }

  return NextResponse.redirect(payload.url, { status: 307 });
}
