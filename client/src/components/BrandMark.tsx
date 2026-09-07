/** DhobiXpert logo-led brand mark used across public navigation. */
import { assetUrls, businessConfig } from "@/config/business";
import { cn } from "@/lib/utils";

type BrandMarkProps = {
  className?: string;
  compact?: boolean;
};

export function BrandMark({ className, compact = false }: BrandMarkProps) {
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <img
        src={assetUrls.logo}
        alt=""
        aria-hidden="true"
        className="h-11 w-11 shrink-0 rounded-xl object-contain shadow-[0_5px_14px_rgba(10,63,125,0.16)]"
      />
      {!compact && (
        <span className="font-display text-[1.38rem] leading-none tracking-[-0.065em] text-[#102B46]">
          {businessConfig.name}
        </span>
      )}
    </div>
  );
}
