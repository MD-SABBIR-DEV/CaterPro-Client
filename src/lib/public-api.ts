import type {
  Category,
  LatestReview,
  PackageDetail,
  PackageSummary,
} from "@/types";

/**
 * Server-only fetchers for the public API (Step 4).
 * Import these from Server Components only — never from client code.
 *
 * Every helper fails soft: if the API is down or slow, pages render
 * their empty states instead of crashing (Step 6/7 requirement).
 * Responses are ISR-cached for 60s to match the API's Cache-Control.
 */

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api";

type FetchResult<T> =
  | { ok: true; data: T }
  | { ok: false; status: number | null };

async function fetchPublic<T>(path: string): Promise<FetchResult<T>> {
  try {
    const res = await fetch(`${API_URL}${path}`, {
      headers: { Accept: "application/json" },
      next: { revalidate: 60 },
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return { ok: false, status: res.status };
    const payload = (await res.json().catch(() => null)) as {
      success?: boolean;
      data?: T;
    } | null;
    if (!payload || payload.data === undefined) {
      return { ok: false, status: res.status };
    }
    return { ok: true, data: payload.data };
  } catch {
    // API unreachable / timed out — caller renders an empty state.
    return { ok: false, status: null };
  }
}

export interface PackageQuery {
  q?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: "price_asc" | "price_desc";
  page?: number;
  limit?: number;
}

export interface PackagesResult {
  items: PackageSummary[];
  total: number;
  page: number;
  totalPages: number;
  /** True when the API could not be reached (vs. genuinely no matches). */
  failed: boolean;
}

export async function getPackages(
  query: PackageQuery = {},
): Promise<PackagesResult> {
  const params = new URLSearchParams();
  if (query.q) params.set("q", query.q);
  if (query.category) params.set("category", query.category);
  if (query.minPrice !== undefined)
    params.set("minPrice", String(query.minPrice));
  if (query.maxPrice !== undefined)
    params.set("maxPrice", String(query.maxPrice));
  if (query.sort) params.set("sort", query.sort);
  params.set("page", String(query.page ?? 1));
  params.set("limit", String(query.limit ?? 12));

  const result = await fetchPublic<{
    items: PackageSummary[];
    total: number;
    page: number;
    totalPages: number;
  }>(`/packages?${params.toString()}`);

  if (!result.ok) {
    return {
      items: [],
      total: 0,
      page: query.page ?? 1,
      totalPages: 0,
      failed: true,
    };
  }
  return { ...result.data, failed: false };
}

export async function getFeaturedPackages(): Promise<PackageSummary[]> {
  const result = await fetchPublic<{ items: PackageSummary[] }>(
    "/packages/featured",
  );
  return result.ok ? result.data.items : [];
}

export async function getCategories(): Promise<Category[]> {
  const result = await fetchPublic<{ items: Category[] }>("/categories");
  return result.ok ? result.data.items : [];
}

export async function getLatestReviews(limit = 6): Promise<LatestReview[]> {
  const result = await fetchPublic<{ items: LatestReview[] }>(
    `/reviews/latest?limit=${Math.min(Math.max(limit, 1), 12)}`,
  );
  return result.ok ? result.data.items : [];
}

export type PackageDetailResult =
  | { status: "ok"; pkg: PackageDetail }
  | { status: "not-found" }
  | { status: "error" };

export async function getPackageById(
  id: string,
): Promise<PackageDetailResult> {
  const result = await fetchPublic<PackageDetail>(
    `/packages/${encodeURIComponent(id)}`,
  );
  if (result.ok) return { status: "ok", pkg: result.data };
  // 400 = malformed id, 404 = unknown/hidden package: both are "not found"
  // for a visitor. Anything else (network, 5xx) is a temporary error.
  if (result.status === 400 || result.status === 404) {
    return { status: "not-found" };
  }
  return { status: "error" };
}

/** Real platform counts for hero chips / About stats. Zeros when API down. */
export async function getPlatformCounts(): Promise<{
  packages: number;
  categories: number;
  featured: number;
}> {
  const [packages, categories, featured] = await Promise.all([
    getPackages({ limit: 1 }),
    getCategories(),
    getFeaturedPackages(),
  ]);
  return {
    packages: packages.total,
    categories: categories.length,
    featured: featured.length,
  };
}
