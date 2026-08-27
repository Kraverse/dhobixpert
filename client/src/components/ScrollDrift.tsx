"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useEffect, useState, type PropsWithChildren } from "react";
import { cn } from "@/lib/utils";

type ScrollDriftProps = PropsWithChildren<{
  className?: string;
  distance?: number;
}>;

/** Decorative desktop-only drift driven by Motion values, never React state on scroll. */
export function ScrollDrift({ children, className, distance = 26 }: ScrollDriftProps) {
  const reducedMotion = useReducedMotion();
  const [canDrift, setCanDrift] = useState(false);
  const { scrollYProgress } = useScroll();
  const y = useTransform(scrollYProgress, [0, 1], [-distance, distance]);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 1024px) and (prefers-reduced-motion: no-preference)");
    const update = () => setCanDrift(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  return <motion.div className={cn("scroll-drift", className)} style={!reducedMotion && canDrift ? { y } : undefined}>{children}</motion.div>;
}
