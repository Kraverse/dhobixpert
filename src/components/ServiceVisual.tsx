import type { PropsWithChildren } from "react";
import { cn } from "@/lib/utils";

type ServiceVisualProps = PropsWithChildren<{
  src: string;
  alt: string;
  className?: string;
  imageClassName?: string;
  priority?: boolean;
  sizes: string;
  tone?: "aqua" | "pearl" | "ink" | "sage";
}>;

const toneClassNames = {
  aqua: "bg-[#DDEFF2]",
  pearl: "bg-[#EEF0F5]",
  ink: "bg-[#EAF0F2]",
  sage: "bg-[#EAF3EE]",
} as const;

/** Shared, presentation-only image treatment for replaceable service photography. */
export function ServiceVisual({
  src,
  alt,
  className,
  imageClassName,
  priority = false,
  sizes,
  tone = "aqua",
  children,
}: ServiceVisualProps) {
  return (
    <div className={cn("service-visual", toneClassNames[tone], className)}>
      <img
        src={src}
        alt={alt}
        className={cn("service-visual__image", imageClassName)}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        fetchPriority={priority ? "high" : "auto"}
        sizes={sizes}
      />
      <div aria-hidden="true" className="service-visual__wash" />
      {children && <div className="relative z-10">{children}</div>}
    </div>
  );
}
