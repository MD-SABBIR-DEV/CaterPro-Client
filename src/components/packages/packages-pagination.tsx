"use client";

import { usePathname, useRouter } from "next/navigation";
import { Pagination } from "@/components/shared/pagination";

/** URL-driven pagination: page lives in searchParams like every filter. */
export function PackagesPagination({
  page,
  totalPages,
  queryWithoutPage,
}: {
  page: number;
  totalPages: number;
  queryWithoutPage: string;
}) {
  const router = useRouter();
  const pathname = usePathname();

  function goToPage(nextPage: number) {
    const params = new URLSearchParams(queryWithoutPage);
    if (nextPage > 1) params.set("page", String(nextPage));
    const query = params.toString();
    router.push(query ? `${pathname}?${query}` : pathname, {
      scroll: false,
    });
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    document
      .getElementById("packages-results")
      ?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
  }

  return (
    <Pagination
      page={page}
      totalPages={totalPages}
      onPageChange={goToPage}
      className="mt-12"
    />
  );
}
