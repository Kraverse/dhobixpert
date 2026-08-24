/** Aqueous Atelier about: position the brand with ambition without inventing company history or outcomes. */
import { ArrowRight, Compass, Droplets, ShieldCheck, Sparkles } from "lucide-react";
import { Link } from "wouter";
import { AnimatedInView } from "@/components/AnimatedInView";
import { PageHeading } from "@/components/PageHeading";
import { PageShell } from "@/components/PageShell";
import { SectionHeading } from "@/components/SectionHeading";
import { assetUrls } from "@/config/business";

const principles = [
  { icon: Droplets, title: "Care begins with fabric", copy: "The brand is designed to put garment needs ahead of generic process language." },
  { icon: Compass, title: "Convenience must feel clear", copy: "Every customer touchpoint should make the next step obvious and stress-free." },
  { icon: Sparkles, title: "Technology should stay quiet", copy: "Useful visibility and easy booking matter more than noise or unnecessary complexity." },
  { icon: ShieldCheck, title: "Trust is designed in", copy: "Precise language, clear placeholders, and visible order stages make service feel more dependable." },
];

export default function About() {
  return (
    <PageShell>
      <PageHeading eyebrow="The DhobyExpert point of view" title="Laundry care that feels considered." description="A placeholder brand story for a customer-first laundry experience built around doorstep convenience, professional handling, and thoughtful digital service." />
      <section className="py-16 sm:py-24"><div className="container grid gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:items-center"><AnimatedInView className="relative overflow-hidden rounded-[2rem_2rem_7rem_2rem] bg-[#EAF5F8] p-4"><img src={assetUrls.hero} alt="Freshly cared-for fabric in a future-forward laundry setting" className="h-[370px] w-full rounded-[1.5rem_1.5rem_6rem_1.5rem] object-cover sm:h-[500px]" /></AnimatedInView><AnimatedInView delay={0.1}><SectionHeading eyebrow="A placeholder story" title="Made for the days that move fast." description="DhobyExpert imagines a future where laundry is not another logistical burden. Instead, it becomes a visible, considered service with a simple digital rhythm — from pickup scheduling to delivery confirmation." /><p className="mt-6 max-w-xl text-sm leading-7 text-[#60768A]">Specific founding history, operational coverage, and service credentials are intentionally not presented here until supplied by the business. The page is structured so those true details can be introduced with ease.</p></AnimatedInView></div></section>
      <section className="bg-[#102B46] py-20 text-white sm:py-24"><div className="container"><AnimatedInView><SectionHeading eyebrow="Mission" title="Give every wardrobe a calmer care routine." description="DhobyExpert’s future service experience is built to feel professional, modern, and personal without asking the customer to manage the complexity." inverted /></AnimatedInView><div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{principles.map((item,index)=>{const Icon=item.icon;return <AnimatedInView key={item.title} delay={index*0.06}><article className="h-full rounded-[1.25rem_1.25rem_2.9rem_1.25rem] border border-white/10 bg-white/[0.06] p-5"><Icon className="h-5 w-5 text-[#8FC1FF]"/><h3 className="mt-6 text-sm font-extrabold">{item.title}</h3><p className="mt-2 text-sm leading-6 text-white/60">{item.copy}</p></article></AnimatedInView>})}</div></div></section>
      <section className="py-20 sm:py-24"><div className="container"><AnimatedInView className="rounded-[1.7rem_1.7rem_4.5rem_1.7rem] bg-[#EAF5F8] p-7 sm:p-10"><p className="eyebrow">The next move</p><h2 className="mt-4 max-w-2xl font-display text-4xl tracking-[-0.06em] text-[#102B46] sm:text-5xl">See what a simpler pickup can feel like.</h2><Link href="/book" className="button-primary mt-7">Book a pickup <ArrowRight className="h-4 w-4" /></Link></AnimatedInView></div></section>
    </PageShell>
  );
}
