"use client";

import { ArrowRight, Loader2 } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { cn } from "@/lib/utils";

/**
 * Booking entry (Step 7; the booking form itself is Step 8).
 * - session loading: disabled spinner, never flash a login redirect
 * - guest: /login?callbackUrl=/packages/[id]/book (returns after login)
 * - customer: straight to /packages/[id]/book
 * - manager/admin: toast only — they can never create a booking
 */
export function BookButton({
  packageId,
  className,
}: {
  packageId: string;
  className?: string;
}) {
  const { user, role, isPending } = useCurrentUser();
  const bookPath = `/packages/${packageId}/book`;

  if (isPending) {
    return (
      <Button size="lg" disabled className={cn("w-full", className)}>
        <Loader2 className="animate-spin" aria-hidden />
        Checking your account…
      </Button>
    );
  }

  if (!user) {
    return (
      <Button asChild size="lg" className={cn("w-full", className)}>
        <Link href={`/login?callbackUrl=${encodeURIComponent(bookPath)}`}>
          Book This Package
          <ArrowRight aria-hidden />
        </Link>
      </Button>
    );
  }

  if (role === "manager" || role === "admin") {
    return (
      <Button
        size="lg"
        className={cn("w-full", className)}
        onClick={() =>
          toast.error("Only customers can book packages.", {
            description:
              role === "manager"
                ? "You are signed in as a catering partner. Use a customer account to place a booking."
                : "You are signed in as an admin. Use a customer account to place a booking.",
          })
        }
      >
        Book This Package
        <ArrowRight aria-hidden />
      </Button>
    );
  }

  return (
    <Button asChild size="lg" className={cn("w-full", className)}>
      <Link href={bookPath}>
        Book This Package
        <ArrowRight aria-hidden />
      </Link>
    </Button>
  );
}
