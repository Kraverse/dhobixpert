export const businessConfig = {
  name: "DhobyExpert",
  tagline: "Fresh Clothes. Zero Hassle.",
  description:
    "Professional laundry, dry cleaning and iron press with convenient doorstep pickup and delivery.",
  phone: "+91 XXXXX XXXXX",
  email: "hello@dhobyexpert.com",
  serviceArea: "[City / Areas]",
} as const;

export const assetUrls = {
  logo: "/manus-storage/dhobyexpert-mark_45c040ff.png",
  hero: "/manus-storage/dhobyexpert-hero-laundry-tech_49d10d7b.jpg",
  laundry: "/manus-storage/dhobyexpert-laundry-care-replacement_a73b4b2c.jpg",
  dryCleaning: "/manus-storage/dhobyexpert-drycleaning-care-replacement_053a7d2a.jpg",
  pressing: "/manus-storage/dhobyexpert-pressing-care-replacement_94928ae1.jpg",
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
    price: "Starting from ₹XX",
    image: assetUrls.laundry,
  },
  {
    key: "dry-cleaning",
    title: "Dry Cleaning",
    description: "Considered attention for delicate and premium garments.",
    price: "Starting from ₹XX",
    image: assetUrls.dryCleaning,
  },
  {
    key: "iron-press",
    title: "Iron & Press",
    description: "Crisp, wrinkle-free clothes prepared for the week ahead.",
    price: "Starting from ₹XX",
    image: assetUrls.pressing,
  },
  {
    key: "premium-care",
    title: "Premium Care",
    description: "Specialized handling for fabrics that deserve added attention.",
    price: "Starting from ₹XX",
    image: assetUrls.hero,
  },
] as const;

export const faqs = [
  {
    question: "How does doorstep pickup work?",
    answer:
      "Choose a service and preferred pickup window in the booking demo. DhobyExpert will connect this flow to its production scheduling system before launch.",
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
      "The Track Order page demonstrates a clear status timeline. Live tracking will be connected when DhobyExpert’s operations system is ready.",
  },
] as const;
