/** Aqueous Atelier contact: polished mock contact capture that makes its prototype status explicit. */
import { FormEvent, useState } from "react";
import { CheckCircle2, Mail, MapPin, MessageCircle, Phone, Send } from "lucide-react";
import { PageHeading } from "@/components/PageHeading";
import { PageShell } from "@/components/PageShell";
import { DemoNotice } from "@/components/ui/DemoNotice";
import { businessConfig } from "@/config/business";

export default function Contact() {
  const [submitted, setSubmitted] = useState(false);
  function handleSubmit(event: FormEvent<HTMLFormElement>) { event.preventDefault(); setSubmitted(true); }
  return (
    <PageShell>
      <PageHeading eyebrow="Contact DhobiExpert" title="Let’s make care easier." description="Questions about care, pickup availability, or service areas? We are ready to help you find the right next step." />
      <section className="pb-20 sm:pb-28"><div className="container grid gap-6 lg:grid-cols-[0.8fr_1.2fr]"><aside className="rounded-[1.7rem_1.7rem_4rem_1.7rem] bg-[#102B46] p-7 text-white sm:p-9"><p className="eyebrow text-[#8FC1FF]">Care enquiries</p><h2 className="mt-4 font-display text-4xl tracking-[-0.06em]">We&apos;re here when you&apos;re ready.</h2><div className="mt-9 grid gap-6">{[
          { Icon: Phone, label: businessConfig.phone, href: `tel:${businessConfig.phone.replace(/\s/g, "")}` },
          { Icon: Mail, label: businessConfig.email },
          { Icon: MessageCircle, label: `WhatsApp: ${businessConfig.phone}`, href: businessConfig.socialLinks.whatsapp, external: true },
          { Icon: MapPin, label: `Service area: ${businessConfig.serviceArea}` },
        ].map(({ Icon, label, href, external }) => { const ItemIcon = Icon as typeof Phone; return <div key={String(label)} className="flex items-start gap-3"><span className="grid h-9 w-9 place-items-center rounded-xl bg-white/10 text-[#8FC1FF]"><ItemIcon className="h-4 w-4" /></span><span className="pt-2 text-sm text-white/72">{href ? <a href={href} target={external ? "_blank" : undefined} rel={external ? "noopener noreferrer" : undefined}>{label}</a> : label}</span></div>; })}</div></aside><div className="rounded-[1.7rem_1.7rem_4rem_1.7rem] border border-[#D9E9EC] bg-white p-6 sm:p-9">{submitted ? <div className="flex min-h-[380px] flex-col items-center justify-center text-center"><CheckCircle2 className="h-12 w-12 text-[#1D67E8]"/><h2 className="mt-5 font-display text-4xl tracking-[-0.06em] text-[#102B46]">Your message preview is ready.</h2><p className="mt-3 max-w-md text-sm leading-6 text-[#60768A]">The live contact route will be connected before DhobiExpert begins taking enquiries.</p><button type="button" onClick={()=>setSubmitted(false)} className="button-secondary mt-7">Preview another message</button></div> : <form onSubmit={handleSubmit}><div className="grid gap-5 sm:grid-cols-2"><Field label="Name" name="name" placeholder="Your name" required/><Field label="Phone" name="phone" placeholder="Your phone number" required/><Field label="Email" name="email" placeholder="you@example.com" type="email" required/><Field label="Topic" name="topic" placeholder="How can we help?" required/></div><label className="mt-5 block text-sm font-extrabold text-[#38536C]">Message<textarea required name="message" className="mt-2 min-h-32 w-full rounded-xl border border-[#CDE3E7] bg-[#FBFEFE] px-3.5 py-3 text-sm text-[#102B46] outline-none transition focus:border-[#1D67E8]" placeholder="Tell us what you need..." /></label><DemoNotice className="mt-5"/><button className="button-primary mt-5" type="submit">Preview message <Send className="h-4 w-4" /></button></form>}</div></div></section>
    </PageShell>
  );
}

function Field({label, ...props}:{label:string;name:string;placeholder:string;type?:string;required?:boolean}) { return <label className="block text-sm font-extrabold text-[#38536C]">{label}<input {...props} className="mt-2 h-12 w-full rounded-xl border border-[#CDE3E7] bg-[#FBFEFE] px-3.5 text-sm text-[#102B46] outline-none transition placeholder:text-[#91A6B1] focus:border-[#1D67E8]" /></label>; }
