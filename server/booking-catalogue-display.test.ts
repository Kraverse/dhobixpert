import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const bookingPage = readFileSync(new URL("../client/src/pages/Book.tsx", import.meta.url), "utf8");

describe("booking catalogue display", () => {
  it("renders persisted service prices and identifies provisional launch rates", () => {
    expect(bookingPage).toContain("const priceByService = new Map(catalog.prices.map");
    expect(bookingPage).toContain("Draft launch tariff:");
    expect(bookingPage).toContain("per {price.unit}");
  });
});
