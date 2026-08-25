import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const adminOperations = readFileSync(new URL("../app/_components/AdminOperations.tsx", import.meta.url), "utf8");

describe("owner dashboard asynchronous states", () => {
  it("shows loading and retry states before it can truthfully render empty data", () => {
    expect(adminOperations).toContain('const [isLoading, setIsLoading] = useState(true)');
    expect(adminOperations).toContain("Loading recent customer bookings…");
    expect(adminOperations).toContain("Operational data could not be loaded. Check your connection and try again.");
    expect(adminOperations).toContain("Retry loading");
  });

  it("renders the protected commercial-rate and future-slot controls", () => {
    expect(adminOperations).toContain("Current service rates");
    expect(adminOperations).toContain("Save rate");
    expect(adminOperations).toContain("FUTURE AVAILABILITY");
    expect(adminOperations).toContain("Add slot");
    expect(adminOperations).toContain('fetch("/api/admin/catalogue")');
    expect(adminOperations).toContain('fetch("/api/admin/slots")');
  });
});
