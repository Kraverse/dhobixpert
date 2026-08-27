/** @vitest-environment jsdom */
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { NavBar } from "../client/src/components/NavBar";

vi.mock("next/link", () => ({
  default: ({ href, children, ...props }: { href: string; children: React.ReactNode }) => <a href={href} {...props}>{children}</a>,
}));

vi.mock("framer-motion", () => ({
  AnimatePresence: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  motion: { nav: ({ children, initial: _initial, animate: _animate, exit: _exit, transition: _transition, ...props }: React.ComponentProps<"nav"> & { initial?: unknown; animate?: unknown; exit?: unknown; transition?: unknown }) => <nav {...props}>{children}</nav> },
  useReducedMotion: () => true,
}));

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function profileFetch(profile: { full_name: string | null; role: "customer" | "admin" | "delivery_partner" } | null) {
  vi.stubGlobal("fetch", vi.fn(async () => profile ? new Response(JSON.stringify({ profile }), { status: 200, headers: { "Content-Type": "application/json" } }) : new Response(JSON.stringify({ error: "Unauthenticated" }), { status: 401, headers: { "Content-Type": "application/json" } })));
}

describe("rendered public navigation", () => {
  it("renders the logged-out Login control and persistent booking CTA", async () => {
    profileFetch(null);
    render(<NavBar />);

    expect((await screen.findByRole("link", { name: "Login" })).getAttribute("href")).toBe("/auth/login?next=%2Faccount");
    expect(screen.getAllByRole("link", { name: "Book a pickup" }).length).toBeGreaterThan(0);
  });

  it("opens the logged-out mobile menu with the secure customer Login entry", async () => {
    profileFetch(null);
    render(<NavBar />);

    await screen.findByRole("link", { name: "Login" });
    fireEvent.click(screen.getByRole("button", { name: "Open navigation" }));
    await waitFor(() => expect(screen.getAllByRole("link", { name: "Login" }).at(-1)?.getAttribute("href")).toBe("/auth/login?next=%2Faccount"));
  });

  it("renders administrator and delivery controls without exposing customer menu labels", async () => {
    profileFetch({ full_name: "Kartik", role: "admin" });
    const { unmount } = render(<NavBar />);
    expect((await screen.findByRole("link", { name: "Admin dashboard" })).getAttribute("href")).toBe("/admin");
    expect(screen.queryByRole("button", { name: "Open account menu" })).toBeNull();
    unmount();

    profileFetch({ full_name: "Partner", role: "delivery_partner" });
    render(<NavBar />);
    expect((await screen.findByRole("link", { name: "Delivery" })).getAttribute("href")).toBe("/delivery");
  });

  it("opens administrator and delivery mobile menus with only their assigned operational entry", async () => {
    profileFetch({ full_name: "Kartik", role: "admin" });
    const { unmount } = render(<NavBar />);
    await screen.findByRole("link", { name: "Admin dashboard" });
    fireEvent.click(screen.getByRole("button", { name: "Open navigation" }));
    await waitFor(() => expect(screen.getAllByRole("link", { name: "Admin dashboard" }).at(-1)?.getAttribute("href")).toBe("/admin"));
    expect(screen.queryByRole("link", { name: "My account" })).toBeNull();
    unmount();

    profileFetch({ full_name: "Partner", role: "delivery_partner" });
    render(<NavBar />);
    await screen.findByRole("link", { name: "Delivery" });
    fireEvent.click(screen.getByRole("button", { name: "Open navigation" }));
    await waitFor(() => expect(screen.getAllByRole("link", { name: "Delivery" }).at(-1)?.getAttribute("href")).toBe("/delivery"));
    expect(screen.queryByRole("link", { name: "My account" })).toBeNull();
  });

  it("opens customer account and mobile menus with only customer destinations plus secure sign-out", async () => {
    profileFetch({ full_name: "Asha", role: "customer" });
    render(<NavBar />);
    const user = userEvent.setup();

    await screen.findByRole("button", { name: "Open account menu" });
    await user.click(screen.getByRole("button", { name: "Open account menu" }));
    expect((await screen.findByRole("menuitem", { name: "My orders" })).getAttribute("href")).toBe("/account/orders");
    expect(screen.getByRole("menuitem", { name: "Saved addresses" }).getAttribute("href")).toBe("/account/addresses");
    expect(screen.queryByRole("menuitem", { name: "Admin dashboard" })).toBeNull();

    await user.keyboard("{Escape}");
    fireEvent.click(screen.getByRole("button", { name: "Open navigation" }));
    await waitFor(() => expect(screen.getByRole("link", { name: "My account" }).getAttribute("href")).toBe("/account"));
    const signout = screen.getAllByRole("button", { name: "Log out" }).at(-1);
    expect(signout?.closest("form")?.getAttribute("action")).toBe("/auth/signout");
    expect(signout?.closest("form")?.getAttribute("method")).toBe("post");
  });
});
