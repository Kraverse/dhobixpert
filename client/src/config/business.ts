import { MARKETING_ASSET_PATHS } from "../../../lib/marketing-assets";

export const businessConfig = {
  name: "DhobiXpert",
  tagline: "Fresh Clothes. Zero Hassle.",
  description:
    "Professional laundry, dry cleaning and iron press with convenient doorstep pickup and delivery.",
  phone: "+91 93230 25779",
  socialLinks: {
    instagram: "https://www.instagram.com/dhobixpert",
    facebook: "https://www.facebook.com/share/p/19gGzKAduN/",
    whatsapp: "https://wa.me/919323025779",
  },
  email: "hello@dhobixpert.com",
  serviceArea: "Launch neighborhoods to be announced",
} as const;

export const assetUrls = {
  logo: MARKETING_ASSET_PATHS.logo,
  hero: MARKETING_ASSET_PATHS.hero,
  laundry: MARKETING_ASSET_PATHS.laundry,
  dryCleaning: MARKETING_ASSET_PATHS.dryCleaning,
  pressing: MARKETING_ASSET_PATHS.pressing,
  premiumCare: MARKETING_ASSET_PATHS.premiumCare,
} as const;

export const mainNavigation = [
  { label: "Home", href: "/" },
  { label: "Services", href: "/services" },
  { label: "How it works", href: "/how-it-works" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
] as const;

export const services = [
  {
    key: "laundry",
    title: "Laundry",
    description: "Everyday washing, drying and folding with care built into every step.",
    price: "Final amount confirmed at review",
    image: assetUrls.laundry,
  },
  {
    key: "dry-cleaning",
    title: "Dry Cleaning",
    description: "Considered attention for delicate and premium garments.",
    price: "Final amount confirmed at review",
    image: assetUrls.dryCleaning,
  },
  {
    key: "iron-press",
    title: "Iron & Press",
    description: "Crisp, wrinkle-free clothes prepared for the week ahead.",
    price: "Final amount confirmed at review",
    image: assetUrls.pressing,
  },
  {
    key: "premium-care",
    title: "Premium Care",
    description: "Specialized handling for fabrics that deserve added attention.",
    price: "Final amount confirmed at review",
    image: assetUrls.premiumCare,
  },
] as const;

export const faqs = [
  {
    question: "How does doorstep pickup work?",
    answer:
      "Choose a service and preferred pickup window in the booking demo. DhobiXpert will connect this flow to its production scheduling system before launch.",
  },
  {
    question: "How long does laundry take?",
    answer:
      "Turnaround times will be confirmed when the production service is live. The experience is designed to keep every step clear from pickup through delivery.",
  },
  {
    question: "Do you offer dry cleaning?",
    answer:
      "Yes. Dry cleaning is presented as a dedicated care category for delicate and premium garments; final garment handling will be confirmed at launch.",
  },
  {
    question: "Can I schedule a pickup?",
    answer:
      "Yes. The Book a Pickup page provides a frontend demonstration of selecting a service, date, and time window.",
  },
  {
    question: "How will I track my order?",
    answer:
      "The Track Order page demonstrates a clear status timeline. Live tracking will be connected when DhobiXpert’s operations system is ready.",
  },
] as const;
