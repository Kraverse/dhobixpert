/** Shared DhobiXpert brand mark: compact icon with the prototype-aligned horizontal orange wordmark. */
import { assetUrls } from "@/config/business";
import { cn } from "@/lib/utils";

type BrandMarkProps = {
  className?: string;
  compact?: boolean;
};

export function BrandMark({ className, compact = false }: BrandMarkProps) {
  return (
    <div className={cn("inline-flex items-center gap-2.5", className)} aria-label="DhobiXpert">
      <img
        src={assetUrls.logo}
        alt=""
        aria-hidden="true"
        className="h-10 w-10 shrink-0 object-contain"
      />
      {!compact && (
        <span className="flex flex-row items-baseline gap-1 font-sans text-[1.08rem] font-black leading-none tracking-[-0.075em] text-[#F36B1D] sm:text-[1.2rem]">
          <span>DHOBI</span>
          <span>XPERT</span>
        </span>
      )}
    </div>
  );
}
