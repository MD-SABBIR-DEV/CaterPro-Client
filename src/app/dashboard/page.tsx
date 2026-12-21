"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { useCurrentUser } from "@/hooks/useCurrentUser";

/** /dashboard sends each role to its own dashboard home. */
export default function DashboardIndexPage() {
  const router = useRouter();
  const { isPending, isAuthenticated, dashboardPath } = useCurrentUser();

  useEffect(() => {
    if (!isPending && isAuthenticated) router.replace(dashboardPath);
  }, [isPending, isAuthenticated, dashboardPath, router]);

  return (
    <div aria-busy>
      <Skeleton className="h-40 w-full" />
    </div>
  );
}
