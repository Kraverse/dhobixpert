/** Aqueous Atelier: compact folded-fabric mark with an editorial wordmark. */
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
        className="h-10 w-10 shrink-0 object-contain"
      />
      {!compact && (
        <span className="font-display text-[1.18rem] leading-[1.05] tracking-[-0.035em] text-[#102B46] sm:text-[1.28rem]">
          {businessConfig.name}
        </span>
      )}
    </div>
  );
}
