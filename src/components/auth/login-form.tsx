"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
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

const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(1, "Enter your password."),
});

type LoginValues = z.infer<typeof loginSchema>;

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = safeCallbackUrl(searchParams.get("callbackUrl"));

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({ resolver: zodResolver(loginSchema) });

  async function onSubmit(values: LoginValues) {
    const { error } = await authClient.signIn.email({
      email: values.email,
      password: values.password,
      callbackURL: callbackUrl,
    });
    if (error) {
      toast.error(error.message ?? "Login failed. Check your credentials.");
      return;
    }
    clearApiTokenCache();
    toast.success("Welcome back to CaterPro.");
    router.push(callbackUrl);
    router.refresh();
  }

  return (
    <AuthShell
      eyebrow="Welcome back"
      title="Login to CaterPro"
      description="Manage your bookings, packages and events in one place."
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <Input
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          error={errors.email?.message}
          {...register("email")}
        />
        <Input
          label="Password"
          type="password"
          autoComplete="current-password"
          placeholder="Your password"
          error={errors.password?.message}
          {...register("password")}
        />
        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? (
            <Loader2 className="animate-spin" aria-hidden />
          ) : null}
          Login
        </Button>
      </form>

      <AuthDivider />
      <GoogleButton callbackUrl={callbackUrl} />

      <p className="mt-6 text-center text-sm text-charcoal/70">
        New to CaterPro?{" "}
        <Link
          href={`/register?callbackUrl=${encodeURIComponent(callbackUrl)}`}
          className="font-semibold text-maroon underline decoration-gold decoration-2 underline-offset-4 hover:text-maroon-dark"
        >
          Create an account
        </Link>
      </p>
    </AuthShell>
  );
}
