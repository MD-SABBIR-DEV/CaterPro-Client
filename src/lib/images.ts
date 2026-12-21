/**
 * Editorial photos for public pages. Every URL below was HEAD-checked
 * (HTTP 200) on 2026-12-20. Warm food / event tones, Unsplash CDN,
 * sized per PROJECT_CONTEXT (?w=800&q=75, hero larger).
 */
const img = (id: string, w = 800) =>
  `https://images.unsplash.com/${id}?w=${w}&q=75`;

export const images = {
  heroMain: img("photo-1555244162-803834f70033", 1200),
  heroWedding: img("photo-1519225421980-715cb0215aed"),
  heroGrill: img("photo-1555939594-58d7cb561ad1"),
  packagesHeader: img("photo-1414235077428-338989a2e8c0", 1200),
  aboutKitchen: img("photo-1556910103-1c02745aae4d", 1200),
  aboutPlating: img("photo-1600565193348-f74bd3c7ccdf"),
  partnerCta: img("photo-1464366400600-7168b8af9bc3", 1600),
  contactDining: img("photo-1517248135467-4c7edcad34c4", 1200),
} as const;

/** Fallback card art when a category has no image in the database. */
export const categoryFallbackImages: Record<string, string> = {
  wedding: img("photo-1519225421980-715cb0215aed"),
  corporate: img("photo-1540575467063-178a50c2df87"),
  "birthday-party": img("photo-1530103862676-de8c9debad1d"),
  "outdoor-event": img("photo-1464366400600-7168b8af9bc3"),
  "family-gathering": img("photo-1511795409834-ef04bbd61622"),
};

export const categoryFallbackImage = img("photo-1504674900247-0877df9cc836");
