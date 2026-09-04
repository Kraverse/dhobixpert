/** Aqueous Atelier: low-noise prototype disclosure for demo-only customer interactions. */
import { Info } from "lucide-react";
import { cn } from "@/lib/utils";

export function DemoNotice({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-start gap-2.5 rounded-xl border border-[#B8DCE4] bg-[#EDF8FA] px-3.5 py-3 text-sm leading-5 text-[#38536C]", className)}>
      <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#1D67E8]" />
      <span>This is a frontend demonstration. No live order or personal data is submitted.</span>
    </div>
  );
}
