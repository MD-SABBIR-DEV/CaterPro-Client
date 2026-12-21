"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertTriangle, Eye, ServerCrash, Wallet } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { PayButton } from "@/components/bookings/pay-button";
import { ReportIssueDialog } from "@/components/bookings/report-issue-dialog";
import { DataTable, type Column } from "@/components/shared/data-table";
import { Pagination } from "@/components/shared/pagination";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { EmptyState } from "@/components/ui/empty-state";
import {
  BookingStatusBadge,
  PaymentStatusBadge,
} from "@/components/ui/status-badge";
import { api, ApiError } from "@/lib/api";
import { REPORTABLE_STATUSES, formatDateTime, formatEventDate } from "@/lib/booking";
import { cn, formatBDT } from "@/lib/utils";
import type {
  Booking,
  BookingStatus,
  MyBookingsResult,
  PaymentsResult,
  Transaction,
} from "@/types";

const STATUS_FILTERS: { value: string; label: string }[] = [
  { value: "", label: "All statuses" },
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "preparation", label: "Preparation" },
  { value: "in_progress", label: "In Progress" },
  { value: "completed", label: "Completed" },
  { value: "rejected", label: "Rejected" },
  { value: "cancelled", label: "Cancelled" },
];

const selectClass =
  "h-11 rounded-[12px] border border-border bg-white px-4 text-sm font-medium text-charcoal focus:outline-none focus:ring-2 focus:ring-gold";

/**
 * My bookings + payment history (Step 9). Cancel is pending-only with
 * a ConfirmDialog, Report is for confirmed+ bookings, and the Pay
 * button appears only when completed + unpaid (gateway = Step 12).
 */
export function MyBookings() {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<"bookings" | "payments">("bookings");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [paymentsPage, setPaymentsPage] = useState(1);
  const [cancelTarget, setCancelTarget] = useState<Booking | null>(null);
  const [reportTarget, setReportTarget] = useState<Booking | null>(null);

  const bookings = useQuery({
    queryKey: ["bookings", "my", status, page],
    queryFn: () => {
      const params = new URLSearchParams({
        page: String(page),
        limit: "10",
      });
      if (status) params.set("status", status);
      return api.get<MyBookingsResult>(`/bookings/my?${params.toString()}`);
    },
  });

  const payments = useQuery({
    queryKey: ["payments", "my", paymentsPage],
    queryFn: () =>
      api.get<PaymentsResult>(
        `/payments/my?page=${paymentsPage}&limit=10`,
      ),
    enabled: tab === "payments",
  });

  const cancel = useMutation({
    mutationFn: (booking: Booking) =>
      api.patch<Booking>(`/bookings/${booking._id}/cancel`),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["bookings"] });
      void queryClient.invalidateQueries({ queryKey: ["customer-stats"] });
      void queryClient.invalidateQueries({ queryKey: ["notifications"] });
      setCancelTarget(null);
      toast.success("Booking cancelled.", {
        description: "The catering partner has been notified.",
      });
    },
    onError: (err) => {
      toast.error("Could not cancel this booking.", {
        description:
          err instanceof ApiError
            ? err.message
            : "Something went wrong. Please try again.",
      });
    },
  });

  const bookingColumns: Column<Booking>[] = [
    {
      key: "package",
      header: "Package",
      sortable: true,
      sortValue: (b) => b.packageSnapshot.name,
      render: (b) => (
        <span>
          <span className="block font-semibold text-charcoal">
            {b.packageSnapshot.name}
          </span>
          <span className="block text-xs text-charcoal/55">{b.eventType}</span>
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
      sortable: true,
      sortValue: (b) => b.guestCount,
      render: (b) => b.guestCount.toLocaleString("en-IN"),
    },
    {
      key: "amount",
      header: "Amount",
      sortable: true,
      sortValue: (b) => b.totalAmount,
      render: (b) => (
        <span className="font-semibold text-maroon">
          {formatBDT(b.totalAmount)}
        </span>
      ),
    },
    {
      key: "payment",
      header: "Payment",
      render: (b) => (
        <PaymentStatusBadge
          status={b.paymentStatus}
          bookingStatus={b.status}
        />
      ),
    },
    {
      key: "status",
      header: "Booking Status",
      render: (b) => <BookingStatusBadge status={b.status} />,
    },
    {
      key: "actions",
      header: "Actions",
      render: (b) => {
        const canReport =
          REPORTABLE_STATUSES.includes(b.status as BookingStatus) &&
          !(b.issue.reported && !b.issue.resolved);
        return (
          <span className="flex flex-wrap items-center gap-1.5 md:justify-start">
            <Button asChild variant="ghost" size="sm">
              <Link
                href={`/dashboard/customer/bookings/${b._id}`}
                aria-label={`View booking for ${b.packageSnapshot.name}`}
              >
                <Eye aria-hidden />
                View
              </Link>
            </Button>
            <PayButton booking={b} />
            {b.status === "pending" ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="border-red-300 text-red-800 hover:bg-red-50"
                onClick={() => setCancelTarget(b)}
              >
                Cancel
              </Button>
            ) : null}
            {canReport ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setReportTarget(b)}
              >
                <AlertTriangle aria-hidden />
                Report
              </Button>
            ) : b.issue.reported && !b.issue.resolved ? (
              <span className="text-xs font-semibold text-gold-dark">
                Issue reported
              </span>
            ) : null}
          </span>
        );
      },
    },
  ];

  const paymentColumns: Column<Transaction>[] = [
    {
      key: "tranId",
      header: "Transaction",
      render: (t) => (
        <span className="font-mono text-xs font-semibold text-charcoal">
          {t.tranId}
        </span>
      ),
    },
    {
      key: "package",
      header: "Package",
      render: (t) => t.packageName ?? "—",
    },
    {
      key: "date",
      header: "Date",
      sortable: true,
      sortValue: (t) => t.createdAt,
      render: (t) => formatDateTime(t.createdAt),
    },
    {
      key: "amount",
      header: "Amount",
      sortable: true,
      sortValue: (t) => t.amount,
      render: (t) => (
        <span className="font-semibold text-maroon">{formatBDT(t.amount)}</span>
      ),
    },
    {
      key: "method",
      header: "Method",
      render: (t) => t.method ?? "—",
    },
    {
      key: "status",
      header: "Status",
      render: (t) => (
        <PaymentStatusBadge
          status={
            t.status === "paid"
              ? "paid"
              : t.status === "failed"
                ? "failed"
                : t.status === "refunded"
                  ? "refunded"
                  : "pending"
          }
        />
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div
        role="tablist"
        aria-label="Bookings and payments"
        className="inline-flex rounded-[12px] bg-white p-1.5 shadow-soft ring-1 ring-border/60"
      >
        {(
          [
            { value: "bookings", label: "My Bookings" },
            { value: "payments", label: "Payment History" },
          ] as const
        ).map((item) => (
          <button
            key={item.value}
            type="button"
            role="tab"
            aria-selected={tab === item.value}
            onClick={() => setTab(item.value)}
            className={cn(
              "rounded-[8px] px-4 py-2.5 text-sm font-semibold transition-colors",
              tab === item.value
                ? "bg-maroon text-cream shadow-soft"
                : "text-charcoal/70 hover:text-maroon",
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === "bookings" ? (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <label>
              <span className="sr-only">Filter by booking status</span>
              <select
                value={status}
                onChange={(e) => {
                  setStatus(e.target.value);
                  setPage(1);
                }}
                className={selectClass}
              >
                {STATUS_FILTERS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
            <Button asChild variant="gold" size="sm">
              <Link href="/dashboard/customer/packages">Book a package</Link>
            </Button>
          </div>

          {bookings.isError ? (
            <EmptyState
              icon={ServerCrash}
              title="Bookings unavailable"
              description="We could not load your bookings. Please try again."
              action={
                <Button
                  variant="outline"
                  onClick={() => void bookings.refetch()}
                >
                  Try again
                </Button>
              }
            />
          ) : (
            <>
              <DataTable
                columns={bookingColumns}
                rows={bookings.data?.items ?? []}
                rowKey={(b) => b._id}
                loading={bookings.isPending}
                emptyTitle={
                  status ? "No bookings with this status" : "No bookings yet"
                }
                emptyDescription={
                  status
                    ? "Try another status filter to see the rest of your bookings."
                    : "Explore catering packages and book your first event — it will appear here."
                }
              />
              <Pagination
                page={page}
                totalPages={bookings.data?.totalPages ?? 1}
                onPageChange={setPage}
              />
            </>
          )}
        </div>
      ) : (
        <div className="space-y-5">
          {payments.isError ? (
            <EmptyState
              icon={ServerCrash}
              title="Payment history unavailable"
              description="We could not load your payments. Please try again."
              action={
                <Button
                  variant="outline"
                  onClick={() => void payments.refetch()}
                >
                  Try again
                </Button>
              }
            />
          ) : (
            <>
              <DataTable
                columns={paymentColumns}
                rows={payments.data?.items ?? []}
                rowKey={(t) => t._id}
                loading={payments.isPending}
                emptyTitle="No payments yet"
                emptyDescription="Payment opens after your event is completed. Your payment receipts will appear here once you pay."
              />
              {!payments.isPending &&
              (payments.data?.items.length ?? 0) === 0 ? (
                <p className="flex items-center justify-center gap-2 text-center text-sm text-charcoal/70">
                  <Wallet className="h-4 w-4 text-maroon" aria-hidden />
                  Nothing is due until a booking is completed.
                </p>
              ) : null}
              <Pagination
                page={paymentsPage}
                totalPages={payments.data?.totalPages ?? 1}
                onPageChange={setPaymentsPage}
              />
            </>
          )}
        </div>
      )}

      <ConfirmDialog
        open={cancelTarget !== null}
        onOpenChange={(open) => {
          if (!open) setCancelTarget(null);
        }}
        title="Cancel this booking?"
        description={
          cancelTarget
            ? `Your pending booking for ${cancelTarget.packageSnapshot.name} on ${formatEventDate(cancelTarget.eventDate)} will be cancelled and the catering partner notified. This cannot be undone.`
            : ""
        }
        confirmLabel="Yes, Cancel Booking"
        cancelLabel="Keep Booking"
        destructive
        loading={cancel.isPending}
        onConfirm={() => {
          if (cancelTarget) cancel.mutate(cancelTarget);
        }}
      />
      {reportTarget ? (
        <ReportIssueDialog
          booking={reportTarget}
          open={reportTarget !== null}
          onOpenChange={(open) => {
            if (!open) setReportTarget(null);
          }}
        />
      ) : null}
    </div>
  );
}
