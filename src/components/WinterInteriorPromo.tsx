import Image from "next/image";
import Link from "next/link";
import ScrollReveal from "@/components/ScrollReveal";
import { WINTER_GUIDE_HREF } from "@/data/promo";

const JOBS = [
  { title: "Interior and whole-house repaints", desc: "One room or every room, foyers and stairwells included.", href: "/interior-painting#whole-house-repaints" },
  { title: "Popcorn ceiling removal", desc: "Scraped, skim coated, primed and painted. About $1,200 per room, depending on size.", href: "/popcorn-ceiling-removal" },
  { title: "Drywall repair and skim coating", desc: "Cracks, holes, water stains and rough walls made smooth.", href: "/drywall-repair" },
];

// Seasonal homepage promo for winter interior work (gated by WINTER_INTERIOR_PROMO).
export default function WinterInteriorPromo() {
  return (
    <section className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8" aria-labelledby="winter-interior-heading">
      <div className="max-w-7xl mx-auto">
        <ScrollReveal>
          <div className="overflow-hidden rounded-3xl bg-gradient-to-br from-[#0f2438] via-[#1e3a5f] to-[#0f2438] shadow-2xl grid lg:grid-cols-2">
            <div className="px-6 py-10 sm:px-10 sm:py-12 lg:py-14 flex flex-col justify-center">
              <span className="self-start bg-white/10 border border-white/20 text-[#93c5fd] text-xs font-bold uppercase tracking-wider px-3 py-1.5 rounded-full mb-4">
                Now booking January and February
              </span>
              <h2 id="winter-interior-heading" className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white leading-tight">
                New year, fresh walls.
              </h2>
              <p className="text-white/85 text-lg mt-4 max-w-xl">
                The decorations are down and the walls are showing. Winter is when we take on inside
                work, and the wait is usually 1 to 2 weeks instead of the 3 to 6 weeks we run in spring.
              </p>
              <ul className="mt-6 space-y-3">
                {JOBS.map((job) => (
                  <li key={job.href}>
                    <Link href={job.href} className="group block rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 px-4 py-3 transition-colors">
                      <span className="block font-semibold text-white group-hover:underline underline-offset-2">{job.title}</span>
                      <span className="block text-sm text-white/80 mt-0.5">{job.desc}</span>
                    </Link>
                  </li>
                ))}
              </ul>
              <div className="flex flex-col sm:flex-row gap-3 mt-8">
                <Link
                  href="/quiz"
                  className="inline-flex items-center justify-center bg-[#2563eb] hover:bg-[#1d4ed8] text-white font-semibold px-7 py-4 rounded-full shadow-lg shadow-blue-500/30 transition-colors"
                >
                  Get My Free Estimate
                </Link>
                <Link
                  href={WINTER_GUIDE_HREF}
                  className="inline-flex items-center justify-center border-2 border-white/30 hover:border-white text-white font-semibold px-7 py-4 rounded-full transition-colors"
                >
                  Why Winter Works
                </Link>
              </div>
            </div>
            <figure className="relative order-first lg:order-last min-h-[240px] sm:min-h-[380px] lg:min-h-full">
              <Image
                src="/projects/two-story-foyer-painting-before-after-northfield-nj.webp"
                alt="Before and after of a two-story foyer in Northfield, NJ: gold walls along the staircase repainted a soft neutral"
                fill
                sizes="(min-width: 1024px) 640px, 100vw"
                className="object-cover object-center"
              />
              <figcaption className="absolute bottom-3 left-3 bg-[#0f2438]/85 text-white text-xs px-3 py-1.5 rounded-full">
                Our foyer repaint in Northfield
              </figcaption>
            </figure>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
