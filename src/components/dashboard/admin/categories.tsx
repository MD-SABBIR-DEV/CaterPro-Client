"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { DataTable, type Column } from "@/components/shared/data-table";
import { ImageUpload } from "@/components/shared/image-upload";
import { Pagination } from "@/components/shared/pagination";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Input } from "@/components/ui/input";
import { useDebounce } from "@/hooks/use-debounce";
import { api } from "@/lib/api";
import type { AdminCategoriesResult, AdminCategory } from "@/types";
import {
  AdminError,
  ModalShell,
  SearchInput,
  invalidateAdmin,
  labelClass,
  textareaClass,
  toastAdminError,
} from "./shared";

const optionalHttps = (label: string) =>
  z
    .string()
    .trim()
    .max(500)
    .refine(
      (v) => v === "" || (v.startsWith("https://") && URL.canParse(v)),
      `${label} must be a valid https link.`,
    );

// Mirrors server category CRUD; slug optional (auto from name).
const categorySchema = z.object({
  name: z.string().trim().min(2, "Please enter a category name.").max(80),
  description: z.string().trim().max(500),
  image: optionalHttps("Category image"),
  icon: z.string().trim().max(60),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .max(80)
    .refine(
      (v) => v === "" || /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(v),
      "Slug must be lowercase words joined by hyphens.",
    ),
});
type CategoryValues = z.infer<typeof categorySchema>;

function CategoryFormDialog({
  open,
  category,
  onClose,
}: {
  open: boolean;
  category: AdminCategory | null;
  onClose: () => void;
}) {
  const queryClient = useQueryClient();
  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<CategoryValues>({
    resolver: zodResolver(categorySchema),
    defaultValues: { name: "", description: "", image: "", icon: "", slug: "" },
  });

  useEffect(() => {
    if (open) {
      reset({
        name: category?.name ?? "",
        description: category?.description ?? "",
        image: category?.image ?? "",
        icon: category?.icon ?? "",
        slug: category?.slug ?? "",
      });
    }
  }, [open, category, reset]);

  const save = useMutation({
    mutationFn: (values: CategoryValues) => {
      const body: Record<string, string> = {
        name: values.name.trim(),
        description: values.description.trim(),
        image: values.image.trim(),
        icon: values.icon.trim(),
      };
      if (values.slug.trim()) body.slug = values.slug.trim();
      return category
        ? api.patch<AdminCategory>(`/admin/categories/${category._id}`, body)
        : api.post<AdminCategory>("/admin/categories", body);
    },
    onSuccess: (saved) => {
      invalidateAdmin(queryClient);
      onClose();
      toast.success(
        category
          ? `Category "${saved.name}" updated.`
          : `Category "${saved.name}" created.`,
      );
    },
    onError: (err) => toastAdminError("Could not save this category.", err),
  });

  return (
    <ModalShell
      open={open}
      onOpenChange={(next) => {
        if (!next) onClose();
      }}
      title={category ? `Edit ${category.name}` : "New category"}
    >
      <form
        className="space-y-4"
        onSubmit={handleSubmit((values) => save.mutate(values))}
      >
        <Input
          label="Category name"
          placeholder="Wedding"
          error={errors.name?.message}
          {...register("name")}
        />
        <div>
          <label htmlFor="admin-category-desc" className={labelClass}>
            Description
          </label>
          <textarea
            id="admin-category-desc"
            rows={3}
            placeholder="Grand wedding feasts, receptions and holud celebrations."
            className={textareaClass}
            {...register("description")}
          />
          {errors.description ? (
            <p role="alert" className="mt-1.5 text-sm text-red-700">
              {errors.description.message}
            </p>
          ) : null}
        </div>
        <div>
          <span className={labelClass}>Category image</span>
          <Controller
            control={control}
            name="image"
            render={({ field }) => (
              <ImageUpload
                value={field.value || undefined}
                onChange={field.onChange}
                label="Upload category image"
              />
            )}
          />
          {errors.image ? (
            <p role="alert" className="mt-1.5 text-sm text-red-700">
              {errors.image.message}
            </p>
          ) : null}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Icon name (optional)"
            placeholder="heart"
            error={errors.icon?.message}
            {...register("icon")}
          />
          <Input
            label="Slug (optional, auto from name)"
            placeholder="wedding"
            error={errors.slug?.message}
            {...register("slug")}
          />
        </div>
        <div className="flex justify-end gap-3 pt-1">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={save.isPending}>
            {save.isPending ? (
              <Loader2 className="animate-spin" aria-hidden />
            ) : null}
            {category ? "Save Changes" : "Create Category"}
          </Button>
        </div>
      </form>
    </ModalShell>
  );
}

/** Admin categories (Step 11): CRUD with image upload. */
export function AdminCategories() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 350);
  const [page, setPage] = useState(1);
  const [formOpen, setFormOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<AdminCategory | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminCategory | null>(null);

  const categories = useQuery({
    queryKey: ["admin-categories", debouncedSearch, page],
    queryFn: () => {
      const params = new URLSearchParams({
        page: String(page),
        limit: "12",
      });
      if (debouncedSearch.trim()) params.set("q", debouncedSearch.trim());
      return api.get<AdminCategoriesResult>(
        `/admin/categories?${params.toString()}`,
      );
    },
  });

  const remove = useMutation({
    mutationFn: (category: AdminCategory) =>
      api.delete(`/admin/categories/${category._id}`),
    onSuccess: () => {
      invalidateAdmin(queryClient);
      setDeleteTarget(null);
      toast.success("Category deleted.");
    },
    onError: (err) => toastAdminError("Could not delete this category.", err),
  });

  const columns: Column<AdminCategory>[] = [
    {
      key: "category",
      header: "Category",
      sortable: true,
      sortValue: (c) => c.name,
      render: (c) => (
        <span className="flex items-center gap-3">
          {c.image ? (
            <Image
              src={c.image}
              alt={c.name}
              width={64}
              height={48}
              className="h-12 w-16 shrink-0 rounded-[8px] object-cover"
            />
          ) : (
            <span
              aria-hidden
              className="flex h-12 w-16 shrink-0 items-center justify-center rounded-[8px] bg-maroon/10 text-xs font-bold text-maroon"
            >
              {c.icon ?? "—"}
            </span>
          )}
          <span className="min-w-0">
            <span className="block font-semibold text-charcoal">{c.name}</span>
            <span className="block text-xs text-charcoal/55">/{c.slug}</span>
          </span>
        </span>
      ),
    },
    {
      key: "description",
      header: "Description",
      render: (c) => (
        <span className="line-clamp-2 max-w-xs text-sm text-charcoal/70">
          {c.description || "—"}
        </span>
      ),
    },
    {
      key: "icon",
      header: "Icon",
      render: (c) => c.icon ?? "—",
    },
    {
      key: "packages",
      header: "Packages",
      sortable: true,
      sortValue: (c) => c.packageCount,
      render: (c) => c.packageCount,
    },
    {
      key: "actions",
      header: "Actions",
      render: (c) => (
        <span className="flex flex-wrap justify-end gap-1.5">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => {
              setEditTarget(c);
              setFormOpen(true);
            }}
            aria-label={`Edit ${c.name}`}
          >
            <Pencil aria-hidden />
            Edit
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setDeleteTarget(c)}
            aria-label={`Delete ${c.name}`}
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
          placeholder="Search categories…"
          label="Search categories"
        />
        <Button
          type="button"
          variant="gold"
          onClick={() => {
            setEditTarget(null);
            setFormOpen(true);
          }}
        >
          <Plus aria-hidden />
          New Category
        </Button>
      </div>

      {categories.isError ? (
        <AdminError
          title="Categories unavailable"
          onRetry={() => void categories.refetch()}
        />
      ) : (
        <>
          <DataTable
            columns={columns}
            rows={categories.data?.items ?? []}
            rowKey={(c) => c._id}
            loading={categories.isPending}
            emptyTitle={
              debouncedSearch
                ? "No categories match your search"
                : "No categories yet"
            }
            emptyDescription="Create the first category so managers can organise their packages."
          />
          <Pagination
            page={page}
            totalPages={categories.data?.totalPages ?? 0}
            onPageChange={setPage}
          />
        </>
      )}

      <CategoryFormDialog
        open={formOpen}
        category={editTarget}
        onClose={() => setFormOpen(false)}
      />
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title="Delete this category?"
        description={`"${deleteTarget?.name ?? ""}" will be removed. If live packages still use it, deletion is blocked until those packages are moved or deleted.`}
        confirmLabel="Delete Category"
        destructive
        loading={remove.isPending}
        onConfirm={() => {
          if (deleteTarget) remove.mutate(deleteTarget);
        }}
      />
    </div>
  );
}
