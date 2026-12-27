// Short job videos, hosted on our own site (no third-party player). Nothing downloads
// until someone presses play: preload="none" with a poster image.
// Plain clips first (Brandon, Dec 26, 2026: real work, no title card, no sound). The
// cutting-in clip replaces the old Vineland reel that opened with a title card.
const reels = [
  { file: "garage-door-painting-smithville-nj", title: "Painting a garage door", place: "Smithville, NJ" },
  { file: "exterior-spray-painting-hamilton-township-nj", title: "Spraying siding", place: "Hamilton Township, NJ" },
  { file: "cutting-in-by-hand-vineland-nj", title: "Cutting in by hand", place: "Vineland, NJ" },
  { file: "basement-makeover-linwood-nj", title: "Basement makeover", place: "Linwood, NJ" },
  { file: "exterior-repaint-start-to-finish-hamilton-township-nj", title: "Exterior repaint", place: "Hamilton Township, NJ" },
  { file: "two-story-room-painting-northfield-nj", title: "Two-story room", place: "Northfield, NJ" },
];

export default function JobReels() {
  return (
    <section className="py-16 px-4 sm:px-6 lg:px-8 bg-[#f1f5f9]">
      <div className="max-w-7xl mx-auto">
        <h2 className="text-3xl sm:text-4xl font-bold text-[#1e3a5f] text-center mb-4">Watch the Work</h2>
        <p className="text-[#64748b] text-center mb-10 max-w-2xl mx-auto text-lg">
          Real work on real jobs, each under 25 seconds.
        </p>
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 max-w-5xl mx-auto">
          {reels.map((r) => (
            <figure key={r.file}>
              <video
                className="w-full aspect-[9/16] rounded-2xl bg-[#1e3a5f] object-cover"
                controls
                muted
                playsInline
                preload="none"
                poster={`/videos/${r.file}.webp`}
                width={720}
                height={1280}
                aria-label={`${r.title}, ${r.place}`}
              >
                <source src={`/videos/${r.file}.mp4`} type="video/mp4" />
              </video>
              <figcaption className="mt-3">
                <span className="block font-semibold text-[#1e3a5f]">{r.title}</span>
                <span className="block text-sm text-[#64748b]">{r.place}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
