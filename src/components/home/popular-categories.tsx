import { ArrowUpRight, LayoutGrid } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Reveal, Stagger, StaggerItem } from "@/components/motion/reveal";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { EmptyState } from "@/components/ui/empty-state";
import { SectionHeading } from "@/components/ui/section-heading";
import { Skeleton } from "@/components/ui/skeleton";
import {
  categoryFallbackImage,
  categoryFallbackImages,
} from "@/lib/images";
import { getCategories } from "@/lib/public-api";

export async function PopularCategories() {
  const categories = await getCategories();

  return (
    <section className="bg-cream py-24" aria-labelledby="categories-heading">
      <Container>
        <Reveal>
          <SectionHeading
            align="center"
            eyebrow="Every occasion, covered"
            title="Popular Categories"
            description="From grand wedding feasts to office lunches — start with the occasion, we will handle the menu."
          />
        </Reveal>

        {categories.length > 0 ? (
          <Stagger className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category) => (
              <StaggerItem key={category._id} className="h-full">
                <Link
                  href={`/packages?category=${encodeURIComponent(category.slug)}`}
                  className="group relative block h-full min-h-[280px] overflow-hidden rounded-[12px] shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-lift focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                >
                  <Image
                    src={
                      category.image ||
                      categoryFallbackImages[category.slug] ||
                      categoryFallbackImage
                    }
                    alt={category.name}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <span
                    aria-hidden
                    className="absolute inset-0 bg-gradient-to-t from-charcoal/85 via-charcoal/35 to-transparent"
                  />
                  <span className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-cream backdrop-blur-sm transition-all duration-300 group-hover:bg-gold group-hover:text-charcoal">
                    <ArrowUpRight className="h-5 w-5" aria-hidden />
                  </span>
                  <span className="absolute inset-x-0 bottom-0 p-6">
                    {category.packageCount ? (
                      <span className="mb-3 inline-block rounded-full bg-gold px-3 py-1 text-xs font-bold text-charcoal">
                        {category.packageCount}{" "}
                        {category.packageCount === 1 ? "package" : "packages"}
                      </span>
                    ) : null}
                    <span className="block font-heading text-3xl font-semibold tracking-tight text-cream">
                      {category.name}
                    </span>
                    {category.description ? (
                      <span className="mt-2 line-clamp-2 block max-w-sm text-sm leading-relaxed text-cream/85">
                        {category.description}
                      </span>
                    ) : null}
                    <span
                      aria-hidden
                      className="mt-4 block h-px w-12 bg-gold transition-all duration-300 group-hover:w-20"
                    />
                  </span>
                </Link>
              </StaggerItem>
            ))}
          </Stagger>
        ) : (
          <EmptyState
            className="mt-12"
            icon={LayoutGrid}
            title="Categories are being set up"
            description="Weddings, corporate events, birthdays and more are on the way. See every package we have right now."
            action={
              <Button asChild>
                <Link href="/packages">Browse All Packages</Link>
              </Button>
            }
          />
        )}
      </Container>
    </section>
  );
}

export function CategoriesSkeleton() {
  return (
    <section className="bg-cream py-24" aria-hidden>
      <Container>
        <div className="mx-auto h-4 w-40 animate-pulse rounded bg-maroon/10" />
        <div className="mx-auto mt-4 h-12 w-80 max-w-full animate-pulse rounded-[12px] bg-maroon/10" />
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="min-h-[280px] w-full" />
          ))}
        </div>
      </Container>
    </section>
  );
}
