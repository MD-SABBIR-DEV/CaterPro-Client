"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ImagePlus, Loader2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { AuthDivider, AuthShell } from "@/components/auth/auth-shell";
import { GoogleButton } from "@/components/auth/google-button";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { clearApiTokenCache } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { safeCallbackUrl } from "@/lib/callback-url";

const registerSchema = z
  .object({
    name: z.string().trim().min(2, "Enter your full name.").max(80),
    email: z.string().trim().email("Enter a valid email address."),
    phone: z
      .string()
      .trim()
      .regex(/^[+0-9][0-9\s-]{6,19}$/, "Enter a valid phone number."),
    imageUrl: z
      .string()
      .trim()
      .url("Enter a valid image URL, or leave it empty.")
      .refine((v) => v.startsWith("https://"), "Image URL must use https.")
      .optional()
      .or(z.literal("")),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters.")
      .regex(/[A-Za-z]/, "Password must contain a letter.")
      .regex(/\d/, "Password must contain a number."),
    confirmPassword: z.string(),
  })
  .refine((v) => v.password === v.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

type RegisterValues = z.infer<typeof registerSchema>;

const MAX_BYTES = 2 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

/**
 * Profile photo upload happens AFTER sign-up: /api/upload requires a
 * session, which only exists once the account is created. A failed
 * upload never blocks the account — it only warns.
 */
async function uploadProfilePhoto(file: File): Promise<string | null> {
  const form = new FormData();
  form.append("image", file);
  const res = await fetch("/api/upload", { method: "POST", body: form });
  const payload = (await res.json().catch(() => null)) as {
    data?: { url?: string };
  } | null;
  return res.ok && payload?.data?.url ? payload.data.url : null;
}

export function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = safeCallbackUrl(searchParams.get("callbackUrl"));
  const fileRef = useRef<HTMLInputElement>(null);
  const [photo, setPhoto] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({ resolver: zodResolver(registerSchema) });

  function pickPhoto(file: File) {
    if (!ALLOWED_TYPES.includes(file.type)) {
      toast.error("Only JPG, PNG or WebP images are allowed.");
      return;
    }
    if (file.size > MAX_BYTES) {
      toast.error("Image must be 2MB or smaller.");
      return;
    }
    setPhoto(file);
    setPhotoPreview(URL.createObjectURL(file));
  }

  async function onSubmit(values: RegisterValues) {
    const { error } = await authClient.signUp.email({
      name: values.name,
      email: values.email,
      password: values.password,
      phone: values.phone,
      image: values.imageUrl ? values.imageUrl : undefined,
      callbackURL: callbackUrl,
    });
    if (error) {
      toast.error(error.message ?? "Registration failed. Please try again.");
      return;
    }
    clearApiTokenCache();

    if (photo) {
      const url = await uploadProfilePhoto(photo).catch(() => null);
      if (url) {
        await authClient.updateUser({ image: url });
      } else {
        toast.warning(
          "Account created, but the profile photo could not be uploaded. You can add it later from your profile.",
        );
      }
    }

    toast.success("Account created. Welcome to CaterPro.");
    router.push(callbackUrl);
    router.refresh();
  }

  return (
    <AuthShell
      eyebrow="Join CaterPro"
      title="Create your account"
      description="Book premium catering for weddings, corporate events and celebrations."
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <Input
          label="Full name"
          autoComplete="name"
          placeholder="Your name"
          error={errors.name?.message}
          {...register("name")}
        />
        <Input
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          error={errors.email?.message}
          {...register("email")}
        />
        <Input
          label="Phone"
          type="tel"
          autoComplete="tel"
          placeholder="01XXXXXXXXX"
          error={errors.phone?.message}
          {...register("phone")}
        />

        <div>
          <span className="mb-1.5 block text-sm font-semibold text-charcoal">
            Profile photo <span className="font-normal text-charcoal/70">(optional)</span>
          </span>
          <input
            ref={fileRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) pickPhoto(file);
              e.target.value = "";
            }}
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="flex w-full items-center gap-3 rounded-[12px] border border-dashed border-maroon/30 bg-cream/60 px-4 py-3 text-left text-sm text-maroon transition hover:border-gold hover:bg-white"
          >
            {photoPreview ? (
              <Image
                src={photoPreview}
                alt="Profile photo preview"
                width={40}
                height={40}
                unoptimized
                className="h-10 w-10 rounded-full object-cover"
              />
            ) : (
              <ImagePlus className="h-5 w-5 shrink-0" aria-hidden />
            )}
            <span>
              {photo ? photo.name : "Upload a photo (JPG/PNG/WebP, max 2MB)"}
            </span>
          </button>
        </div>

        <Input
          label="Or profile image URL (optional)"
          type="url"
          placeholder="https://…"
          error={errors.imageUrl?.message}
          {...register("imageUrl")}
        />
        <Input
          label="Password"
          type="password"
          autoComplete="new-password"
          placeholder="Min 8 characters, letter + number"
          error={errors.password?.message}
          {...register("password")}
        />
        <Input
          label="Confirm password"
          type="password"
          autoComplete="new-password"
          placeholder="Repeat your password"
          error={errors.confirmPassword?.message}
          {...register("confirmPassword")}
        />
        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? (
            <Loader2 className="animate-spin" aria-hidden />
          ) : null}
          Create account
        </Button>
      </form>

      <AuthDivider />
      <GoogleButton callbackUrl={callbackUrl} />

      <p className="mt-6 text-center text-sm text-charcoal/70">
        Already have an account?{" "}
        <Link
          href={`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`}
          className="font-semibold text-maroon underline decoration-gold decoration-2 underline-offset-4 hover:text-maroon-dark"
        >
          Login
        </Link>
      </p>
    </AuthShell>
  );
}
