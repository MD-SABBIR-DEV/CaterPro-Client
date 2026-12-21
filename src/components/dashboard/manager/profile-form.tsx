"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { ImageUpload } from "@/components/shared/image-upload";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { api, ApiError } from "@/lib/api";
import { cn } from "@/lib/utils";
import type { ManagerProfile, MeProfile } from "@/types";
import { ManagerError } from "./shared";

const optionalHttps = (label: string) =>
  z
    .string()
    .trim()
    .max(500)
    .refine(
      (v) => v === "" || (v.startsWith("https://") && URL.canParse(v)),
      `${label} must be a valid https link.`,
    );

// Mirrors the server PATCH /manager/profile whitelist. Role and email
// can never change here.
const profileSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name.").max(80),
  image: optionalHttps("Profile image"),
  phone: z.string().trim().max(20, "That phone number looks too long."),
  address: z.string().trim().max(300, "Address is too long."),
  businessName: z.string().trim().max(120, "Business name is too long."),
  businessDescription: z
    .string()
    .trim()
    .max(1000, "Business description is too long."),
  businessImage: optionalHttps("Business image"),
  businessPhone: z.string().trim().max(20, "That phone number looks too long."),
  businessAddress: z.string().trim().max(300, "Business address is too long."),
});

type ProfileValues = z.infer<typeof profileSchema>;

const labelClass = "mb-1.5 block text-sm font-semibold text-charcoal";
const textareaClass =
  "w-full resize-y rounded-[12px] border bg-white px-4 py-3 text-sm leading-relaxed text-charcoal placeholder:text-charcoal/70 focus:outline-none focus:ring-2 focus:ring-gold";

function toValues(profile: MeProfile): ProfileValues {
  return {
    name: profile.name ?? "",
    image: profile.image ?? "",
    phone: profile.phone ?? "",
    address: profile.address ?? "",
    businessName: profile.businessName ?? "",
    businessDescription: profile.businessDescription ?? "",
    businessImage: profile.businessImage ?? "",
    businessPhone: profile.businessPhone ?? "",
    businessAddress: profile.businessAddress ?? "",
  };
}

/** Manager profile (Step 10): personal + business details. */
export function ManagerProfileForm() {
  const queryClient = useQueryClient();
  const { refetch: refetchSession } = useCurrentUser();

  const me = useQuery({
    queryKey: ["me"],
    queryFn: () => api.get<MeProfile>("/me"),
  });

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors, isDirty },
  } = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: "",
      image: "",
      phone: "",
      address: "",
      businessName: "",
      businessDescription: "",
      businessImage: "",
      businessPhone: "",
      businessAddress: "",
    },
  });

  useEffect(() => {
    if (me.data) reset(toValues(me.data));
  }, [me.data, reset]);

  const update = useMutation({
    mutationFn: (values: ProfileValues) =>
      api.patch<ManagerProfile>("/manager/profile", {
        name: values.name.trim(),
        image: values.image.trim() === "" ? null : values.image.trim(),
        phone: values.phone.trim(),
        address: values.address.trim(),
        businessName: values.businessName.trim(),
        businessDescription: values.businessDescription.trim(),
        businessImage:
          values.businessImage.trim() === ""
            ? null
            : values.businessImage.trim(),
        businessPhone: values.businessPhone.trim(),
        businessAddress: values.businessAddress.trim(),
      }),
    onSuccess: (updated) => {
      queryClient.setQueryData(["me"], updated);
      void queryClient.invalidateQueries({ queryKey: ["me"] });
      void refetchSession();
      reset(toValues(updated));
      toast.success("Profile updated.", {
        description: "Customers see your business details on package pages.",
      });
    },
    onError: (err) => {
      toast.error("Could not update your profile.", {
        description:
          err instanceof ApiError
            ? err.message
            : "Something went wrong. Please try again.",
      });
    },
  });

  if (me.isPending) {
    return (
      <div
        className="rounded-[12px] bg-white p-6 shadow-soft ring-1 ring-border/60 sm:p-8"
        aria-busy
      >
        <Skeleton className="h-8 w-56" />
        <Skeleton className="mt-6 h-44 w-full max-w-sm" />
        <Skeleton className="mt-6 h-11 w-full" />
        <Skeleton className="mt-4 h-11 w-full" />
        <Skeleton className="mt-4 h-24 w-full" />
      </div>
    );
  }
  if (me.isError || !me.data) {
    return (
      <ManagerError
        title="Profile unavailable"
        onRetry={() => void me.refetch()}
      />
    );
  }

  return (
    <form
      onSubmit={handleSubmit((values) => update.mutate(values))}
      noValidate
      className="rounded-[12px] bg-white p-6 shadow-soft ring-1 ring-border/60 sm:p-8"
    >
      <h2 className="font-heading text-2xl font-semibold text-charcoal">
        Personal details
      </h2>

      <div className="mt-6">
        <p className={labelClass}>Profile photo</p>
        <Controller
          control={control}
          name="image"
          render={({ field }) => (
            <ImageUpload
              value={field.value || undefined}
              onChange={field.onChange}
              label="Upload profile photo"
            />
          )}
        />
        <div className="mt-4 max-w-xl">
          <Input
            label="…or paste an image URL"
            type="url"
            placeholder="https://example.com/your-photo.jpg"
            error={errors.image?.message}
            {...register("image")}
          />
        </div>
      </div>

      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <Input
          label="Full name"
          autoComplete="name"
          error={errors.name?.message}
          {...register("name")}
        />
        <div>
          <label htmlFor="manager-email" className={labelClass}>
            Email address
          </label>
          <input
            id="manager-email"
            type="email"
            value={me.data.email}
            readOnly
            aria-readonly="true"
            className="h-11 w-full cursor-not-allowed rounded-[12px] border border-border bg-cream px-4 text-sm text-charcoal/70 focus:outline-none"
          />
          <p className="mt-1.5 text-xs text-charcoal/55">
            Email is your login ID and cannot be changed here.
          </p>
        </div>
        <Input
          label="Phone number"
          type="tel"
          autoComplete="tel"
          placeholder="e.g. 01XXXXXXXXX"
          error={errors.phone?.message}
          {...register("phone")}
        />
      </div>

      <div className="mt-5">
        <label htmlFor="manager-address" className={labelClass}>
          Address
        </label>
        <textarea
          id="manager-address"
          rows={2}
          maxLength={300}
          placeholder="House, road, area, city…"
          aria-invalid={Boolean(errors.address)}
          className={cn(
            textareaClass,
            errors.address ? "border-red-400" : "border-border",
          )}
          {...register("address")}
        />
        {errors.address ? (
          <p role="alert" className="mt-1.5 text-sm text-red-700">
            {errors.address.message}
          </p>
        ) : null}
      </div>

      <h2 className="mt-10 font-heading text-2xl font-semibold text-charcoal">
        Business details
      </h2>
      <p className="mt-1 text-sm text-charcoal/65">
        Shown to customers on your package pages.
      </p>

      <div className="mt-6">
        <p className={labelClass}>Business image</p>
        <Controller
          control={control}
          name="businessImage"
          render={({ field }) => (
            <ImageUpload
              value={field.value || undefined}
              onChange={field.onChange}
              label="Upload business image"
            />
          )}
        />
        <div className="mt-4 max-w-xl">
          <Input
            label="…or paste a business image URL"
            type="url"
            placeholder="https://example.com/business.jpg"
            error={errors.businessImage?.message}
            {...register("businessImage")}
          />
        </div>
      </div>

      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <Input
          label="Business name"
          placeholder="e.g. Royal Feast Catering"
          error={errors.businessName?.message}
          {...register("businessName")}
        />
        <Input
          label="Business contact number"
          type="tel"
          placeholder="e.g. 01XXXXXXXXX"
          error={errors.businessPhone?.message}
          {...register("businessPhone")}
        />
      </div>

      <div className="mt-5">
        <label htmlFor="business-description" className={labelClass}>
          Business description
        </label>
        <textarea
          id="business-description"
          rows={3}
          maxLength={1000}
          placeholder="Tell customers about your kitchen, experience and specialities…"
          aria-invalid={Boolean(errors.businessDescription)}
          className={cn(
            textareaClass,
            errors.businessDescription ? "border-red-400" : "border-border",
          )}
          {...register("businessDescription")}
        />
        {errors.businessDescription ? (
          <p role="alert" className="mt-1.5 text-sm text-red-700">
            {errors.businessDescription.message}
          </p>
        ) : null}
      </div>

      <div className="mt-5">
        <label htmlFor="business-address" className={labelClass}>
          Business address
        </label>
        <textarea
          id="business-address"
          rows={2}
          maxLength={300}
          placeholder="Kitchen / office address…"
          aria-invalid={Boolean(errors.businessAddress)}
          className={cn(
            textareaClass,
            errors.businessAddress ? "border-red-400" : "border-border",
          )}
          {...register("businessAddress")}
        />
        {errors.businessAddress ? (
          <p role="alert" className="mt-1.5 text-sm text-red-700">
            {errors.businessAddress.message}
          </p>
        ) : null}
      </div>

      <div className="mt-8 flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={update.isPending || !isDirty}>
          {update.isPending ? (
            <Loader2 className="animate-spin" aria-hidden />
          ) : null}
          Save Changes
        </Button>
        {!isDirty ? (
          <p className="text-xs text-charcoal/55">
            Make a change above to enable saving.
          </p>
        ) : null}
      </div>
    </form>
  );
}
