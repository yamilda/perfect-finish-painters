export interface Review {
  name: string
  rating: number
  text: string
  source: string
}

// Real, verifiable Google Business Profile totals — single source of truth for
// aggregateRating across every page. Keep these in sync with the live GBP so the
// schema is always truthful (mismatched/inflated counts are a manual-action risk).
// The `reviews` array below is a curated on-page sample, NOT the full count.
export const GOOGLE_RATING = "5.0"
export const GOOGLE_REVIEW_COUNT = "31" // live Google count, checked Dec 14, 2026

export const reviews: Review[] = [
  {
    name: "Shannon L.",
    rating: 5,
    text: "Brandon and his crew are fantastic. Having used them multiple times, I can confidently say they are the best around.",
    source: "Google",
  },
  {
    name: "Brian B.",
    rating: 5,
    text: "Used Perfect Finish on two occasions and I was very pleased with the work, the communication and the professionalism. I will use them again in the future and recommend them to others.",
    source: "Google",
  },
  {
    name: "Steven P.",
    rating: 5,
    text: "This company lives by its name. I had nothing but exceptional service. The owner is clean and meticulous and exceeded my expectations.",
    source: "Google",
  },
  {
    name: "Devon W.",
    rating: 5,
    text: "Brandon is very professional, punctual, and did an excellent job fixing up the cracks in my laundry room ceiling.",
    source: "Google",
  },
  {
    name: "Mario O.",
    rating: 5,
    text: "Great communication! Attentive to detail! Strong work ethic! 10/10 recommend!",
    source: "Google",
  },
  {
    name: "Rachel J.",
    rating: 5,
    text: "Highly recommend! Professional, on time, and extremely detail oriented. The finish always comes out beautiful with clean lines.",
    source: "Google",
  },
  {
    name: "Viv T.",
    rating: 5,
    text: "Always a great experience with Perfect Finish Painters. Very reliable, professional, and paid attention to every detail.",
    source: "Google",
  },
  {
    name: "William O.",
    rating: 5,
    text: "I recently hired this painting company for a full interior repaint, and I couldn't be happier with the results.",
    source: "Google",
  },
  {
    name: "Steven B.",
    rating: 5,
    text: "Very clean job! These guys are professionals.",
    source: "Google",
  },
  {
    name: "Peter C.",
    rating: 5,
    text: "Always on time, reasonable quotes, great work ethic!",
    source: "Google",
  },
  {
    name: "Wendy C.",
    rating: 5,
    text: "I am very happy with the job. I will call him again for my next job.",
    source: "Google",
  },
  {
    name: "Marco V.",
    rating: 5,
    text: "Great service. Very professional.",
    source: "Google",
  },
]
