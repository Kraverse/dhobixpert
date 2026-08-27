/** Aqueous Atelier home: a fluid editorial journey from convenient pickup to transparent care and tracking. */
import { motion, useReducedMotion } from "framer-motion";
import { FormEvent, useState } from "react";
import {
  ArrowRight,
  BadgeCheck,
  Check,
  ChevronRight,
  Clock3,
  Droplets,
  Feather,
  MapPin,
  PackageCheck,
  ShieldCheck,
  Shirt,
  Smartphone,
  Sparkles,
  Truck,
  WandSparkles,
} from "lucide-react";
import { Link } from "wouter";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { AnimatedInView } from "@/components/AnimatedInView";
import { HeroVisual } from "@/components/HeroVisual";
import { PageShell } from "@/components/PageShell";
import { ScrollDrift } from "@/components/ScrollDrift";
import { SectionHeading } from "@/components/SectionHeading";
import { ServiceVisual } from "@/components/ServiceVisual";
import { assetUrls, businessConfig, faqs, services } from "@/config/business";

const benefits = [
  { icon: MapPin, title: "Doorstep pickup", copy: "We collect your clothes from your doorstep." },
  { icon: ShieldCheck, title: "Professional care", copy: "Clothes are handled with appropriate care." },
  { icon: BadgeCheck, title: "Transparent service", copy: "Care guidance without guesswork." },
  { icon: Clock3, title: "Timely delivery", copy: "Get your clothes back when expected." },
];

const steps = [
  { number: "01", icon: Smartphone, title: "Book", copy: "Select your service and pickup window." },
  { number: "02", icon: PackageCheck, title: "Pickup", copy: "Your clothes are collected from your doorstep." },
  { number: "03", icon: Droplets, title: "Clean & care", copy: "Each item is professionally handled." },
  { number: "04", icon: Truck, title: "Deliver", copy: "Fresh clothes arrive back at your doorstep." },
];

const trackingSteps = [
  ["Pickup scheduled", "complete"],
  ["Clothes picked up", "complete"],
  ["Cleaning in progress", "current"],
  ["Quality check", "upcoming"],
  ["Out for delivery", "upcoming"],
  ["Delivered", "upcoming"],
] as const;

export default function Home() {
  return (
    <PageShell>
      <Hero />
      <TrustStrip />
      <ServicesPreview />
      <HowItWorks />
      <WhyDhobyExpert />
      <TrackingPreview />
      <AppPreview />
      <PricingAndServiceArea />
      <FaqPreview />
      <FinalCta />
    </PageShell>
  );
}

function Hero() {
  const reduceMotion = useReducedMotion();
  const heroItem = (delay: number) => ({
    initial: reduceMotion ? false : { opacity: 0, y: 16 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.55, delay },
  });

  return (
    <section className="home-hero relative isolate overflow-hidden bg-[#F5FBFB] pb-14 pt-32 sm:pb-20 sm:pt-40 lg:min-h-[760px] lg:pb-16">
      <div aria-hidden="true" className="absolute left-[-18rem] top-[-12rem] h-[38rem] w-[38rem] rounded-full bg-[#C9EEF4]/55 blur-3xl" />
      <div aria-hidden="true" className="absolute right-[28%] top-[16%] h-20 w-20 rounded-full border border-[#1D67E8]/15" />
      <div className="container relative grid items-center gap-10 lg:grid-cols-[0.94fr_1.06fr] lg:gap-12">
        <div className="max-w-2xl lg:pb-4">
          <motion.div {...heroItem(0)} className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#B8DDE6] bg-white/72 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#285574] backdrop-blur-sm">
            <span className="h-1.5 w-1.5 rounded-full bg-[#1D67E8]" />
            Doorstep textile care, redesigned
          </motion.div>
          <motion.h1 {...heroItem(0.07)} className="font-display text-[clamp(3.8rem,7vw,6.65rem)] leading-[0.84] tracking-[-0.075em] text-[#102B46]">
            Fresh clothes. <em className="text-[#315D6C]">Zero hassle.</em>
          </motion.h1>
          <motion.p {...heroItem(0.14)} className="mt-7 max-w-xl text-base leading-7 text-[#52677C] sm:text-lg sm:leading-8">
            Professional laundry, dry cleaning and iron press — picked up from your doorstep, carefully handled and delivered fresh.
          </motion.p>
          <motion.div {...heroItem(0.21)} className="mt-8 flex flex-wrap gap-3">
            <Link href="/book" className="button-primary px-5 py-3.5">
              Book a pickup <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/services" className="button-secondary px-5 py-3.5">
              Explore services <ChevronRight className="h-4 w-4" />
            </Link>
          </motion.div>
          <motion.div {...heroItem(0.25)} className="mt-5 max-w-xl">
            <ServiceabilityCheck />
          </motion.div>
          <motion.ul {...heroItem(0.28)} className="mt-9 flex flex-wrap gap-x-5 gap-y-3 text-xs font-bold text-[#38536C] sm:text-sm">
            {["Doorstep pickup", "Professional care", "Easy booking"].map((item) => (
              <li key={item} className="flex items-center gap-2">
                <span className="grid h-5 w-5 place-items-center rounded-full bg-[#DDF3F6] text-[#315D6C]">
                  <Check className="h-3 w-3" strokeWidth={3} />
                </span>
                {item}
              </li>
            ))}
          </motion.ul>
        </div>
        <motion.div {...heroItem(0.16)} className="lg:translate-x-4">
          <HeroVisual />
        </motion.div>
      </div>
    </section>
  );
}

function ServiceabilityCheck() {
  const [postalCode, setPostalCode] = useState("");
  const [status, setStatus] = useState<"idle" | "checking" | "available" | "unavailable" | "error">("idle");

  async function checkAvailability(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalizedPostalCode = postalCode.trim();
    if (!normalizedPostalCode) return;
    setStatus("checking");
    try {
      const response = await fetch(`/api/serviceability?postalCode=${encodeURIComponent(normalizedPostalCode)}`);
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || "We could not check pickup availability.");
      setStatus(payload.available ? "available" : "unavailable");
    } catch {
      setStatus("error");
    }
  }

  const message = status === "available"
    ? "Pickup availability is currently open for this postal code. Continue to book when you are ready."
    : status === "unavailable"
      ? "Pickup availability has not been opened for this postal code. Coverage details are being finalized."
      : status === "error"
        ? "We could not check pickup availability right now. Please try again shortly."
        : null;

  return <section aria-label="Pickup availability" className="rounded-[1rem_1rem_1.85rem_1rem] border border-[#C7E2E8] bg-white/78 p-4 shadow-[0_10px_24px_rgba(30,79,103,0.045)] backdrop-blur-sm sm:p-4.5">
    <div className="flex items-start gap-3">
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#E4F5F7] text-[#1D67E8]"><MapPin className="h-4 w-4" /></span>
      <div className="min-w-0">
        <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#537685]">Pickup availability</p>
        <p className="mt-1 text-sm font-bold leading-5 text-[#315D6C]">Enter a postal code to check if pickup is currently open.</p>
      </div>
    </div>
    <form onSubmit={(event) => void checkAvailability(event)} className="mt-3 flex flex-col gap-2 sm:flex-row">
      <label className="sr-only" htmlFor="pickup-postal-code">Pickup postal code</label>
      <input id="pickup-postal-code" value={postalCode} onChange={(event) => setPostalCode(event.target.value)} inputMode="numeric" autoComplete="postal-code" maxLength={10} placeholder="Pickup postal code" className="h-11 min-w-0 flex-1 rounded-xl border border-[#C7E2E8] bg-white px-3.5 text-sm font-semibold text-[#102B46] outline-none placeholder:text-[#78909A] focus:border-[#1D67E8] focus:ring-4 focus:ring-[#DCEEFF]" />
      <button type="submit" disabled={!postalCode.trim() || status === "checking"} className="button-secondary h-11 shrink-0 px-4 disabled:cursor-not-allowed disabled:opacity-60">{status === "checking" ? "Checking…" : "Check pickup"}</button>
    </form>
    <p className="mt-2 text-xs leading-5 text-[#60768A]">Coverage wording is being finalized. Your saved address is checked again against live service rules before a pickup window can be reserved.</p>
    <p aria-live="polite" className={`min-h-5 pt-2 text-xs font-bold leading-5 ${status === "available" ? "text-[#26755A]" : status === "unavailable" || status === "error" ? "text-[#8A5B2E]" : "text-transparent"}`}>{message || "Availability status will appear here."}</p>
  </section>;
}

function TrustStrip() {
  return (
    <section className="trust-strip relative z-10 -mt-2 bg-[#102B46] py-8 text-white">
      <div className="container grid gap-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
        {benefits.map((benefit, index) => {
          const Icon = benefit.icon;
          return (
            <AnimatedInView key={benefit.title} delay={index * 0.06} className="flex gap-3.5">
              <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white/10 text-[#8FC1FF]">
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-sm font-extrabold">{benefit.title}</h2>
                <p className="mt-1 text-xs leading-5 text-white/60">{benefit.copy}</p>
              </div>
            </AnimatedInView>
          );
        })}
      </div>
    </section>
  );
}

function ServicesPreview() {
  const serviceIcons = [Shirt, Sparkles, WandSparkles, Feather];
  return (
    <section className="services-story story-section py-20 sm:py-28">
      <div className="container">
        <AnimatedInView className="grid gap-8 lg:grid-cols-[0.88fr_1.12fr] lg:items-end">
          <SectionHeading
            eyebrow="The care library"
            title="Everything your clothes need."
            description="From everyday laundry to delicate dry cleaning, DhobyExpert takes care of your clothes from pickup to delivery."
          />
          <div className="lg:justify-self-end">
            <Link href="/services" className="button-secondary">
              See all services <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </AnimatedInView>

        <div className="mt-12 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {services.map((service, index) => {
            const Icon = serviceIcons[index];
            return (
              <AnimatedInView key={service.key} delay={index * 0.07}>
                <article className="group h-full overflow-hidden rounded-[1.45rem_1.45rem_3.6rem_1.45rem] border border-[#D9E9EC] bg-white p-3 shadow-[0_12px_30px_rgba(30,79,103,0.045)] transition-[box-shadow,transform] duration-300 hover:-translate-y-1 hover:shadow-[0_22px_45px_rgba(30,79,103,0.12)]">
                  <ServiceVisual src={service.image} alt={`${service.title} garment care`} sizes="(min-width: 1280px) 280px, (min-width: 640px) 45vw, 100vw" tone={index === 1 ? "pearl" : index === 2 ? "ink" : index === 3 ? "sage" : "aqua"} className="h-56 rounded-[1rem_1rem_2.5rem_1rem]">
                    <div className="absolute left-3 top-3 grid h-9 w-9 place-items-center rounded-xl bg-white/85 text-[#315D6C] shadow-[0_7px_16px_rgba(30,79,103,0.08)] backdrop-blur-sm">
                      <Icon className="h-4 w-4" />
                    </div>
                  </ServiceVisual>
                  <div className="px-2 pb-2 pt-5">
                    <h3 className="font-display text-2xl tracking-[-0.05em] text-[#102B46]">{service.title}</h3>
                    <p className="mt-2 min-h-14 text-sm leading-5 text-[#60768A]">{service.description}</p>
                    <div className="mt-5 flex items-center justify-between border-t border-[#E1EDF0] pt-4">
                      <span className="text-xs font-extrabold text-[#38536C]">{service.price}</span>
                      <Link href="/services" className="grid h-8 w-8 place-items-center rounded-lg bg-[#EEF8FA] text-[#315D6C] transition-colors hover:bg-[#1D67E8] hover:text-white" aria-label={`Explore ${service.title}`}>
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    </div>
                  </div>
                </article>
              </AnimatedInView>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function HowItWorks() {
  return (
    <section className="story-steps story-section overflow-hidden bg-[#EAF5F8] py-20 sm:py-28">
      <div className="container">
        <div aria-hidden="true" className="story-steps__halo" />
        <AnimatedInView className="grid gap-8 lg:grid-cols-[1fr_0.7fr] lg:items-end">
          <SectionHeading eyebrow="A simple ritual" title="Laundry day, simplified." description="A clear four-step flow that keeps care easy to understand from the first tap to the final delivery." />
          <p className="text-sm leading-6 text-[#60768A] lg:pb-2">Built around clarity. Designed to become a connected experience when production operations are ready.</p>
        </AnimatedInView>
        <div className="relative mt-14 grid gap-5 md:grid-cols-4 md:gap-4">
          <div aria-hidden="true" className="absolute left-[11%] right-[11%] top-10 hidden h-px bg-[#9ACBD5] md:block" />
          {steps.map((step, index) => {
            const Icon = step.icon;
            return (
              <AnimatedInView key={step.number} delay={index * 0.07} className="journey-step relative">
                <div className="journey-step__card rounded-[1.2rem_1.2rem_2.5rem_1.2rem] border border-white/75 bg-white/75 p-5 backdrop-blur-sm">
                  <div className="flex items-center justify-between">
                    <span className="font-display text-2xl tracking-[-0.06em] text-[#315D6C]">{step.number}</span>
                    <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#102B46] text-[#A9DDE8]">
                      <Icon className="h-4 w-4" />
                    </span>
                  </div>
                  <h3 className="mt-7 text-base font-extrabold text-[#102B46]">{step.title}</h3>
                  <p className="mt-2 text-sm leading-5 text-[#60768A]">{step.copy}</p>
                </div>
              </AnimatedInView>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function WhyDhobyExpert() {
  return (
    <section className="why-section story-section py-20 sm:py-28">
      <div className="container grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:gap-14">
        <ScrollDrift className="why-panel-drift" distance={-22}>
        <AnimatedInView className="why-panel relative min-h-[460px] overflow-hidden rounded-[2rem_2rem_7rem_2rem] bg-[#102B46] p-7 sm:p-10">
          <div aria-hidden="true" className="why-panel__thread" />
          <div aria-hidden="true" className="absolute -right-20 -top-24 h-80 w-80 rounded-full border-[30px] border-[#1D67E8]/20" />
          <div aria-hidden="true" className="absolute bottom-0 left-0 h-52 w-52 rounded-tr-[5rem] bg-[#BDEAF2]/12" />
          <div className="relative z-10 max-w-md">
            <p className="eyebrow text-[#8FC1FF]">The DhobyExpert difference</p>
            <h2 className="mt-5 font-display text-5xl leading-[0.9] tracking-[-0.07em] text-white sm:text-6xl">
              More than laundry. <em className="text-[#8FC1FF]">It&apos;s care.</em>
            </h2>
            <p className="mt-7 text-base leading-7 text-white/68">A customer experience designed around fabric-first handling, doorstep convenience, and a service that remains easy to follow.</p>
          </div>
          <div className="absolute bottom-7 left-7 right-7 grid gap-3 sm:grid-cols-2">
            {["Fabric-first care", "Doorstep convenience", "Easy order visibility", "Reliable handoff"].map((item) => (
              <div key={item} className="flex items-center gap-2 border-t border-white/15 pt-3 text-sm font-bold text-white/85">
                <span className="h-1.5 w-1.5 rounded-full bg-[#8FC1FF]" /> {item}
              </div>
            ))}
          </div>
        </AnimatedInView>
        </ScrollDrift>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
          <AnimatedInView delay={0.07} className="why-benefit overflow-hidden rounded-[1.5rem_1.5rem_3.5rem_1.5rem] bg-[#EAF5F8] p-5 sm:p-7">
            <div className="flex items-start justify-between gap-6">
              <div>
                <p className="eyebrow">01 / Fabric-first</p>
                <h3 className="mt-4 font-display text-3xl tracking-[-0.055em] text-[#102B46]">Clothes aren&apos;t just another task.</h3>
                <p className="mt-3 text-sm leading-6 text-[#60768A]">Garment-led service choices make the future experience feel considered, not automated for the sake of it.</p>
              </div>
              <Shirt className="h-7 w-7 shrink-0 text-[#315D6C]" />
            </div>
          </AnimatedInView>
          <AnimatedInView delay={0.14} className="why-benefit overflow-hidden rounded-[1.5rem_1.5rem_3.5rem_1.5rem] bg-[#F1F8F5] p-5 sm:p-7">
            <div className="flex items-start justify-between gap-6">
              <div>
                <p className="eyebrow">02 / Visible service</p>
                <h3 className="mt-4 font-display text-3xl tracking-[-0.055em] text-[#102B46]">A handoff you can follow.</h3>
                <p className="mt-3 text-sm leading-6 text-[#60768A]">Clear status language and a connected tracking model take the ambiguity out of traditional laundry service.</p>
              </div>
              <PackageCheck className="h-7 w-7 shrink-0 text-[#315D6C]" />
            </div>
          </AnimatedInView>
        </div>
      </div>
    </section>
  );
}

function TrackingPreview() {
  return (
    <section className="tracking-preview story-section bg-[#102B46] py-20 text-white sm:py-28">
      <div className="container grid gap-12 lg:grid-cols-[0.82fr_1.18fr] lg:items-center">
        <AnimatedInView>
          <SectionHeading eyebrow="Order visibility" title="Know exactly where care stands." description="A product-like order view designed to make every transition understandable." inverted />
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link href="/tracking" className="button-primary bg-[#D9F5F7] text-[#102B46] hover:bg-white hover:text-[#102B46]">
              View sample tracking <ArrowRight className="h-4 w-4" />
            </Link>
            <span className="text-xs font-semibold text-white/50">Demo interface only</span>
          </div>
        </AnimatedInView>
        <AnimatedInView delay={0.12}>
          <div className="tracking-preview-card relative mx-auto max-w-xl overflow-hidden rounded-[1.7rem_1.7rem_4rem_1.7rem] border border-white/15 bg-[#173957] p-5 shadow-[0_35px_70px_rgba(0,0,0,0.24)] sm:p-8">
            <div aria-hidden="true" className="absolute -right-20 -top-20 h-48 w-48 rounded-full bg-[#1D67E8]/20 blur-3xl" />
            <div className="relative flex items-start justify-between border-b border-white/10 pb-5">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#8FC1FF]">Sample tracking</p>
                <h3 className="mt-1 font-display text-3xl tracking-[-0.055em]">Order #DHX1024</h3>
              </div>
              <div className="rounded-xl border border-[#8FC1FF]/25 bg-[#8FC1FF]/10 px-3 py-2 text-xs font-bold text-[#BDEAF2]">In care</div>
            </div>
            <ol className="relative mt-6 grid gap-0">
              {trackingSteps.map(([label, state], index) => (
                <li key={label} className="relative flex min-h-11 items-center gap-3">
                  {index !== trackingSteps.length - 1 && <span aria-hidden="true" className={`absolute left-[9px] top-6 h-7 w-px ${state === "complete" ? "bg-[#5FC8D8]" : "bg-white/12"}`} />}
                  <span className={`relative z-10 grid h-[19px] w-[19px] place-items-center rounded-full ${state === "complete" ? "bg-[#5FC8D8] text-[#102B46]" : state === "current" ? "border-4 border-[#1D67E8] bg-white" : "border border-white/25 bg-[#173957]"}`}>
                    {state === "complete" && <Check className="h-3 w-3" strokeWidth={3} />}
                  </span>
                  <span className={`text-sm ${state === "upcoming" ? "text-white/42" : "font-bold text-white"}`}>{label}</span>
                  {state === "current" && <span className="tracking-now ml-auto text-[10px] font-bold uppercase tracking-[0.13em] text-[#8FC1FF]">Now</span>}
                </li>
              ))}
            </ol>
          </div>
        </AnimatedInView>
      </div>
    </section>
  );
}

function AppPreview() {
  return (
    <section className="app-preview story-section overflow-hidden bg-[#F2F8F9] py-20 sm:py-28">
      <div className="container grid gap-10 lg:grid-cols-[0.82fr_1.18fr] lg:items-center">
        <AnimatedInView className="lg:order-2">
          <SectionHeading eyebrow="Future mobile experience" title="Your laundry, one tap away." description="A dedicated DhobyExpert mobile experience is coming soon. Until then, the website keeps the first version of that service story simple and clear." />
          <span className="mt-8 inline-flex rounded-full border border-[#B8DCE4] bg-white px-4 py-2 text-sm font-bold text-[#38536C]">Coming soon</span>
        </AnimatedInView>
        <AnimatedInView delay={0.12} className="device-stage relative mx-auto flex min-h-[470px] w-full max-w-lg items-end justify-center gap-[-1rem] lg:order-1">
          <PhoneMockup label="Home" variant="home" className="-mr-6 mb-3 rotate-[-10deg]" />
          <PhoneMockup label="Pickup" variant="book" className="relative z-10 -mb-1" />
          <PhoneMockup label="Tracking" variant="track" className="-ml-6 mb-3 rotate-[10deg]" />
        </AnimatedInView>
      </div>
    </section>
  );
}

function PhoneMockup({ label, variant, className }: { label: string; variant: "home" | "book" | "track"; className?: string }) {
  return (
    <div className={`w-[158px] shrink-0 rounded-[2rem] border-[5px] border-[#102B46] bg-[#FBFEFE] p-2 shadow-[0_24px_45px_rgba(30,79,103,0.2)] sm:w-[178px] ${className ?? ""}`}>
      <div className="mx-auto h-4 w-14 rounded-full bg-[#102B46]" />
      <div className="mt-2 min-h-[306px] overflow-hidden rounded-[1.4rem] bg-[#EAF5F8] p-3">
        <p className="text-[8px] font-extrabold uppercase tracking-[0.14em] text-[#315D6C]">DhobyExpert</p>
        {variant === "home" && (
          <>
            <p className="mt-4 font-display text-xl leading-[0.9] tracking-[-0.05em] text-[#102B46]">Laundry, done right.</p>
            <div className="mt-5 h-28 rounded-2xl bg-[linear-gradient(145deg,#C1EAF1,#F9FEFF)] p-3"><Shirt className="ml-auto h-11 w-11 text-[#315D6C]" /></div>
            <div className="mt-4 rounded-xl bg-[#1D67E8] px-3 py-2 text-center text-[9px] font-bold text-white">Book a pickup</div>
          </>
        )}
        {variant === "book" && (
          <>
            <p className="mt-4 font-display text-xl leading-[0.9] tracking-[-0.05em] text-[#102B46]">Schedule pickup</p>
            {["Laundry", "Tue, 10:00 AM", "[Your address]"].map((row) => <div key={row} className="mt-3 rounded-lg border border-[#C7E2E8] bg-white px-2.5 py-2 text-[8px] font-bold text-[#52677C]">{row}</div>)}
            <div className="mt-4 rounded-xl bg-[#1D67E8] px-3 py-2 text-center text-[9px] font-bold text-white">Continue</div>
          </>
        )}
        {variant === "track" && (
          <>
            <p className="mt-4 font-display text-xl leading-[0.9] tracking-[-0.05em] text-[#102B46]">Order DHX1024</p>
            <div className="mt-4 rounded-xl bg-white p-3">
              {["Picked up", "In care", "Quality check", "Delivered"].map((row, i) => <div key={row} className="flex items-center gap-2 py-2 text-[8px] font-bold text-[#52677C]"><span className={`h-2 w-2 rounded-full ${i < 2 ? "bg-[#1D67E8]" : "bg-[#D0E4E8]"}`} />{row}</div>)}
            </div>
          </>
        )}
      </div>
      <p className="my-1 text-center text-[7px] font-bold uppercase tracking-[0.13em] text-[#60768A]">{label}</p>
    </div>
  );
}

function PricingAndServiceArea() {
  const prices = [
    ["Laundry", "Tailored per kg"],
    ["Iron & Press", "Tailored per garment"],
    ["Dry Cleaning", "Tailored per garment"],
    ["Premium Care", "Tailored per fabric"],
  ];
  return (
    <section className="utility-story story-section py-20 sm:py-28">
      <div className="container grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
        <AnimatedInView className="rounded-[1.7rem_1.7rem_4.6rem_1.7rem] bg-[#EAF5F8] p-6 sm:p-9">
          <p className="eyebrow">Pricing preview</p>
          <h2 className="mt-4 font-display text-4xl leading-[0.95] tracking-[-0.06em] text-[#102B46] sm:text-5xl">Simple, transparent pricing.</h2>
          <div className="mt-8 grid gap-0">
            {prices.map(([label, price]) => (
              <div key={label} className="flex items-center justify-between border-t border-[#CDE3E7] py-3.5 text-sm"><span className="font-bold text-[#38536C]">{label}</span><span className="font-extrabold text-[#315D6C]">{price}</span></div>
            ))}
          </div>
          <p className="mt-4 text-xs leading-5 text-[#60768A]">Care pricing is tailored by garment, fabric, and service requirements.</p>
        </AnimatedInView>
        <AnimatedInView delay={0.1} className="relative overflow-hidden rounded-[1.7rem_1.7rem_4.6rem_1.7rem] bg-[#102B46] p-6 text-white sm:p-9">
          <div aria-hidden="true" className="absolute -right-14 -top-10 h-52 w-52 rounded-full border-[24px] border-[#1D67E8]/20" />
          <MapPin className="relative h-8 w-8 text-[#8FC1FF]" />
          <p className="relative mt-7 text-[10px] font-bold uppercase tracking-[0.15em] text-[#8FC1FF]">Service area</p>
          <h2 className="relative mt-4 font-display text-4xl leading-[0.95] tracking-[-0.06em] sm:text-5xl">Coming to your neighborhood.</h2>
          <p className="relative mt-6 text-base font-bold text-white/85">Currently serving: {businessConfig.serviceArea}</p>
          <p className="relative mt-2 max-w-sm text-sm leading-6 text-white/60">Area coverage will be shared as each neighborhood becomes available.</p>
        </AnimatedInView>
      </div>
    </section>
  );
}

function FaqPreview() {
  return (
    <section className="border-y border-[#DDEBEE] bg-white py-20 sm:py-28">
      <div className="container grid gap-10 lg:grid-cols-[0.72fr_1.28fr]">
        <AnimatedInView>
          <SectionHeading eyebrow="Questions, answered" title="Care should feel clear." description="A few practical answers about the DhobyExpert experience before you book." />
          <Link href="/faq" className="button-secondary mt-8">Explore all FAQs <ArrowRight className="h-4 w-4" /></Link>
        </AnimatedInView>
        <AnimatedInView delay={0.1}>
          <Accordion type="single" collapsible className="border-t border-[#DDEBEE]">
            {faqs.slice(0, 4).map((faq, index) => (
              <AccordionItem key={faq.question} value={`home-faq-${index}`} className="border-[#DDEBEE]">
                <AccordionTrigger className="py-5 text-left text-sm font-extrabold text-[#102B46] hover:no-underline">{faq.question}</AccordionTrigger>
                <AccordionContent className="pb-5 text-sm leading-6 text-[#60768A]">{faq.answer}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </AnimatedInView>
      </div>
    </section>
  );
}

function FinalCta() {
  return (
    <section className="final-cta story-section overflow-hidden bg-[#DDF3F6] py-20 sm:py-28">
      <div className="final-cta__stage container relative">
        <div aria-hidden="true" className="absolute -right-10 -top-12 h-80 w-80 rounded-full border-[42px] border-white/55" />
        <div aria-hidden="true" className="final-cta__ripple" />
        <AnimatedInView className="final-cta__content relative max-w-3xl">
          <p className="eyebrow">A lighter routine awaits</p>
          <h2 className="mt-5 font-display text-5xl leading-[0.9] tracking-[-0.07em] text-[#102B46] sm:text-6xl lg:text-7xl">Ready to make laundry <em className="text-[#315D6C]">easier?</em></h2>
          <p className="mt-6 max-w-xl text-base leading-7 text-[#52677C] sm:text-lg">Let DhobyExpert take care of the clothes while you take care of your day.</p>
          <div className="mt-8 flex flex-wrap gap-3"><Link href="/book" className="button-primary px-5 py-3.5">Book a pickup <ArrowRight className="h-4 w-4" /></Link><Link href="/contact" className="button-secondary bg-white/65 px-5 py-3.5">Contact DhobyExpert</Link></div>
        </AnimatedInView>
      </div>
    </section>
  );
}
