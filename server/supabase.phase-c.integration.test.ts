import { afterEach, describe, expect, it } from "vitest";
import { hasSupabaseTestCredentials } from "./test-helpers/supabase-test-env";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const testUserIds: string[] = [];

function config() {
  const rawUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!rawUrl || !anonKey || !serviceRoleKey) throw new Error("Supabase test credentials are unavailable.");
  return { url: rawUrl.replace(/\/rest\/v1\/?$/, "").replace(/\/$/, ""), anonKey, serviceRoleKey };
}

function address(userId: string, label: string) {
  return { user_id: userId, label, full_name: "Phase C Test", phone: "+919999999999", address_line: "Temporary test address", city: "Development", state: "Test", postal_code: "000000" };
}

async function removeTestUsers(admin: SupabaseClient) {
  await Promise.all(testUserIds.splice(0).map((id) => admin.auth.admin.deleteUser(id)));
}

afterEach(async () => {
  if (!hasSupabaseTestCredentials) return;
  const { url, serviceRoleKey } = config();
  await removeTestUsers(createClient(url, serviceRoleKey, { auth: { autoRefreshToken: false, persistSession: false } }));
});

describe.skipIf(!hasSupabaseTestCredentials)("Phase C Supabase authentication and RLS", () => {
  it("verifies email/password auth, session refresh, reset initiation, customer data isolation, and role checks", async () => {
    const { url, anonKey, serviceRoleKey } = config();
    const admin = createClient(url, serviceRoleKey, { auth: { autoRefreshToken: false, persistSession: false } });
    const publicClient = createClient(url, anonKey, { auth: { autoRefreshToken: false, persistSession: false } });
    const suffix = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
    const primaryEmail = `phase-c-primary-${suffix}@mailinator.com`;
    const secondaryEmail = `phase-c-secondary-${suffix}@mailinator.com`;
    const password = `PhaseC!${suffix}A9`;

    // Registration + a real verification action link; no customer account is retained after the test.
    const { data: generated, error: generatedError } = await admin.auth.admin.generateLink({
      type: "signup",
      email: primaryEmail,
      password,
      options: { redirectTo: "http://localhost:3000/auth/login?verified=1", data: { full_name: "Phase C Test User" } },
    });
    expect(generatedError).toBeNull();
    expect(generated.user.id).toBeTruthy();
    testUserIds.push(generated.user.id);

    const verificationResponse = await fetch(generated.properties.action_link, { redirect: "manual" });
    expect([302, 303, 307]).toContain(verificationResponse.status);
    const { data: verifiedUser, error: verifiedUserError } = await admin.auth.admin.getUserById(generated.user.id);
    expect(verifiedUserError).toBeNull();
    expect(verifiedUser.user?.email_confirmed_at).toBeTruthy();

    const { data: signIn, error: signInError } = await publicClient.auth.signInWithPassword({ email: primaryEmail, password });
    expect(signInError).toBeNull();
    expect(signIn.user?.id).toBe(generated.user.id);
    expect(signIn.session?.access_token).toBeTruthy();
    expect(signIn.session?.refresh_token).toBeTruthy();

    // Session persistence is validated with a second, clean client and the refresh token from the login session.
    const restoredClient = createClient(url, anonKey, { auth: { autoRefreshToken: false, persistSession: false } });
    const { data: restored, error: restoredError } = await restoredClient.auth.setSession({ access_token: signIn.session!.access_token, refresh_token: signIn.session!.refresh_token });
    expect(restoredError).toBeNull();
    expect(restored.user?.id).toBe(generated.user.id);

    const { data: secondUser, error: secondUserError } = await admin.auth.admin.createUser({ email: secondaryEmail, password, email_confirm: true, user_metadata: { full_name: "Phase C Secondary Test" } });
    expect(secondUserError).toBeNull();
    expect(secondUser.user?.id).toBeTruthy();
    testUserIds.push(secondUser.user!.id);

    // The profile trigger creates both customer profiles. Primary user can only write and read their own address.
    const { data: primaryAddress, error: primaryAddressError } = await restoredClient.from("addresses").insert(address(generated.user.id, "Primary test")).select("id, user_id").single();
    expect(primaryAddressError).toBeNull();
    expect(primaryAddress?.user_id).toBe(generated.user.id);

    const { data: updatedProfile, error: updatedProfileError } = await restoredClient.from("profiles").update({ full_name: "Phase C Profile Updated", phone: "+919876543210" }).eq("id", generated.user.id).select("full_name, phone").single();
    expect(updatedProfileError).toBeNull();
    expect(updatedProfile).toMatchObject({ full_name: "Phase C Profile Updated", phone: "+919876543210" });

    const { data: updatedAddress, error: updatedAddressError } = await restoredClient.from("addresses").update({ label: "Primary updated", city: "Development City" }).eq("id", primaryAddress!.id).eq("user_id", generated.user.id).select("label, city").single();
    expect(updatedAddressError).toBeNull();
    expect(updatedAddress).toMatchObject({ label: "Primary updated", city: "Development City" });

    const { data: publicCatalog, error: publicCatalogError } = await createClient(url, anonKey, { auth: { autoRefreshToken: false, persistSession: false } }).from("services").select("id, name").eq("is_active", true);
    expect(publicCatalogError).toBeNull();
    expect(publicCatalog).toEqual(expect.arrayContaining([expect.objectContaining({ name: "Wash & Fold" })]));

    const { data: secondaryAddress, error: secondaryAddressError } = await admin.from("addresses").insert(address(secondUser.user!.id, "Secondary test")).select("id, user_id").single();
    expect(secondaryAddressError).toBeNull();

    const { data: forbiddenProfiles, error: forbiddenProfilesError } = await restoredClient.from("profiles").select("id").eq("id", secondUser.user!.id);
    expect(forbiddenProfilesError).toBeNull();
    expect(forbiddenProfiles).toEqual([]);

    const { data: forbiddenAddresses, error: forbiddenAddressesError } = await restoredClient.from("addresses").select("id").eq("id", secondaryAddress!.id);
    expect(forbiddenAddressesError).toBeNull();
    expect(forbiddenAddresses).toEqual([]);

    const { error: crossUserInsertError } = await restoredClient.from("addresses").insert(address(secondUser.user!.id, "Forbidden cross-user test"));
    expect(crossUserInsertError).toBeTruthy();

    // Role foundation: an administrator can read another customer profile, while the customer cannot.
    const { error: promoteError } = await admin.from("profiles").update({ role: "admin" }).eq("id", generated.user.id);
    expect(promoteError).toBeNull();
    const { data: adminVisibleProfile, error: adminVisibleProfileError } = await restoredClient.from("profiles").select("id, role").eq("id", secondUser.user!.id).single();
    expect(adminVisibleProfileError).toBeNull();
    expect(adminVisibleProfile?.id).toBe(secondUser.user!.id);

    const { data: recoveryLink, error: recoveryError } = await admin.auth.admin.generateLink({
      type: "recovery",
      email: primaryEmail,
      options: { redirectTo: "http://localhost:3000/auth/reset-password" },
    });
    expect(recoveryError).toBeNull();
    const recoveryResponse = await fetch(recoveryLink.properties.action_link, { redirect: "manual" });
    expect([302, 303, 307]).toContain(recoveryResponse.status);
    const redirectedTo = recoveryResponse.headers.get("location");
    expect(redirectedTo).toBeTruthy();
    const recoveryUrl = new URL(redirectedTo!);
    const recoveryClient = createClient(url, anonKey, { auth: { autoRefreshToken: false, persistSession: false } });
    const recoveryCode = recoveryUrl.searchParams.get("code");
    if (recoveryCode) {
      const { error: exchangeError } = await recoveryClient.auth.exchangeCodeForSession(recoveryCode);
      expect(exchangeError).toBeNull();
    } else {
      const fragment = new URLSearchParams(recoveryUrl.hash.slice(1));
      const { error: restoreRecoveryError } = await recoveryClient.auth.setSession({ access_token: fragment.get("access_token")!, refresh_token: fragment.get("refresh_token")! });
      expect(restoreRecoveryError).toBeNull();
    }
    const resetPassword = `${password}-updated`;
    const { error: updatePasswordError } = await recoveryClient.auth.updateUser({ password: resetPassword });
    expect(updatePasswordError).toBeNull();
    const postResetClient = createClient(url, anonKey, { auth: { autoRefreshToken: false, persistSession: false } });
    const { data: postResetLogin, error: postResetLoginError } = await postResetClient.auth.signInWithPassword({ email: primaryEmail, password: resetPassword });
    expect(postResetLoginError).toBeNull();
    expect(postResetLogin.user?.id).toBe(generated.user.id);

    const { error: signOutError } = await postResetClient.auth.signOut();
    expect(signOutError).toBeNull();
    const { data: signedOutSession } = await postResetClient.auth.getSession();
    expect(signedOutSession.session).toBeNull();
  }, 30_000);
});
