import { describe, expect, it } from "vitest";
import nextConfig from "../next.config";

describe("Next.js preview configuration", () => {
  it("allows rotating managed preview proxies and local bridges to request development chunks", () => {
    expect(nextConfig.allowedDevOrigins).toEqual(
      expect.arrayContaining(["*.sg1.manus.computer", "*.manus.computer", "localhost", "127.0.0.1"])
    );
  });
});
