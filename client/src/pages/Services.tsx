/** Aqueous Atelier services: clear wardrobe-care categories with breathable editorial product cards. */
import { ArrowRight, Check, Droplets, Feather, Shirt, Sparkles, WandSparkles } from "lucide-react";
import { Link } from "wouter";
import { AnimatedInView } from "@/components/AnimatedInView";
import { PageHeading } from "@/components/PageHeading";
import { PageShell } from "@/components/PageShell";
import { SectionHeading } from "@/components/SectionHeading";
import { ServiceVisual } from "@/components/ServiceVisual";
import { services } from "@/config/business";

const serviceDetails = [
  { icon: Shirt, note: "Everyday essentials", details: ["Wash, dry & fold", "Pickup and delivery flow"], tone: "bg-[#EAF5F8]" },
  { icon: Sparkles, note: "Delicates and tailored items", details: ["Garment-conscious handling", "Dedicated service category"], tone: "bg-[#F3F4F8]" },
  { icon: WandSparkles, note: "Ready-to-wear finish", details: ["Crisp press finish", "Item-level service category"], tone: "bg-[#F6F6F0]" },
  { icon: Feather, note: "Extra-considered fabrics", details: ["Special handling path", "Fabric-first approach"], tone: "bg-[#F1F8F5]" },
];

export default function Services() {
  return (
    <PageShell>
      <PageHeading eyebrow="DhobyExpert care library" title="A service for every fabric story." description="Laundry, dry cleaning, iron & press, and premium care in one considered care system." />
      <section className="py-16 sm:py-24">
        <div className="container grid gap-6">
          {services.map((service, index) => {
            const detail = serviceDetails[index];
            const Icon = detail.icon;
            return (
              <AnimatedInView key={service.key} delay={index * 0.05}>
                <article className={`group grid overflow-hidden rounded-[1.8rem_1.8rem_5rem_1.8rem] ${detail.tone} lg:grid-cols-[0.92fr_1.08fr]`}>
                  <ServiceVisual src={service.image} alt={`${service.title} service illustration`} sizes="(min-width: 1024px) 42vw, 100vw" priority={index === 0} tone={index === 1 ? "pearl" : index === 2 ? "ink" : index === 3 ? "sage" : "aqua"} className="min-h-[320px] p-5 sm:p-7">
                    <div className="grid h-11 w-11 place-items-center rounded-xl bg-white/88 text-[#315D6C] shadow-[0_7px_16px_rgba(30,79,103,0.08)] backdrop-blur-sm"><Icon className="h-5 w-5" /></div>
                  </ServiceVisual>
                  <div className="p-7 sm:p-10 lg:p-12">
                    <p className="eyebrow">0{index + 1} / {detail.note}</p>
                    <h2 className="mt-4 font-display text-4xl tracking-[-0.06em] text-[#102B46] sm:text-5xl">{service.title}</h2>
                    <p className="mt-5 max-w-xl text-base leading-7 text-[#52677C]">{service.description}</p>
                    <ul className="mt-7 grid gap-3 sm:grid-cols-2">
                      {detail.details.map((item) => <li key={item} className="flex items-center gap-2 text-xs font-bold text-[#38536C]"><span className="grid h-5 w-5 place-items-center rounded-full bg-white text-[#315D6C]"><Check className="h-3 w-3" strokeWidth={3} /></span>{item}</li>)}
                    </ul>
                    <div className="mt-8 flex flex-wrap items-center gap-4"><span className="text-sm font-extrabold text-[#315D6C]">{service.price}</span><Link href="/book" className="button-secondary">Book this service <ArrowRight className="h-4 w-4" /></Link></div>
                  </div>
                </article>
              </AnimatedInView>
            );
          })}
        </div>
      </section>
      <section className="bg-[#102B46] py-18 text-white sm:py-22">
        <div className="container grid gap-8 py-4 lg:grid-cols-[1fr_auto] lg:items-center">
          <SectionHeading eyebrow="A simple start" title="Choose your care. Pick a window." description="A clear booking path designed around your garments and your day." inverted />
          <Link href="/book" className="button-primary bg-[#DDF3F6] text-[#102B46] hover:bg-white hover:text-[#102B46]">Plan a pickup <ArrowRight className="h-4 w-4" /></Link>
        </div>
      </section>
    </PageShell>
  );
}
