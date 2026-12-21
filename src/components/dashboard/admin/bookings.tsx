"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Ban, CheckCircle2, Eye, Flag, Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { DataTable, type Column } from "@/components/shared/data-table";
import { Pagination } from "@/components/shared/pagination";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  BookingStatusBadge,
  PaymentStatusBadge,
} from "@/components/ui/status-badge";
import { useDebounce } from "@/hooks/use-debounce";
import { api } from "@/lib/api";
import { formatEventDate } from "@/lib/booking";
import { formatBDT } from "@/lib/utils";
import type {
  AdminBooking,
  AdminBookingsResult,
  AdminUsersResult,
} from "@/types";
import {
  AdminError,
  DetailRow,
  GroupedMenu,
  ModalShell,
  PersonCell,
  ReportedBadge,
  SearchInput,
  invalidateAdmin,
  labelClass,
  selectClass,
  textareaClass,
  toastAdminError,
} from "./shared";

type BookingAction = "flag" | "cancel" | "resolve";

const ACTION_COPY: Record<
  BookingAction,
  { title: string; confirm: string; success: string; hint: string }
> = {
  flag: {
    title: "Flag this booking",
    confirm: "Flag Booking",
    success: "Booking flagged for review.",
    hint: "The booking is marked as having a reported issue. The customer and manager are notified.",
  },
  cancel: {
    title: "Cancel this booking",
    confirm: "Cancel Booking",
    success: "Booking cancelled by admin.",
    hint: "Use this for fraudulent bookings. Completed or already-paid bookings cannot be cancelled here — refund a paid transaction first. The customer and manager are notified.",
  },
  resolve: {
    title: "Resolve reported issue",
    confirm: "Resolve Issue",
    success: "Reported issue resolved.",
    hint: "The open issue is marked resolved with your admin note. The customer and manager are notified.",
  },
};

function hasOpenIssue(booking: AdminBooking) {
  return booking.issue?.reported === true && booking.issue?.resolved !== true;
}

function BookingActionDialog({
  target,
  onClose,
}: {
  target: { booking: AdminBooking; action: BookingAction } | null;
  onClose: () => void;
}) {
  const queryClient = useQueryClient();
  const [adminNote, setAdminNote] = useState("");

  const act = useMutation({
    mutationFn: () =>
      api.patch<AdminBooking>(`/admin/bookings/${target?.booking._id}`, {
        action: target?.action,
        ...(adminNote.trim() ? { adminNote: adminNote.trim() } : {}),
      }),
    onSuccess: () => {
      invalidateAdmin(queryClient);
      toast.success(
        target ? ACTION_COPY[target.action].success : "Booking updated.",
      );
      setAdminNote("");
      onClose();
    },
    onError: (err) => toastAdminError("Could not update this booking.", err),
  });

  const copy = target ? ACTION_COPY[target.action] : null;

  return (
    <ModalShell
      open={Boolean(target)}
      onOpenChange={(open) => {
        if (!open) {
          setAdminNote("");
          onClose();
        }
      }}
      title={copy?.title ?? "Booking action"}
    >
      {target && copy ? (
        <div>
          <p className="text-sm font-semibold text-charcoal">
            {target.booking.packageSnapshot.name} ·{" "}
            {formatEventDate(target.booking.eventDate)}
          </p>
          <p className="mt-1 text-sm text-charcoal/65">
            {target.booking.customer?.name ?? "Customer"} ·{" "}
            {target.booking.manager?.businessName ??
              target.booking.manager?.name ??
              "Manager"}{" "}
            · {formatBDT(target.booking.totalAmount)}
          </p>
          <p className="mt-3 text-sm leading-relaxed text-charcoal/70">
            {copy.hint}
          </p>
          <div className="mt-5">
            <label htmlFor="admin-booking-note" className={labelClass}>
              Admin note (optional, shared with customer + manager)
            </label>
            <textarea
              id="admin-booking-note"
              rows={3}
              maxLength={500}
              value={adminNote}
              onChange={(e) => setAdminNote(e.target.value)}
              placeholder="What did you find, and what happens next?"
              className={textareaClass}
            />
          </div>
          <div className="mt-6 flex justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setAdminNote("");
                onClose();
              }}
            >
              Back
            </Button>
            <Button
              type="button"
              disabled={act.isPending}
              onClick={() => act.mutate()}
              className={
                target.action === "cancel"
                  ? "bg-red-800 text-white hover:bg-red-900"
                  : undefined
              }
            >
              {act.isPending ? (
                <Loader2 className="animate-spin" aria-hidden />
              ) : null}
              {copy.confirm}
            </Button>
          </div>
        </div>
      ) : null}
    </ModalShell>
  );
}

function BookingDetailsDialog({
  bookingId,
  onClose,
}: {
  bookingId: string | null;
  onClose: () => void;
}) {
  const detail = useQuery({
    queryKey: ["admin-booking", bookingId],
    queryFn: () => api.get<AdminBooking>(`/admin/bookings/${bookingId}`),
    enabled: Boolean(bookingId),
  });
  const booking = detail.data;

  return (
    <ModalShell
      open={Boolean(bookingId)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      title="Booking details"
    >
      {detail.isPending ? (
        <div aria-busy>
          <Skeleton className="h-8 w-2/3" />
          <Skeleton className="mt-4 h-40 w-full" />
          <Skeleton className="mt-4 h-24 w-full" />
        </div>
      ) : detail.isError || !booking ? (
        <AdminError
          title="Booking unavailable"
          onRetry={() => void detail.refetch()}
        />
      ) : (
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <BookingStatusBadge status={booking.status} />
            <PaymentStatusBadge
              status={booking.paymentStatus}
              bookingStatus={booking.status}
            />
            {hasOpenIssue(booking) ? <ReportedBadge /> : null}
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <p className="mb-1.5 text-xs font-bold uppercase tracking-wider text-charcoal/70">
                Customer
              </p>
              <PersonCell person={booking.customer} fallback="Customer" />
            </div>
            <div>
              <p className="mb-1.5 text-xs font-bold uppercase tracking-wider text-charcoal/70">
                Manager
              </p>
              <PersonCell
                person={booking.manager}
                fallback="Manager"
                sub={booking.manager?.businessName ?? booking.manager?.email}
              />
            </div>
          </div>
          <dl className="mt-4 divide-y divide-border/70">
            <DetailRow label="Package">
              <span className="font-semibold">
                {booking.packageSnapshot.name}
              </span>
            </DetailRow>
            <DetailRow label="Event type">{booking.eventType}</DetailRow>
            <DetailRow label="Event date">
              {formatEventDate(booking.eventDate)}
            </DetailRow>
            <DetailRow label="Location">{booking.location}</DetailRow>
            <DetailRow label="Guests">
              {booking.guestCount.toLocaleString("en-IN")}
            </DetailRow>
            <DetailRow label="Price per person">
              {formatBDT(booking.packageSnapshot.pricePerPerson)}
            </DetailRow>
            <DetailRow label="Total">
              <span className="font-bold text-maroon">
                {formatBDT(booking.totalAmount)}
              </span>
            </DetailRow>
            {booking.specialInstructions ? (
              <DetailRow label="Special instructions">
                {booking.specialInstructions}
              </DetailRow>
            ) : null}
          </dl>

          {booking.issue?.reported ? (
            <div className="mt-5 rounded-[12px] bg-red-50 p-4">
              <p className="text-sm font-bold text-red-800">
                {booking.issue.resolved
                  ? "Reported issue (resolved)"
                  : "Reported issue (open)"}
              </p>
              {booking.issue.reason ? (
                <p className="mt-1.5 text-sm text-charcoal/75">
                  {booking.issue.reason}
                </p>
              ) : null}
              {booking.issue.adminNote ? (
                <p className="mt-1.5 text-sm text-charcoal/75">
                  <span className="font-semibold">Admin note:</span>{" "}
                  {booking.issue.adminNote}
                </p>
              ) : null}
            </div>
          ) : null}

          <h3 className="mt-6 font-heading text-xl font-semibold text-charcoal">
            Menu (as booked)
          </h3>
          <div className="mt-3">
            <GroupedMenu items={booking.packageSnapshot.menuItems ?? []} />
          </div>
        </div>
      )}
    </ModalShell>
  );
}

/**
 * Admin bookings (Step 11): search customer name; filter manager,
 * event date, payment status, booking status, reported issues;
 * details; flag / cancel fraudulent / resolve with an admin note.
 */
export function AdminBookings() {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 350);
  const [managerId, setManagerId] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("");
  const [status, setStatus] = useState("");
  const [reported, setReported] = useState("");
  const [page, setPage] = useState(1);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [actionTarget, setActionTarget] = useState<{
    booking: AdminBooking;
    action: BookingAction;
  } | null>(null);

  const managers = useQuery({
    queryKey: ["admin-managers", "options"],
    queryFn: () =>
      api.get<AdminUsersResult>("/admin/managers?page=1&limit=24"),
  });

  const bookings = useQuery({
    queryKey: [
      "admin-bookings",
      debouncedSearch,
      managerId,
      eventDate,
      paymentStatus,
      status,
      reported,
      page,
    ],
    queryFn: () => {
      const params = new URLSearchParams({
        page: String(page),
        limit: "10",
      });
      if (debouncedSearch.trim()) params.set("q", debouncedSearch.trim());
      if (managerId) params.set("managerId", managerId);
      if (eventDate) params.set("eventDate", eventDate);
      if (paymentStatus) params.set("paymentStatus", paymentStatus);
      if (status) params.set("status", status);
      if (reported) params.set("reported", reported);
      return api.get<AdminBookingsResult>(
        `/admin/bookings?${params.toString()}`,
      );
    },
  });

  const columns: Column<AdminBooking>[] = [
    {
      key: "customer",
      header: "Customer",
      render: (b) => <PersonCell person={b.customer} fallback="Customer" />,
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
            {b.manager?.businessName ?? b.manager?.name ?? "Manager"}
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
          <PaymentStatusBadge
            status={b.paymentStatus}
            bookingStatus={b.status}
          />
          {hasOpenIssue(b) ? <ReportedBadge /> : null}
        </span>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      render: (b) => {
        const cancellable =
          !["completed", "rejected", "cancelled"].includes(b.status) &&
          b.paymentStatus !== "paid";
        return (
          <span className="flex flex-wrap justify-end gap-1.5">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setDetailId(b._id)}
              aria-label={`View booking ${b.packageSnapshot.name}`}
            >
              <Eye aria-hidden />
              Details
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setActionTarget({ booking: b, action: "flag" })}
            >
              <Flag aria-hidden />
              Flag
            </Button>
            {hasOpenIssue(b) ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() =>
                  setActionTarget({ booking: b, action: "resolve" })
                }
              >
                <CheckCircle2 aria-hidden />
                Resolve
              </Button>
            ) : null}
            {cancellable ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() =>
                  setActionTarget({ booking: b, action: "cancel" })
                }
                className="text-red-800 hover:bg-red-50"
              >
                <Ban aria-hidden />
                Cancel
              </Button>
            ) : null}
          </span>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <SearchInput
          value={search}
          onChange={(value) => {
            setSearch(value);
            setPage(1);
          }}
          placeholder="Search customer name or email…"
          label="Search bookings by customer"
        />
        <select
          value={managerId}
          onChange={(e) => {
            setManagerId(e.target.value);
            setPage(1);
          }}
          aria-label="Filter by manager"
          className={selectClass}
        >
          <option value="">All managers</option>
          {(managers.data?.items ?? []).map((manager) => (
            <option key={manager.id} value={manager.id}>
              {manager.businessName ?? manager.name}
            </option>
          ))}
        </select>
        <input
          type="date"
          value={eventDate}
          onChange={(e) => {
            setEventDate(e.target.value);
            setPage(1);
          }}
          aria-label="Filter by event date"
          className={selectClass}
        />
        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          aria-label="Filter by booking status"
          className={selectClass}
        >
          <option value="">All booking statuses</option>
          <option value="pending">Pending</option>
          <option value="confirmed">Confirmed</option>
          <option value="preparation">Preparation</option>
          <option value="in_progress">In Progress</option>
          <option value="completed">Completed</option>
          <option value="rejected">Rejected</option>
          <option value="cancelled">Cancelled</option>
        </select>
        <select
          value={paymentStatus}
          onChange={(e) => {
            setPaymentStatus(e.target.value);
            setPage(1);
          }}
          aria-label="Filter by payment status"
          className={selectClass}
        >
          <option value="">All payment statuses</option>
          <option value="unpaid">Unpaid</option>
          <option value="pending">Pending</option>
          <option value="paid">Paid</option>
          <option value="failed">Failed</option>
          <option value="refunded">Refunded</option>
        </select>
        <select
          value={reported}
          onChange={(e) => {
            setReported(e.target.value);
            setPage(1);
          }}
          aria-label="Filter by reported issues"
          className={selectClass}
        >
          <option value="">Issues: all</option>
          <option value="true">Open reported issues</option>
          <option value="false">No open issue</option>
        </select>
      </div>

      {bookings.isError ? (
        <AdminError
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
            emptyTitle="No bookings match your filters"
            emptyDescription="Try a different customer search or clear some filters."
          />
          <Pagination
            page={page}
            totalPages={bookings.data?.totalPages ?? 0}
            onPageChange={setPage}
          />
        </>
      )}

      <BookingDetailsDialog
        bookingId={detailId}
        onClose={() => setDetailId(null)}
      />
      <BookingActionDialog
        target={actionTarget}
        onClose={() => setActionTarget(null)}
      />
    </div>
  );
}
