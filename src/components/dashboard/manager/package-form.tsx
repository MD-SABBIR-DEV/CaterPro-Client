"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, Plus, Trash2, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Controller, useFieldArray, useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { ImageUpload } from "@/components/shared/image-upload";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { api, ApiError } from "@/lib/api";
import { cn } from "@/lib/utils";
import type { Category, ManagerPackage } from "@/types";
import { FOOD_CATEGORIES, MANAGER_KEYS, ManagerError, selectClass } from "./shared";

const httpsImage = (label: string) =>
  z
    .string()
    .trim()
    .max(500)
    .refine(
      (v) => v.startsWith("https://") && URL.canParse(v),
      `${label} must be a valid https link. Upload an image or paste one.`,
    );

const optionalHttpsImage = (label: string) =>
  z
    .string()
    .trim()
    .max(500)
    .refine(
      (v) => v === "" || (v.startsWith("https://") && URL.canParse(v)),
      `${label} must be a valid https link.`,
    );

// Mirrors the server package schema (routes/manager.js).
const packageSchema = z.object({
  name: z.string().trim().min(3, "Give the package a name.").max(120),
  description: z
    .string()
    .trim()
    .min(10, "Describe the package in at least 10 characters.")
    .max(2000),
  categoryId: z.string().min(1, "Choose a category."),
  image: httpsImage("Cover image"),
  images: z.array(httpsImage("Gallery image")).max(8),
  pricePerPerson: z
    .number({ invalid_type_error: "Enter the price per person." })
    .int("Price must be a whole number of taka.")
    .min(1, "Price must be at least ৳1.")
    .max(1_000_000),
  minGuests: z
    .number({ invalid_type_error: "Enter the minimum guests." })
    .int("Minimum guests must be a whole number.")
    .min(1, "At least 1 guest.")
    .max(5000),
  menuItems: z
    .array(
      z.object({
        _id: z.string().optional(),
        name: z.string().trim().min(2, "Name this dish.").max(100),
        description: z
          .string()
          .trim()
          .min(1, "Add a short description.")
          .max(500),
        foodCategory: z.enum([
          "Appetizer",
          "Main Course",
          "Dessert",
          "Beverage",
          "Side",
        ]),
        image: optionalHttpsImage("Dish image"),
      }),
    )
    .min(1, "Add at least one menu item.")
    .max(30, "At most 30 menu items."),
  additionalInfo: z.string().trim().max(1000),
  visibility: z.enum(["published", "hidden"]),
  featured: z.boolean(),
});

type PackageValues = z.infer<typeof packageSchema>;

const emptyItem = {
  name: "",
  description: "",
  foodCategory: "Main Course" as const,
  image: "",
};

const labelClass = "mb-1.5 block text-sm font-semibold text-charcoal";
const textareaClass =
  "w-full resize-y rounded-[12px] border border-border bg-white px-4 py-3 text-sm leading-relaxed text-charcoal placeholder:text-charcoal/70 focus:outline-none focus:ring-2 focus:ring-gold";

/**
 * Create/edit package form (Step 10): dynamic menuItems via
 * useFieldArray, ImageUpload for cover/gallery/dish images,
 * category select from the public /categories endpoint.
 */
export function PackageForm({ packageId }: { packageId?: string }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const isEdit = Boolean(packageId);

  const categories = useQuery({
    queryKey: ["categories"],
    queryFn: () =>
      api.get<{ items: Category[] }>("/categories", { public: true }),
  });
  const existing = useQuery({
    queryKey: ["manager-package", packageId],
    queryFn: () => api.get<ManagerPackage>(`/manager/packages/${packageId}`),
    enabled: isEdit,
  });

  const form = useForm<PackageValues>({
    resolver: zodResolver(packageSchema),
    defaultValues: {
      name: "",
      description: "",
      categoryId: "",
      image: "",
      images: [],
      pricePerPerson: 0,
      minGuests: 50,
      menuItems: [emptyItem],
      additionalInfo: "",
      visibility: "published",
      featured: false,
    },
  });
  const {
    register,
    handleSubmit,
    control,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = form;
  const menu = useFieldArray({ control, name: "menuItems" });
  const gallery = watch("images");

  useEffect(() => {
    if (existing.data) {
      const p = existing.data;
      reset({
        name: p.name,
        description: p.description,
        categoryId: p.categoryId,
        image: p.image,
        images: p.images ?? [],
        pricePerPerson: p.pricePerPerson,
        minGuests: p.minGuests,
        menuItems:
          p.menuItems.length > 0
            ? p.menuItems.map((item) => ({
                _id: item._id,
                name: item.name,
                description: item.description ?? "",
                foodCategory: item.foodCategory,
                image: item.image ?? "",
              }))
            : [emptyItem],
        additionalInfo: p.additionalInfo ?? "",
        visibility: p.visibility,
        featured: p.featured,
      });
    }
  }, [existing.data, reset]);

  const save = useMutation({
    mutationFn: (values: PackageValues) => {
      const payload = {
        ...values,
        name: values.name.trim(),
        description: values.description.trim(),
        additionalInfo: values.additionalInfo.trim(),
        menuItems: values.menuItems.map((item) => ({
          ...(item._id ? { _id: item._id } : {}),
          name: item.name.trim(),
          description: item.description.trim(),
          foodCategory: item.foodCategory,
          ...(item.image.trim() ? { image: item.image.trim() } : {}),
        })),
      };
      return isEdit
        ? api.patch<ManagerPackage>(`/manager/packages/${packageId}`, payload)
        : api.post<ManagerPackage>("/manager/packages", payload);
    },
    onSuccess: () => {
      for (const key of MANAGER_KEYS) {
        void queryClient.invalidateQueries({ queryKey: [...key] });
      }
      void queryClient.invalidateQueries({
        queryKey: ["manager-package", packageId],
      });
      toast.success(isEdit ? "Package updated." : "Package created.", {
        description: "Customers can now see it in the catalogue.",
      });
      router.push("/dashboard/manager/packages");
    },
    onError: (err) => {
      toast.error("Could not save this package.", {
        description:
          err instanceof ApiError
            ? err.message
            : "Something went wrong. Please try again.",
      });
    },
  });

  if (isEdit && existing.isPending) {
    return (
      <div
        className="rounded-[12px] bg-white p-6 shadow-soft ring-1 ring-border/60 sm:p-8"
        aria-busy
      >
        <Skeleton className="h-8 w-64" />
        <Skeleton className="mt-6 h-44 w-full max-w-sm" />
        <Skeleton className="mt-6 h-11 w-full" />
        <Skeleton className="mt-4 h-11 w-full" />
        <Skeleton className="mt-4 h-32 w-full" />
      </div>
    );
  }
  if (isEdit && (existing.isError || !existing.data)) {
    return (
      <ManagerError
        title="Package unavailable"
        onRetry={() => void existing.refetch()}
      />
    );
  }

  return (
    <form
      onSubmit={handleSubmit((values) => save.mutate(values))}
      noValidate
      className="rounded-[12px] bg-white p-6 shadow-soft ring-1 ring-border/60 sm:p-8"
    >
      <h2 className="font-heading text-2xl font-semibold text-charcoal">
        {isEdit ? "Edit package" : "Create a package"}
      </h2>
      <p className="mt-1 text-sm text-charcoal/65">
        Existing bookings always keep the menu and price they booked with.
      </p>

      <div className="mt-7 grid gap-5 sm:grid-cols-2">
        <Input
          label="Package name"
          placeholder="e.g. Royal Wedding Feast"
          error={errors.name?.message}
          {...register("name")}
        />
        <div>
          <label htmlFor="package-category" className={labelClass}>
            Category
          </label>
          <select
            id="package-category"
            className={cn(selectClass, "w-full")}
            aria-invalid={Boolean(errors.categoryId)}
            {...register("categoryId")}
          >
            <option value="">
              {categories.isPending ? "Loading categories…" : "Choose a category"}
            </option>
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
          {categories.isError ? (
            <p className="mt-1.5 text-sm text-red-700">
              Categories could not be loaded.{" "}
              <button
                type="button"
                className="font-semibold underline"
                onClick={() => void categories.refetch()}
              >
                Try again
              </button>
            </p>
          ) : null}
        </div>
        <Input
          label="Price per person (৳)"
          type="number"
          min={1}
          step={1}
          inputMode="numeric"
          error={errors.pricePerPerson?.message}
          {...register("pricePerPerson", { valueAsNumber: true })}
        />
        <Input
          label="Minimum guests"
          type="number"
          min={1}
          step={1}
          inputMode="numeric"
          error={errors.minGuests?.message}
          {...register("minGuests", { valueAsNumber: true })}
        />
        <div>
          <label htmlFor="package-visibility" className={labelClass}>
            Availability
          </label>
          <select
            id="package-visibility"
            className={cn(selectClass, "w-full")}
            {...register("visibility")}
          >
            <option value="published">Published — customers can book</option>
            <option value="hidden">Hidden — not shown publicly</option>
          </select>
        </div>
        <label className="flex items-center gap-3 self-end pb-2 text-sm font-semibold text-charcoal">
          <input
            type="checkbox"
            className="h-5 w-5 rounded accent-[#7A1F2B]"
            {...register("featured")}
          />
          Featured package (shown on the home page)
        </label>
      </div>

      <div className="mt-5">
        <label htmlFor="package-description" className={labelClass}>
          Description
        </label>
        <textarea
          id="package-description"
          rows={4}
          maxLength={2000}
          placeholder="What makes this package special? Service style, highlights, who it suits…"
          aria-invalid={Boolean(errors.description)}
          className={textareaClass}
          {...register("description")}
        />
        {errors.description ? (
          <p role="alert" className="mt-1.5 text-sm text-red-700">
            {errors.description.message}
          </p>
        ) : null}
      </div>

      <div className="mt-7">
        <p className={labelClass}>Cover image</p>
        <Controller
          control={control}
          name="image"
          render={({ field }) => (
            <ImageUpload
              value={field.value || undefined}
              onChange={field.onChange}
              label="Upload cover image"
            />
          )}
        />
        <div className="mt-4 max-w-xl">
          <Input
            label="…or paste a cover image URL"
            type="url"
            placeholder="https://example.com/cover.jpg"
            error={errors.image?.message}
            {...register("image")}
          />
        </div>
      </div>

      <div className="mt-7">
        <p className={labelClass}>Gallery images (optional, up to 8)</p>
        {gallery.length > 0 ? (
          <div className="mb-4 flex flex-wrap gap-3">
            {gallery.map((url, index) => (
              <span
                key={`${url}-${index}`}
                className="relative block h-24 w-32 overflow-hidden rounded-[12px] shadow-soft"
              >
                <Image
                  src={url}
                  alt={`Gallery image ${index + 1}`}
                  fill
                  sizes="128px"
                  className="object-cover"
                />
                <button
                  type="button"
                  aria-label={`Remove gallery image ${index + 1}`}
                  onClick={() =>
                    setValue(
                      "images",
                      gallery.filter((_, i) => i !== index),
                      { shouldDirty: true },
                    )
                  }
                  className="absolute right-1.5 top-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-charcoal/70 text-cream transition hover:bg-maroon"
                >
                  <X className="h-4 w-4" aria-hidden />
                </button>
              </span>
            ))}
          </div>
        ) : null}
        {gallery.length < 8 ? (
          <ImageUpload
            key={gallery.length}
            label="Add gallery image"
            onChange={(url) => {
              if (url && !gallery.includes(url)) {
                setValue("images", [...gallery, url], { shouldDirty: true });
              }
            }}
          />
        ) : (
          <p className="text-sm text-charcoal/70">
            Gallery is full (8 images). Remove one to add another.
          </p>
        )}
      </div>

      <div className="mt-9">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-heading text-xl font-semibold text-charcoal">
            Menu items
          </h3>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={menu.fields.length >= 30}
            onClick={() => menu.append(emptyItem)}
          >
            <Plus aria-hidden />
            Add dish
          </Button>
        </div>
        {errors.menuItems?.message ? (
          <p role="alert" className="mt-2 text-sm text-red-700">
            {errors.menuItems.message}
          </p>
        ) : null}

        <div className="mt-4 space-y-5">
          {menu.fields.map((field, index) => (
            <fieldset
              key={field.id}
              className="rounded-[12px] border border-border bg-cream/60 p-5"
            >
              <legend className="px-2 text-sm font-bold text-maroon">
                Dish {index + 1}
              </legend>
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Dish name"
                  placeholder="e.g. Chicken Roast"
                  error={errors.menuItems?.[index]?.name?.message}
                  {...register(`menuItems.${index}.name`)}
                />
                <div>
                  <label
                    htmlFor={`menu-category-${index}`}
                    className={labelClass}
                  >
                    Food category
                  </label>
                  <select
                    id={`menu-category-${index}`}
                    className={cn(selectClass, "w-full")}
                    {...register(`menuItems.${index}.foodCategory`)}
                  >
                    {FOOD_CATEGORIES.map((course) => (
                      <option key={course} value={course}>
                        {course}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="mt-4">
                <label
                  htmlFor={`menu-description-${index}`}
                  className={labelClass}
                >
                  Description
                </label>
                <textarea
                  id={`menu-description-${index}`}
                  rows={2}
                  maxLength={500}
                  placeholder="Short, appetising description…"
                  aria-invalid={Boolean(
                    errors.menuItems?.[index]?.description,
                  )}
                  className={textareaClass}
                  {...register(`menuItems.${index}.description`)}
                />
                {errors.menuItems?.[index]?.description ? (
                  <p role="alert" className="mt-1.5 text-sm text-red-700">
                    {errors.menuItems[index]?.description?.message}
                  </p>
                ) : null}
              </div>
              <div className="mt-4">
                <p className={labelClass}>Dish image (optional)</p>
                <Controller
                  control={control}
                  name={`menuItems.${index}.image`}
                  render={({ field: imageField }) => (
                    <ImageUpload
                      value={imageField.value || undefined}
                      onChange={imageField.onChange}
                      label="Upload dish image"
                    />
                  )}
                />
                <div className="mt-3 max-w-xl">
                  <Input
                    label="…or paste a dish image URL"
                    type="url"
                    placeholder="https://example.com/dish.jpg"
                    error={errors.menuItems?.[index]?.image?.message}
                    {...register(`menuItems.${index}.image`)}
                  />
                </div>
              </div>
              <div className="mt-4 flex justify-end">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={menu.fields.length <= 1}
                  onClick={() => menu.remove(index)}
                  className="text-red-800 hover:bg-red-50"
                >
                  <Trash2 aria-hidden />
                  Remove dish
                </Button>
              </div>
            </fieldset>
          ))}
        </div>
      </div>

      <div className="mt-7">
        <label htmlFor="package-additional" className={labelClass}>
          Additional information (optional)
        </label>
        <textarea
          id="package-additional"
          rows={3}
          maxLength={1000}
          placeholder="e.g. Includes serving staff, crockery and transport inside Dhaka."
          aria-invalid={Boolean(errors.additionalInfo)}
          className={textareaClass}
          {...register("additionalInfo")}
        />
        {errors.additionalInfo ? (
          <p role="alert" className="mt-1.5 text-sm text-red-700">
            {errors.additionalInfo.message}
          </p>
        ) : null}
      </div>

      <div className="mt-8 flex flex-wrap gap-3">
        <Button type="submit" disabled={save.isPending}>
          {save.isPending ? (
            <Loader2 className="animate-spin" aria-hidden />
          ) : null}
          {isEdit ? "Save Changes" : "Create Package"}
        </Button>
        <Button asChild variant="outline">
          <Link href="/dashboard/manager/packages">Cancel</Link>
        </Button>
      </div>
    </form>
  );
}
