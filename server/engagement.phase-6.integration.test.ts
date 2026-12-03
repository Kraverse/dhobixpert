import { afterEach, describe, expect, it } from "vitest";
import { hasSupabaseTestCredentials } from "./test-helpers/supabase-test-env";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const fixture = { users: [] as string[], orders: [] as string[], slots: [] as string[], services: [] as string[], categories: [] as string[], areas: [] as string[] };

function config() {
  const rawUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!rawUrl || !anonKey || !serviceRoleKey) throw new Error("Supabase test credentials are unavailable.");
  return { url: rawUrl.replace(/\/rest\/v1\/?$/, "").replace(/\/$/, ""), anonKey, serviceRoleKey };
}

async function cleanup(admin: SupabaseClient) {
  if (fixture.orders.length) await admin.from("reviews").delete().in("order_id", fixture.orders);
  if (fixture.orders.length) await admin.from("orders").delete().in("id", fixture.orders);
  if (fixture.slots.length) await admin.from("time_slots").delete().in("id", fixture.slots);
  if (fixture.services.length) await admin.from("service_prices").delete().in("service_id", fixture.services);
  if (fixture.services.length) await admin.from("services").delete().in("id", fixture.services);
  if (fixture.categories.length) await admin.from("service_categories").delete().in("id", fixture.categories);
  if (fixture.areas.length) await admin.from("service_areas").delete().in("id", fixture.areas);
  await Promise.all(fixture.users.splice(0).map((id) => admin.auth.admin.deleteUser(id)));
  fixture.orders.splice(0); fixture.slots.splice(0); fixture.services.splice(0); fixture.categories.splice(0); fixture.areas.splice(0);
}

afterEach(async () => { const { url, serviceRoleKey } = config(); await cleanup(createClient(url, serviceRoleKey, { auth: { autoRefreshToken: false, persistSession: false } })); });

describe.skipIf(!hasSupabaseTestCredentials)("Phase 6 engagement and payment-readiness safeguards", () => {
  it("keeps notices and reviews customer-isolated, permits only delivered-order reviews, protects moderation, and never changes pending payment state", async () => {
    const { url, anonKey, serviceRoleKey } = config();
    const admin = createClient(url, serviceRoleKey, { auth: { autoRefreshToken: false, persistSession: false } });
    const suffix = `${Date.now()}${Math.random().toString(16).slice(2, 7)}`;
    const city = `Engagement ${suffix}`;
    const postalCode = String(Date.now()).slice(-6);
    const password = `Engagement!${suffix}A9`;
    const createUser = async (prefix: string) => { const result = await admin.auth.admin.createUser({ email: `${prefix}-${suffix}@mailinator.com`, password, email_confirm: true }); expect(result.error).toBeNull(); fixture.users.push(result.data.user!.id); return result.data.user!; };
    const customer = await createUser("phase6-customer");
    const otherCustomer = await createUser("phase6-other");
    const operator = await createUser("phase6-admin");
    expect((await admin.from("profiles").update({ role: "admin" }).eq("id", operator.id)).error).toBeNull();
    const { data: area } = await admin.from("service_areas").insert({ name: `ENGAGEMENT AREA ${suffix}`, city, state: "Test State", postal_codes: [postalCode], active: true, delivery_fee: 0, minimum_order: 0 }).select().single();
    fixture.areas.push(area!.id);
    const { data: category } = await admin.from("service_categories").insert({ name: `ENGAGEMENT CATEGORY ${suffix}`, slug: `engagement-category-${suffix}`, is_active: true, sort_order: 1 }).select().single();
    fixture.categories.push(category!.id);
    const { data: service } = await admin.from("services").insert({ category_id: category!.id, name: "Engagement Laundry", slug: `engagement-laundry-${suffix}`, pricing_type: "per_kg", is_active: true }).select().single();
    fixture.services.push(service!.id);
    expect((await admin.from("service_prices").insert({ service_id: service!.id, price: 40, unit: "kg", is_active: true })).error).toBeNull();
    const future = (days: number, hour: number) => { const value = new Date(); value.setUTCDate(value.getUTCDate() + days); value.setUTCHours(hour, 0, 0, 0); return value.toISOString(); };
    const { data: slots } = await admin.from("time_slots").insert([{ service_area_id: area!.id, kind: "pickup", starts_at: future(7, 9), ends_at: future(7, 11), capacity: 10, active: true }, { service_area_id: area!.id, kind: "delivery", starts_at: future(8, 10), ends_at: future(8, 12), capacity: 10, active: true }]).select();
    fixture.slots.push(...slots!.map((slot) => slot.id));
    const { data: address } = await admin.from("addresses").insert({ user_id: customer.id, label: "Engagement address", full_name: "Engagement Customer", phone: "+919999999999", address_line: "6 Engagement Road", city, state: "Test State", postal_code: postalCode, is_default: true }).select().single();
    const { data: orderRows, error: orderError } = await admin.rpc("create_order_from_quote", { p_user_id: customer.id, p_address_id: address!.id, p_pickup_slot_id: slots!.find((slot) => slot.kind === "pickup")!.id, p_delivery_slot_id: slots!.find((slot) => slot.kind === "delivery")!.id, p_items: [{ service_id: service!.id, quantity: 2 }], p_special_instructions: null });
    expect(orderError).toBeNull();
    const order = orderRows![0]; fixture.orders.push(order.order_id);
    const customerClient = createClient(url, anonKey, { auth: { autoRefreshToken: false, persistSession: false } });
    const otherClient = createClient(url, anonKey, { auth: { autoRefreshToken: false, persistSession: false } });
    await customerClient.auth.signInWithPassword({ email: customer.email!, password });
    await otherClient.auth.signInWithPassword({ email: otherCustomer.email!, password });
    const { data: ownNotices } = await customerClient.from("notifications").select("kind, order_id").eq("order_id", order.order_id);
    expect(ownNotices).toContainEqual(expect.objectContaining({ kind: "order_created", order_id: order.order_id }));
    const { data: hiddenNotices } = await otherClient.from("notifications").select("id").eq("order_id", order.order_id);
    expect(hiddenNotices).toEqual([]);
    const { error: prematureReviewError } = await customerClient.from("reviews").insert({ order_id: order.order_id, user_id: customer.id, rating: 5, title: "Too early", body: "This must be rejected before delivery." });
    expect(prematureReviewError).not.toBeNull();
    for (const nextStatus of ["confirmed", "pickup_scheduled", "picked_up", "processing", "ready_for_delivery", "out_for_delivery", "delivered"]) {
      const { error } = await admin.rpc("transition_order_status", { p_order_id: order.order_id, p_next_status: nextStatus, p_actor_id: operator.id, p_note: `Phase 6 ${nextStatus}` });
      expect(error).toBeNull();
    }
    const { data: delivered } = await admin.from("orders").select("status, payment_status").eq("id", order.order_id).single();
    expect(delivered).toMatchObject({ status: "delivered", payment_status: "pending" });
    const { data: review, error: reviewError } = await customerClient.from("reviews").insert({ order_id: order.order_id, user_id: customer.id, rating: 5, title: "Thoughtful care", body: "The delivered order arrived carefully finished and on schedule." }).select("id, status").single();
    expect(reviewError).toBeNull(); expect(review).toMatchObject({ status: "pending" });
    const { data: leakedReview } = await otherClient.from("reviews").select("id").eq("id", review!.id);
    expect(leakedReview).toEqual([]);
    const { data: publicBefore } = await createClient(url, anonKey, { auth: { autoRefreshToken: false, persistSession: false } }).from("reviews").select("id").eq("id", review!.id);
    expect(publicBefore).toBeNull();
    const { data: customerReviewNotices } = await customerClient.from("notifications").select("kind").eq("order_id", order.order_id);
    expect(customerReviewNotices?.some((notice) => notice.kind === "review_submitted")).toBe(true);
    const { data: customerAlerts } = await customerClient.from("operational_alerts").select("id").eq("review_id", review!.id);
    expect(customerAlerts).toEqual([]);
    const { data: ownerAlerts } = await admin.from("operational_alerts").select("category, review_id").eq("review_id", review!.id);
    expect(ownerAlerts).toContainEqual(expect.objectContaining({ category: "review_submitted", review_id: review!.id }));
    expect((await admin.from("reviews").update({ status: "approved", moderated_by_profile_id: operator.id, moderated_at: new Date().toISOString() }).eq("id", review!.id)).error).toBeNull();
    const { data: publicAfter } = await createClient(url, anonKey, { auth: { autoRefreshToken: false, persistSession: false } }).from("reviews").select("id").eq("id", review!.id);
    expect(publicAfter).toBeNull();
    const { data: serverApprovedReview } = await admin.from("reviews").select("id, title, rating, user_id, order_id").eq("id", review!.id).eq("status", "approved").single();
    expect(serverApprovedReview).toMatchObject({ id: review!.id, title: "Thoughtful care", rating: 5 });
    const { data: finalPayment } = await admin.from("orders").select("payment_status").eq("id", order.order_id).single();
    expect(finalPayment?.payment_status).toBe("pending");
  }, 60_000);
});
