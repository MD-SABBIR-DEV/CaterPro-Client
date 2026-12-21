"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowRight, Eye } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { DataTable, type Column } from "@/components/shared/data-table";
import { Pagination } from "@/components/shared/pagination";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  BookingStatusBadge,
  PaymentStatusBadge,
} from "@/components/ui/status-badge";
import { api, ApiError } from "@/lib/api";
import { formatEventDate } from "@/lib/booking";
import { cn, formatBDT } from "@/lib/utils";
import type {
  BookingStatus,
  ManagerBooking,
  ManagerBookingsResult,
} from "@/types";
import {
  BookingDetailsDialog,
  CustomerCell,
  MANAGER_KEYS,
  ManagerError,
} from "./shared";

type EventTab = "upcoming" | "ongoing" | "completed";

const TABS: { value: EventTab; label: string; hint: string }[] = [
  {
    value: "upcoming",
    label: "Upcoming",
    hint: "Confirmed events from today onwards.",
  },
  {
    value: "ongoing",
    label: "Ongoing",
    hint: "In preparation or in progress (plus confirmed events whose date has passed).",
  },
  {
    value: "completed",
    label: "Completed",
    hint: "Finished events. Payment becomes due after completion.",
  },
];

// Forward-only workflow: each status offers exactly its next step.
const NEXT_STEP: Partial<
  Record<BookingStatus, { status: BookingStatus; label: string }>
> = {
  confirmed: { status: "preparation", label: "Start Preparation" },
  preparation: { status: "in_progress", label: "Start Event" },
  in_progress: { status: "completed", label: "Mark Completed" },
};

/** Manager events (Step 10): tabs + one-step progress buttons. */
export function ManagerEvents() {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<EventTab>("upcoming");
  const [page, setPage] = useState(1);
  const [detailsId, setDetailsId] = useState<string | null>(null);
  const [target, setTarget] = useState<ManagerBooking | null>(null);

  const events = useQuery({
    queryKey: ["manager-events", tab, page],
    queryFn: () =>
      api.get<ManagerBookingsResult>(
        `/manager/events?tab=${tab}&page=${page}&limit=10`,
      ),
  });

  const progress = useMutation({
    mutationFn: (booking: ManagerBooking) => {
      const next = NEXT_STEP[booking.status];
      if (!next) throw new Error("This event cannot be progressed.");
      return api.patch<ManagerBooking>(
        `/manager/events/${booking._id}/progress`,
        { status: next.status },
      );
    },
    onSuccess: (updated) => {
      for (const key of MANAGER_KEYS) {
        void queryClient.invalidateQueries({ queryKey: [...key] });
      }
      void queryClient.invalidateQueries({ queryKey: ["manager-booking"] });
      setTarget(null);
      toast.success(
        updated.status === "completed"
          ? "Event completed."
          : "Event progress updated.",
        {
          description:
            updated.status === "completed"
              ? "The customer has been notified and payment is now due."
              : undefined,
        },
      );
    },
    onError: (err) => {
      toast.error("Could not update this event.", {
        description:
          err instanceof ApiError
            ? err.message
            : "Something went wrong. Please try again.",
      });
      void queryClient.invalidateQueries({ queryKey: ["manager-events"] });
    },
  });

  const columns: Column<ManagerBooking>[] = [
    {
      key: "customer",
      header: "Customer",
      render: (b) => <CustomerCell customer={b.customer} />,
    },
    {
      key: "package",
      header: "Package",
      render: (b) => (
        <span>
          <span className="block font-semibold text-charcoal">
            {b.packageSnapshot.name}
          </span>
          <span className="block text-xs text-charcoal/55">
            {b.eventType} · {b.location}
          </span>
        </span>
      ),
    },
    {
      key: "date",
      header: "Event Date",
      sortable: true,
      sortValue: (b) => b.eventDate,
      render: (b) => formatEventDate(b.eventDate),
    },
    {
      key: "guests",
      header: "Guests",
      render: (b) => b.guestCount.toLocaleString("en-IN"),
    },
    {
      key: "total",
      header: "Total",
      sortable: true,
      sortValue: (b) => b.totalAmount,
      render: (b) => (
        <span className="font-semibold text-maroon">
          {formatBDT(b.totalAmount)}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (b) => (
        <span className="flex flex-wrap gap-1.5">
          <BookingStatusBadge status={b.status} />
          {b.status === "completed" ? (
            <PaymentStatusBadge
              status={b.paymentStatus}
              bookingStatus={b.status}
            />
          ) : null}
        </span>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      render: (b) => {
        const next = NEXT_STEP[b.status];
        return (
          <span className="flex flex-wrap justify-end gap-1.5">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setDetailsId(b._id)}
              aria-label={`View event for ${b.customer?.name ?? "customer"}`}
            >
              <Eye aria-hidden />
              View
            </Button>
            {next ? (
              <Button type="button" size="sm" onClick={() => setTarget(b)}>
                {next.label}
                <ArrowRight aria-hidden />
              </Button>
            ) : null}
          </span>
        );
      },
    },
  ];

  const activeTab = TABS.find((t) => t.value === tab);
  const targetNext = target ? NEXT_STEP[target.status] : undefined;

  return (
    <div className="space-y-6">
      <div>
        <div
          role="tablist"
          aria-label="Event tabs"
          className="flex flex-wrap gap-2"
        >
          {TABS.map((t) => (
            <button
              key={t.value}
              type="button"
              role="tab"
              aria-selected={tab === t.value}
              onClick={() => {
                setTab(t.value);
                setPage(1);
              }}
              className={cn(
                "h-11 rounded-[12px] px-5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold",
                tab === t.value
                  ? "bg-maroon text-cream shadow-soft"
                  : "bg-white text-charcoal/75 ring-1 ring-border/60 hover:text-maroon",
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
        <p className="mt-3 text-sm text-charcoal/70">{activeTab?.hint}</p>
      </div>

      {events.isError ? (
        <ManagerError
          title="Events unavailable"
          onRetry={() => void events.refetch()}
        />
      ) : (
        <>
          <DataTable
            columns={columns}
            rows={events.data?.items ?? []}
            rowKey={(b) => b._id}
            loading={events.isPending}
            emptyTitle={`No ${tab} events`}
            emptyDescription={
              tab === "upcoming"
                ? "Confirmed future events will appear here."
                : tab === "ongoing"
                  ? "Events in preparation or in progress will appear here."
                  : "Completed events will appear here."
            }
          />
          <Pagination
            page={page}
            totalPages={events.data?.totalPages ?? 0}
            onPageChange={setPage}
          />
        </>
      )}

      <BookingDetailsDialog
        bookingId={detailsId}
        onClose={() => setDetailsId(null)}
      />

      <ConfirmDialog
        open={Boolean(target && targetNext)}
        onOpenChange={(open) => {
          if (!open) setTarget(null);
        }}
        title={targetNext ? `${targetNext.label}?` : "Update event?"}
        description={
          target && targetNext
            ? `${target.customer?.name ?? "Customer"} · ${target.packageSnapshot.name} · ${formatEventDate(target.eventDate)}. The event moves one step forward and cannot go back.${
                targetNext.status === "completed"
                  ? " The customer will be notified and payment becomes due."
                  : ""
              }`
            : ""
        }
        confirmLabel={targetNext?.label ?? "Confirm"}
        loading={progress.isPending}
        onConfirm={() => {
          if (target) progress.mutate(target);
        }}
      />
    </div>
  );
}
