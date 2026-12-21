"use client";

import { useEffect, useRef } from "react";
import { authClient } from "@/lib/auth-client";
import { clearApiTokenCache } from "@/lib/api";
import type { Role } from "@/types";

/**
 * Session hook for the navbar (Step 5) and guards.
 * While `isPending` is true, render a skeleton — never flash
 * Login/Register or redirect (no login flash on refresh).
 */
export function useCurrentUser() {
  const { data, isPending, error, refetch } = authClient.useSession();
  const user = data?.user ?? null;
  const role = (user?.role as Role | undefined) ?? null;
  const userId = user?.id ?? null;
  const previousUserId = useRef<string | null>(null);

  useEffect(() => {
    if (previousUserId.current !== userId) {
      clearApiTokenCache();
      previousUserId.current = userId;
    }
  }, [userId]);

  return {
    user,
    session: data?.session ?? null,
    role,
    isPending,
    isAuthenticated: Boolean(user),
    error,
    refetch,
    dashboardPath:
      role === "admin"
        ? "/dashboard/admin"
        : role === "manager"
          ? "/dashboard/manager"
          : "/dashboard/customer",
    profilePath:
      role === "admin"
        ? "/dashboard/admin/profile"
        : role === "manager"
          ? "/dashboard/manager/profile"
          : "/dashboard/customer/profile",
  };
}
