"use client";

/** Step 15 optional — customer wishlist page. */
import { useQuery } from "@tanstack/react-query";
import { Heart, ServerCrash } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { PackageCard } from "@/components/ui/package-card";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api";
import type { WishlistResult } from "@/types";

export function CustomerWishlist() {
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ["wishlist"],
    queryFn: () => api.get<WishlistResult>("/wishlist"),
  });

  if (isError) {
    return (
      <EmptyState
        icon={ServerCrash}
        title="Wishlist unavailable"
        description="We could not load your saved packages. Please try again."
        action={
          <Button variant="outline" onClick={() => void refetch()}>
            Try again
          </Button>
        }
      />
    );
  }

  const items = data?.items ?? [];
  return (
    <div>
      <h2 className="font-heading text-3xl font-semibold tracking-tight text-charcoal">
        My wishlist
      </h2>
      <p className="mt-2 text-sm text-charcoal/65">
        Packages you saved with the heart button, ready when you are.
      </p>
      {isPending ? (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 xl:grid-cols-3" aria-busy>
          <Skeleton className="h-80 w-full" />
          <Skeleton className="h-80 w-full" />
          <Skeleton className="h-80 w-full" />
        </div>
      ) : items.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            icon={Heart}
            title="Nothing saved yet"
            description="Tap the heart on any package card and it will wait for you here."
            action={
              <Button asChild variant="gold">
                <Link href="/dashboard/customer/packages">Explore packages</Link>
              </Button>
            }
          />
        </div>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((item) => (
            <PackageCard key={item.packageId} pkg={item.package} />
          ))}
        </div>
      )}
    </div>
  );
}
