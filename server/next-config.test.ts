import { describe, expect, it } from "vitest";
import nextConfig from "../next.config";

describe("Next.js preview configuration", () => {
  it("allows the managed preview proxy and loopback bridge to request development chunks", () => {
    expect(nextConfig.allowedDevOrigins).toEqual([
      "3000-ihbtqezr4d0x57rh5fqjc-5c0b030f.sg1.manus.computer",
      "127.0.0.1",
    ]);
  });
});
