import { NextResponse, type NextRequest } from "next/server";
import { MARKETING_ASSET_PATHS, getLocalDevelopmentAssetFallback } from "../../../lib/marketing-assets";

const ALLOWED_ASSET_NAMES = new Set(Object.values(MARKETING_ASSET_PATHS).map((value) => value.replace("/manus-storage/", "")));

export async function GET(_request: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  const { path } = await context.params;
  if (path.length !== 1 || !ALLOWED_ASSET_NAMES.has(path[0])) {
    return NextResponse.json({ error: "Asset not found" }, { status: 404 });
  }

  const assetPath = path[0];
  const forgeBaseUrl = process.env.BUILT_IN_FORGE_API_URL?.replace(/\/+$/, "");
  const forgeKey = process.env.BUILT_IN_FORGE_API_KEY;

  if (!forgeBaseUrl || !forgeKey) {
    const localFallback = getLocalDevelopmentAssetFallback(assetPath);
    if (localFallback) return NextResponse.redirect(localFallback, { status: 307 });
    return NextResponse.json({ error: "Asset service is not configured" }, { status: 503 });
  }

  try {
    const presignUrl = new URL("v1/storage/presign/get", `${forgeBaseUrl}/`);
    presignUrl.searchParams.set("path", assetPath);
    const response = await fetch(presignUrl, {
      headers: { Authorization: `Bearer ${forgeKey}` },
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });

    if (!response.ok) return NextResponse.json({ error: "Asset not found" }, { status: 404 });

    const payload = (await response.json()) as { url?: string };
    if (!payload.url) return NextResponse.json({ error: "Asset service returned an invalid response" }, { status: 502 });

    const target = new URL(payload.url);
    if (target.protocol !== "https:" || target.username || target.password) {
      return NextResponse.json({ error: "Asset service returned an unsafe URL" }, { status: 502 });
    }

    return NextResponse.redirect(target, { status: 307 });
  } catch {
    return NextResponse.json({ error: "Asset service is temporarily unavailable" }, { status: 502 });
  }
}
