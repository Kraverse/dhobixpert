import { MARKETING_ASSET_PATHS } from "../../../lib/marketing-assets";

export const businessConfig = {
  name: "DhobiXpert",
  tagline: "Fresh Clothes. Zero Hassle.",
  description:
    "Professional laundry, dry cleaning and iron press with convenient doorstep pickup and delivery.",
  phone: "+91 93230 25779",
  socialLinks: {
    instagram: "https://www.instagram.com/dhobixpert",
    facebook: "https://www.facebook.com/share/19bMHruDQL/",
    whatsapp: "https://wa.me/919323025779",
  },
  email: "hello@dhobixpert.com",
  serviceArea: "Check your PIN code for current pickup coverage",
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
      "Choose your services, add a supported pickup address, select an available pickup and delivery window, then confirm your booking.",
  },
  {
    question: "How long does laundry take?",
    answer:
      "Your selected delivery window is shown during booking. If the team needs to adjust timing, they will contact you before making the change.",
  },
  {
    question: "Do you offer dry cleaning?",
    answer:
      "Yes. Select Dry Cleaning in the service catalogue and add the garments you want handled. The team can confirm any special-care requirements during inspection.",
  },
  {
    question: "Can I schedule a pickup?",
    answer:
      "Yes. The booking page loads current services, server-calculated prices, your saved address and available pickup and delivery slots.",
  },
  {
    question: "How will I track my order?",
    answer:
      "Sign in to your customer account to view your orders and their latest status timeline.",
  },
  {
    question: "Which payment methods are available?",
    answer: "Cash on delivery is currently available. Online and UPI payments will be enabled only after the payment gateway is verified and configured.",
  },
] as const;
