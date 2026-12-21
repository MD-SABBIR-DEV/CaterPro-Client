import { ArrowRight, ChefHat } from "lucide-react";
import Link from "next/link";
import { Reveal, Stagger, StaggerItem } from "@/components/motion/reveal";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { EmptyState } from "@/components/ui/empty-state";
import { PackageCard } from "@/components/ui/package-card";
import { SectionHeading } from "@/components/ui/section-heading";
import { CardSkeleton } from "@/components/ui/skeleton";
import { getFeaturedPackages } from "@/lib/public-api";

export async function FeaturedPackages() {
  const packages = await getFeaturedPackages();

  return (
    <section className="bg-white py-24" aria-labelledby="featured-heading">
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <Reveal>
            <SectionHeading
              eyebrow="Hand-picked for you"
              title="Featured Packages"
              description="Our partners' most-loved spreads — full menus, honest per-person pricing, ready to book."
            />
          </Reveal>
          <Reveal delay={0.1} className="hidden sm:block">
            <Button asChild variant="outline">
              <Link href="/packages">
                View All Packages
                <ArrowRight aria-hidden />
              </Link>
            </Button>
          </Reveal>
        </div>

        {packages.length > 0 ? (
          <Stagger className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {packages.map((pkg) => (
              <StaggerItem key={pkg._id} className="h-full">
                <PackageCard pkg={pkg} />
              </StaggerItem>
            ))}
          </Stagger>
        ) : (
          <EmptyState
            className="mt-12"
            icon={ChefHat}
            title="Featured packages are on their way"
            description="Our partners are preparing their best spreads. Browse all catering services in the meantime."
            action={
              <Button asChild>
                <Link href="/packages">Browse All Packages</Link>
              </Button>
            }
          />
        )}

        <div className="mt-10 text-center sm:hidden">
          <Button asChild variant="outline">
            <Link href="/packages">
              View All Packages
              <ArrowRight aria-hidden />
            </Link>
          </Button>
        </div>
      </Container>
    </section>
  );
}

export function FeaturedSkeleton() {
  return (
    <section className="bg-white py-24" aria-hidden>
      <Container>
        <div className="h-4 w-40 animate-pulse rounded bg-maroon/10" />
        <div className="mt-4 h-12 w-80 max-w-full animate-pulse rounded-[12px] bg-maroon/10" />
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      </Container>
    </section>
  );
}
