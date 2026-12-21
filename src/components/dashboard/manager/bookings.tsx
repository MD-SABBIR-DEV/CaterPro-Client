"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, Eye, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { DataTable, type Column } from "@/components/shared/data-table";
import { Pagination } from "@/components/shared/pagination";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { BookingStatusBadge } from "@/components/ui/status-badge";
import { api, ApiError } from "@/lib/api";
import { formatEventDate } from "@/lib/booking";
import { formatBDT } from "@/lib/utils";
import type { ManagerBooking, ManagerBookingsResult } from "@/types";
import {
  BookingDetailsDialog,
  CustomerCell,
  MANAGER_KEYS,
  ManagerError,
  SameDateWarning,
  selectClass,
} from "./shared";

const STATUS_FILTERS = [
  { value: "", label: "All statuses" },
  { value: "pending", label: "Pending requests" },
  { value: "confirmed", label: "Confirmed" },
  { value: "preparation", label: "Preparation" },
  { value: "in_progress", label: "In Progress" },
  { value: "completed", label: "Completed" },
  { value: "rejected", label: "Rejected" },
  { value: "cancelled", label: "Cancelled" },
];

interface DecisionTarget {
  booking: ManagerBooking;
  decision: "accept" | "reject";
}

/**
 * Manager booking requests (Step 10): accept/reject pending only,
 * same-date warning badge, details modal with snapshot menu/price.
 * Price/total are server-set and never editable here.
 */
export function ManagerBookings() {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [detailsId, setDetailsId] = useState<string | null>(null);
  const [target, setTarget] = useState<DecisionTarget | null>(null);

  const bookings = useQuery({
    queryKey: ["manager-bookings", status, page],
    queryFn: () => {
      const params = new URLSearchParams({
        page: String(page),
        limit: "10",
      });
      if (status) params.set("status", status);
      return api.get<ManagerBookingsResult>(
        `/manager/bookings?${params.toString()}`,
      );
    },
  });

  const decide = useMutation({
    mutationFn: ({ booking, decision }: DecisionTarget) =>
      api.patch<ManagerBooking>(
        `/manager/bookings/${booking._id}/decision`,
        { decision },
      ),
    onSuccess: (_data, { decision }) => {
      for (const key of MANAGER_KEYS) {
        void queryClient.invalidateQueries({ queryKey: [...key] });
      }
      void queryClient.invalidateQueries({ queryKey: ["manager-booking"] });
      setTarget(null);
      setDetailsId(null);
      toast.success(
        decision === "accept" ? "Booking confirmed." : "Booking rejected.",
        { description: "The customer has been notified." },
      );
    },
    onError: (err) => {
      toast.error("Could not update this booking.", {
        description:
          err instanceof ApiError
            ? err.message
            : "Something went wrong. Please try again.",
      });
      void queryClient.invalidateQueries({ queryKey: ["manager-bookings"] });
    },
  });

  const decisionButtons = (booking: ManagerBooking) =>
    booking.status === "pending" ? (
      <>
        <Button
          type="button"
          size="sm"
          onClick={() => setTarget({ booking, decision: "accept" })}
        >
          <Check aria-hidden />
          Accept
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setTarget({ booking, decision: "reject" })}
          className="border-red-300 text-red-800 hover:bg-red-50"
        >
          <X aria-hidden />
          Reject
        </Button>
      </>
    ) : null;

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
      render: (b) => (
        <span>
          {formatEventDate(b.eventDate)}
          <span className="block">
            <SameDateWarning count={b.sameDateConfirmedCount} />
          </span>
        </span>
      ),
    },
    {
      key: "guests",
      header: "Guests",
      sortable: true,
      sortValue: (b) => b.guestCount,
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
      render: (b) => <BookingStatusBadge status={b.status} />,
    },
    {
      key: "actions",
      header: "Actions",
      render: (b) => (
        <span className="flex flex-wrap justify-end gap-1.5">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setDetailsId(b._id)}
            aria-label={`View booking by ${b.customer?.name ?? "customer"}`}
          >
            <Eye aria-hidden />
            View
          </Button>
          {decisionButtons(b)}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          aria-label="Filter bookings by status"
          className={selectClass}
        >
          {STATUS_FILTERS.map((filter) => (
            <option key={filter.value} value={filter.value}>
              {filter.label}
            </option>
          ))}
        </select>
        <p className="text-sm text-charcoal/70">
          Accept or reject pending requests. A gold badge warns when you
          already have confirmed events on that date.
        </p>
      </div>

      {bookings.isError ? (
        <ManagerError
          title="Bookings unavailable"
          onRetry={() => void bookings.refetch()}
        />
      ) : (
        <>
          <DataTable
            columns={columns}
            rows={bookings.data?.items ?? []}
            rowKey={(b) => b._id}
            loading={bookings.isPending}
            emptyTitle="No bookings here"
            emptyDescription="Booking requests for your packages will appear here."
          />
          <Pagination
            page={page}
            totalPages={bookings.data?.totalPages ?? 0}
            onPageChange={setPage}
          />
        </>
      )}

      <BookingDetailsDialog
        bookingId={detailsId}
        onClose={() => setDetailsId(null)}
        actions={(booking) => decisionButtons(booking)}
      />

      <ConfirmDialog
        open={Boolean(target)}
        onOpenChange={(open) => {
          if (!open) setTarget(null);
        }}
        title={
          target?.decision === "accept"
            ? "Accept this booking?"
            : "Reject this booking?"
        }
        description={
          target
            ? `${target.booking.customer?.name ?? "The customer"} · ${target.booking.packageSnapshot.name} · ${formatEventDate(target.booking.eventDate)} · ${target.booking.guestCount.toLocaleString("en-IN")} guests · ${formatBDT(target.booking.totalAmount)}.${
                target.decision === "accept" &&
                target.booking.sameDateConfirmedCount > 0
                  ? ` Warning: you already have ${target.booking.sameDateConfirmedCount} confirmed event(s) on this date.`
                  : ""
              } The customer will be notified.`
            : ""
        }
        confirmLabel={target?.decision === "accept" ? "Accept Booking" : "Reject Booking"}
        destructive={target?.decision === "reject"}
        loading={decide.isPending}
        onConfirm={() => {
          if (target) decide.mutate(target);
        }}
      />
    </div>
  );
}
