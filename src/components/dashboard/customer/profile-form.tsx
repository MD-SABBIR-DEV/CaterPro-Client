"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, ServerCrash } from "lucide-react";
import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { ImageUpload } from "@/components/shared/image-upload";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { api, ApiError } from "@/lib/api";
import { cn } from "@/lib/utils";
import type { MeProfile } from "@/types";

// Mirrors the server PATCH /me whitelist (name/image/phone/address).
// Role and email can never change here.
const profileSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name.").max(80),
  image: z
    .string()
    .trim()
    .max(500)
    .refine(
      (v) => v === "" || (v.startsWith("https://") && URL.canParse(v)),
      "Image URL must be a valid https link.",
    ),
  phone: z.string().trim().max(20, "That phone number looks too long."),
  address: z.string().trim().max(300, "Address is too long."),
});

type ProfileValues = z.infer<typeof profileSchema>;

/** Customer profile (Step 9): RHF + zod, PATCH /me, cache invalidate. */
export function ProfileForm() {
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
    defaultValues: { name: "", image: "", phone: "", address: "" },
  });

  useEffect(() => {
    if (me.data) {
      reset({
        name: me.data.name ?? "",
        image: me.data.image ?? "",
        phone: me.data.phone ?? "",
        address: me.data.address ?? "",
      });
    }
  }, [me.data, reset]);

  const update = useMutation({
    mutationFn: (values: ProfileValues) =>
      api.patch<MeProfile>("/me", {
        name: values.name.trim(),
        image: values.image.trim() === "" ? null : values.image.trim(),
        phone: values.phone.trim(),
        address: values.address.trim(),
      }),
    onSuccess: (updated) => {
      queryClient.setQueryData(["me"], updated);
      void queryClient.invalidateQueries({ queryKey: ["me"] });
      // Refresh the BetterAuth session so navbar/sidebar show the
      // new name and photo without a manual reload.
      void refetchSession();
      reset({
        name: updated.name ?? "",
        image: updated.image ?? "",
        phone: updated.phone ?? "",
        address: updated.address ?? "",
      });
      toast.success("Profile updated.");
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
      <EmptyState
        icon={ServerCrash}
        title="Profile unavailable"
        description="We could not load your profile. Please try again."
        action={
          <Button variant="outline" onClick={() => void me.refetch()}>
            Try again
          </Button>
        }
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
        Your profile
      </h2>
      <p className="mt-1 text-sm text-charcoal/65">
        Catering partners see your name and contact details on your bookings.
      </p>

      <div className="mt-7">
        <p className="mb-1.5 text-sm font-semibold text-charcoal">
          Profile photo
        </p>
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

      <div className="mt-7 grid gap-5 sm:grid-cols-2">
        <Input
          label="Full name"
          autoComplete="name"
          placeholder="e.g. Ayesha Rahman"
          error={errors.name?.message}
          {...register("name")}
        />
        <div>
          <label
            htmlFor="profile-email"
            className="mb-1.5 block text-sm font-semibold text-charcoal"
          >
            Email address
          </label>
          <input
            id="profile-email"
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
        <label
          htmlFor="profile-address"
          className="mb-1.5 block text-sm font-semibold text-charcoal"
        >
          Address
        </label>
        <textarea
          id="profile-address"
          rows={3}
          maxLength={300}
          placeholder="House, road, area, city…"
          aria-invalid={Boolean(errors.address)}
          className={cn(
            "w-full resize-y rounded-[12px] border bg-white px-4 py-3 text-sm leading-relaxed text-charcoal placeholder:text-charcoal/70 focus:outline-none focus:ring-2 focus:ring-gold",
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

      <div className="mt-7 flex flex-wrap items-center gap-3">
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
