// Real Perfect Finish jobs with a VERIFIED town: the town comes from Brandon's
// own photo file names (emailed Dec 14-15, 2026) or, for the Mays Landing
// ceiling, from the job write-up he gave us in June. Town pages, service pages
// and /our-work read from here, so a project's caption stays the same everywhere.
//
// Do NOT add a project here with a town we guessed. Many older gallery photos
// were given town names for SEO in March 2026; those towns are not verified.

export interface ProjectPhoto {
  src: string;
  width: number;
  height: number;
  alt: string;
}

export interface Project {
  id: string;
  /** The town exactly as verified (may be a village/township, e.g. Smithville). */
  place: string;
  /** Service-area page this job belongs on, when we have one. */
  townSlug?: string;
  title: string;
  /** Short, specific, plain-words description of what was done. */
  summary: string;
  service: { label: string; href: string };
  photo: ProjectPhoto;
}

export const projects: Project[] = [
  {
    id: "northfield-foyer",
    place: "Northfield",
    townSlug: "painters-northfield-nj",
    title: "Two-story foyer and stairwell",
    summary:
      "Gold walls in a two-story foyer and stairwell repainted a soft neutral, all the way up past the high window, with the white doors and trim kept crisp.",
    service: { label: "Interior painting", href: "/interior-painting" },
    photo: {
      src: "/projects/two-story-foyer-painting-before-after-northfield-nj.webp",
      width: 1440,
      height: 960,
      alt: "Before and after of a two-story foyer in Northfield, NJ: gold walls along the staircase repainted a soft neutral up to the high window",
    },
  },
  {
    id: "northfield-great-room",
    place: "Northfield",
    townSlug: "painters-northfield-nj",
    title: "Great room with a vaulted ceiling",
    summary:
      "Tan walls in a great room with a vaulted ceiling and tall arched windows, repainted a light neutral that makes the whole room brighter.",
    service: { label: "Interior painting", href: "/interior-painting" },
    photo: {
      src: "/projects/great-room-painting-before-after-northfield-nj.webp",
      width: 1440,
      height: 855,
      alt: "Before and after of a Northfield, NJ great room with a vaulted ceiling and arched windows: tan walls repainted a light neutral",
    },
  },
  {
    id: "northfield-office",
    place: "Northfield",
    townSlug: "painters-northfield-nj",
    title: "Home office",
    summary: "A sage green home office repainted a light, neutral gray.",
    service: { label: "Interior painting", href: "/interior-painting" },
    photo: {
      src: "/projects/home-office-painting-before-after-northfield-nj.webp",
      width: 1440,
      height: 960,
      alt: "Before and after of a Northfield, NJ home office: sage green walls repainted a light gray",
    },
  },
  {
    id: "estell-manor-bedroom",
    place: "Estell Manor",
    townSlug: "painters-estell-manor-nj",
    title: "Bright green bedroom to white",
    summary: "Bright green bedroom walls covered in a clean white, a big color change that needs good coverage to look even.",
    service: { label: "Interior painting", href: "/interior-painting" },
    photo: {
      src: "/projects/bedroom-painting-green-to-white-before-after-estell-manor-nj.webp",
      width: 1440,
      height: 960,
      alt: "Before and after of a bedroom in Estell Manor, NJ: bright green walls repainted white above a dark wood floor",
    },
  },
  {
    id: "eht-golf-garage",
    place: "Egg Harbor Township",
    townSlug: "painters-egg-harbor-township-nj",
    title: "Garage turned golf simulator room",
    summary:
      "A cluttered garage turned into a golf simulator room: drywall, paint, an epoxy flake floor, and the simulator setup, all by our crew.",
    service: { label: "Garage makeovers", href: "/garage-makeovers" },
    photo: {
      src: "/projects/garage-golf-simulator-room-before-after-egg-harbor-township-nj.webp",
      width: 1440,
      height: 691,
      alt: "Before and after of a garage in Egg Harbor Township, NJ: a cluttered garage with bare walls, then a finished golf simulator room with a flake epoxy floor",
    },
  },
  {
    id: "eht-drywall",
    place: "Egg Harbor Township",
    townSlug: "painters-egg-harbor-township-nj",
    title: "Open studs to finished walls",
    summary:
      "Open stud walls with insulation closed in with new drywall, then taped, finished smooth, and painted white.",
    service: { label: "Drywall repair & finishing", href: "/drywall-repair" },
    photo: {
      src: "/projects/drywall-finishing-before-after-egg-harbor-township-nj.webp",
      width: 1440,
      height: 960,
      alt: "Before and after in Egg Harbor Township, NJ: open studs with insulation and a bare subfloor, then smooth finished white drywall",
    },
  },
  {
    id: "hamilton-exterior",
    place: "Hamilton Township",
    townSlug: "painters-mays-landing-nj",
    title: "White siding to olive green",
    summary: "White siding repainted a deep olive green with white trim, on the garage side of a two-story home.",
    service: { label: "Exterior painting", href: "/exterior-painting" },
    photo: {
      src: "/projects/exterior-repaint-white-to-green-before-after-hamilton-township-nj.webp",
      width: 1440,
      height: 960,
      alt: "Before and after of a house in Hamilton Township, NJ: white siding over two garage doors repainted olive green with white trim",
    },
  },
  {
    id: "hamilton-door",
    place: "Hamilton Township",
    townSlug: "painters-mays-landing-nj",
    title: "Entry door, wood-grain finish",
    summary: "A plain tan entry door refinished with a warm wood-grain look, framed in fresh white trim.",
    service: { label: "Exterior painting", href: "/exterior-painting" },
    photo: {
      src: "/projects/exterior-door-wood-grain-finish-before-after-hamilton-township-nj.webp",
      width: 1440,
      height: 960,
      alt: "Before and after of a side entry door in Hamilton Township, NJ: tan paint refinished to a warm wood-grain look with white trim",
    },
  },
  {
    id: "smithville-garage-doors",
    place: "Smithville (Galloway Township)",
    townSlug: "painters-galloway-nj",
    title: "Garage doors painted black",
    summary: "Two white garage doors painted black, so they stand out against the white siding.",
    service: { label: "Garage door painting", href: "/garage-door-painting" },
    photo: {
      src: "/projects/garage-door-painting-white-to-black-before-after-smithville-galloway-nj.webp",
      width: 1440,
      height: 960,
      alt: "Before and after in Smithville, Galloway Township, NJ: two white garage doors painted black against white siding",
    },
  },
  {
    id: "linwood-epoxy",
    place: "Linwood",
    townSlug: "painters-linwood-nj",
    title: "Garage epoxy flake floor",
    summary: "A bare, stained concrete garage floor finished with a gray flake epoxy coating.",
    service: { label: "Epoxy floor coating", href: "/epoxy-floor-coating" },
    photo: {
      src: "/projects/garage-floor-epoxy-flake-before-after-linwood-nj.webp",
      width: 1440,
      height: 540,
      alt: "Before and after of a garage in Linwood, NJ: bare concrete floor, then a gray flake epoxy floor",
    },
  },
  {
    id: "somers-point-lighthouse",
    place: "Somers Point",
    townSlug: "painters-somers-point-nj",
    title: "Garden lighthouse refinish",
    summary: "A weathered wooden garden lighthouse refinished in bright white.",
    service: { label: "More of our work", href: "/our-work" },
    photo: {
      src: "/projects/garden-lighthouse-refinish-before-after-somers-point-nj.webp",
      width: 1440,
      height: 960,
      alt: "Before and after of a wooden garden lighthouse in Somers Point, NJ: weathered tan finish refinished bright white",
    },
  },
  // Town confirmed by Brandon on Dec 22, 2026 ("that job is in Ocean View"). It was
  // listed twice before, as Linwood and as Somers Point. Ocean View (Dennis Township,
  // Cape May County) has no town page, so there is no townSlug.
  {
    id: "ocean-view-bathroom",
    place: "Ocean View",
    title: "Bathroom wall refresh",
    summary:
      "Bathroom walls repainted from white to a soft light blue around the white vanity and octagonal window, with the fixtures and floor protected the whole time.",
    service: { label: "Interior painting", href: "/interior-painting" },
    photo: {
      src: "/bathroom-beadboard-ceiling-painting-before-after-ocean-view-nj.webp",
      width: 1440,
      height: 1097,
      alt: "Before and after of a bathroom in Ocean View, NJ: white walls repainted a soft light blue around the white vanity, toilet and octagonal window",
    },
  },
];

export const projectById = (id: string) => projects.find((p) => p.id === id);
export const projectsForTown = (townSlug: string) => projects.filter((p) => p.townSlug === townSlug);
