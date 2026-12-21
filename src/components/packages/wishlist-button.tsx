"use client";

/**
 * Step 15 optional — heart toggle on package cards.
 * Guests are sent to login (and back); managers/admins never see it.
 * Saved ids are shared through one TanStack Query cache entry.
 */
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Heart } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { api } from "@/lib/api";
import { cn } from "@/lib/utils";
import type { WishlistResult } from "@/types";

export function WishlistButton({ packageId }: { packageId: string }) {
  const { user, role, isPending } = useCurrentUser();
  const router = useRouter();
  const queryClient = useQueryClient();
  const isCustomer = Boolean(user) && role === "customer";

  const wishlist = useQuery({
    queryKey: ["wishlist"],
    queryFn: () => api.get<WishlistResult>("/wishlist"),
    enabled: isCustomer,
  });
  const saved = wishlist.data?.packageIds.includes(packageId) ?? false;

  const toggle = useMutation({
    mutationFn: () =>
      saved
        ? api.delete(`/wishlist/${packageId}`)
        : api.post("/wishlist", { packageId }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["wishlist"] });
      toast.success(saved ? "Removed from wishlist." : "Saved to wishlist.");
    },
    onError: () => toast.error("Could not update your wishlist."),
  });

  if (isPending || (user && !isCustomer)) return null;

  return (
    <button
      type="button"
      disabled={toggle.isPending}
      aria-pressed={saved}
      aria-label={saved ? "Remove from wishlist" : "Save to wishlist"}
      onClick={(event) => {
        event.preventDefault();
        if (!user) {
          router.push(
            `/login?callbackUrl=${encodeURIComponent(`/packages/${packageId}`)}`,
          );
          return;
        }
        toggle.mutate();
      }}
      className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-maroon shadow-soft ring-1 ring-border/60 transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold motion-safe:active:scale-95"
    >
      <Heart
        aria-hidden
        className={cn("h-5 w-5", saved && "fill-maroon text-maroon")}
      />
    </button>
  );
}
