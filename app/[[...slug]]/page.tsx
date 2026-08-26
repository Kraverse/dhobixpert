import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PreservedAppLoader } from "@/components/PreservedAppLoader";
import { DEFAULT_DESCRIPTION, DEFAULT_OG_IMAGE, SITE_NAME, absoluteSiteUrl } from "../../lib/site";

type PreservedRouteProps = {
  params: Promise<{ slug?: string[] }>;
};

const publicRouteMetadata: Record<string, { title: string; description: string }> = {
  "": {
    title: "Fresh clothes. Zero hassle.",
    description: DEFAULT_DESCRIPTION,
  },
  services: {
    title: "Laundry, dry cleaning & iron press",
    description: "Explore considered laundry, dry cleaning and iron press services from DhobyExpert.",
  },
  "how-it-works": {
    title: "How doorstep care works",
    description: "See how DhobyExpert coordinates pickup, care and delivery around your schedule.",
  },
  about: {
    title: "About DhobyExpert",
    description: "Learn about DhobyExpert’s considered approach to doorstep textile care.",
  },
  contact: {
    title: "Contact DhobyExpert",
    description: "Contact DhobyExpert for help with doorstep laundry, dry cleaning and press care.",
  },
  faq: {
    title: "Frequently asked questions",
    description: "Find practical answers about DhobyExpert pickup, care and delivery.",
  },
  reviews: {
    title: "Customer reviews",
    description: "Read customer-submitted, administrator-approved reviews of DhobyExpert care.",
  },
  privacy: {
    title: "Privacy policy",
    description: "Read the DhobyExpert privacy policy.",
  },
  terms: {
    title: "Terms and conditions",
    description: "Read the DhobyExpert terms and conditions.",
  },
};

const privatePublicShellRoutes: Record<string, { title: string; description: string }> = {
  book: {
    title: "Book a pickup",
    description: "Sign in to request a DhobyExpert pickup using your saved address and live service availability.",
  },
  tracking: {
    title: "Order tracking",
    description: "Sign in to view the current status of your DhobyExpert order.",
  },
};

export async function generateMetadata({ params }: PreservedRouteProps): Promise<Metadata> {
  const { slug } = await params;
  const route = slug?.join("/") ?? "";
  const entry = publicRouteMetadata[route] ?? privatePublicShellRoutes[route];

  if (!entry) {
    return { title: "Page not found", robots: { index: false, follow: false } };
  }

  const isPrivateShellRoute = route in privatePublicShellRoutes;
  const canonicalPath = route ? `/${route}` : "/";

  return {
    title: entry.title,
    description: entry.description,
    alternates: { canonical: canonicalPath },
    robots: isPrivateShellRoute ? { index: false, follow: false } : undefined,
    openGraph: {
      title: `${entry.title} | ${SITE_NAME}`,
      description: entry.description,
      url: absoluteSiteUrl(canonicalPath),
      siteName: SITE_NAME,
      type: "website",
      images: [{ url: absoluteSiteUrl(DEFAULT_OG_IMAGE), width: 512, height: 512, alt: `${SITE_NAME} mark` }],
    },
    twitter: {
      card: "summary",
      title: `${entry.title} | ${SITE_NAME}`,
      description: entry.description,
      images: [absoluteSiteUrl(DEFAULT_OG_IMAGE)],
    },
  };
}

export default async function PreservedRoute({ params }: PreservedRouteProps) {
  const { slug } = await params;
  const route = slug?.join("/") ?? "";

  if (!(route in publicRouteMetadata) && !(route in privatePublicShellRoutes)) {
    notFound();
  }

  return <PreservedAppLoader />;
}
