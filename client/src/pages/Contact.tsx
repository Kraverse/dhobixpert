import { FormEvent, useEffect, useState } from "react";
import { CheckCircle2, Mail, MapPin, MessageCircle, Phone, Send, X } from "lucide-react";
import { PageHeading } from "@/components/PageHeading";
import { PageShell } from "@/components/PageShell";
import { businessConfig } from "@/config/business";

type ContactForm = { name: string; phone: string; email: string; topic: string; message: string };
const emptyForm: ContactForm = { name: "", phone: "", email: "", topic: "", message: "" };

export default function Contact() {
  const [form, setForm] = useState<ContactForm>(emptyForm);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const topic = params.get("topic");
    const reference = params.get("reference")?.trim();
    if (!topic && !reference) return;
    setForm((current) => ({
      ...current,
      topic: topic || current.topic,
      message: reference ? `Order reference: ${reference}\n\n${current.message}`.trimEnd() : current.message,
    }));
  }, []);

  function update(field: keyof ContactForm, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
    setError("");
  }

  function handlePreview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setPreviewOpen(true);
  }

  async function sendMessage() {
    setSending(true);
    setError("");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || "We could not send your message right now.");
      setPreviewOpen(false);
      setSubmitted(true);
      setForm(emptyForm);
    } catch (err) {
      setError(err instanceof Error ? err.message : "We could not send your message right now.");
      setPreviewOpen(false);
    } finally {
      setSending(false);
    }
  }

  return (
    <PageShell>
      <PageHeading eyebrow="Contact DhobiXpert" title="Let’s make care easier." description="Questions about care, pickup availability, or service areas? We are ready to help you find the right next step." />
      <section className="pb-20 sm:pb-28"><div className="container grid gap-6 lg:grid-cols-[0.8fr_1.2fr]"><aside className="rounded-[1.7rem_1.7rem_4rem_1.7rem] bg-[#172B45] p-7 text-white sm:p-9"><p className="eyebrow text-[#FFB17F]">Care enquiries</p><h2 className="mt-4 font-display text-4xl tracking-[-0.06em]">We&apos;re here when you&apos;re ready.</h2><div className="mt-9 grid gap-6">{[
          { Icon: Phone, label: businessConfig.phone, href: `tel:${businessConfig.phone.replace(/\s/g, "")}` },
          { Icon: Mail, label: businessConfig.email },
          { Icon: MessageCircle, label: `WhatsApp: ${businessConfig.phone}`, href: businessConfig.socialLinks.whatsapp, external: true },
          { Icon: MapPin, label: `Service area: ${businessConfig.serviceArea}` },
        ].map(({ Icon, label, href, external }) => { const ItemIcon = Icon as typeof Phone; return <div key={String(label)} className="flex items-start gap-3"><span className="grid h-9 w-9 place-items-center rounded-xl bg-white/10 text-[#FFB17F]"><ItemIcon className="h-4 w-4" /></span><span className="pt-2 text-sm text-white/72">{href ? <a href={href} target={external ? "_blank" : undefined} rel={external ? "noopener noreferrer" : undefined}>{label}</a> : label}</span></div>; })}</div></aside><div className="rounded-[1.7rem_1.7rem_4rem_1.7rem] border border-[#E9E5E1] bg-white p-6 sm:p-9">{submitted ? <div className="flex min-h-[380px] flex-col items-center justify-center text-center"><CheckCircle2 className="h-12 w-12 text-[#F36B1D]"/><h2 className="mt-5 font-display text-4xl tracking-[-0.06em] text-[#172B45]">Message sent successfully.</h2><p className="mt-3 max-w-md text-sm leading-6 text-[#66758A]">Thanks for reaching out. Our team has received your enquiry and will contact you soon.</p><button type="button" onClick={() => setSubmitted(false)} className="button-secondary mt-7">Send another message</button></div> : <><form onSubmit={handlePreview}><div className="grid gap-5 sm:grid-cols-2"><Field label="Name" name="name" placeholder="Your name" value={form.name} onChange={(value) => update("name", value)} required/><Field label="Phone" name="phone" placeholder="Your phone number" value={form.phone} onChange={(value) => update("phone", value)} required/><Field label="Email" name="email" placeholder="you@example.com" type="email" value={form.email} onChange={(value) => update("email", value)} required/><Field label="Topic" name="topic" placeholder="How can we help?" value={form.topic} onChange={(value) => update("topic", value)} required/></div><label className="mt-5 block text-sm font-extrabold text-[#52647A]">Message<textarea required name="message" value={form.message} onChange={(event) => update("message", event.target.value)} className="mt-2 min-h-32 w-full rounded-xl border border-[#E7D7CB] bg-[#FFFDFA] px-3.5 py-3 text-sm text-[#172B45] outline-none transition focus:border-[#F36B1D]" placeholder="Tell us what you need..." /></label>{error && <p role="alert" className="mt-4 rounded-xl bg-[#FFF3F3] px-4 py-3 text-sm text-[#9E3B3B]">{error}</p>}<button className="button-primary mt-5" type="submit">Preview message <Send className="h-4 w-4" /></button></form>{previewOpen && <PreviewModal form={form} sending={sending} onClose={() => setPreviewOpen(false)} onSend={() => void sendMessage()} />}</>}</div></div></section>
    </PageShell>
  );
}

function Field({ label, name, placeholder, type = "text", value, onChange, required }: { label: string; name: string; placeholder: string; type?: string; value: string; onChange: (value: string) => void; required?: boolean }) { return <label className="block text-sm font-extrabold text-[#52647A]">{label}<input name={name} placeholder={placeholder} type={type} value={value} onChange={(event) => onChange(event.target.value)} required={required} className="mt-2 h-12 w-full rounded-xl border border-[#E7D7CB] bg-[#FFFDFA] px-3.5 text-sm text-[#172B45] outline-none transition placeholder:text-[#8792A2] focus:border-[#F36B1D]" /></label>; }

function PreviewModal({ form, sending, onClose, onSend }: { form: ContactForm; sending: boolean; onClose: () => void; onSend: () => void }) {
  return <div className="fixed inset-0 z-50 grid place-items-center bg-[#172B45]/45 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label="Preview your contact message"><div className="max-h-[90vh] w-full max-w-2xl overflow-auto rounded-3xl border border-[#E9E5E1] bg-white p-6 shadow-2xl sm:p-8"><div className="flex items-start justify-between gap-4"><div><p className="eyebrow text-[#E45E16]">MESSAGE PREVIEW</p><h2 className="mt-2 font-display text-3xl tracking-[-0.05em] text-[#172B45]">Review before sending</h2></div><button type="button" onClick={onClose} aria-label="Close message preview" className="rounded-lg p-2 text-[#66758A] hover:bg-[#FFFAF6]"><X className="h-5 w-5" /></button></div><div className="mt-6 grid gap-4 rounded-2xl bg-[#FFFAF6] p-5 text-sm"><PreviewRow label="Name" value={form.name} /><PreviewRow label="Phone" value={form.phone} /><PreviewRow label="Email" value={form.email} /><PreviewRow label="Topic" value={form.topic} /><div><p className="text-xs font-extrabold uppercase tracking-[0.12em] text-[#718095]">Message</p><p className="mt-2 whitespace-pre-wrap leading-6 text-[#084387]">{form.message}</p></div></div><div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end"><button type="button" onClick={onClose} disabled={sending} className="button-secondary">Edit message</button><button type="button" onClick={onSend} disabled={sending} className="button-primary">{sending ? "Sending…" : "Send message"} <Send className="h-4 w-4" /></button></div></div></div>;
}

function PreviewRow({ label, value }: { label: string; value: string }) { return <div><p className="text-xs font-extrabold uppercase tracking-[0.12em] text-[#718095]">{label}</p><p className="mt-1 break-words text-[#24364D]">{value}</p></div>; }
