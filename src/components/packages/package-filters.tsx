"use client";

import { ChevronDown, Loader2, RotateCcw, Search } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { useDebounce } from "@/hooks/use-debounce";
import { cn } from "@/lib/utils";
import type { Category } from "@/types";

export interface PackageFilterValues {
  q: string;
  category: string;
  minPrice: string;
  maxPrice: string;
  sort: string;
}

const EMPTY: PackageFilterValues = {
  q: "",
  category: "",
  minPrice: "",
  maxPrice: "",
  sort: "",
};

function serialize(values: PackageFilterValues): string {
  return [values.q, values.category, values.minPrice, values.maxPrice, values.sort].join("|");
}

const controlClass =
  "h-11 w-full rounded-[12px] border border-border bg-white px-4 text-sm text-charcoal placeholder:text-charcoal/70 focus:outline-none focus:ring-2 focus:ring-gold";
const labelClass = "mb-1.5 block text-sm font-semibold text-charcoal";

/**
 * Client controls only update the URL; the Server Component page
 * re-renders results from searchParams (Step 7 requirement).
 * Search + price are debounced; category/sort apply immediately.
 */
export function PackageFilters({
  categories,
  values,
}: {
  categories: Category[];
  values: PackageFilterValues;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();

  const [q, setQ] = useState(values.q);
  const [category, setCategory] = useState(values.category);
  const [minPrice, setMinPrice] = useState(values.minPrice);
  const [maxPrice, setMaxPrice] = useState(values.maxPrice);
  const [sort, setSort] = useState(values.sort);

  const valuesRef = useRef(values);
  valuesRef.current = values;
  // Last filter set WE pushed — lets us tell our own navigation apart
  // from external changes (back button, Clear link, category card).
  const pushedRef = useRef(serialize(values));

  useEffect(() => {
    const key = serialize(values);
    if (key !== pushedRef.current) {
      pushedRef.current = key;
      setQ(values.q);
      setCategory(values.category);
      setMinPrice(values.minPrice);
      setMaxPrice(values.maxPrice);
      setSort(values.sort);
    }
  }, [values]);

  function push(next: Partial<PackageFilterValues>) {
    const merged = { ...valuesRef.current, ...next };
    pushedRef.current = serialize(merged);
    const params = new URLSearchParams();
    if (merged.q) params.set("q", merged.q);
    if (merged.category) params.set("category", merged.category);
    if (merged.minPrice) params.set("minPrice", merged.minPrice);
    if (merged.maxPrice) params.set("maxPrice", merged.maxPrice);
    if (merged.sort) params.set("sort", merged.sort);
    // Any filter change returns to page 1.
    const query = params.toString();
    startTransition(() => {
      router.replace(query ? `${pathname}?${query}` : pathname, {
        scroll: false,
      });
    });
  }

  const debouncedQ = useDebounce(q.trim(), 450);
  useEffect(() => {
    if (debouncedQ !== valuesRef.current.q) push({ q: debouncedQ });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedQ]);

  const debouncedMin = useDebounce(minPrice.trim(), 700);
  const debouncedMax = useDebounce(maxPrice.trim(), 700);
  const priceError =
    minPrice !== "" &&
    maxPrice !== "" &&
    Number(minPrice) > Number(maxPrice)
      ? "Minimum price cannot be higher than maximum price."
      : null;

  useEffect(() => {
    if (priceError) return;
    if (
      debouncedMin !== valuesRef.current.minPrice ||
      debouncedMax !== valuesRef.current.maxPrice
    ) {
      push({ minPrice: debouncedMin, maxPrice: debouncedMax });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedMin, debouncedMax, priceError]);

  const activeCount = Object.values(values).filter(Boolean).length;

  function clearFilters() {
    setQ("");
    setCategory("");
    setMinPrice("");
    setMaxPrice("");
    setSort("");
    pushedRef.current = serialize(EMPTY);
    startTransition(() => {
      router.replace(pathname, { scroll: false });
    });
  }

  return (
    <div className="rounded-[12px] bg-cream p-6 shadow-soft ring-1 ring-border/60">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-heading text-xl font-semibold text-charcoal">
          Refine your feast
        </h2>
        {activeCount > 0 ? (
          <span className="rounded-full bg-gold px-2.5 py-0.5 text-xs font-bold text-charcoal">
            {activeCount} active
          </span>
        ) : null}
      </div>
      <div className="hairline mt-4" aria-hidden />

      <div className="mt-6 space-y-5">
        <div>
          <label htmlFor="filter-search" className={labelClass}>
            Search by name
          </label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal/45"
              aria-hidden
            />
            <input
              id="filter-search"
              type="search"
              value={q}
              onChange={(event) => setQ(event.target.value)}
              placeholder="e.g. Kacchi, BBQ, Iftar…"
              maxLength={50}
              className={cn(controlClass, "pl-10")}
            />
          </div>
        </div>

        <div>
          <label htmlFor="filter-category" className={labelClass}>
            Category
          </label>
          <div className="relative">
            <select
              id="filter-category"
              value={category}
              onChange={(event) => {
                setCategory(event.target.value);
                push({ category: event.target.value });
              }}
              className={cn(controlClass, "appearance-none pr-10")}
            >
              <option value="">All categories</option>
              {categories.map((item) => (
                <option key={item._id} value={item.slug}>
                  {item.name}
                  {item.packageCount ? ` (${item.packageCount})` : ""}
                </option>
              ))}
              {/* Keep an unknown slug from the URL visible/selectable. */}
              {category &&
              !categories.some((item) => item.slug === category) ? (
                <option value={category}>{category}</option>
              ) : null}
            </select>
            <ChevronDown
              className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal/70"
              aria-hidden
            />
          </div>
        </div>

        <fieldset>
          <legend className={labelClass}>Price per person (৳)</legend>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="filter-min-price" className="sr-only">
                Minimum price per person
              </label>
              <input
                id="filter-min-price"
                type="number"
                inputMode="numeric"
                min={0}
                max={1000000}
                value={minPrice}
                onChange={(event) =>
                  setMinPrice(event.target.value.replace(/[^\d]/g, ""))
                }
                placeholder="Min"
                aria-invalid={Boolean(priceError)}
                className={controlClass}
              />
            </div>
            <div>
              <label htmlFor="filter-max-price" className="sr-only">
                Maximum price per person
              </label>
              <input
                id="filter-max-price"
                type="number"
                inputMode="numeric"
                min={0}
                max={1000000}
                value={maxPrice}
                onChange={(event) =>
                  setMaxPrice(event.target.value.replace(/[^\d]/g, ""))
                }
                placeholder="Max"
                aria-invalid={Boolean(priceError)}
                className={controlClass}
              />
            </div>
          </div>
          {priceError ? (
            <p role="alert" className="mt-1.5 text-sm text-red-700">
              {priceError}
            </p>
          ) : null}
        </fieldset>

        <div>
          <label htmlFor="filter-sort" className={labelClass}>
            Sort by
          </label>
          <div className="relative">
            <select
              id="filter-sort"
              value={sort}
              onChange={(event) => {
                setSort(event.target.value);
                push({ sort: event.target.value });
              }}
              className={cn(controlClass, "appearance-none pr-10")}
            >
              <option value="">Recommended</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
            <ChevronDown
              className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal/70"
              aria-hidden
            />
          </div>
        </div>

        <button
          type="button"
          onClick={clearFilters}
          disabled={activeCount === 0 && !q && !minPrice && !maxPrice}
          className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-[12px] border border-maroon/30 text-sm font-bold text-maroon transition-colors hover:border-gold hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold disabled:pointer-events-none disabled:opacity-40"
        >
          <RotateCcw className="h-4 w-4" aria-hidden />
          Clear filters
        </button>

        <p aria-live="polite" className="min-h-5 text-center text-sm text-charcoal/70">
          {isPending ? (
            <span className="inline-flex items-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin text-maroon" aria-hidden />
              Updating results…
            </span>
          ) : null}
        </p>
      </div>
    </div>
  );
}
