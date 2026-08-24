/** Aqueous Atelier: page-opening editorial type with clear service-system labeling. */
import { AnimatedInView } from "@/components/AnimatedInView";
import { cn } from "@/lib/utils";

type PageHeadingProps = {
  eyebrow: string;
  title: string;
  description: string;
  className?: string;
};

export function PageHeading({ eyebrow, title, description, className }: PageHeadingProps) {
  return (
    <section className={cn("page-hero", className)}>
      <div className="container">
        <AnimatedInView className="max-w-3xl">
          <p className="eyebrow">{eyebrow}</p>
          <h1 className="mt-4 font-display text-5xl leading-[0.92] tracking-[-0.065em] text-[#102B46] sm:text-6xl lg:text-7xl">
            {title}
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-7 text-[#52677C] sm:text-lg">{description}</p>
        </AnimatedInView>
      </div>
    </section>
  );
}
