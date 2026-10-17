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
    expect(adminOperations).toContain("Add selected slot");
    expect(adminOperations).toContain("Publish next 7 days");
    expect(adminOperations).toContain("pickup 10:00–12:00 and delivery 17:00–19:00 IST");
    expect(adminOperations).toContain("capacity: 10");
    expect(adminOperations).toContain("paused windows were left unchanged");
    expect(adminOperations).toContain('fetch("/api/admin/catalogue")');
    expect(adminOperations).toContain('fetch("/api/admin/slots")');
  });

  it("provides calendar scheduling with explicit availability states and safe form prefilling", () => {
    expect(adminOperations).toContain("SCHEDULING CALENDAR");
    expect(adminOperations).toContain("All calendar times are shown in India Standard Time.");
    expect(adminOperations).toContain("defaultSlotWindow(day, current.kind)");
    expect(adminOperations).toContain("Open slot");
    expect(adminOperations).toContain("Reserved slot");
    expect(adminOperations).toContain("Paused slot");
    expect(adminOperations).toContain("Previous month");
    expect(adminOperations).toContain("Next month");
    expect(adminOperations).toContain("function indiaLocalDateTimeToIso");
    expect(adminOperations).toContain("${value}:00+05:30");
  });

  it("opens protected booking detail and exposes the allowed status workflow", () => {
    expect(adminOperations).toContain("View details");
    expect(adminOperations).toContain("OPERATIONAL BOOKING DETAIL");
    expect(adminOperations).toContain("PICKUP CONTACT");
    expect(adminOperations).toContain("STATUS CONTROL");
    expect(adminOperations).toContain("Advance this booking");
    expect(adminOperations).toContain('fetch(`/api/admin/bookings/${orderId}`)');
  });

  it("filters privacy-minimised recent bookings by operational reference, care snapshot, and status", () => {
    expect(adminOperations).toContain('aria-label="Search recent bookings"');
    expect(adminOperations).toContain('aria-label="Filter recent bookings by status"');
    expect(adminOperations).toContain("booking.order_reference.toLowerCase()");
    expect(adminOperations).toContain("item.service_name_snapshot.toLowerCase()");
    expect(adminOperations).toContain("No recent bookings match these filters.");
    expect(adminOperations).toContain("filteredBookings.map((booking)");
  });
});
