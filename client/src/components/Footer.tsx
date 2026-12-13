/** Aqueous Atelier: a calm, structured footer that keeps placeholder business information explicit. */
import { ArrowUpRight } from "lucide-react";
import NextLink from "next/link";
import { Link } from "wouter";
import { BrandMark } from "@/components/BrandMark";
import { businessConfig } from "@/config/business";

const footerLinks = [
  {
    title: "Company",
    links: [
      ["About", "/about"],
      ["Services", "/services"],
      ["Contact", "/contact"],
    ],
  },
  {
    title: "Services",
    links: [
      ["Laundry", "/services"],
      ["Dry Cleaning", "/services"],
      ["Iron & Press", "/services"],
      ["Premium Care", "/services"],
    ],
  },
  {
    title: "Support",
    links: [
      ["FAQ", "/faq"],
      ["Customer reviews", "/reviews"],
      ["Privacy Policy", "/privacy"],
      ["Terms & Conditions", "/terms"],
    ],
  },
];

export function Footer() {
  return (
    <footer className="border-t-[6px] border-[#084387] bg-[#FFFDF8] text-[#172B45]">
      <div className="container py-16 sm:py-20">
        <div className="grid gap-12 lg:grid-cols-[1.3fr_2fr] lg:gap-20">
          <div>
            <BrandMark />
            <p className="mt-6 max-w-xs font-display text-3xl leading-none tracking-[-0.055em] text-[#172B45]">
              Fresh Clothes. <em className="text-[#F36B1D]">Zero Hassle.</em>
            </p>
            <p className="mt-6 max-w-sm text-sm leading-6 text-[#60768A]">
              Doorstep laundry care, thoughtfully designed for the pace of modern life.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-x-5 gap-y-10 sm:grid-cols-3">
            {footerLinks.map((group) => (
              <div key={group.title}>
                <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#F36B1D]">{group.title}</p>
                <div className="mt-4 grid gap-3">
                  {group.links.map(([label, href]) => (
                    <Link key={label} href={href} className="text-sm font-semibold text-[#52647A] transition-colors hover:text-[#F36B1D]">
                      {label}
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-14 grid gap-6 border-t border-[#E8E1DA] pt-7 sm:grid-cols-[1fr_auto] sm:items-end">
          <div className="flex flex-wrap gap-x-7 gap-y-3 text-sm text-[#52647A]">
            <a href={`tel:${businessConfig.phone.replace(/\s/g, "")}`} className="transition-colors hover:text-[#F36B1D]">
              {businessConfig.phone}
            </a>
            <a href={`mailto:${businessConfig.email}`} className="transition-colors hover:text-[#F36B1D]">
              {businessConfig.email}
            </a>
            <NextLink href="/auth/login?next=%2Fadmin" className="transition-colors hover:text-white">
              Admin Login
            </NextLink>
          </div>
          <div className="flex gap-4 text-sm text-[#52647A]">
            {[
              ["Instagram", businessConfig.socialLinks.instagram],
              ["Facebook", businessConfig.socialLinks.facebook],
              ["WhatsApp", businessConfig.socialLinks.whatsapp],
            ].map(([social, href]) => (
              <a key={social} href={href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 transition-colors hover:text-white">
                {social} <ArrowUpRight className="h-3 w-3" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
