"use client";

import { useQuery } from "@tanstack/react-query";
import { Search, ServerCrash, UtensilsCrossed } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Pagination } from "@/components/shared/pagination";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { PackageCard } from "@/components/ui/package-card";
import { CardSkeleton } from "@/components/ui/skeleton";
import { useDebounce } from "@/hooks/use-debounce";
import { api } from "@/lib/api";
import { cn } from "@/lib/utils";
import type { Category, PackageSummary } from "@/types";

interface PackagesResult {
  items: PackageSummary[];
  total: number;
  page: number;
  totalPages: number;
}

const selectClass =
  "h-11 rounded-[12px] border border-border bg-white px-4 text-sm font-medium text-charcoal focus:outline-none focus:ring-2 focus:ring-gold";

/**
 * Explore packages inside the customer dashboard (Step 9): compact
 * search + category + sort over the public /packages API, reusing the
 * public PackageCard. Full filters live on the public /packages page.
 */
export function ExplorePackages() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState("");
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebounce(search.trim(), 400);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, category, sort]);

  const categories = useQuery({
    queryKey: ["categories"],
    queryFn: () =>
      api.get<{ items: Category[] }>("/categories", { public: true }),
    staleTime: 5 * 60_000,
  });

  const packages = useQuery({
    queryKey: ["explore-packages", debouncedSearch, category, sort, page],
    queryFn: () => {
      const params = new URLSearchParams();
      if (debouncedSearch) params.set("q", debouncedSearch);
      if (category) params.set("category", category);
      if (sort) params.set("sort", sort);
      params.set("page", String(page));
      params.set("limit", "9");
      return api.get<PackagesResult>(`/packages?${params.toString()}`, {
        public: true,
      });
    },
  });

  const items = packages.data?.items ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 rounded-[12px] bg-white p-4 shadow-soft ring-1 ring-border/60 sm:flex-row sm:items-center">
        <label className="relative flex-1">
          <span className="sr-only">Search packages</span>
          <Search
            className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal/45"
            aria-hidden
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search packages, e.g. wedding feast…"
            className="h-11 w-full rounded-[12px] border border-border bg-cream/60 pl-11 pr-4 text-sm text-charcoal placeholder:text-charcoal/70 focus:outline-none focus:ring-2 focus:ring-gold"
          />
        </label>
        <label>
          <span className="sr-only">Category</span>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className={cn(selectClass, "w-full sm:w-auto")}
          >
            <option value="">All categories</option>
            {(categories.data?.items ?? []).map((cat) => (
              <option key={cat._id} value={cat.slug}>
                {cat.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span className="sr-only">Sort by price</span>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className={cn(selectClass, "w-full sm:w-auto")}
          >
            <option value="">Sort: featured first</option>
            <option value="price_asc">Price: low to high</option>
            <option value="price_desc">Price: high to low</option>
          </select>
        </label>
      </div>

      {packages.isPending ? (
        <div
          className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3"
          aria-busy
          aria-label="Loading packages"
        >
          {Array.from({ length: 6 }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      ) : packages.isError ? (
        <EmptyState
          icon={ServerCrash}
          title="Packages unavailable"
          description="We could not load catering packages right now. Please try again."
          action={
            <Button variant="outline" onClick={() => void packages.refetch()}>
              Try again
            </Button>
          }
        />
      ) : items.length === 0 ? (
        <EmptyState
          icon={UtensilsCrossed}
          title="No packages match your search"
          description="Try a different search word or category — or browse the full catalogue."
          action={
            <div className="flex flex-wrap justify-center gap-3">
              <Button
                variant="outline"
                onClick={() => {
                  setSearch("");
                  setCategory("");
                  setSort("");
                }}
              >
                Clear filters
              </Button>
              <Button asChild>
                <Link href="/packages">Full catalogue</Link>
              </Button>
            </div>
          }
        />
      ) : (
        <>
          <p className="text-sm text-charcoal/65" role="status">
            {packages.data?.total ?? items.length}{" "}
            {(packages.data?.total ?? items.length) === 1
              ? "package"
              : "packages"}{" "}
            found
          </p>
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {items.map((pkg) => (
              <PackageCard key={pkg._id} pkg={pkg} />
            ))}
          </div>
          <Pagination
            page={page}
            totalPages={packages.data?.totalPages ?? 1}
            onPageChange={setPage}
          />
        </>
      )}
    </div>
  );
}
