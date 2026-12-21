"use client";

/**
 * Step 15 optional — manager event calendar (month view).
 * Reads the existing /manager/events tabs (upcoming + ongoing);
 * no new endpoint. Days with events link into the events page.
 */
import { useQuery } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight, ServerCrash } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { BookingStatusBadge } from "@/components/ui/status-badge";
import { api } from "@/lib/api";
import { cn } from "@/lib/utils";
import type { ManagerBooking, ManagerBookingsResult } from "@/types";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function ManagerCalendar() {
  const [cursor, setCursor] = useState(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  });

  const events = useQuery({
    queryKey: ["manager-calendar-events"],
    queryFn: async () => {
      const [upcoming, ongoing] = await Promise.all([
        api.get<ManagerBookingsResult>(
          "/manager/events?tab=upcoming&page=1&limit=24",
        ),
        api.get<ManagerBookingsResult>(
          "/manager/events?tab=ongoing&page=1&limit=24",
        ),
      ]);
      const byId = new Map<string, ManagerBooking>();
      for (const item of [...upcoming.items, ...ongoing.items]) {
        byId.set(item._id, item);
      }
      return [...byId.values()];
    },
  });

  const byDate = useMemo(() => {
    const map = new Map<string, ManagerBooking[]>();
    for (const event of events.data ?? []) {
      const key = String(event.eventDate).slice(0, 10);
      map.set(key, [...(map.get(key) ?? []), event]);
    }
    return map;
  }, [events.data]);

  if (events.isError) {
    return (
      <EmptyState
        icon={ServerCrash}
        title="Calendar unavailable"
        description="We could not load your events. Please try again."
        action={
          <Button variant="outline" onClick={() => void events.refetch()}>
            Try again
          </Button>
        }
      />
    );
  }

  const firstDay = new Date(cursor.year, cursor.month, 1);
  const daysInMonth = new Date(cursor.year, cursor.month + 1, 0).getDate();
  const leadingBlanks = firstDay.getDay();
  const monthLabel = firstDay.toLocaleDateString("en-GB", {
    month: "long",
    year: "numeric",
  });
  const todayKey = new Date().toISOString().slice(0, 10);
  const move = (delta: number) =>
    setCursor((prev) => {
      const d = new Date(prev.year, prev.month + delta, 1);
      return { year: d.getFullYear(), month: d.getMonth() };
    });

  const cells: (number | null)[] = [
    ...Array.from({ length: leadingBlanks }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-heading text-3xl font-semibold tracking-tight text-charcoal">
            Event calendar
          </h2>
          <p className="mt-1 text-sm text-charcoal/65">
            Confirmed and in-progress events at a glance.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => move(-1)}
            aria-label="Previous month"
          >
            <ChevronLeft aria-hidden />
          </Button>
          <span className="min-w-36 text-center font-heading text-lg font-semibold text-charcoal">
            {monthLabel}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => move(1)}
            aria-label="Next month"
          >
            <ChevronRight aria-hidden />
          </Button>
        </div>
      </div>

      {events.isPending ? (
        <Skeleton className="mt-6 h-[480px] w-full" />
      ) : (
        <div className="mt-6 overflow-x-auto rounded-[12px] bg-white p-4 shadow-soft ring-1 ring-border/60">
          <div className="grid min-w-[640px] grid-cols-7 gap-2">
            {WEEKDAYS.map((day) => (
              <div
                key={day}
                className="pb-1 text-center text-xs font-bold uppercase tracking-wider text-charcoal/70"
              >
                {day}
              </div>
            ))}
            {cells.map((day, i) => {
              if (day === null) return <div key={`blank-${i}`} aria-hidden />;
              const key = `${cursor.year}-${String(cursor.month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
              const dayEvents = byDate.get(key) ?? [];
              return (
                <div
                  key={key}
                  className={cn(
                    "min-h-24 rounded-[8px] p-2 ring-1 ring-border/50",
                    key === todayKey ? "bg-gold/15 ring-gold/60" : "bg-cream/60",
                  )}
                >
                  <span
                    className={cn(
                      "text-xs font-bold",
                      key === todayKey ? "text-maroon" : "text-charcoal/70",
                    )}
                  >
                    {day}
                  </span>
                  <div className="mt-1.5 space-y-1.5">
                    {dayEvents.map((event) => (
                      <Link
                        key={event._id}
                        href="/dashboard/manager/events"
                        className="block rounded-[6px] bg-white px-2 py-1.5 ring-1 ring-border/60 transition-shadow hover:shadow-soft"
                      >
                        <span className="block truncate text-xs font-bold text-charcoal">
                          {event.packageSnapshot.name}
                        </span>
                        <span className="mt-0.5 block text-[11px] text-charcoal/70">
                          {event.guestCount} guests
                        </span>
                        <span className="mt-1 block">
                          <BookingStatusBadge status={event.status} />
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
