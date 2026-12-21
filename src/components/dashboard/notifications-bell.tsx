"use client";

import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Bell, CheckCheck } from "lucide-react";
import { useEffect, useRef } from "react";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";
import { api, ApiError } from "@/lib/api";
import { formatDateTime } from "@/lib/booking";
import { cn } from "@/lib/utils";
import type { NotificationsResult } from "@/types";

/**
 * Notifications bell (Step 9 + Step 15 toasts): unread badge +
 * dropdown list. Polls every 45s only while the tab is visible.
 * New unread notifications arriving on a poll raise a toast; the
 * first load only seeds the seen set so old unread items do not
 * toast on every page open.
 */
export function NotificationsBell() {
  const queryClient = useQueryClient();

  const { data, isPending, isError } = useQuery({
    queryKey: ["notifications"],
    queryFn: () =>
      api.get<NotificationsResult>("/notifications?page=1&limit=10"),
    refetchInterval: () =>
      typeof document !== "undefined" &&
      document.visibilityState === "visible"
        ? 45_000
        : false,
    refetchIntervalInBackground: false,
  });

  const markRead = useMutation({
    mutationFn: (body: { all: true } | { ids: string[] }) =>
      api.patch<{ updated: number; unreadCount: number }>(
        "/notifications/read",
        body,
      ),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
    onError: (err) => {
      toast.error("Could not update notifications.", {
        description:
          err instanceof ApiError
            ? err.message
            : "Something went wrong. Please try again.",
      });
    },
  });

  const seenIds = useRef<Set<string> | null>(null);
  useEffect(() => {
    if (!data) return;
    const unreadItems = data.items.filter((item) => !item.read);
    if (seenIds.current === null) {
      seenIds.current = new Set(data.items.map((item) => item._id));
      return;
    }
    const fresh = unreadItems.filter(
      (item) => !seenIds.current?.has(item._id),
    );
    for (const item of data.items) seenIds.current.add(item._id);
    for (const item of fresh.slice(0, 3)) {
      toast.info("New notification", { description: item.message });
    }
  }, [data]);

  const unread = data?.unreadCount ?? 0;
  const items = data?.items ?? [];

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger
        aria-label={
          unread > 0 ? `Notifications, ${unread} unread` : "Notifications"
        }
        className="relative flex h-11 w-11 items-center justify-center rounded-[12px] bg-white text-maroon shadow-soft ring-1 ring-border/60 transition-colors hover:bg-cream focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
      >
        <Bell className="h-5 w-5" aria-hidden />
        {unread > 0 ? (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-maroon px-1 text-[11px] font-bold text-cream">
            {unread > 99 ? "99+" : unread}
          </span>
        ) : null}
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          sideOffset={10}
          className="z-[60] w-[calc(100vw-2rem)] max-w-sm rounded-[12px] border border-border bg-white p-2 shadow-lift"
        >
          <div className="flex items-center justify-between px-3 pb-2 pt-2">
            <p className="font-heading text-lg font-semibold text-charcoal">
              Notifications
            </p>
            {unread > 0 ? (
              <button
                type="button"
                disabled={markRead.isPending}
                onClick={() => markRead.mutate({ all: true })}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-maroon transition-colors hover:text-maroon-dark disabled:opacity-50"
              >
                <CheckCheck className="h-4 w-4" aria-hidden />
                Mark all read
              </button>
            ) : null}
          </div>

          <div className="max-h-96 overflow-y-auto">
            {isPending ? (
              <div className="space-y-2 px-3 py-2" aria-busy>
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
              </div>
            ) : isError ? (
              <p className="px-3 py-6 text-center text-sm text-charcoal/65">
                Notifications could not be loaded. Please try again shortly.
              </p>
            ) : items.length === 0 ? (
              <p className="px-3 py-6 text-center text-sm text-charcoal/65">
                No notifications yet. Booking updates will appear here.
              </p>
            ) : (
              items.map((item) => (
                <DropdownMenu.Item
                  key={item._id}
                  onSelect={(event) => {
                    event.preventDefault();
                    if (!item.read) markRead.mutate({ ids: [item._id] });
                  }}
                  className={cn(
                    "flex cursor-pointer items-start gap-2.5 rounded-[8px] px-3 py-2.5 outline-none transition-colors data-[highlighted]:bg-cream",
                    !item.read && "bg-gold/10",
                  )}
                >
                  <span
                    aria-hidden
                    className={cn(
                      "mt-1.5 h-2 w-2 shrink-0 rounded-full",
                      item.read ? "bg-border" : "bg-gold",
                    )}
                  />
                  <span className="min-w-0">
                    <span
                      className={cn(
                        "block text-sm leading-snug text-charcoal",
                        !item.read && "font-semibold",
                      )}
                    >
                      {item.message}
                    </span>
                    <span className="mt-0.5 block text-xs text-charcoal/55">
                      {formatDateTime(item.createdAt)}
                    </span>
                  </span>
                </DropdownMenu.Item>
              ))
            )}
          </div>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
