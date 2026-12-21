import { SearchX, ServerCrash } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PackageFilters } from "@/components/packages/package-filters";
import { PackagesPagination } from "@/components/packages/packages-pagination";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { EmptyState } from "@/components/ui/empty-state";
import { PackageCard } from "@/components/ui/package-card";
import { images } from "@/lib/images";
import { getCategories, getPackages } from "@/lib/public-api";

export const metadata: Metadata = {
  title: "Catering Services — CaterPro",
  description:
    "Browse catering packages by occasion, menu and per-person price. Weddings, corporate events, birthdays and family gatherings across Bangladesh.",
};

const PAGE_SIZE = 12;

type SearchParams = Record<string, string | string[] | undefined>;

function firstString(value: string | string[] | undefined): string {
  return typeof value === "string" ? value.trim() : "";
}

function parsePrice(value: string): number | undefined {
  if (!/^\d+$/.test(value)) return undefined;
  return Math.min(Number(value), 1_000_000);
}

function parsePage(value: string): number {
  if (!/^\d+$/.test(value)) return 1;
  return Math.max(1, Math.min(Number(value), 10_000));
}

/**
 * Step 7 packages list. First render is fully server-side from URL
 * searchParams; client controls only rewrite the URL.
 */
export default async function PackagesPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const q = firstString(params.q).slice(0, 50);
  const category = firstString(params.category).slice(0, 80);
  const sortRaw = firstString(params.sort);
  const sort =
    sortRaw === "price_asc" || sortRaw === "price_desc" ? sortRaw : "";
  let minPrice = parsePrice(firstString(params.minPrice));
  let maxPrice = parsePrice(firstString(params.maxPrice));
  if (
    minPrice !== undefined &&
    maxPrice !== undefined &&
    minPrice > maxPrice
  ) {
    [minPrice, maxPrice] = [maxPrice, minPrice];
  }
  const page = parsePage(firstString(params.page));

  const [result, categories] = await Promise.all([
    getPackages({
      q: q || undefined,
      category: category || undefined,
      minPrice,
      maxPrice,
      sort: sort || undefined,
      page,
      limit: PAGE_SIZE,
    }),
    getCategories(),
  ]);

  const filterValues = {
    q,
    category,
    minPrice: minPrice !== undefined ? String(minPrice) : "",
    maxPrice: maxPrice !== undefined ? String(maxPrice) : "",
    sort,
  };
  const hasFilters = Object.values(filterValues).some(Boolean);
  const queryWithoutPage = new URLSearchParams(
    Object.entries(filterValues).filter(([, v]) => v),
  ).toString();
  const firstPageHref = queryWithoutPage
    ? `/packages?${queryWithoutPage}`
    : "/packages";
  const rangeStart =
    result.total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const rangeEnd = Math.min(page * PAGE_SIZE, result.total);

  return (
    <main className="bg-white">
      {/* Header band */}
      <section className="relative overflow-hidden bg-cream">
        <div
          aria-hidden
          className="pointer-events-none absolute -left-40 -top-40 h-96 w-96 rounded-full border-[32px] border-gold/10"
        />
        <Container className="relative grid items-center gap-10 py-16 lg:grid-cols-[1.2fr_1fr] lg:py-20">
          <div>
            <p className="eyebrow">Catering services</p>
            <h1 className="mt-4 font-heading text-[clamp(2.5rem,5vw,4rem)] font-semibold leading-[1.08] tracking-tight text-charcoal">
              Find your <em className="italic text-maroon">perfect spread</em>
            </h1>
            <div className="hairline mt-6" aria-hidden />
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-charcoal/75">
              Every package lists its full menu and honest per-person price.
              Filter by occasion and budget, then book in minutes.
            </p>
            {!result.failed ? (
              <p className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-bold text-maroon shadow-soft ring-1 ring-border/60">
                {result.total}{" "}
                {result.total === 1 ? "package" : "packages"}
                {hasFilters ? " match your filters" : " ready to book"}
              </p>
            ) : null}
          </div>
          <div className="relative hidden aspect-[4/3] overflow-hidden rounded-[12px] shadow-lift lg:block">
            <Image
              src={images.packagesHeader}
              alt="Fine dining plates ready to be served"
              fill
              priority
              sizes="50vw"
              className="object-cover"
            />
            <span
              aria-hidden
              className="absolute inset-0 bg-gradient-to-t from-maroon/30 via-transparent to-transparent"
            />
          </div>
        </Container>
      </section>

      <Container className="scroll-mt-32 py-14 lg:py-20" >
        <div id="packages-results" className="grid items-start gap-10 lg:grid-cols-[300px_1fr]">
          <aside className="lg:sticky lg:top-32" aria-label="Package filters">
            <PackageFilters categories={categories} values={filterValues} />
          </aside>

          <section aria-label="Package results">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p aria-live="polite" className="text-sm font-semibold text-charcoal/70">
                {result.failed
                  ? "Packages could not be loaded"
                  : result.total === 0
                    ? "No packages found"
                    : `Showing ${rangeStart}–${rangeEnd} of ${result.total} packages`}
              </p>
              {hasFilters ? (
                <Link
                  href="/packages"
                  className="text-sm font-bold text-maroon underline decoration-gold decoration-2 underline-offset-4 hover:text-maroon-dark"
                >
                  Clear filters
                </Link>
              ) : null}
            </div>

            {result.failed ? (
              <EmptyState
                className="mt-8"
                icon={ServerCrash}
                title="We couldn't load packages just now"
                description="Our kitchen line is busy. Please try again in a moment — your filters are saved in the address bar."
                action={
                  <Button asChild>
                    <Link
                      href={
                        queryWithoutPage
                          ? `/packages?${queryWithoutPage}`
                          : "/packages"
                      }
                    >
                      Try Again
                    </Link>
                  </Button>
                }
              />
            ) : result.items.length > 0 ? (
              <>
                <div className="mt-8 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                  {result.items.map((pkg) => (
                    <PackageCard key={pkg._id} pkg={pkg} />
                  ))}
                </div>
                <PackagesPagination
                  page={page}
                  totalPages={result.totalPages}
                  queryWithoutPage={queryWithoutPage}
                />
              </>
            ) : result.total > 0 ? (
              <EmptyState
                className="mt-8"
                icon={SearchX}
                title="That page is beyond the menu"
                description={`There are ${result.total} matching packages, but not on page ${page}. Head back to the first page.`}
                action={
                  <Button asChild>
                    <Link href={firstPageHref}>Go to First Page</Link>
                  </Button>
                }
              />
            ) : (
              <EmptyState
                className="mt-8"
                icon={SearchX}
                title="No packages match those filters"
                description="Try a different search, a wider price range, or another category — new packages are added by our partners regularly."
                action={
                  <Button asChild>
                    <Link href="/packages">Clear Filters</Link>
                  </Button>
                }
              />
            )}
          </section>
        </div>
      </Container>
    </main>
  );
}
