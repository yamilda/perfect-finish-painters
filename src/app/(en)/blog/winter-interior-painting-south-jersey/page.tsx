import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import FloatingCTA from "@/components/FloatingCTA";

export const metadata: Metadata = {
  title: "Winter Interior Painting in South Jersey | Perfect Finish",
  description:
    "Is winter a good time to paint inside? Yes. How cold weather affects drying, what to book, and typical wait times. Call (609) 377-4226 for a free quote.",
  openGraph: {
    title: "Winter Interior Painting in South Jersey",
    description: "Why January and February are a good time to repaint inside, and which jobs to book first.",
    type: "article",
    locale: "en_US",
    url: "https://perfectfinishpainter.com/blog/winter-interior-painting-south-jersey",
    images: [{ url: "/og-card.jpg", width: 1200, height: 630, alt: "Perfect Finish Painters — interior, exterior & drywall in Mays Landing, NJ" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Winter Interior Painting in South Jersey",
    description: "Why January and February are a good time to repaint inside, and which jobs to book first.",
    images: ["/og-card.jpg"],
  },
  alternates: { canonical: "https://perfectfinishpainter.com/blog/winter-interior-painting-south-jersey" },
};

export default function WinterInteriorPaintingPost() {
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://perfectfinishpainter.com" },
      { "@type": "ListItem", position: 2, name: "Blog", item: "https://perfectfinishpainter.com/blog" },
      { "@type": "ListItem", position: 3, name: "Winter Interior Painting in South Jersey", item: "https://perfectfinishpainter.com/blog/winter-interior-painting-south-jersey" },
    ],
  };

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: "Winter Interior Painting in South Jersey",
    image: "https://perfectfinishpainter.com/projects/bedroom-painting-green-to-white-before-after-estell-manor-nj.webp",
    author: { "@type": "Person", name: "Brandon Panameno", url: "https://perfectfinishpainter.com/about" },
    publisher: { "@type": "Organization", name: "Perfect Finish Painters", logo: { "@type": "ImageObject", url: "https://perfectfinishpainter.com/logo.webp" } },
    datePublished: "2027-01-04",
    dateModified: "2027-01-04",
    description: "Is winter a good time to paint inside? Yes. How cold weather affects drying, what to book, and typical wait times. Call (609) 377-4226 for a free quote.",
  };

  return (
    <div className="min-h-screen bg-white">
      <Header />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }} />

      <div className="pt-28 sm:pt-36 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          <nav aria-label="Breadcrumb" className="text-sm text-[#64748b]">
            <ol className="flex items-center gap-2">
              <li><Link href="/" className="hover:text-[#2563eb] transition-colors">Home</Link></li>
              <li>/</li>
              <li><Link href="/blog" className="hover:text-[#2563eb] transition-colors">Blog</Link></li>
              <li>/</li>
              <li className="text-[#1e3a5f] font-medium">Winter Interior Painting</li>
            </ol>
          </nav>
        </div>
      </div>

      <article className="pt-8 pb-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          <span className="text-[#94a3b8] text-sm">Seasonal Guide · January 2027</span>
          <h1 className="text-4xl sm:text-5xl font-bold text-[#1e3a5f] mt-2 mb-8">
            Is Winter a Good Time to Paint Inside Your South Jersey Home?
          </h1>

          <figure className="mb-8 rounded-2xl overflow-hidden shadow-lg">
            <Image
              src="/projects/bedroom-painting-green-to-white-before-after-estell-manor-nj.webp"
              alt="Before and after of a bedroom in Estell Manor, NJ: bright green walls repainted white above a dark wood floor"
              width={1440}
              height={960}
              className="w-full h-auto"
              priority
            />
            <figcaption className="text-sm text-[#64748b] px-4 py-2 bg-[#f8fafc]">A bedroom we repainted in Estell Manor, from bright green to clean white.</figcaption>
          </figure>

          <div className="prose prose-lg max-w-none text-[#374151] space-y-6">
            <p className="text-lg leading-relaxed">
              Yes. Winter is one of the easiest times of year to paint the inside of a South Jersey home. The heat keeps the house at a steady temperature, the air is drier than it is in July, and painters have more open days than they do in spring.
            </p>
            <h2 className="text-2xl font-bold text-[#1e3a5f] mt-10 mb-4">Does Paint Dry Properly in Cold Weather?</h2>
            <p className="text-lg leading-relaxed">
              Inside a heated house, yes. What matters is the temperature of the room and the walls, not the weather outside. Keep the heat at a normal, steady setting while we work and overnight, and don&apos;t turn it down between coats. The places to watch are unheated rooms, such as a closed-off addition or a shore house shut down for the season. Those need the heat on before painting starts, so the walls have time to warm up too.
            </p>
            <h2 className="text-2xl font-bold text-[#1e3a5f] mt-10 mb-4">Which Jobs Should You Book in January and February?</h2>
            <p className="text-lg leading-relaxed">
              <strong>Interior repaints.</strong> A single room usually takes about a day, and a full three-bedroom interior typically runs 3 to 5 working days. See what&apos;s included in our <Link href="/interior-painting" className="text-[#2563eb] underline hover:text-[#1d4ed8] transition-colors">interior painting</Link> service.
            </p>
            <p className="text-lg leading-relaxed">
              <strong>Popcorn ceiling removal.</strong> It&apos;s messy work, so it goes best before you paint the walls or bring in new furniture. Plan on about $1,200 per room, depending on size. More on <Link href="/popcorn-ceiling-removal" className="text-[#2563eb] underline hover:text-[#1d4ed8] transition-colors">popcorn ceiling removal</Link>.
            </p>
            <p className="text-lg leading-relaxed">
              <strong>Drywall repair and skim coating.</strong> Nail pops and small cracks often show up when the heat runs and the framing dries out. We can handle the <Link href="/drywall-repair" className="text-[#2563eb] underline hover:text-[#1d4ed8] transition-colors">drywall repair</Link> and the repaint as one job.
            </p>
            <h2 className="text-2xl font-bold text-[#1e3a5f] mt-10 mb-4">How Far Out Do You Need to Book?</h2>
            <p className="text-lg leading-relaxed">
              Our winter wait is usually 1 to 2 weeks. In spring and early fall it&apos;s typically 3 to 6 weeks. If you want a room finished by a certain date, tell us when you ask for the estimate.
            </p>
            <h2 className="text-2xl font-bold text-[#1e3a5f] mt-10 mb-4">What About Exterior Painting?</h2>
            <p className="text-lg leading-relaxed">
              Most exterior work should wait. We don&apos;t paint outside when surfaces are below 50&deg;F, because the paint won&apos;t bond properly. Winter is still a good time to get the estimate, since spring dates for <Link href="/exterior-painting" className="text-[#2563eb] underline hover:text-[#1d4ed8] transition-colors">exterior painting</Link> fill up fast.
            </p>
            <p className="text-lg leading-relaxed">
              We work throughout Atlantic County, including <Link href="/painters-mays-landing-nj" className="text-[#2563eb] underline hover:text-[#1d4ed8] transition-colors">Mays Landing</Link>, <Link href="/painters-egg-harbor-township-nj" className="text-[#2563eb] underline hover:text-[#1d4ed8] transition-colors">Egg Harbor Township</Link>, <Link href="/painters-northfield-nj" className="text-[#2563eb] underline hover:text-[#1d4ed8] transition-colors">Northfield</Link> and <Link href="/painters-galloway-nj" className="text-[#2563eb] underline hover:text-[#1d4ed8] transition-colors">Galloway</Link>.
            </p>
          </div>

          <div className="mt-12 bg-[#f1f5f9] rounded-2xl p-8 text-center">
            <h2 className="text-2xl font-bold text-[#1e3a5f] mb-3">Ready to Start the Year With Fresh Walls?</h2>
            <p className="text-[#64748b] mb-6">Now booking January and February interior work. Get a free estimate from Perfect Finish Painters.</p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/quiz" className="bg-[#2563eb] hover:bg-[#1d4ed8] text-white px-8 py-4 rounded-full text-lg font-semibold transition-colors inline-flex items-center justify-center gap-2 shadow-lg">
                Get My Free Estimate
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" /></svg>
              </Link>
              <a href="tel:+16093774226" className="border-2 border-[#2563eb] text-[#2563eb] hover:bg-[#2563eb] hover:text-white px-8 py-4 rounded-full text-lg font-semibold transition-colors inline-flex items-center justify-center gap-2">
                Call (609) 377-4226
              </a>
            </div>
          </div>
        </div>
      </article>

      <Footer />
      <FloatingCTA />
    </div>
  );
}
