import type { Metadata } from "next";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "Get Your Free Estimate | Perfect Finish Painters",
  description: "Take our 60-second quiz to get a free painting estimate. No obligation — Perfect Finish Painters serves Mays Landing and all of South Jersey.",
  openGraph: {
    title: "Get Your Free Estimate | Perfect Finish Painters",
    description: "Take our 60-second quiz to get a free painting estimate. No obligation — Perfect Finish Painters serves Mays Landing and all of South Jersey.",
    type: "website",
    locale: "en_US",
    url: "https://perfectfinishpainter.com/quiz",
    images: [{ url: "/og-card.jpg", width: 1200, height: 630, alt: "Perfect Finish Painters — interior, exterior & drywall in Mays Landing, NJ" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Get Your Free Estimate | Perfect Finish Painters",
    description: "Take our 60-second quiz to get a free painting estimate. No obligation — Perfect Finish Painters serves Mays Landing and all of South Jersey.",
    images: ["/og-card.jpg"],
  },
  alternates: { canonical: "https://perfectfinishpainter.com/quiz" },
  robots: { index: false, follow: false },
};

// Project types the Senku quiz can pre-check from ?service= (its "What can we
// help you with?" step). Anything else is ignored by the quiz.
const SENKU_SERVICES = new Set(["interior", "exterior", "deck", "drywall", "flooring", "govee-lighting", "other"]);

// Service-page CTAs send their own slug (/quiz?service=popcorn-ceiling-removal).
// Map each to the closest quiz option. Pages with no close option
// (garage-makeovers, commercial-painting) pre-check nothing; the slug still
// rides along in utm_content so the lead shows which page it came from.
const SITE_SERVICE_TO_SENKU: Record<string, string> = {
  "interior-painting": "interior",
  "cabinet-painting": "interior",
  "ceiling-painting": "interior",
  "popcorn-ceiling-removal": "interior",
  "wallpaper-removal": "interior",
  "exterior-painting": "exterior",
  "garage-door-painting": "exterior",
  "shed-restoration": "exterior",
  "deck-staining": "deck",
  "fence-staining": "deck",
  "drywall-repair": "drywall",
  flooring: "flooring",
  "epoxy-floor-coating": "flooring",
  "govee-permanent-lighting": "govee-lighting",
};

const PAGE_SLUG = /^[a-z0-9-]{2,40}$/;
// Same shape the Senku quiz accepts for its Town field.
const TOWN = /^\p{L}[\p{L} .,'\u2019-]{0,59}$/u;
// Ad click IDs: Senku stores the full landing URL, so forwarding them keeps the
// click attributable on the lead even though the quiz has no gclid column.
const CLICK_IDS = ["gclid", "gbraid", "wbraid", "fbclid", "msclkid"];

export default async function QuizPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  // Forward any incoming UTM params (e.g. an ad pointed at /quiz) so attribution
  // survives; default to utm_source=website for plain on-site clicks. Points at
  // the canonical senkulab host so the params aren't dropped by a redirect hop.
  const sp = await searchParams;
  const get = (k: string) => {
    const v = sp[k];
    return typeof v === "string" ? v.trim() : "";
  };
  const params = new URLSearchParams();
  for (const k of ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"]) {
    const v = get(k);
    if (v) params.set(k, v.slice(0, 200));
  }
  for (const k of CLICK_IDS) {
    const v = get(k);
    if (v) params.set(k, v.slice(0, 200));
  }

  const service = get("service").toLowerCase();
  let fromPage = "";
  if (SENKU_SERVICES.has(service)) {
    params.set("service", service);
  } else if (PAGE_SLUG.test(service)) {
    fromPage = service;
    const mapped = SITE_SERVICE_TO_SENKU[service];
    if (mapped) params.set("service", mapped);
  }

  const town = get("town").replace(/\s+/g, " ");
  if (town && TOWN.test(town)) params.set("town", town);

  if (!params.has("utm_source")) {
    params.set("utm_source", "website");
    params.set("utm_medium", "referral");
    if (fromPage && !params.has("utm_content")) params.set("utm_content", fromPage);
  }
  redirect(`https://app.senkulab.com/quiz/perfect-finish-painters?${params.toString()}`);
}
