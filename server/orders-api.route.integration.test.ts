import { afterEach, describe, expect, it, vi } from "vitest";
import { hasSupabaseTestCredentials } from "./test-helpers/supabase-test-env";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const orderUserMock = vi.hoisted(() => vi.fn());
vi.mock("../lib/orders/server", () => ({ requireOrderUser: orderUserMock }));

import { GET as listOrders } from "../app/api/orders/route";
import { GET as trackOrder } from "../app/api/orders/[reference]/route";

const fixture = { users: [] as string[], orders: [] as string[], slots: [] as string[], services: [] as string[], categories: [] as string[], areas: [] as string[] };

function config() {
  const rawUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!rawUrl || !anonKey || !serviceRoleKey) throw new Error("Supabase test credentials are unavailable.");
  return { url: rawUrl.replace(/\/rest\/v1\/?$/, "").replace(/\/$/, ""), anonKey, serviceRoleKey };
}

afterEach(async () => {
  orderUserMock.mockReset();
  if (!hasSupabaseTestCredentials) return;
  const { url, serviceRoleKey } = config();
  const admin = createClient(url, serviceRoleKey, { auth: { autoRefreshToken: false, persistSession: false } });
  if (fixture.orders.length) await admin.from("orders").delete().in("id", fixture.orders);
  if (fixture.slots.length) await admin.from("time_slots").delete().in("id", fixture.slots);
  if (fixture.services.length) await admin.from("service_prices").delete().in("service_id", fixture.services);
  if (fixture.services.length) await admin.from("services").delete().in("id", fixture.services);
  if (fixture.categories.length) await admin.from("service_categories").delete().in("id", fixture.categories);
  if (fixture.areas.length) await admin.from("service_areas").delete().in("id", fixture.areas);
  await Promise.all(fixture.users.splice(0).map((id) => admin.auth.admin.deleteUser(id)));
  fixture.orders.splice(0); fixture.slots.splice(0); fixture.services.splice(0); fixture.categories.splice(0); fixture.areas.splice(0);
});

describe.skipIf(!hasSupabaseTestCredentials)("Phase 5 order API routes", () => {
  it("returns a customer’s live order history and tracking state, while hiding the same order from another customer", async () => {
    const { url, anonKey, serviceRoleKey } = config();
    const admin = createClient(url, serviceRoleKey, { auth: { autoRefreshToken: false, persistSession: false } });
    const suffix = `${Date.now()}${Math.random().toString(16).slice(2, 7)}`;
    const password = `RouteP5!${suffix}A9`;
    const createUser = async (prefix: string) => { const result = await admin.auth.admin.createUser({ email: `${prefix}-${suffix}@mailinator.com`, password, email_confirm: true }); expect(result.error).toBeNull(); fixture.users.push(result.data.user!.id); return result.data.user!; };
    const customer = await createUser("phase5-route-customer");
    const otherCustomer = await createUser("phase5-route-other");
    const { data: area } = await admin.from("service_areas").insert({ name: `ROUTE AREA ${suffix}`, city: "Route Test", state: "Test State", postal_codes: ["515151"], active: true, delivery_fee: 0, minimum_order: 0 }).select().single();
    fixture.areas.push(area!.id);
    const { data: category } = await admin.from("service_categories").insert({ name: `ROUTE CATEGORY ${suffix}`, slug: `route-category-${suffix}`, is_active: true, sort_order: 1 }).select().single();
    fixture.categories.push(category!.id);
    const { data: service } = await admin.from("services").insert({ category_id: category!.id, name: "Route Test Laundry", slug: `route-test-laundry-${suffix}`, pricing_type: "per_kg", is_active: true }).select().single();
    fixture.services.push(service!.id);
    await admin.from("service_prices").insert({ service_id: service!.id, price: 45, unit: "kg", is_active: true });
    const future = (days: number, hour: number) => { const date = new Date(); date.setUTCDate(date.getUTCDate() + days); date.setUTCHours(hour, 0, 0, 0); return date.toISOString(); };
    const { data: slots } = await admin.from("time_slots").insert([{ service_area_id: area!.id, kind: "pickup", starts_at: future(2, 9), ends_at: future(2, 11), capacity: 1, active: true }, { service_area_id: area!.id, kind: "delivery", starts_at: future(3, 10), ends_at: future(3, 12), capacity: 1, active: true }]).select();
    fixture.slots.push(...slots!.map((slot) => slot.id));
    const { data: address } = await admin.from("addresses").insert({ user_id: customer.id, label: "Route address", full_name: "Route Customer", phone: "+919999999999", address_line: "15 Route Lane", city: "Route Test", state: "Test State", postal_code: "515151", is_default: true }).select().single();
    const { data: created } = await admin.rpc("create_order_from_quote", { p_user_id: customer.id, p_address_id: address!.id, p_pickup_slot_id: slots!.find((slot) => slot.kind === "pickup")!.id, p_delivery_slot_id: slots!.find((slot) => slot.kind === "delivery")!.id, p_items: [{ service_id: service!.id, quantity: 3 }], p_special_instructions: "Route check" });
    const order = created![0]; fixture.orders.push(order.order_id);
    const customerClient = createClient(url, anonKey, { auth: { autoRefreshToken: false, persistSession: false } });
    await customerClient.auth.signInWithPassword({ email: customer.email!, password });
    orderUserMock.mockResolvedValue({ user: customer, supabase: customerClient });
    const listResponse = await listOrders();
    expect(listResponse.status).toBe(200);
    const listPayload = await listResponse.json();
    expect(listPayload.orders).toHaveLength(1);
    expect(listPayload.orders[0]).toMatchObject({ order_reference: order.order_reference, status: "pending" });
    expect(listPayload.orders[0].items[0]).toMatchObject({ service_name_snapshot: "Route Test Laundry", quantity: 3, unit_snapshot: "kg" });
    expect(listPayload.orders[0].pickupSlot).toMatchObject({ id: slots!.find((slot) => slot.kind === "pickup")!.id, kind: "pickup" });
    const trackedResponse = await trackOrder(new Request(`http://localhost/api/orders/${order.order_reference}`), { params: Promise.resolve({ reference: order.order_reference }) });
    expect(trackedResponse.status).toBe(200);
    const trackedPayload = await trackedResponse.json();
    expect(trackedPayload.order).toMatchObject({ order_reference: order.order_reference, total_amount: 135 });
    expect(trackedPayload.items[0]).toMatchObject({ service_name_snapshot: "Route Test Laundry", line_total: 135 });
    expect(trackedPayload.history[0]).toMatchObject({ next_status: "pending" });
    expect(trackedPayload.pickupSlot).toMatchObject({ kind: "pickup" });
    const otherClient = createClient(url, anonKey, { auth: { autoRefreshToken: false, persistSession: false } });
    await otherClient.auth.signInWithPassword({ email: otherCustomer.email!, password });
    orderUserMock.mockResolvedValue({ user: otherCustomer, supabase: otherClient });
    const otherListResponse = await listOrders();
    expect((await otherListResponse.json()).orders).toEqual([]);
    const hiddenTrackedResponse = await trackOrder(new Request(`http://localhost/api/orders/${order.order_reference}`), { params: Promise.resolve({ reference: order.order_reference }) });
    expect(hiddenTrackedResponse.status).toBe(404);
  }, 45_000);
});
