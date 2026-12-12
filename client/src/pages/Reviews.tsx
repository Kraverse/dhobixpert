import { useEffect, useState } from "react";
import { MessageSquareHeart, Star } from "lucide-react";
import { PageHeading } from "@/components/PageHeading";
import { PageShell } from "@/components/PageShell";

type Review = { id: string; rating: number; title: string; body: string; created_at: string };
const dateTime = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "long", year: "numeric" });

export default function Reviews() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => { fetch("/api/reviews").then(async (response) => response.ok ? response.json() : { reviews: [] }).then((payload) => setReviews(payload.reviews || [])).finally(() => setLoading(false)); }, []);
  return <PageShell><PageHeading eyebrow="Customer notes" title="Care, in their own words." description="Only customer-submitted, administrator-approved reviews appear here. We do not publish placeholder feedback or manufactured ratings."/><section className="pb-20 sm:pb-28"><div className="container max-w-5xl">{loading ? <div className="grid gap-5 sm:grid-cols-2"><div className="h-48 animate-pulse rounded-3xl bg-[#FFFAF6]"/><div className="h-48 animate-pulse rounded-3xl bg-[#FFFAF6]"/></div> : reviews.length ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{reviews.map((review) => <article key={review.id} className="rounded-[1.5rem_1.5rem_3rem_1.5rem] border border-[#E9E5E1] bg-white p-6 shadow-[0_14px_40px_rgba(30,79,103,0.05)]"><div className="flex gap-1 text-[#F36B1D]">{Array.from({ length: review.rating }).map((_, index) => <Star key={index} className="h-4 w-4" fill="currentColor"/>)}</div><h2 className="mt-5 font-display text-3xl tracking-[-0.055em] text-[#172B45]">{review.title}</h2><p className="mt-4 text-sm leading-7 text-[#66758A]">{review.body}</p><p className="mt-6 text-[11px] font-bold tracking-[0.11em] text-[#8792A2]">APPROVED · {dateTime.format(new Date(review.created_at)).toUpperCase()}</p></article>)}</div> : <div className="rounded-[1.7rem_1.7rem_4rem_1.7rem] bg-[#FFF1E8] p-10 text-center"><MessageSquareHeart className="mx-auto h-9 w-9 text-[#F36B1D]"/><h2 className="mt-5 font-display text-4xl tracking-[-0.06em] text-[#172B45]">The first care note is still to come.</h2><p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-[#66758A]">Delivered-order reviews may appear here after a customer submits them and an administrator approves their public display.</p></div>}</div></section></PageShell>;
}
