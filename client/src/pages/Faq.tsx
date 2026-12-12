/** Aqueous Atelier FAQ: accessible grouped answers with service-ready placeholder language. */
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { PageHeading } from "@/components/PageHeading";
import { PageShell } from "@/components/PageShell";

const categories = [
  ["Booking", [["How do I schedule a pickup?", "Use the Book a Pickup demo to select a service and preferred pickup time. No live booking is created in this prototype."], ["Can I choose a pickup time?", "Yes. The intended flow includes selectable pickup windows, which will be connected to live capacity at launch."]]],
  ["Pickup & delivery", [["How does doorstep pickup work?", "The customer chooses a pickup window and the service is designed to coordinate collection and eventual doorstep delivery."], ["How will I know my order status?", "The Track Order demo shows the intended order-status progression, from pickup scheduling through delivery."]]],
  ["Laundry & dry cleaning", [["Do you offer dry cleaning?", "Yes. Dry cleaning is a dedicated care category in the service model for delicate and premium garments."], ["How are clothes handled?", "The experience is built around fabric-first care choices. Final handling standards can be added once the operational policy is supplied."]]],
  ["Payments", [["What payment methods will be available?", "Payment options have intentionally not been defined in this frontend-only prototype. This is ready to be updated when the live service policy is available."]]],
] as const;

export default function Faq() { return <PageShell><PageHeading eyebrow="Support, made clear" title="The answers that keep care simple." description="A complete FAQ framework for booking, pickup, garment care, delivery, and payment questions."/><section className="pb-20 sm:pb-28"><div className="container max-w-4xl">{categories.map(([category,questions])=><section key={category} className="mb-12"><h2 className="font-display text-3xl tracking-[-0.055em] text-[#172B45]">{category}</h2><Accordion type="single" collapsible className="mt-4 border-t border-[#DDEBEE]">{questions.map(([question,answer],index)=><AccordionItem key={question} value={`${category}-${index}`} className="border-[#DDEBEE]"><AccordionTrigger className="py-5 text-left text-sm font-extrabold text-[#172B45] hover:no-underline">{question}</AccordionTrigger><AccordionContent className="pb-5 text-sm leading-6 text-[#60768A]">{answer}</AccordionContent></AccordionItem>)}</Accordion></section>)}</div></section></PageShell>; }
