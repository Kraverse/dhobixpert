/** Aqueous Atelier: authenticated customer navigation layered onto the approved public shell. */
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Bell,
  ChevronDown,
  ClipboardList,
  LogOut,
  MapPin,
  Menu,
  Mail,
  MessageCircle,
  Phone,
  Instagram,
  Facebook,
  MessageSquareHeart,
  PackageSearch,
  ShieldCheck,
  UserRound,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import NextLink from "next/link";
import { Link, useLocation } from "wouter";
import { BrandMark } from "@/components/BrandMark";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { businessConfig, mainNavigation } from "@/config/business";
import { cn } from "@/lib/utils";
import { getSessionAction, type NavigationRole } from "@/components/navigation-model";

type NavigationProfile = { full_name: string | null; role: NavigationRole };
type NavigationState = { status: "loading" | "anonymous" | "authenticated"; profile: NavigationProfile | null };

const customerLinks = [
  { label: "Account overview", href: "/account", icon: UserRound },
  { label: "My orders", href: "/account/orders", icon: ClipboardList },
  { label: "Track order", href: "/tracking", icon: PackageSearch },
  { label: "Saved addresses", href: "/account/addresses", icon: MapPin },
  { label: "Notifications", href: "/account/notifications", icon: Bell },
  { label: "My reviews", href: "/account/reviews", icon: MessageSquareHeart },
];

function useNavigationProfile() {
  const [state, setState] = useState<NavigationState>({ status: "loading", profile: null });

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        const response = await fetch("/api/account/profile", { cache: "no-store", credentials: "same-origin", signal: controller.signal });
        if (!response.ok) {
          if (!controller.signal.aborted) setState({ status: "anonymous", profile: null });
          return;
        }
        const payload = await response.json();
        if (!controller.signal.aborted) setState({ status: "authenticated", profile: payload.profile });
      } catch {
        if (!controller.signal.aborted) setState({ status: "anonymous", profile: null });
      }
    }

    void load();
    return () => controller.abort();
  }, []);

  return state;
}

function AccountMenu({ profile }: { profile: NavigationProfile }) {
  const name = profile.full_name?.trim() || "Account";
  const initial = name.slice(0, 1).toUpperCase();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button type="button" className="account-menu-trigger hidden items-center gap-2 rounded-xl px-2 py-1.5 text-sm font-bold text-[#084387] transition hover:bg-[#FFF1E8] hover:text-[#E45E16] sm:inline-flex" aria-label="Open account menu">
          <span className="grid h-8 w-8 place-items-center rounded-full bg-[#172B45] text-xs font-extrabold text-[#FFE2CF]">{initial}</span>
          <span className="max-w-24 truncate">{name}</span>
          <ChevronDown className="h-4 w-4" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64 rounded-2xl border-[#E9E5E1] bg-white p-2 text-[#24364D] shadow-[0_18px_48px_rgba(27,66,91,0.16)]">
        <DropdownMenuLabel className="px-3 py-2"><span className="block text-sm font-bold">{name}</span><span className="mt-0.5 block text-xs font-medium text-[#66758A]">Customer account</span></DropdownMenuLabel>
        <DropdownMenuSeparator className="bg-[#E2ECEE]" />
        {customerLinks.map(({ label, href, icon: Icon }) => (
          <DropdownMenuItem key={href} asChild className="cursor-pointer rounded-xl px-3 py-2.5 text-[#084387] focus:bg-[#FFF1E8] focus:text-[#E45E16]">
            <a href={href}><Icon className="h-4 w-4 text-[#E45E16]" />{label}</a>
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator className="bg-[#E2ECEE]" />
        <form action="/auth/signout" method="post"><DropdownMenuItem asChild className="cursor-pointer rounded-xl px-3 py-2.5 text-[#B54747] focus:bg-red-50 focus:text-[#B54747]"><button type="submit"><LogOut className="h-4 w-4" />Log out</button></DropdownMenuItem></form>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function NotificationBadge({ count }: { count: number }) {
  return <NextLink href="/account/notifications" className="relative hidden h-10 w-10 place-items-center rounded-xl text-[#084387] transition hover:bg-[#FFF1E8] hover:text-[#E45E16] sm:grid" aria-label={count ? `${count} unread order updates` : "Notifications"}><Bell className="h-4 w-4" />{count > 0 && <span className="absolute right-1 top-1 grid min-h-4 min-w-4 place-items-center rounded-full bg-[#D95555] px-1 text-[9px] font-extrabold leading-4 text-white" aria-label={`${count} unread order updates`}>{count > 9 ? "9+" : count}</span>}</NextLink>;
}

function DesktopSessionControl({ state, unreadCount }: { state: NavigationState; unreadCount: number }) {
  const action = getSessionAction(state.status, state.profile?.role);
  if (action === "loading") return <span aria-label="Checking account status" className="hidden h-9 w-20 animate-pulse rounded-xl bg-[#FFF1E8] sm:block" />;
  if (action === "login") return <NextLink href="/auth/login?next=%2Faccount" className="nav-session-action hidden rounded-xl px-3 py-2 text-sm font-bold text-[#084387] transition hover:bg-[#FFF1E8] hover:text-[#E45E16] sm:inline-flex">Login</NextLink>;
  if (action === "admin-dashboard") return <NextLink href="/admin" className="nav-session-action hidden items-center gap-2 rounded-xl px-3 py-2 text-sm font-bold text-[#084387] transition hover:bg-[#FFF1E8] hover:text-[#E45E16] sm:inline-flex"><ShieldCheck className="h-4 w-4" />Admin dashboard</NextLink>;
  if (action === "delivery-dashboard") return <NextLink href="/delivery" className="nav-session-action hidden items-center gap-2 rounded-xl px-3 py-2 text-sm font-bold text-[#084387] transition hover:bg-[#FFF1E8] hover:text-[#E45E16] sm:inline-flex"><PackageSearch className="h-4 w-4" />Delivery</NextLink>;
  return state.profile ? <><NotificationBadge count={unreadCount} /><AccountMenu profile={state.profile} /></> : null;
}

function MobileSessionLinks({ state, unreadCount }: { state: NavigationState; unreadCount: number }) {
  const action = getSessionAction(state.status, state.profile?.role);
  if (action === "loading") return <div className="h-12 animate-pulse rounded-xl bg-[#FFF7F2]" />;
  if (action === "login") return <NextLink href="/auth/login?next=%2Faccount" className="rounded-xl px-4 py-3 text-base font-semibold text-[#52647A] transition-colors hover:bg-[#FFF7F2] hover:text-[#F36B1D]">Login</NextLink>;
  if (action === "admin-dashboard") return <NextLink href="/admin" className="flex items-center gap-2 rounded-xl px-4 py-3 text-base font-semibold text-[#52647A] transition-colors hover:bg-[#FFF7F2] hover:text-[#F36B1D]"><ShieldCheck className="h-4 w-4" />Admin dashboard</NextLink>;
  if (action === "delivery-dashboard") return <NextLink href="/delivery" className="flex items-center gap-2 rounded-xl px-4 py-3 text-base font-semibold text-[#52647A] transition-colors hover:bg-[#FFF7F2] hover:text-[#F36B1D]"><PackageSearch className="h-4 w-4" />Delivery</NextLink>;
  return <><NextLink href="/account" className="flex items-center gap-2 rounded-xl px-4 py-3 text-base font-semibold text-[#52647A] transition-colors hover:bg-[#FFF7F2] hover:text-[#F36B1D]"><UserRound className="h-4 w-4" />My account</NextLink><NextLink href="/account/orders" className="flex items-center gap-2 rounded-xl px-4 py-3 text-base font-semibold text-[#52647A] transition-colors hover:bg-[#FFF7F2] hover:text-[#F36B1D]"><ClipboardList className="h-4 w-4" />My orders</NextLink><NextLink href="/account/notifications" className="flex items-center justify-between rounded-xl px-4 py-3 text-base font-semibold text-[#52647A] transition-colors hover:bg-[#FFF7F2] hover:text-[#F36B1D]"><span className="flex items-center gap-2"><Bell className="h-4 w-4" />Notifications</span>{unreadCount > 0 && <span className="rounded-full bg-[#D95555] px-2 py-0.5 text-[10px] font-extrabold text-white">{unreadCount > 9 ? "9+" : unreadCount}</span>}</NextLink><form action="/auth/signout" method="post"><button type="submit" className="flex w-full items-center gap-2 rounded-xl px-4 py-3 text-left text-base font-semibold text-[#B54747] transition-colors hover:bg-red-50"><LogOut className="h-4 w-4" />Log out</button></form></>;
}

export function NavBar() {
  const [location] = useLocation();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const scrollFrame = useRef<number | null>(null);
  const reduceMotion = useReducedMotion();
  const session = useNavigationProfile();
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (session.status !== "authenticated") { setUnreadCount(0); return; }
    let controller: AbortController | null = null;
    const refresh = () => {
      controller?.abort();
      controller = new AbortController();
      void fetch("/api/notifications", { cache: "no-store", credentials: "same-origin", signal: controller.signal }).then(async (response) => {
        if (!response.ok) return;
        const payload = await response.json();
        const count = Array.isArray(payload.notifications) ? payload.notifications.filter((notification: { kind?: string; read_at?: string | null }) => notification.kind === "order_status" && !notification.read_at).length : 0;
        if (!controller?.signal.aborted) setUnreadCount(count);
      }).catch(() => undefined);
    };
    refresh();
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => { controller?.abort(); window.removeEventListener("focus", refresh); document.removeEventListener("visibilitychange", refresh); };
  }, [session.status, location]);

  useEffect(() => {
    const update = () => {
      scrollFrame.current = null;
      const next = window.scrollY > 16;
      setScrolled((current) => current === next ? current : next);
    };
    const onScroll = () => {
      if (scrollFrame.current === null) scrollFrame.current = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (scrollFrame.current !== null) window.cancelAnimationFrame(scrollFrame.current);
    };
  }, []);

  useEffect(() => setOpen(false), [location]);

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5 sm:pt-5">
      <div className="mx-auto mb-2 flex max-w-[1360px] flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-xl bg-[#084387] px-3 py-2 text-white sm:px-5">
        <p className="hidden text-xs font-semibold text-white/80 sm:block">Doorstep laundry & garment care in Ambernath (East)</p>
        <div className="ml-auto flex flex-wrap items-center justify-end gap-x-3 gap-y-1 text-[11px] font-semibold sm:gap-x-4 sm:text-xs">
          <a href={`tel:${businessConfig.phone.replace(/\\s/g, "")}`} className="inline-flex items-center gap-1.5 whitespace-nowrap hover:text-[#FFB17F]"><Phone className="h-3.5 w-3.5 text-[#FFB17F]"/><span>{businessConfig.phone}</span></a>
          <a href={businessConfig.socialLinks.whatsapp} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp DhobiXpert" className="inline-flex items-center gap-1.5 hover:text-[#FFB17F]"><MessageCircle className="h-3.5 w-3.5 text-[#FFB17F]"/><span className="hidden sm:inline">WhatsApp</span></a>
          <a href={businessConfig.socialLinks.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram DhobiXpert" className="inline-flex items-center gap-1.5 hover:text-[#FFB17F]"><Instagram className="h-3.5 w-3.5 text-[#FFB17F]"/><span className="hidden sm:inline">Instagram</span></a>
          <a href={businessConfig.socialLinks.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook DhobiXpert" className="inline-flex items-center gap-1.5 hover:text-[#FFB17F]"><Facebook className="h-3.5 w-3.5 text-[#FFB17F]"/><span className="hidden sm:inline">Facebook</span></a>
          <a href={`mailto:${businessConfig.email}`} className="hidden items-center gap-1.5 hover:text-[#FFB17F] md:inline-flex"><Mail className="h-3.5 w-3.5 text-[#FFB17F]"/>{businessConfig.email}</a>
        </div>
      </div>
      <div className={cn("nav-surface mx-auto flex max-w-[1360px] items-center justify-between rounded-[1.3rem] px-4 py-3 transition-[background-color,box-shadow,backdrop-filter] duration-300 sm:px-5", scrolled || open ? "border border-white/70 bg-white/88 shadow-[0_14px_40px_rgba(27,66,91,0.12)] backdrop-blur-xl" : "bg-white/90 backdrop-blur-md")}>
        <Link href="/" aria-label="DhobiExpert home"><BrandMark /></Link>
        <nav className="hidden items-center gap-6 lg:flex" aria-label="Main navigation">{mainNavigation.map((item) => <Link key={item.href} href={item.href} className={cn("nav-link text-sm font-semibold transition-colors hover:text-[#F36B1D]", location === item.href ? "text-[#F36B1D]" : "text-[#52647A]")}>{item.label}</Link>)}</nav>
        <div className="flex items-center gap-2"><DesktopSessionControl state={session} unreadCount={unreadCount} /><Link href="/book" className="nav-booking button-primary hidden sm:inline-flex">Book a pickup</Link><button type="button" className="grid h-10 w-10 place-items-center rounded-xl text-[#172B45] transition-colors hover:bg-[#FFF1E8] lg:hidden" aria-label={open ? "Close navigation" : "Open navigation"} aria-expanded={open} onClick={() => setOpen((value) => !value)}>{open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}</button></div>
      </div>
      <AnimatePresence>{open && <motion.nav initial={reduceMotion ? false : { opacity: 0, y: -8, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={reduceMotion ? {} : { opacity: 0, y: -6, scale: 0.99 }} transition={{ duration: 0.2 }} className="mx-auto mt-2 max-w-[1360px] rounded-[1.3rem] border border-white/70 bg-white/95 p-3 shadow-[0_18px_48px_rgba(27,66,91,0.14)] backdrop-blur-xl lg:hidden" aria-label="Mobile navigation"><div className="grid gap-1">{mainNavigation.map((item) => <Link key={item.href} href={item.href} className={cn("rounded-xl px-4 py-3 text-base font-semibold transition-colors", location === item.href ? "bg-[#FFF1E8] text-[#F36B1D]" : "text-[#52647A] hover:bg-[#FFF7F2]")}>{item.label}</Link>)}<MobileSessionLinks state={session} unreadCount={unreadCount} /><Link href="/book" className="button-primary mt-2 justify-center">Book a pickup</Link></div></motion.nav>}</AnimatePresence>
    </header>
  );
}
