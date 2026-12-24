import Image from "next/image";
import Link from "next/link";
import { projectById, type Project } from "@/data/projects";

// Indoor jobs first: this section backs up the January and February booking push.
const featured = [
  "linwood-basement",
  "vineland-dining",
  "linwood-popcorn",
  "ventnor-accent",
  "eht-basement",
  "linwood-paneling",
]
  .map(projectById)
  .filter((p): p is Project => Boolean(p));

export default function RecentJobs() {
  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 bg-white">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold text-[#1e3a5f] mb-4">Recent Jobs Around South Jersey</h2>
          <p className="text-[#64748b] text-lg max-w-2xl mx-auto">
            Real homes, real before and afters.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {featured.map((p) => (
            <figure key={p.id} className="rounded-2xl overflow-hidden border border-[#e2e8f0] bg-white shadow-sm">
              <Image
                src={p.photo.src}
                alt={p.photo.alt}
                width={p.photo.width}
                height={p.photo.height}
                className="w-full h-auto"
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 400px"
                loading="lazy"
              />
              <figcaption className="p-5">
                <span className="block text-sm font-semibold text-[#2563eb]">{p.place}, NJ</span>
                <span className="block font-semibold text-[#1e3a5f] text-lg mt-1">{p.title}</span>
                <span className="block text-sm text-[#64748b] mt-1 leading-relaxed">{p.summary}</span>
                <Link href={p.service.href} className="inline-block text-sm text-[#2563eb] font-semibold hover:underline mt-3">
                  {p.service.label} &rarr;
                </Link>
              </figcaption>
            </figure>
          ))}
        </div>
        <div className="text-center mt-10">
          <Link
            href="/our-work"
            className="inline-flex items-center justify-center bg-[#1e3a5f] hover:bg-[#2563eb] text-white px-8 py-4 rounded-full text-lg font-semibold transition-colors"
          >
            See all our work
          </Link>
        </div>
      </div>
    </section>
  );
}
