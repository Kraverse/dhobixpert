/** Aqueous Atelier: clear navigation that shifts from airy overlay to reliable solid surface. */
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useLocation } from "wouter";
import { BrandMark } from "@/components/BrandMark";
import { mainNavigation } from "@/config/business";
import { cn } from "@/lib/utils";

export function NavBar() {
  const [location] = useLocation();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [location]);

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5 sm:pt-5">
      <div
        className={cn(
          "mx-auto flex max-w-[1360px] items-center justify-between rounded-[1.3rem] px-4 py-3 transition-[background-color,box-shadow,backdrop-filter] duration-300 sm:px-5",
          scrolled || open
            ? "border border-white/70 bg-white/88 shadow-[0_14px_40px_rgba(27,66,91,0.12)] backdrop-blur-xl"
            : "bg-white/50 backdrop-blur-md",
        )}
      >
        <Link href="/" aria-label="DhobyExpert home">
          <BrandMark />
        </Link>

        <nav className="hidden items-center gap-6 lg:flex" aria-label="Main navigation">
          {mainNavigation.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "text-sm font-semibold transition-colors hover:text-[#1D67E8]",
                location === item.href ? "text-[#1D67E8]" : "text-[#38536C]",
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link href="/book" className="button-primary hidden sm:inline-flex">
            Book a pickup
          </Link>
          <button
            type="button"
            className="grid h-10 w-10 place-items-center rounded-xl text-[#102B46] transition-colors hover:bg-[#EAF5F8] lg:hidden"
            aria-label={open ? "Close navigation" : "Open navigation"}
            aria-expanded={open}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav
            initial={reduceMotion ? false : { opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduceMotion ? {} : { opacity: 0, y: -6, scale: 0.99 }}
            transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
            className="mx-auto mt-2 max-w-[1360px] rounded-[1.3rem] border border-white/70 bg-white/95 p-3 shadow-[0_18px_48px_rgba(27,66,91,0.14)] backdrop-blur-xl lg:hidden"
            aria-label="Mobile navigation"
          >
            <div className="grid gap-1">
              {mainNavigation.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "rounded-xl px-4 py-3 text-base font-semibold transition-colors",
                    location === item.href ? "bg-[#EAF5F8] text-[#1D67E8]" : "text-[#38536C] hover:bg-[#F2F8F9]",
                  )}
                >
                  {item.label}
                </Link>
              ))}
              <Link href="/book" className="button-primary mt-2 justify-center">
                Book a pickup
              </Link>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
