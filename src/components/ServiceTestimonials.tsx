import Link from "next/link";
import { reviews } from "@/data/reviews";
import GoogleRatingBadge from "@/components/GoogleRatingBadge";

// 1-2 real Google reviews that talk about this page's kind of work, quoted
// word for word from src/data/reviews.ts. Never edit review text here.
// No Review/aggregateRating schema on purpose: that markup only lives on the
// pages that render the full review cards (home + /reviews).
export default function ServiceTestimonials({ names, heading = "What Do Customers Say About This Work?" }: { names: string[]; heading?: string }) {
  const picked = names
    .map((n) => reviews.find((r) => r.name === n))
    .filter((r): r is (typeof reviews)[number] => Boolean(r));
  if (picked.length === 0) return null;
  return (
    <section className="py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <h2 className="text-3xl font-bold text-[#1e3a5f] mb-4">{heading}</h2>
        <GoogleRatingBadge className="mb-8" />
        <div className={`grid grid-cols-1 ${picked.length > 1 ? "md:grid-cols-2" : ""} gap-5`}>
          {picked.map((r) => (
            <figure key={r.name} className="bg-[#f1f5f9] rounded-2xl p-6 border border-[#e2e8f0]">
              <div className="text-[#fbbf24] mb-3" aria-label={`${r.rating} out of 5 stars`}>
                {"★".repeat(r.rating)}
              </div>
              <blockquote className="text-[#1e3a5f] text-lg leading-relaxed">&ldquo;{r.text}&rdquo;</blockquote>
              <figcaption className="text-[#64748b] text-sm mt-4">{r.name}, {r.source} review</figcaption>
            </figure>
          ))}
        </div>
        <Link href="/reviews" className="inline-block mt-6 text-[#2563eb] font-semibold hover:underline">
          Read more customer reviews →
        </Link>
      </div>
    </section>
  );
}
