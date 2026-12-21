"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Eye, Pencil, Plus, Search, Star, Trash2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { DataTable, type Column } from "@/components/shared/data-table";
import { Pagination } from "@/components/shared/pagination";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useDebounce } from "@/hooks/use-debounce";
import { api, ApiError } from "@/lib/api";
import { cn, formatBDT } from "@/lib/utils";
import type { ManagerPackageSummary, ManagerPackagesResult } from "@/types";
import { MANAGER_KEYS, ManagerError, PackageMenuDialog, selectClass } from "./shared";

function AvailabilityBadge({ pkg }: { pkg: ManagerPackageSummary }) {
  return (
    <span className="inline-flex flex-wrap items-center gap-1.5">
      <span
        className={cn(
          "inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold",
          pkg.visibility === "published"
            ? "bg-sage/15 text-sage"
            : "bg-charcoal/10 text-charcoal/70",
        )}
      >
        {pkg.visibility === "published" ? "Published" : "Hidden"}
      </span>
      {pkg.featured ? (
        <span className="inline-flex items-center gap-1 rounded-full bg-gold/20 px-2.5 py-1 text-xs font-semibold text-gold-dark">
          <Star className="h-3 w-3" aria-hidden />
          Featured
        </span>
      ) : null}
    </span>
  );
}

/** Manager packages (Step 10): search/filter, view menu, edit, delete. */
export function ManagerPackages() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 350);
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [menuId, setMenuId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] =
    useState<ManagerPackageSummary | null>(null);

  const packages = useQuery({
    queryKey: ["manager-packages", debouncedSearch, status, page],
    queryFn: () => {
      const params = new URLSearchParams({
        page: String(page),
        limit: "10",
      });
      if (debouncedSearch.trim()) params.set("q", debouncedSearch.trim());
      if (status) params.set("status", status);
      return api.get<ManagerPackagesResult>(
        `/manager/packages?${params.toString()}`,
      );
    },
  });

  const remove = useMutation({
    mutationFn: (pkg: ManagerPackageSummary) =>
      api.delete(`/manager/packages/${pkg._id}`),
    onSuccess: () => {
      for (const key of MANAGER_KEYS) {
        void queryClient.invalidateQueries({ queryKey: [...key] });
      }
      setDeleteTarget(null);
      toast.success("Package deleted.", {
        description:
          "It no longer appears publicly. Past bookings keep their details.",
      });
    },
    onError: (err) => {
      toast.error("Could not delete this package.", {
        description:
          err instanceof ApiError
            ? err.message
            : "Something went wrong. Please try again.",
      });
    },
  });

  const columns: Column<ManagerPackageSummary>[] = [
    {
      key: "package",
      header: "Package",
      sortable: true,
      sortValue: (p) => p.name,
      render: (p) => (
        <span className="flex items-center gap-3">
          <Image
            src={p.image}
            alt={p.name}
            width={64}
            height={48}
            className="h-12 w-16 shrink-0 rounded-[8px] object-cover"
          />
          <span className="min-w-0">
            <span className="block font-semibold text-charcoal">{p.name}</span>
            <span className="block text-xs text-charcoal/55">
              {p.categoryName ?? "Uncategorised"} · {p.menuCount} menu items
            </span>
          </span>
        </span>
      ),
    },
    {
      key: "price",
      header: "Price / Person",
      sortable: true,
      sortValue: (p) => p.pricePerPerson,
      render: (p) => (
        <span className="font-semibold text-maroon">
          {formatBDT(p.pricePerPerson)}
        </span>
      ),
    },
    {
      key: "minGuests",
      header: "Min Guests",
      sortable: true,
      sortValue: (p) => p.minGuests,
      render: (p) => p.minGuests.toLocaleString("en-IN"),
    },
    {
      key: "availability",
      header: "Availability",
      render: (p) => <AvailabilityBadge pkg={p} />,
    },
    {
      key: "actions",
      header: "Actions",
      render: (p) => (
        <span className="flex flex-wrap justify-end gap-1.5">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setMenuId(p._id)}
            aria-label={`View menu of ${p.name}`}
          >
            <Eye aria-hidden />
            Menu
          </Button>
          <Button asChild variant="ghost" size="sm">
            <Link
              href={`/dashboard/manager/packages/${p._id}/edit`}
              aria-label={`Edit ${p.name}`}
            >
              <Pencil aria-hidden />
              Edit
            </Link>
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setDeleteTarget(p)}
            aria-label={`Delete ${p.name}`}
            className="text-red-800 hover:bg-red-50"
          >
            <Trash2 aria-hidden />
            Delete
          </Button>
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-52 flex-1">
          <Search
            className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal/45"
            aria-hidden
          />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search your packages…"
            aria-label="Search your packages"
            className="h-11 w-full rounded-[12px] border border-border bg-white pl-11 pr-4 text-sm text-charcoal placeholder:text-charcoal/70 focus:outline-none focus:ring-2 focus:ring-gold"
          />
        </div>
        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          aria-label="Filter by availability"
          className={selectClass}
        >
          <option value="">All availability</option>
          <option value="published">Published</option>
          <option value="hidden">Hidden</option>
        </select>
        <Button asChild variant="gold">
          <Link href="/dashboard/manager/packages/new">
            <Plus aria-hidden />
            New Package
          </Link>
        </Button>
      </div>

      {packages.isError ? (
        <ManagerError
          title="Packages unavailable"
          onRetry={() => void packages.refetch()}
        />
      ) : (
        <>
          <DataTable
            columns={columns}
            rows={packages.data?.items ?? []}
            rowKey={(p) => p._id}
            loading={packages.isPending}
            emptyTitle={
              debouncedSearch || status
                ? "No packages match your filters"
                : "No packages yet"
            }
            emptyDescription="Create your first catering package so customers can book your service."
          />
          <Pagination
            page={page}
            totalPages={packages.data?.totalPages ?? 0}
            onPageChange={setPage}
          />
        </>
      )}

      <PackageMenuDialog packageId={menuId} onClose={() => setMenuId(null)} />
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title="Delete this package?"
        description={`"${deleteTarget?.name ?? ""}" will be removed from the public catalogue. Existing bookings keep their saved menu and price.`}
        confirmLabel="Delete Package"
        destructive
        loading={remove.isPending}
        onConfirm={() => {
          if (deleteTarget) remove.mutate(deleteTarget);
        }}
      />
    </div>
  );
}
