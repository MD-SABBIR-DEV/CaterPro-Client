import type { Metadata } from "next";
import { Suspense } from "react";
import {
  CategoriesSkeleton,
  PopularCategories,
} from "@/components/home/popular-categories";
import {
  FeaturedPackages,
  FeaturedSkeleton,
} from "@/components/home/featured-packages";
import { Hero, HeroSkeleton } from "@/components/home/hero";
import { HowItWorks } from "@/components/home/how-it-works";
import {
  Testimonials,
  TestimonialsSkeleton,
} from "@/components/home/testimonials";
import { TrustStrip } from "@/components/home/trust-strip";
import { WhyChoose } from "@/components/home/why-choose";
import { PartnerCta } from "@/components/shared/partner-cta";

export const metadata: Metadata = {
  title: "CaterPro — Premium Catering Packages in Bangladesh",
  description:
    "Book premium catering packages for weddings, corporate events and family celebrations. Full menus, transparent per-person pricing, verified local caterers.",
};

/**
 * Step 6 home. Data sections are async Server Components (fetch
 * revalidate 60 via lib/public-api) behind Suspense skeletons;
 * each fails soft to an empty state if the API is down.
 */
export default function HomePage() {
  return (
    <main>
      <Suspense fallback={<HeroSkeleton />}>
        <Hero />
      </Suspense>
      <TrustStrip />
      <Suspense fallback={<FeaturedSkeleton />}>
        <FeaturedPackages />
      </Suspense>
      <HowItWorks />
      <Suspense fallback={<CategoriesSkeleton />}>
        <PopularCategories />
      </Suspense>
      <WhyChoose />
      <Suspense fallback={<TestimonialsSkeleton />}>
        <Testimonials />
      </Suspense>
      <PartnerCta />
    </main>
  );
}
