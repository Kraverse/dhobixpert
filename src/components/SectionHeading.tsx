/** Aqueous Atelier: editorial text hierarchy for calm, left-led service stories. */
import { cn } from "@/lib/utils";

type SectionHeadingProps = {
  eyebrow: string;
  title: string;
  description?: string;
  className?: string;
  inverted?: boolean;
};

export function SectionHeading({
  eyebrow,
  title,
  description,
  className,
  inverted = false,
}: SectionHeadingProps) {
  return (
    <div className={cn("max-w-3xl", className)}>
      <p className={cn("eyebrow", inverted && "text-[#8FC1FF]")}>{eyebrow}</p>
      <h2
        className={cn(
          "mt-4 font-display text-4xl leading-[0.97] tracking-[-0.06em] sm:text-5xl lg:text-6xl",
          inverted ? "text-white" : "text-[#102B46]",
        )}
      >
        {title}
      </h2>
      {description && (
        <p className={cn("mt-5 max-w-2xl text-base leading-7 sm:text-lg", inverted ? "text-white/70" : "text-[#52677C]")}>
          {description}
        </p>
      )}
    </div>
  );
}
