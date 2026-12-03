import { afterEach, describe, expect, it } from "vitest";
import { hasSupabaseTestCredentials } from "./test-helpers/supabase-test-env";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const fixture = { userIds: [] as string[], orderIds: [] as string[], slotIds: [] as string[], serviceIds: [] as string[], categoryIds: [] as string[], areaIds: [] as string[] };

function config() {
  const rawUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!rawUrl || !anonKey || !serviceRoleKey) throw new Error("Supabase test credentials are unavailable.");
  return { url: rawUrl.replace(/\/rest\/v1\/?$/, "").replace(/\/$/, ""), anonKey, serviceRoleKey };
}

async function cleanup(admin: SupabaseClient) {
  if (fixture.orderIds.length) await admin.from("orders").delete().in("id", fixture.orderIds);
  if (fixture.slotIds.length) await admin.from("time_slots").delete().in("id", fixture.slotIds);
  if (fixture.serviceIds.length) await admin.from("service_prices").delete().in("service_id", fixture.serviceIds);
  if (fixture.serviceIds.length) await admin.from("services").delete().in("id", fixture.serviceIds);
  if (fixture.categoryIds.length) await admin.from("service_categories").delete().in("id", fixture.categoryIds);
  if (fixture.areaIds.length) await admin.from("service_areas").delete().in("id", fixture.areaIds);
  await Promise.all(fixture.userIds.splice(0).map((id) => admin.auth.admin.deleteUser(id)));
  fixture.orderIds.splice(0); fixture.slotIds.splice(0); fixture.serviceIds.splice(0); fixture.categoryIds.splice(0); fixture.areaIds.splice(0);
}

afterEach(async () => { const { url, serviceRoleKey } = config(); await cleanup(createClient(url, serviceRoleKey, { auth: { autoRefreshToken: false, persistSession: false } })); });

describe.skipIf(!hasSupabaseTestCredentials)("Phase 5 secure booking and order lifecycle", () => {
  it("creates a below-configured-minimum server-priced order with snapshots, rejects invalid data, isolates customers, and records valid status transitions", async () => {
    const { url, anonKey, serviceRoleKey } = config();
    const admin = createClient(url, serviceRoleKey, { auth: { autoRefreshToken: false, persistSession: false } });
    const suffix = `${Date.now()}${Math.random().toString(16).slice(2, 7)}`;
    const password = `Phase5!${suffix}A9`;
    const createUser = async (prefix: string) => {
      const result = await admin.auth.admin.createUser({ email: `${prefix}-${suffix}@mailinator.com`, password, email_confirm: true });
      expect(result.error).toBeNull(); fixture.userIds.push(result.data.user!.id); return result.data.user!;
    };
    const customer = await createUser("phase5-customer");
    const otherCustomer = await createUser("phase5-other");
    const operator = await createUser("phase5-operator");
    expect((await admin.from("profiles").update({ role: "admin" }).eq("id", operator.id)).error).toBeNull();

    const { data: area, error: areaError } = await admin.from("service_areas").insert({ name: `TEST PIN COVERAGE ${suffix}`, city: "Booking Test", state: "Test State", postal_codes: ["424242"], active: true, delivery_fee: 18.5, minimum_order: 999 }).select().single();
    expect(areaError).toBeNull(); fixture.areaIds.push(area!.id);
    const { data: category, error: categoryError } = await admin.from("service_categories").insert({ name: `TEST CATEGORY ${suffix}`, slug: `test-category-${suffix}`, is_active: true, sort_order: 1 }).select().single();
    expect(categoryError).toBeNull(); fixture.categoryIds.push(category!.id);
    const { data: service, error: serviceError } = await admin.from("services").insert({ category_id: category!.id, name: "Test Pressing", slug: `test-pressing-${suffix}`, pricing_type: "per_piece", is_active: true }).select().single();
    expect(serviceError).toBeNull(); fixture.serviceIds.push(service!.id);
    expect((await admin.from("service_prices").insert({ service_id: service!.id, price: 1.25, unit: "piece", is_active: true })).error).toBeNull();
    const future = (days: number, hour: number) => { const date = new Date(); date.setUTCDate(date.getUTCDate() + days); date.setUTCHours(hour, 0, 0, 0); return date.toISOString(); };
    const slotsPayload = [
      { service_area_id: area!.id, kind: "pickup", starts_at: future(2, 9), ends_at: future(2, 11), capacity: 2, active: true },
      { service_area_id: area!.id, kind: "delivery", starts_at: future(3, 11), ends_at: future(3, 13), capacity: 2, active: true },
    ];
    const { data: slots, error: slotsError } = await admin.from("time_slots").insert(slotsPayload).select();
    expect(slotsError).toBeNull(); fixture.slotIds.push(...slots!.map((slot) => slot.id));
    const pickupSlot = slots!.find((slot) => slot.kind === "pickup")!;
    const deliverySlot = slots!.find((slot) => slot.kind === "delivery")!;
    const { data: address, error: addressError } = await admin.from("addresses").insert({ user_id: customer.id, label: "Covered PIN with mismatched city", full_name: "Booking Test", phone: "+919999999999", address_line: "42 Coverage Road", city: "Different Saved City", state: "Different State", postal_code: "424242", is_default: true }).select().single();
    expect(addressError).toBeNull();
    const { data: outsideAddress, error: outsideAddressError } = await admin.from("addresses").insert({ user_id: customer.id, label: "Outside", full_name: "Booking Test", phone: "+919999999999", address_line: "No Service Road", city: "Different Saved City", state: "Different State", postal_code: "999999", is_default: false }).select().single();
    expect(outsideAddressError).toBeNull();

    const { data: createdRows, error: createError } = await admin.rpc("create_order_from_quote", { p_user_id: customer.id, p_address_id: address!.id, p_pickup_slot_id: pickupSlot.id, p_delivery_slot_id: deliverySlot.id, p_items: [{ service_id: service!.id, quantity: 1 }], p_special_instructions: "Press with care" });
    expect(createError).toBeNull();
    const created = createdRows![0]; fixture.orderIds.push(created.order_id);
    expect(Number(created.subtotal)).toBe(1.25);
    expect(Number(created.delivery_fee)).toBe(18.5);
    expect(Number(created.total_amount)).toBe(19.75);
    expect(created.status).toBe("pending");

    const { data: storedOrder } = await admin.from("orders").select("subtotal, delivery_fee, total_amount, pickup_address_snapshot").eq("id", created.order_id).single();
    expect(Number(storedOrder!.subtotal)).toBe(1.25);
    expect(storedOrder!.pickup_address_snapshot).toMatchObject({ address_line: "42 Coverage Road", postal_code: "424242", city: "Different Saved City" });
    const { data: storedItems } = await admin.from("order_items").select("service_name_snapshot, quantity, unit_price_snapshot, line_total").eq("order_id", created.order_id);
    expect(storedItems).toHaveLength(1);
    expect(storedItems![0]).toMatchObject({ service_name_snapshot: "Test Pressing", quantity: 1, unit_price_snapshot: 1.25, line_total: 1.25 });
    const { data: initialHistory } = await admin.from("order_status_history").select("previous_status, next_status, note").eq("order_id", created.order_id);
    expect(initialHistory).toHaveLength(1);
    expect(initialHistory![0]).toMatchObject({ previous_status: null, next_status: "pending" });
    const { data: slotCounts } = await admin.from("time_slots").select("id, booked_count").in("id", [pickupSlot.id, deliverySlot.id]);
    expect(slotCounts?.every((slot) => slot.booked_count === 1)).toBe(true);

    const { error: outsideAreaError } = await admin.rpc("create_order_from_quote", { p_user_id: customer.id, p_address_id: outsideAddress!.id, p_pickup_slot_id: pickupSlot.id, p_delivery_slot_id: deliverySlot.id, p_items: [{ service_id: service!.id, quantity: 1 }], p_special_instructions: null });
    expect(outsideAreaError?.message).toContain("outside the current service area");
    const { error: malformedItemError } = await admin.rpc("create_order_from_quote", { p_user_id: customer.id, p_address_id: address!.id, p_pickup_slot_id: pickupSlot.id, p_delivery_slot_id: deliverySlot.id, p_items: [{ service_id: service!.id, quantity: 0 }], p_special_instructions: null });
    expect(malformedItemError?.message).toContain("Invalid service item");

    const customerClient = createClient(url, anonKey, { auth: { autoRefreshToken: false, persistSession: false } });
    expect((await customerClient.auth.signInWithPassword({ email: customer.email!, password })).error).toBeNull();
    const { data: ownOrders, error: ownOrderError } = await customerClient.from("orders").select("id, order_reference");
    expect(ownOrderError).toBeNull(); expect(ownOrders).toHaveLength(1);
    const otherClient = createClient(url, anonKey, { auth: { autoRefreshToken: false, persistSession: false } });
    expect((await otherClient.auth.signInWithPassword({ email: otherCustomer.email!, password })).error).toBeNull();
    const { data: leakedOrders, error: leakError } = await otherClient.from("orders").select("id").eq("id", created.order_id);
    expect(leakError).toBeNull(); expect(leakedOrders).toEqual([]);
    const { data: leakedItems, error: leakedItemError } = await otherClient.from("order_items").select("id").eq("order_id", created.order_id);
    expect(leakedItemError).toBeNull(); expect(leakedItems).toEqual([]);
    const { data: leakedHistory, error: leakedHistoryError } = await otherClient.from("order_status_history").select("id").eq("order_id", created.order_id);
    expect(leakedHistoryError).toBeNull(); expect(leakedHistory).toEqual([]);

    const { data: confirmed, error: confirmedError } = await admin.rpc("transition_order_status", { p_order_id: created.order_id, p_next_status: "confirmed", p_actor_id: operator.id, p_note: "Confirmed for test" });
    expect(confirmedError).toBeNull(); expect(confirmed.status).toBe("confirmed");
    const { error: invalidTransitionError } = await admin.rpc("transition_order_status", { p_order_id: created.order_id, p_next_status: "delivered", p_actor_id: operator.id, p_note: null });
    expect(invalidTransitionError?.message).toContain("Invalid order status transition");
    const { data: completeHistory } = await admin.from("order_status_history").select("previous_status, next_status, note").eq("order_id", created.order_id).order("created_at");
    expect(completeHistory).toHaveLength(2);
    expect(completeHistory![1]).toMatchObject({ previous_status: "pending", next_status: "confirmed", note: "Confirmed for test" });
  }, 45_000);
});
