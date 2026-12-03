import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");

describe("security hardening boundaries", () => {
  it("bounds public contact request bodies and avoids caching responses", () => {
    const source = read("../app/api/contact/route.ts");
    expect(source).toContain("MAX_BODY_BYTES");
    expect(source).toContain("request.body?.getReader()");
    expect(source).toContain('"Cache-Control": "no-store"');
  });

  it("restricts contact-message inserts to submitted fields", () => {
    const sql = read("../supabase/migrations/20261203100000_contact_messages_column_grants.sql");
    expect(sql).toContain("revoke insert on table public.contact_messages");
    expect(sql).toContain("grant insert (user_id, name, phone, email, topic, message)");
  });

  it("releases both reserved slots on the first cancellation transition", () => {
    const sql = read("../supabase/migrations/20261203100500_release_cancelled_order_slots.sql");
    expect(sql).toContain("old.status is distinct from 'cancelled'");
    expect(sql).toContain("old.pickup_slot_id, old.delivery_slot_id");
    expect(sql).toContain("booked_count - 1");
  });

  it("checks the resolved authentication return URL origin", () => {
    const source = read("../app/_components/AuthPanel.tsx");
    expect(source).toContain("new URL(next, window.location.origin)");
    expect(source).toContain("target.origin !== window.location.origin");
  });

  it("limits the asset proxy to known filenames and HTTPS redirects", () => {
    const source = read("../app/manus-storage/[...path]/route.ts");
    expect(source).toContain("ALLOWED_ASSET_NAMES");
    expect(source).toContain("path.length !== 1");
    expect(source).toContain('target.protocol !== "https:"');
  });
});
