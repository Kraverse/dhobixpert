import { useEffect, useState } from "react";
import { ArrowRight, Check, Droplets, Feather, MessageSquareHeart, Share2, Shirt, Sparkles, Star, WandSparkles } from "lucide-react";
import { Link } from "wouter";
import { AnimatedInView } from "@/components/AnimatedInView";
import { PageHeading } from "@/components/PageHeading";
import { PageShell } from "@/components/PageShell";
import { SectionHeading } from "@/components/SectionHeading";
import { ServiceVisual } from "@/components/ServiceVisual";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { services } from "@/config/business";

const serviceDetails = [
  { icon: Shirt, note: "Everyday essentials", bestFor: "Everyday garments and wash, dry & fold needs.", details: ["Wash, dry & fold", "Pickup and delivery flow"], tone: "bg-[#EAF5F8]", detail: "A considered care path for everyday washing, drying and folding, with each step kept clear from pickup through delivery." },
  { icon: Sparkles, note: "Delicates and tailored items", bestFor: "Delicate, tailored and premium garments.", details: ["Garment-conscious handling", "Dedicated service category"], tone: "bg-[#F3F4F8]", detail: "A dedicated care category for delicate and premium garments, presented with the same simple doorstep booking flow." },
  { icon: WandSparkles, note: "Ready-to-wear finish", bestFor: "Items that need a clean, pressed finish.", details: ["Crisp press finish", "Item-level service category"], tone: "bg-[#F6F6F0]", detail: "A crisp finishing service for clothes that are ready to wear, with the final amount confirmed during booking review." },
  { icon: Feather, note: "Extra-considered fabrics", bestFor: "Fabrics or garments that may need added attention.", details: ["Special handling path", "Fabric-first approach"], tone: "bg-[#F1F8F5]", detail: "A more considered path for fabrics that need added attention, with service details kept visible before you reserve a window." },
];

type Review = { id: string; rating: number; title: string; body: string; created_at: string };

export default function Services() {
  const [selectedService, setSelectedService] = useState<(typeof services)[number] | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [shareStatus, setShareStatus] = useState("");
  const [reviews, setReviews] = useState<Review[]>([]);
  const [reviewsLoading, setReviewsLoading] = useState(true);

  useEffect(() => {
    if (!selectedService) {
      setDetailLoading(false);
      return;
    }
    setDetailLoading(true);
    setShareStatus("");
    const timer = window.setTimeout(() => setDetailLoading(false), 180);
    return () => window.clearTimeout(timer);
  }, [selectedService]);

  const handleShare = async () => {
    if (!selectedService) return;
    const url = `${window.location.origin}/services#${selectedService.key}`;
    const shareData = { title: `${selectedService.title} | DhobiXpert`, text: selectedService.description, url };
    const navigatorWithShare = navigator as Navigator & { share?: (data: typeof shareData) => Promise<void> };
    try {
      if (navigatorWithShare.share) {
        await navigatorWithShare.share(shareData);
        setShareStatus("Shared");
        return;
      }
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
      } else {
        const input = document.createElement("textarea");
        input.value = url;
        input.setAttribute("readonly", "");
        input.style.position = "fixed";
        input.style.opacity = "0";
        document.body.appendChild(input);
        input.select();
        document.execCommand("copy");
        input.remove();
      }
      setShareStatus("Link copied");
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      setShareStatus("Unable to share");
    }
  };

  useEffect(() => {
    fetch("/api/reviews")
      .then(async (response) => (response.ok ? response.json() : { reviews: [] }))
      .then((payload) => setReviews(payload.reviews || []))
      .catch(() => setReviews([]))
      .finally(() => setReviewsLoading(false));
  }, []);

  return (
    <PageShell>
      <PageHeading eyebrow="DhobiXpert care library" title="A service for every fabric story." description="Laundry, dry cleaning, iron & press, and premium care in one considered care system." />
      <section className="py-16 sm:py-24">
        <div className="container grid gap-6">
          {services.map((service, index) => {
            const detail = serviceDetails[index];
            const Icon = detail.icon;
            return (
              <AnimatedInView key={service.key} delay={index * 0.05}>
                <article
                  className={`group grid cursor-pointer overflow-hidden rounded-[1.8rem_1.8rem_5rem_1.8rem] ${detail.tone} lg:grid-cols-[0.92fr_1.08fr]`}
                  role="button"
                  tabIndex={0}
                  aria-label={`View details for ${service.title}`}
                  onClick={() => setSelectedService(service)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      setSelectedService(service);
                    }
                  }}
                >
                  <ServiceVisual src={service.image} alt={`${service.title} service illustration`} sizes="(min-width: 1024px) 42vw, 100vw" priority={index === 0} tone={index === 1 ? "pearl" : index === 2 ? "ink" : index === 3 ? "sage" : "aqua"} className="min-h-[320px] p-5 sm:p-7">
                    <div className="grid h-11 w-11 place-items-center rounded-xl bg-white/88 text-[#315D6C] shadow-[0_7px_16px_rgba(30,79,103,0.08)] backdrop-blur-sm"><Icon className="h-5 w-5" /></div>
                  </ServiceVisual>
                  <div className="p-7 sm:p-10 lg:p-12">
                    <p className="eyebrow">0{index + 1} / {detail.note}</p>
                    <h2 className="mt-4 font-display text-4xl tracking-[-0.06em] text-[#102B46] sm:text-5xl">{service.title}</h2>
                    <p className="mt-5 max-w-xl text-base leading-7 text-[#52677C]">{service.description}</p>
                    <div className="mt-5 grid gap-3 sm:grid-cols-2">
                      <div className="rounded-2xl border border-white/75 bg-white/65 p-4">
                        <p className="text-[9px] font-extrabold uppercase tracking-[0.14em] text-[#537685]">Best for</p>
                        <p className="mt-1 text-sm leading-5 text-[#31596F]">{detail.bestFor}</p>
                      </div>
                      <div className="rounded-2xl border border-white/75 bg-white/65 p-4">
                        <p className="text-[9px] font-extrabold uppercase tracking-[0.14em] text-[#537685]">Pricing basis</p>
                        <p className="mt-1 text-sm leading-5 text-[#31596F]">A live estimate is shown during booking review before you confirm.</p>
                      </div>
                    </div>
                    <ul className="mt-7 grid gap-3 sm:grid-cols-2">
                      {detail.details.map((item) => <li key={item} className="flex items-center gap-2 text-xs font-bold text-[#38536C]"><span className="grid h-5 w-5 place-items-center rounded-full bg-white text-[#315D6C]"><Check className="h-3 w-3" strokeWidth={3} /></span>{item}</li>)}
                    </ul>
                    <p className="mt-5 text-xs leading-5 text-[#60768A]">Before pickup, use the optional care notes at booking review to flag delicate fabrics or share handoff instructions. Check the live catalogue for the service options available for your order.</p>
                    <div className="mt-7 flex flex-wrap items-center gap-4">
                      <Link href="/book" className="button-secondary" onClick={(event) => event.stopPropagation()} onKeyDown={(event) => event.stopPropagation()}>Book Now <ArrowRight className="h-4 w-4" /></Link>
                    </div>
                  </div>
                </article>
              </AnimatedInView>
            );
          })}
        </div>
      </section>

      <section className="pb-16 sm:pb-24" aria-labelledby="customer-notes-heading">
        <div className="container">
          <SectionHeading eyebrow="Customer notes" title="Care, in their own words." description="Only customer-submitted, administrator-approved reviews appear here." />
          <div className="mt-8">
            {reviewsLoading ? (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-label="Loading customer notes"><div className="h-40 animate-pulse rounded-[1.5rem] bg-[#EEF6F7]" /><div className="h-40 animate-pulse rounded-[1.5rem] bg-[#EEF6F7]" /><div className="hidden h-40 animate-pulse rounded-[1.5rem] bg-[#EEF6F7] lg:block" /></div>
            ) : reviews.length ? (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" id="customer-notes-heading">
                {reviews.map((review) => <article key={review.id} className="rounded-[1.5rem_1.5rem_3rem_1.5rem] border border-[#D9E9EC] bg-white p-6 shadow-[0_14px_40px_rgba(30,79,103,0.05)]"><div className="flex gap-1 text-[#1D67E8]" aria-label={`${review.rating} out of 5 stars`}>{Array.from({ length: review.rating }).map((_, index) => <Star key={index} className="h-4 w-4" fill="currentColor" />)}</div><h3 className="mt-5 font-display text-3xl tracking-[-0.055em] text-[#102B46]">{review.title}</h3><p className="mt-4 text-sm leading-7 text-[#60768A]">{review.body}</p></article>)}
              </div>
            ) : (
              <div className="rounded-[1.7rem_1.7rem_4rem_1.7rem] bg-[#EAF5F8] p-8 text-center sm:p-10"><MessageSquareHeart className="mx-auto h-9 w-9 text-[#1D67E8]" /><h3 className="mt-5 font-display text-4xl tracking-[-0.06em] text-[#102B46]">The first care note is still to come.</h3><p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-[#60768A]">Delivered-order reviews may appear here after a customer submits one and an administrator approves its public display.</p></div>
            )}
          </div>
        </div>
      </section>

      <Dialog open={selectedService !== null} onOpenChange={(open) => { if (!open) setSelectedService(null); }}>
        <DialogContent className="border-[#D9E9EC] bg-[#F8FCFC] text-[#102B46] sm:max-w-xl">
          {selectedService && detailLoading ? (
            <div className="space-y-5" role="status" aria-label="Loading service details">
              <div className="space-y-3"><div className="h-3 w-24 animate-pulse rounded-full bg-[#D9E9EC]" /><div className="h-10 w-3/4 animate-pulse rounded-xl bg-[#EAF5F8]" /><div className="h-5 w-full animate-pulse rounded-lg bg-[#EAF5F8]" /><div className="h-5 w-5/6 animate-pulse rounded-lg bg-[#EAF5F8]" /></div>
              <div className="h-20 animate-pulse rounded-2xl bg-white" />
              <span className="sr-only">Loading service details…</span>
            </div>
          ) : selectedService ? <>
            <DialogHeader>
              <p className="eyebrow text-left">Service details</p>
              <DialogTitle className="font-display text-4xl tracking-[-0.06em] text-[#102B46]">{selectedService.title}</DialogTitle>
              <DialogDescription className="text-left text-base leading-7 text-[#52677C]">{serviceDetails[services.indexOf(selectedService)].detail}</DialogDescription>
            </DialogHeader>
            <div className="rounded-2xl bg-white p-5"><p className="text-xs font-extrabold uppercase tracking-[0.12em] text-[#315D6C]">Pricing guidance</p><p className="mt-2 text-sm leading-6 text-[#52677C]">{selectedService.price}. Your final amount is confirmed at review.</p></div>
            <DialogFooter>
              <button type="button" className="button-secondary" onClick={handleShare} aria-label={`Share ${selectedService.title}`}><Share2 className="h-4 w-4" />{shareStatus || "Share"}</button>
              <Link href="/book" className="button-primary" onClick={() => setSelectedService(null)}>Book Now <ArrowRight className="h-4 w-4" /></Link>
            </DialogFooter>
            {shareStatus && <p className="text-right text-xs font-bold text-[#4F7882]" role="status" aria-live="polite">{shareStatus}</p>}
          </> : null}
        </DialogContent>
      </Dialog>

      <section className="bg-[#102B46] py-18 text-white sm:py-22">
        <div className="container grid gap-8 py-4 lg:grid-cols-[1fr_auto] lg:items-center">
          <SectionHeading eyebrow="A simple start" title="Choose your care. Pick a window." description="A clear booking path designed around your garments and your day." inverted />
          <Link href="/book" className="button-primary bg-[#DDF3F6] text-[#102B46] hover:bg-white hover:text-[#102B46]">Plan a pickup <ArrowRight className="h-4 w-4" /></Link>
        </div>
      </section>
    </PageShell>
  );
}
