import { describe, expect, it } from "vitest";
import nextConfig from "../next.config";

describe("Next.js preview configuration", () => {
  it("allows the managed preview proxy and loopback bridge to request development chunks", () => {
    expect(nextConfig.allowedDevOrigins).toEqual([
      "*.sg1.manus.computer",
      "*.manus.computer",
      "localhost",
      "127.0.0.1",
    ]);
  });
});
