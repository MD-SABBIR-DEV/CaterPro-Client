"use client";

/**
 * Step 15 — per-package reviews on the package details page.
 * Public endpoint, paginated with "load more"; shows the average
 * rating and an honest empty state.
 */
import { useInfiniteQuery } from "@tanstack/react-query";
import { Quote } from "lucide-react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Stars } from "@/components/ui/stars";
import { api } from "@/lib/api";
import { initials } from "@/lib/utils";
import type { PackageReviewsResult } from "@/types";

const PAGE_SIZE = 6;

export function PackageReviews({ packageId }: { packageId: string }) {
  const query = useInfiniteQuery({
    queryKey: ["package-reviews", packageId],
    queryFn: ({ pageParam }) =>
      api.get<PackageReviewsResult>(
        `/packages/${packageId}/reviews?page=${pageParam}&limit=${PAGE_SIZE}`,
        { public: true },
      ),
    initialPageParam: 1,
    getNextPageParam: (last) =>
      last.page < last.totalPages ? last.page + 1 : undefined,
  });

  const first = query.data?.pages[0];
  const items = query.data?.pages.flatMap((p) => p.items) ?? [];

  return (
    <section aria-labelledby="package-reviews" className="mt-14">
      <p className="eyebrow">From completed bookings</p>
      <h2
        id="package-reviews"
        className="mt-3 font-heading text-3xl font-semibold tracking-tight text-charcoal"
      >
        Customer Reviews
      </h2>
      <div className="hairline mt-4" aria-hidden />

      {query.isPending ? (
        <div className="mt-8 grid gap-6 sm:grid-cols-2" aria-busy>
          <Skeleton className="h-44 w-full" />
          <Skeleton className="h-44 w-full" />
        </div>
      ) : query.isError ? (
        <p className="mt-6 text-sm text-charcoal/70">
          Reviews could not be loaded right now. Please refresh the page.
        </p>
      ) : items.length === 0 ? (
        <p className="mt-6 max-w-2xl text-sm leading-relaxed text-charcoal/70">
          No reviews yet for this package. Reviews appear here after a
          customer&apos;s event is completed — book it and be the first to
          share your experience.
        </p>
      ) : (
        <>
          {first && first.averageRating !== null ? (
            <p className="mt-5 flex flex-wrap items-center gap-3 text-sm font-semibold text-charcoal">
              <Stars rating={first.averageRating} />
              {first.averageRating.toFixed(1)} average from {first.total}{" "}
              review{first.total === 1 ? "" : "s"}
            </p>
          ) : null}
          <div className="mt-8 grid gap-6 sm:grid-cols-2">
            {items.map((review) => {
              const name = review.customer?.name ?? "CaterPro customer";
              return (
                <figure
                  key={review._id}
                  className="flex h-full flex-col rounded-[12px] bg-cream p-6 ring-1 ring-border/60"
                >
                  <Quote className="h-7 w-7 fill-gold/20 text-gold" aria-hidden />
                  <Stars rating={review.rating} className="mt-3" />
                  <blockquote className="mt-2.5 flex-1 text-sm leading-relaxed text-charcoal/85">
                    “{review.comment}”
                  </blockquote>
                  <figcaption className="mt-5 flex items-center gap-3 border-t border-border/80 pt-4">
                    {review.customer?.image ? (
                      <Image
                        src={review.customer.image}
                        alt={name}
                        width={40}
                        height={40}
                        className="h-10 w-10 rounded-full object-cover"
                      />
                    ) : (
                      <span
                        aria-hidden
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-maroon font-heading text-xs font-semibold text-cream"
                      >
                        {initials(name)}
                      </span>
                    )}
                    <span className="min-w-0 leading-tight">
                      <span className="block truncate text-sm font-bold text-charcoal">
                        {name}
                      </span>
                      {review.createdAt ? (
                        <span className="block text-xs font-medium text-charcoal/55">
                          {new Date(review.createdAt).toLocaleDateString(
                            "en-GB",
                            { day: "numeric", month: "short", year: "numeric" },
                          )}
                        </span>
                      ) : null}
                    </span>
                  </figcaption>
                </figure>
              );
            })}
          </div>
          {query.hasNextPage ? (
            <div className="mt-8 text-center">
              <Button
                variant="outline"
                disabled={query.isFetchingNextPage}
                onClick={() => void query.fetchNextPage()}
              >
                {query.isFetchingNextPage ? "Loading…" : "Load more reviews"}
              </Button>
            </div>
          ) : null}
        </>
      )}
    </section>
  );
}
