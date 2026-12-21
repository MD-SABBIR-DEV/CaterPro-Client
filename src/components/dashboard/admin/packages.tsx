"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Eye, EyeOff, Loader2, Pencil, Star, Trash2 } from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { DataTable, type Column } from "@/components/shared/data-table";
import { Pagination } from "@/components/shared/pagination";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useDebounce } from "@/hooks/use-debounce";
import { api } from "@/lib/api";
import { cn, formatBDT } from "@/lib/utils";
import type {
  AdminCategoriesResult,
  AdminPackage,
  AdminPackageSummary,
  AdminPackagesResult,
} from "@/types";
import {
  AdminError,
  DetailRow,
  GroupedMenu,
  ModalShell,
  PersonCell,
  SearchInput,
  invalidateAdmin,
  labelClass,
  selectClass,
  textareaClass,
  toastAdminError,
} from "./shared";

function VisibilityBadge({ pkg }: { pkg: AdminPackageSummary }) {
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

function PackageDetailsDialog({
  packageId,
  onClose,
}: {
  packageId: string | null;
  onClose: () => void;
}) {
  const detail = useQuery({
    queryKey: ["admin-package", packageId],
    queryFn: () => api.get<AdminPackage>(`/admin/packages/${packageId}`),
    enabled: Boolean(packageId),
  });
  const pkg = detail.data;

  return (
    <ModalShell
      open={Boolean(packageId)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      title={pkg ? pkg.name : "Package details"}
    >
      {detail.isPending ? (
        <div aria-busy>
          <Skeleton className="h-44 w-full" />
          <Skeleton className="mt-4 h-24 w-full" />
        </div>
      ) : detail.isError || !pkg ? (
        <AdminError
          title="Package unavailable"
          onRetry={() => void detail.refetch()}
        />
      ) : (
        <div>
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[12px]">
            <Image
              src={pkg.image}
              alt={pkg.name}
              fill
              sizes="(max-width: 672px) 100vw, 672px"
              className="object-cover"
            />
          </div>
          <div className="mt-4">
            <PersonCell
              person={pkg.manager}
              fallback="Manager"
              sub={pkg.manager?.businessName ?? pkg.manager?.email}
            />
          </div>
          <p className="mt-4 text-sm leading-relaxed text-charcoal/75">
            {pkg.description}
          </p>
          <dl className="mt-3 divide-y divide-border/70">
            <DetailRow label="Category">{pkg.categoryName ?? "—"}</DetailRow>
            <DetailRow label="Price per person">
              {formatBDT(pkg.pricePerPerson)}
            </DetailRow>
            <DetailRow label="Minimum guests">
              {pkg.minGuests.toLocaleString("en-IN")}
            </DetailRow>
            <DetailRow label="Availability">
              {pkg.visibility === "published" ? "Published" : "Hidden"}
              {pkg.featured ? " · Featured" : ""}
            </DetailRow>
          </dl>
          {pkg.additionalInfo ? (
            <p className="mt-3 text-sm text-charcoal/70">{pkg.additionalInfo}</p>
          ) : null}
          <h3 className="mt-6 font-heading text-xl font-semibold text-charcoal">
            Menu
          </h3>
          <div className="mt-3">
            <GroupedMenu items={pkg.menuItems} />
          </div>
        </div>
      )}
    </ModalShell>
  );
}

// Mirrors the admin PATCH /admin/packages/:id whitelist fields edited
// here (menu/gallery stay the manager's job; managerId never changes).
const editPackageSchema = z.object({
  name: z.string().trim().min(3, "Package name is too short.").max(120),
  description: z
    .string()
    .trim()
    .min(10, "Please write a fuller description.")
    .max(2000),
  categoryId: z.string().min(1, "Choose a category."),
  pricePerPerson: z.coerce
    .number()
    .int("Price must be a whole number of taka.")
    .min(1, "Price must be at least ৳1.")
    .max(1_000_000),
  minGuests: z.coerce
    .number()
    .int("Minimum guests must be a whole number.")
    .min(1)
    .max(5000),
  additionalInfo: z.string().trim().max(1000),
  visibility: z.enum(["published", "hidden"]),
  featured: z.boolean(),
});
type EditPackageValues = z.infer<typeof editPackageSchema>;

function EditPackageDialog({
  pkg,
  onClose,
}: {
  pkg: AdminPackageSummary | null;
  onClose: () => void;
}) {
  const queryClient = useQueryClient();
  const categories = useQuery({
    queryKey: ["admin-categories", "options"],
    queryFn: () =>
      api.get<AdminCategoriesResult>("/admin/categories?page=1&limit=24"),
    enabled: Boolean(pkg),
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<EditPackageValues>({
    resolver: zodResolver(editPackageSchema),
  });

  useEffect(() => {
    if (pkg) {
      reset({
        name: pkg.name,
        description: pkg.description,
        categoryId: pkg.categoryId,
        pricePerPerson: pkg.pricePerPerson,
        minGuests: pkg.minGuests,
        additionalInfo: pkg.additionalInfo ?? "",
        visibility: pkg.visibility,
        featured: pkg.featured,
      });
    }
  }, [pkg, reset]);

  const update = useMutation({
    mutationFn: (values: EditPackageValues) =>
      api.patch<AdminPackage>(`/admin/packages/${pkg?._id}`, {
        name: values.name.trim(),
        description: values.description.trim(),
        categoryId: values.categoryId,
        pricePerPerson: values.pricePerPerson,
        minGuests: values.minGuests,
        additionalInfo: values.additionalInfo.trim(),
        visibility: values.visibility,
        featured: values.featured,
      }),
    onSuccess: (updated) => {
      invalidateAdmin(queryClient);
      onClose();
      toast.success(`"${updated.name}" updated.`, {
        description: "Existing bookings keep their saved menu and price.",
      });
    },
    onError: (err) => toastAdminError("Could not update this package.", err),
  });

  return (
    <ModalShell
      open={Boolean(pkg)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      title={pkg ? `Edit ${pkg.name}` : "Edit package"}
    >
      <form
        className="space-y-4"
        onSubmit={handleSubmit((values) => update.mutate(values))}
      >
        <Input
          label="Package name"
          error={errors.name?.message}
          {...register("name")}
        />
        <div>
          <label htmlFor="admin-package-desc" className={labelClass}>
            Description
          </label>
          <textarea
            id="admin-package-desc"
            rows={4}
            className={textareaClass}
            {...register("description")}
          />
          {errors.description ? (
            <p role="alert" className="mt-1.5 text-sm text-red-700">
              {errors.description.message}
            </p>
          ) : null}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="admin-package-category" className={labelClass}>
              Category
            </label>
            <select
              id="admin-package-category"
              className={`${selectClass} w-full`}
              {...register("categoryId")}
            >
              {(categories.data?.items ?? []).map((category) => (
                <option key={category._id} value={category._id}>
                  {category.name}
                </option>
              ))}
            </select>
            {errors.categoryId ? (
              <p role="alert" className="mt-1.5 text-sm text-red-700">
                {errors.categoryId.message}
              </p>
            ) : null}
          </div>
          <div>
            <label htmlFor="admin-package-visibility" className={labelClass}>
              Visibility
            </label>
            <select
              id="admin-package-visibility"
              className={`${selectClass} w-full`}
              {...register("visibility")}
            >
              <option value="published">Published</option>
              <option value="hidden">Hidden</option>
            </select>
          </div>
          <Input
            label="Price per person (৳)"
            type="number"
            min={1}
            error={errors.pricePerPerson?.message}
            {...register("pricePerPerson")}
          />
          <Input
            label="Minimum guests"
            type="number"
            min={1}
            error={errors.minGuests?.message}
            {...register("minGuests")}
          />
        </div>
        <div>
          <label htmlFor="admin-package-info" className={labelClass}>
            Additional info
          </label>
          <textarea
            id="admin-package-info"
            rows={2}
            className={textareaClass}
            {...register("additionalInfo")}
          />
        </div>
        <label className="flex items-center gap-3 text-sm font-semibold text-charcoal">
          <input
            type="checkbox"
            className="h-5 w-5 rounded accent-[#7A1F2B]"
            {...register("featured")}
          />
          Featured package
        </label>
        <div className="flex justify-end gap-3 pt-1">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={update.isPending}>
            {update.isPending ? (
              <Loader2 className="animate-spin" aria-hidden />
            ) : null}
            Save Changes
          </Button>
        </div>
      </form>
    </ModalShell>
  );
}

/** Admin packages (Step 11): search/filter, menu, edit, toggle, delete. */
export function AdminPackages() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 350);
  const [category, setCategory] = useState("");
  const [visibility, setVisibility] = useState("");
  const [featured, setFeatured] = useState("");
  const [page, setPage] = useState(1);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [editTarget, setEditTarget] = useState<AdminPackageSummary | null>(
    null,
  );
  const [deleteTarget, setDeleteTarget] =
    useState<AdminPackageSummary | null>(null);

  const categories = useQuery({
    queryKey: ["admin-categories", "options"],
    queryFn: () =>
      api.get<AdminCategoriesResult>("/admin/categories?page=1&limit=24"),
  });

  const packages = useQuery({
    queryKey: [
      "admin-packages",
      debouncedSearch,
      category,
      visibility,
      featured,
      page,
    ],
    queryFn: () => {
      const params = new URLSearchParams({
        page: String(page),
        limit: "10",
      });
      if (debouncedSearch.trim()) params.set("q", debouncedSearch.trim());
      if (category) params.set("category", category);
      if (visibility) params.set("visibility", visibility);
      if (featured) params.set("featured", featured);
      return api.get<AdminPackagesResult>(
        `/admin/packages?${params.toString()}`,
      );
    },
  });

  const toggleVisibility = useMutation({
    mutationFn: (pkg: AdminPackageSummary) =>
      api.patch<AdminPackage>(`/admin/packages/${pkg._id}`, {
        visibility: pkg.visibility === "published" ? "hidden" : "published",
      }),
    onSuccess: (updated) => {
      invalidateAdmin(queryClient);
      toast.success(
        updated.visibility === "published"
          ? `"${updated.name}" is now published.`
          : `"${updated.name}" is now hidden from customers.`,
      );
    },
    onError: (err) =>
      toastAdminError("Could not change package visibility.", err),
  });

  const remove = useMutation({
    mutationFn: (pkg: AdminPackageSummary) =>
      api.delete(`/admin/packages/${pkg._id}`),
    onSuccess: () => {
      invalidateAdmin(queryClient);
      setDeleteTarget(null);
      toast.success("Package deleted.", {
        description:
          "It no longer appears publicly. Past bookings keep their details.",
      });
    },
    onError: (err) => toastAdminError("Could not delete this package.", err),
  });

  const columns: Column<AdminPackageSummary>[] = [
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
      key: "manager",
      header: "Manager",
      render: (p) => (
        <PersonCell
          person={p.manager}
          fallback="Manager"
          sub={p.manager?.businessName ?? p.manager?.email}
        />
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
      key: "visibility",
      header: "Visibility",
      render: (p) => <VisibilityBadge pkg={p} />,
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
            onClick={() => setDetailId(p._id)}
            aria-label={`View menu of ${p.name}`}
          >
            <Eye aria-hidden />
            Menu
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setEditTarget(p)}
            aria-label={`Edit ${p.name}`}
          >
            <Pencil aria-hidden />
            Edit
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={toggleVisibility.isPending}
            onClick={() => toggleVisibility.mutate(p)}
            aria-label={`${p.visibility === "published" ? "Hide" : "Publish"} ${p.name}`}
          >
            {p.visibility === "published" ? (
              <EyeOff aria-hidden />
            ) : (
              <Eye aria-hidden />
            )}
            {p.visibility === "published" ? "Hide" : "Publish"}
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
        <SearchInput
          value={search}
          onChange={(value) => {
            setSearch(value);
            setPage(1);
          }}
          placeholder="Search packages…"
          label="Search packages"
        />
        <select
          value={category}
          onChange={(e) => {
            setCategory(e.target.value);
            setPage(1);
          }}
          aria-label="Filter by category"
          className={selectClass}
        >
          <option value="">All categories</option>
          {(categories.data?.items ?? []).map((item) => (
            <option key={item._id} value={item.slug}>
              {item.name}
            </option>
          ))}
        </select>
        <select
          value={visibility}
          onChange={(e) => {
            setVisibility(e.target.value);
            setPage(1);
          }}
          aria-label="Filter by visibility"
          className={selectClass}
        >
          <option value="">All visibility</option>
          <option value="published">Published</option>
          <option value="hidden">Hidden</option>
        </select>
        <select
          value={featured}
          onChange={(e) => {
            setFeatured(e.target.value);
            setPage(1);
          }}
          aria-label="Filter by featured"
          className={selectClass}
        >
          <option value="">Featured: all</option>
          <option value="true">Featured only</option>
          <option value="false">Not featured</option>
        </select>
      </div>

      {packages.isError ? (
        <AdminError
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
            emptyTitle="No packages match your filters"
            emptyDescription="Try a different search, category or visibility filter."
          />
          <Pagination
            page={page}
            totalPages={packages.data?.totalPages ?? 0}
            onPageChange={setPage}
          />
        </>
      )}

      <PackageDetailsDialog
        packageId={detailId}
        onClose={() => setDetailId(null)}
      />
      <EditPackageDialog pkg={editTarget} onClose={() => setEditTarget(null)} />
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title="Delete this package?"
        description={`"${deleteTarget?.name ?? ""}" will be removed from the public catalogue. Existing bookings keep their saved menu and price, and the manager will be notified.`}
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
