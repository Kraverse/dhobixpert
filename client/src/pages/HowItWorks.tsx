/** Aqueous Atelier journey: an unhurried service timeline from first selection to doorstep delivery. */
import { ArrowRight, Check, CircleCheckBig, Droplets, PackageCheck, SearchCheck, Smartphone, Truck } from "lucide-react";
import { Link } from "wouter";
import { AnimatedInView } from "@/components/AnimatedInView";
import { PageHeading } from "@/components/PageHeading";
import { PageShell } from "@/components/PageShell";

const journey = [
  { step: "01", title: "Discover", copy: "Explore services and select the care your wardrobe needs.", icon: SearchCheck },
  { step: "02", title: "Book", copy: "Choose a pickup window through a clear, guided flow.", icon: Smartphone },
  { step: "03", title: "Pickup", copy: "Your clothes are collected from your doorstep.", icon: PackageCheck },
  { step: "04", title: "Cleaning", copy: "Each item enters the appropriate care path.", icon: Droplets },
  { step: "05", title: "Quality check", copy: "A clear pre-delivery stage keeps the flow visible.", icon: CircleCheckBig },
  { step: "06", title: "Delivery", copy: "Fresh clothes return to your doorstep when expected.", icon: Truck },
];

export default function HowItWorks() {
  return (
    <PageShell>
      <PageHeading eyebrow="The DhobyExpert method" title="A better rhythm for laundry day." description="From discovery through delivery, the future service is designed to replace laundry friction with a clear, simple routine." />
      <section className="py-16 sm:py-24">
        <div className="container">
          <div className="relative mx-auto max-w-5xl">
            <div aria-hidden="true" className="absolute bottom-0 left-8 top-0 hidden w-px bg-[#C9E1E6] md:block" />
            <div className="grid gap-5">
              {journey.map((item, index) => {
                const Icon = item.icon;
                return (
                  <AnimatedInView key={item.step} delay={index * 0.05} className="relative md:grid md:grid-cols-[6.8rem_1fr] md:gap-8">
                    <div className="mb-3 flex items-center gap-3 md:mb-0 md:flex-col md:items-center">
                      <span className="relative z-10 grid h-16 w-16 place-items-center rounded-[1.2rem] border border-[#CDE3E7] bg-white font-display text-2xl tracking-[-0.06em] text-[#1D67E8] shadow-[0_8px_20px_rgba(30,79,103,0.06)]">{item.step}</span>
                      <span className="text-xs font-bold uppercase tracking-[0.14em] text-[#7D97A7] md:hidden">Step</span>
                    </div>
                    <div className={`rounded-[1.5rem_1.5rem_3.5rem_1.5rem] p-6 sm:p-8 ${index % 2 === 0 ? "bg-[#EAF5F8]" : "bg-[#F5F8F9]"}`}>
                      <div className="flex items-start justify-between gap-6"><div><p className="eyebrow">Step {item.step}</p><h2 className="mt-3 font-display text-3xl tracking-[-0.055em] text-[#102B46] sm:text-4xl">{item.title}</h2><p className="mt-3 max-w-lg text-sm leading-6 text-[#52677C]">{item.copy}</p></div><Icon className="h-7 w-7 shrink-0 text-[#1D67E8]" /></div>
                    </div>
                  </AnimatedInView>
                );
              })}
            </div>
          </div>
          <AnimatedInView className="mx-auto mt-14 max-w-5xl rounded-[1.5rem_1.5rem_3.5rem_1.5rem] bg-[#102B46] p-7 text-white sm:p-10">
            <p className="eyebrow text-[#8FC1FF]">Make it your routine</p><h2 className="mt-4 font-display text-4xl tracking-[-0.06em] sm:text-5xl">Ready when your week is.</h2><p className="mt-4 max-w-xl text-sm leading-6 text-white/65">Experience the intended booking flow using the frontend demo. It will not create a real pickup.</p><Link href="/book" className="button-primary mt-7 bg-[#DDF3F6] text-[#102B46] hover:bg-white hover:text-[#102B46]">Try booking demo <ArrowRight className="h-4 w-4" /></Link>
          </AnimatedInView>
        </div>
      </section>
    </PageShell>
  );
}
