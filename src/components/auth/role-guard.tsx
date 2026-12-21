"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import type { Role } from "@/types";

/**
 * Waits for the session to resolve before deciding — refreshing a
 * private page never flashes a login redirect. Wrong role goes to
 * /unauthorized; signed-out goes to /login with a callback back.
 */
export function RoleGuard({
  allowedRoles,
  children,
}: {
  allowedRoles: Role[];
  children: ReactNode;
}) {
  const { isPending, isAuthenticated, role } = useCurrentUser();
  const router = useRouter();
  const pathname = usePathname();

  const allowed =
    isAuthenticated && role !== null && allowedRoles.includes(role);

  useEffect(() => {
    if (isPending) return;
    if (!isAuthenticated) {
      router.replace(
        `/login?callbackUrl=${encodeURIComponent(pathname ?? "/dashboard")}`,
      );
    } else if (!allowed) {
      router.replace("/unauthorized");
    }
  }, [isPending, isAuthenticated, allowed, pathname, router]);

  if (isPending || !allowed) {
    return (
      <div className="mx-auto w-full max-w-7xl px-5 py-16 sm:px-8" aria-busy>
        <Skeleton className="h-10 w-64" />
        <Skeleton className="mt-6 h-40 w-full" />
        <Skeleton className="mt-4 h-40 w-full" />
      </div>
    );
  }

  return <>{children}</>;
}
