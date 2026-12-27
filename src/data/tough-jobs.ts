// Featured "tough jobs" shown in the homepage hero showcase.
// Add a new entry here and it automatically appears (and rotates) in the hero card —
// no component changes needed. Keep the hardest / most impressive jobs first.
export interface ToughJob {
  title: string;
  location: string;
  blurb: string;
  before: string;
  after: string;
  href: string;
}

export const toughJobs: ToughJob[] = [
  {
    title: "Full Ceiling Rebuild",
    location: "Egg Harbor Township, NJ",
    blurb: "Popcorn ceiling torn out to the bare joists, re-drywalled, taped smooth, and re-textured — start to finish.",
    before: "/projects/popcorn-ceiling-removal-before-egg-harbor-township-nj.webp",
    after: "/projects/popcorn-ceiling-removal-after-egg-harbor-township-nj.webp",
    href: "/popcorn-ceiling-removal",
  },
  {
    title: "Permanent Roofline Lighting",
    location: "Egg Harbor Township, NJ",
    blurb: "Govee permanent lights installed by the crew already on your fascia — invisible by day, any color by night, no December ladders.",
    before: "/projects/govee-permanent-lighting-day-egg-harbor-township-nj.webp",
    after: "/projects/govee-permanent-lighting-night-egg-harbor-township-nj.webp",
    href: "/govee-permanent-lighting",
  },
];
