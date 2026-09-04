import { describe, expect, it } from "vitest";
import { MARKETING_ASSET_PATHS, getLocalDevelopmentAssetFallback } from "../src/lib/marketing-assets";

describe("marketing asset delivery", () => {
  it("provides a credential-free local-development fallback for every active managed asset", () => {
    for (const assetPath of Object.values(MARKETING_ASSET_PATHS)) {
      const assetKey = assetPath.replace("/manus-storage/", "");
      expect(getLocalDevelopmentAssetFallback(assetKey)).toMatch(/^https:\/\/files\.manuscdn\.com\//);
    }
  });

  it("does not create an external fallback for an unknown managed asset", () => {
    expect(getLocalDevelopmentAssetFallback("dhobyexpert-unknown.jpg")).toBeUndefined();
  });
});
