import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { areaServedCities } from "@/data/service-areas";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import FAQSection from "@/components/FAQSection";
import FloatingCTA from "@/components/FloatingCTA";
import ScrollReveal from "@/components/ScrollReveal";
import ServiceTestimonials from "@/components/ServiceTestimonials";
import PriceIncludesNote from "@/components/PriceIncludesNote";
import { projectById, type Project } from "@/data/projects";
import TextPhotosLink from "@/components/TextPhotosLink";

export const metadata: Metadata = {
  title: "Interior Painting in Atlantic County NJ | Perfect Finish",
  description:
    "Pro interior painting across Atlantic County NJ — walls, ceilings, trim & accents. Serving Mays Landing & South Jersey. Free estimate — 609-377-4226.",
  openGraph: {
    title: "Interior Painting in Atlantic County NJ | Perfect Finish",
    description:
      "Pro interior painting across Atlantic County NJ — walls, ceilings, trim & accents. Serving Mays Landing & South Jersey. Free estimate — 609-377-4226.",
    type: "website",
    locale: "en_US",
    url: "https://perfectfinishpainter.com/interior-painting",
    images: [{ url: "/og-card.jpg", width: 1200, height: 630, alt: "Perfect Finish Painters — interior, exterior & drywall in Mays Landing, NJ" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Interior Painting in Atlantic County NJ | Perfect Finish",
    description:
      "Pro interior painting across Atlantic County NJ — walls, ceilings, trim & accents. Serving Mays Landing & South Jersey. Free estimate — 609-377-4226.",
    images: ["/og-card.jpg"],
  },
  alternates: {
    canonical: "https://perfectfinishpainter.com/interior-painting",
  },
};

// Real interior jobs with verified towns (photos Brandon sent Dec 14-15, 2026).
const recentInterior = ["northfield-great-room", "northfield-office", "estell-manor-bedroom"]
  .map(projectById)
  .filter((p): p is Project => Boolean(p));
const foyer = projectById("northfield-foyer")!;

export default function InteriorPaintingPage() {
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://perfectfinishpainter.com" },
      { "@type": "ListItem", position: 2, name: "Services", item: "https://perfectfinishpainter.com/services" },
      { "@type": "ListItem", position: 3, name: "Interior Painting", item: "https://perfectfinishpainter.com/interior-painting" },
    ],
  };

  const serviceJsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: "Interior Painting",
    description: "Professional interior painting for walls, ceilings, trim, baseboards, doors, and accent walls, from single rooms to whole-house repaints. Includes surface prep, primer where needed, and premium paint application. Most single rooms take about a day.",
    image: [foyer, ...recentInterior].map((p) => `https://perfectfinishpainter.com${p.photo.src}`),
    provider: { "@id": "https://perfectfinishpainter.com/#business" },
    areaServed: areaServedCities,
    url: "https://perfectfinishpainter.com/interior-painting",
  };

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",

    speakable: {

      "@type": "SpeakableSpecification",

      cssSelector: [".speakable-q", ".speakable-a"],

    },
    mainEntity: [
      { "@type": "Question", name: "How much does interior painting cost in Mays Landing NJ?", acceptedAnswer: { "@type": "Answer", text: "Most interior rooms in Atlantic County cost between $500 and $1,000 depending on room size, wall condition, and paint quality. We offer free estimates — call 609-377-4226." } },
      { "@type": "Question", name: "How long does it take to paint a room?", acceptedAnswer: { "@type": "Answer", text: "A single room typically takes about a day. A full interior usually takes 3 to 5 days, depending on the size of the home, the prep work, and how big the color changes are. You get the schedule with your estimate." } },
      { "@type": "Question", name: "Do you move furniture before painting?", acceptedAnswer: { "@type": "Answer", text: "Yes. We shift furniture to the center of the room and cover it with drop cloths. For larger or fragile items we may ask you to move them before we arrive." } },
      { "@type": "Question", name: "What paint brands do you use for interior painting?", acceptedAnswer: { "@type": "Answer", text: "We primarily use Sherwin-Williams, usually Emerald or Duration Home on walls. If you want a specific product or color from another brand, such as Benjamin Moore, we can use it, and we can also apply paint you supply. We use low-VOC formulas for better indoor air quality." } },
      { "@type": "Question", name: "Do you serve Northfield, Linwood, and Egg Harbor Township for interior painting?", acceptedAnswer: { "@type": "Answer", text: "Yes. We handle interior painting throughout Atlantic County including Mays Landing, Northfield, Linwood, EHT, Galloway, Somers Point, and all surrounding towns." } },
    ],
  };

  return (
    <div className="min-h-screen bg-white">
      <Header />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />

      {/* Breadcrumb */}
      <div className="pt-28 sm:pt-36 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <nav aria-label="Breadcrumb" className="text-sm text-[#64748b]">
            <ol className="flex items-center gap-2">
              <li><Link href="/" className="hover:text-[#2563eb] transition-colors">Home</Link></li>
              <li>/</li>
              <li><Link href="/services" className="hover:text-[#2563eb] transition-colors">Services</Link></li>
              <li>/</li>
              <li className="text-[#1e3a5f] font-medium">Interior Painting</li>
            </ol>
          </nav>
        </div>
      </div>

      {/* Hero */}
      <section className="pt-8 pb-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h1 className="text-4xl sm:text-5xl font-bold text-[#1e3a5f] mb-6">
                Interior Painting in Mays Landing &amp; Atlantic County, NJ
              </h1>
              <p className="text-[#64748b] text-lg mb-6 leading-relaxed">
                Whether it&apos;s a single room refresh or a whole-home makeover, Perfect Finish Painters delivers clean, professional interior painting throughout Mays Landing and South Jersey. We handle walls, ceilings, trim, baseboards, doors, and accent walls — all with proper prep and premium paint. We handle interior painting jobs across Atlantic County — from older craftsman homes in Northfield and Linwood to new construction in Egg Harbor Township and Galloway.
              </p>
              <p className="text-[#64748b] text-lg mb-8 leading-relaxed">
                Most rooms in the Mays Landing area cost between <strong className="text-[#1e3a5f]">$500 and $1,000</strong> depending on room size, wall condition, and paint quality. A single room typically takes about a day; a full interior usually takes 3 to 5 days, depending on size and prep.
              </p>
              <div className="flex flex-col sm:flex-row sm:flex-wrap gap-4">
                <Link href="/quiz?service=interior-painting" className="bg-[#2563eb] hover:bg-[#1d4ed8] text-white px-8 py-4 rounded-full text-lg font-semibold whitespace-nowrap transition-colors inline-flex items-center justify-center gap-2 shadow-lg">
                  Get My Free Estimate
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" /></svg>
                </Link>
                <a href="tel:+16093774226" className="border-2 border-[#2563eb] text-[#2563eb] hover:bg-[#2563eb] hover:text-white px-8 py-4 rounded-full text-lg font-semibold whitespace-nowrap transition-colors inline-flex items-center justify-center gap-2">
                  Call (609) 377-4226
                </a>
              </div>
              <TextPhotosLink service="Interior painting" />
            </div>
            <ScrollReveal direction="left">
              <div className="relative rounded-2xl overflow-hidden shadow-xl">
                <Image src={foyer.photo.src} alt={foyer.photo.alt} width={foyer.photo.width} height={foyer.photo.height} priority sizes="(max-width: 1024px) 100vw, 430px" className="w-full h-auto" />
                <p className="bg-white text-[#64748b] text-sm px-4 py-3">Before and after: a two-story foyer we repainted in Northfield, NJ.</p>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* Detailed Service Content */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-2xl font-bold text-[#1e3a5f] mt-12 mb-4">What Interior Painting Services Do We Offer in Atlantic County?</h2>
          <h3 className="text-xl font-semibold text-[#1e3a5f] mt-8 mb-3">Room-by-Room Interior Painting — Living Rooms, Bedrooms, Kitchens &amp; Bathrooms</h3>
          <p className="text-[#64748b] mb-4">Every room has different demands. Kitchens and bathrooms need moisture-resistant paint that can handle humidity and splashes. Living rooms and bedrooms need durable finishes that look great and clean up easily. We choose the right product for each space.</p>
          <h3 className="text-xl font-semibold text-[#1e3a5f] mt-8 mb-3">Accent Walls &amp; Custom Color Matching</h3>
          <p className="text-[#64748b] mb-4">Want to make a statement? We create clean accent walls and can match any color you bring us. We primarily use Sherwin-Williams, and we can color-match a shade from another brand&apos;s fan deck so you get the exact color you&apos;re looking for. Choosing a white? Read our notes on <Link href="/blog/sherwin-williams-snowbound-paint-south-jersey" className="text-[#2563eb] hover:underline">Sherwin-Williams Snowbound</Link>.</p>
          <h3 className="text-xl font-semibold text-[#1e3a5f] mt-8 mb-3">Ceiling &amp; Trim Painting</h3>
          <p className="text-[#64748b] mb-4">Fresh ceilings brighten a room instantly, and clean trim ties the whole look together. We tape every edge, cut clean lines, and deliver a finished result that makes the entire room feel new.</p>
          <p className="text-[#64748b] mb-4">Wondering about timing? See our guides to painting inside in <Link href="/blog/winter-interior-painting-south-jersey" className="text-[#2563eb] hover:underline">winter</Link> and in <Link href="/blog/summer-interior-painting-south-jersey" className="text-[#2563eb] hover:underline">summer</Link>.</p>
          <h2 className="text-2xl font-bold text-[#1e3a5f] mt-12 mb-4">How Much Does Interior Painting Cost in South Jersey?</h2>
          <p className="text-[#64748b] mb-4">Most interior rooms in Atlantic County cost between $500–$1,000 depending on size, ceiling height, and prep work needed. We provide free, detailed estimates before starting any work — no surprises. Take our 60-second quiz or call 609-377-4226.</p>
          <PriceIncludesNote>
            moving and covering furniture, standard prep (filling nail holes and small dings, sanding, caulking, spot-priming patches), premium paint for the walls, and cleanup. These are typical ranges, not quotes. Ceilings, trim and doors, bigger drywall repairs, and extra coats for a big color change are itemized in your free written estimate before we start.
          </PriceIncludesNote>
        </div>
      </section>

      {/* Recent verified interior jobs */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <ScrollReveal><h2 className="text-3xl font-bold text-[#1e3a5f] mb-3">What Do Our Recent Interior Repaints Look Like?</h2></ScrollReveal>
          <p className="text-[#64748b] text-lg mb-8 leading-relaxed">
            Real before-and-afters from recent jobs in <Link href="/painters-northfield-nj" className="text-[#2563eb] hover:underline">Northfield</Link> and <Link href="/painters-estell-manor-nj" className="text-[#2563eb] hover:underline">Estell Manor</Link>.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-start">
            {recentInterior.map((p) => (
              <figure key={p.id} className="rounded-2xl overflow-hidden border border-[#e2e8f0] bg-white shadow-sm">
                <Image src={p.photo.src} alt={p.photo.alt} width={p.photo.width} height={p.photo.height} loading="lazy" sizes="(max-width: 768px) 100vw, 290px" className="w-full h-auto" />
                <figcaption className="p-4">
                  <span className="block text-xs font-semibold uppercase tracking-wide text-[#2563eb]">{p.place}, NJ</span>
                  <span className="block font-semibold text-[#1e3a5f] mt-1">{p.title}</span>
                  <span className="block text-sm text-[#64748b] mt-1">{p.summary}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* Larger projects */}
      <section id="whole-house-repaints" className="py-16 px-4 sm:px-6 lg:px-8 bg-[#f1f5f9] scroll-mt-32">
        <div className="max-w-4xl mx-auto">
          <ScrollReveal><h2 className="text-3xl font-bold text-[#1e3a5f] mb-4">Do You Take On Whole-House and Larger Repaints?</h2></ScrollReveal>
          <p className="text-[#64748b] text-lg mb-4 leading-relaxed">
            Yes. Besides single rooms, we take on multi-room and whole-house interior repaints, including the hard parts: two-story foyers and stairwells, great rooms with vaulted ceilings, and big color changes like the Northfield foyer above.
          </p>
          <p className="text-[#64748b] text-lg mb-4 leading-relaxed">
            On larger jobs we work room by room so you can keep living in the house, and your written estimate lists each room, the prep it needs, and what&apos;s being painted (walls, ceilings, trim, doors). If the walls need more than a patch, we handle <Link href="/drywall-repair#skim-coating" className="text-[#2563eb] hover:underline">skim coating and drywall repair</Link> and <Link href="/popcorn-ceiling-removal" className="text-[#2563eb] hover:underline">popcorn ceiling removal</Link> as part of the same project.
          </p>
          <p className="text-[#64748b] text-lg leading-relaxed">
            Timing depends on the size of the home and the prep. We give you the schedule with the estimate.
          </p>
        </div>
      </section>

      {/* What's Included */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-[#f1f5f9]">
        <div className="max-w-4xl mx-auto">
          <ScrollReveal>
            <h2 className="text-3xl font-bold text-[#1e3a5f] mb-8">What&apos;s Included in an Interior Painting Job?</h2>
          </ScrollReveal>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              "Living rooms, bedrooms, kitchens, bathrooms & hallways",
              "Accent walls & custom color matching",
              "Ceiling and crown molding painting",
              "Trim, baseboards, doors & window frames",
              "Proper prep: sanding, patching, priming & taping",
              "Drop cloths and furniture protection",
              "Premium Sherwin-Williams paint (other brands on request)",
              "Final walkthrough and touch-ups",
            ].map((item) => (
              <div key={item} className="flex items-start gap-3 bg-white rounded-xl p-4 shadow-sm border border-[#e2e8f0]">
                <svg className="w-5 h-5 text-[#2563eb] mt-0.5 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                <span className="text-[#374151]">{item}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Process */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <ScrollReveal>
            <h2 className="text-3xl font-bold text-[#1e3a5f] mb-8">How Do You Paint a Room? Our 4-Step Process</h2>
          </ScrollReveal>
          <div className="space-y-6">
            {[
              { step: "1", title: "Surface Preparation", desc: "We fill holes, sand rough spots, tape edges, and prime bare surfaces. Good prep is what separates a lasting paint job from one that peels." },
              { step: "2", title: "Paint Application", desc: "We apply the finish coats the surface and color change need, typically two, with brushes and rollers for a smooth, even finish. We use low-VOC paints for better indoor air quality." },
              { step: "3", title: "Detail Work", desc: "Trim, baseboards, doors, and window frames get careful attention with angled brushes for crisp, clean lines." },
              { step: "4", title: "Cleanup & Walkthrough", desc: "We remove all tape and drop cloths, clean up completely, and do a final walkthrough with you to make sure everything looks perfect." },
            ].map((item) => (
              <ScrollReveal key={item.step}>
                <div className="flex gap-4 items-start">
                  <div className="w-10 h-10 bg-[#2563eb] rounded-full flex items-center justify-center text-white font-bold shrink-0">{item.step}</div>
                  <div>
                    <h3 className="text-[#1e3a5f] font-semibold text-lg">{item.title}</h3>
                    <p className="text-[#64748b] mt-1">{item.desc}</p>
                  </div>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-[#f1f5f9]">
        <div className="max-w-4xl mx-auto">
          <ScrollReveal><h2 className="text-3xl font-bold text-[#1e3a5f] mb-6">Where Do We Offer Interior Painting in Atlantic County?</h2></ScrollReveal>
          <p className="text-[#64748b] text-lg leading-relaxed">
            We paint interiors throughout Atlantic County — single rooms, whole homes, and everything in between. Common areas we serve include <Link href="/painters-mays-landing-nj" className="text-[#2563eb] hover:underline">Mays Landing</Link>, <Link href="/painters-egg-harbor-township-nj" className="text-[#2563eb] hover:underline">Egg Harbor Township</Link>, <Link href="/painters-galloway-nj" className="text-[#2563eb] hover:underline">Galloway</Link>, <Link href="/painters-northfield-nj" className="text-[#2563eb] hover:underline">Northfield</Link>, <Link href="/painters-linwood-nj" className="text-[#2563eb] hover:underline">Linwood</Link>, and <Link href="/painters-somers-point-nj" className="text-[#2563eb] hover:underline">Somers Point</Link>. Older homes with plaster walls and new construction with fresh drywall need different prep — we know the difference.
          </p>
        </div>
      </section>

      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-[#1e3a5f]">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-white mb-4">Ready to Transform Your Space?</h2>
          <p className="text-white/70 text-lg mb-8">Get a free personalized estimate in 60 seconds.</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/quiz?service=interior-painting" className="bg-[#2563eb] hover:bg-[#1d4ed8] text-white px-8 py-4 rounded-full text-lg font-semibold whitespace-nowrap transition-colors inline-flex items-center justify-center gap-2 shadow-lg">
              Get My Free Estimate
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" /></svg>
            </Link>
            <a href="tel:+16093774226" className="border-2 border-white/30 text-white hover:bg-white/10 px-8 py-4 rounded-full text-lg font-semibold whitespace-nowrap transition-colors inline-flex items-center justify-center gap-2">
              Call (609) 377-4226
            </a>
          </div>
          <TextPhotosLink service="Interior painting" tone="dark" align="center" />
        </div>
      </section>

      <ServiceTestimonials names={["William O.", "Rachel J."]} heading="What Do Customers Say About Our Interior Painting?" />

      <FAQSection items={faqJsonLd.mainEntity} />

      <Footer />
      <FloatingCTA />
    </div>
  );
}
