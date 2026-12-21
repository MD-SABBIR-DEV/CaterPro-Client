"use client";

import {
  AlertTriangle,
  CalendarDays,
  Check,
  MapPin,
  ServerCrash,
  Users,
  X,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { PayButton } from "@/components/bookings/pay-button";
import { ReportIssueDialog } from "@/components/bookings/report-issue-dialog";
import { ReviewForm } from "@/components/reviews/review-form";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import {
  BookingStatusBadge,
  PaymentStatusBadge,
} from "@/components/ui/status-badge";
import { api, ApiError } from "@/lib/api";
import {
  BOOKING_WORKFLOW,
  REPORTABLE_STATUSES,
  formatDateTime,
  formatEventDate,
} from "@/lib/booking";
import { cn, formatBDT } from "@/lib/utils";
import type { Booking, FoodCategory } from "@/types";

const COURSE_ORDER: FoodCategory[] = [
  "Appetizer",
  "Main Course",
  "Dessert",
  "Beverage",
  "Side",
];

function TimelineStepper({ booking }: { booking: Booking }) {
  const terminal =
    booking.status === "rejected" || booking.status === "cancelled";
  const reachedAt = new Map(booking.timeline.map((t) => [t.status, t.at]));
  const currentIndex = BOOKING_WORKFLOW.findIndex(
    (step) => step.status === booking.status,
  );

  return (
    <div>
      <ol className="flex flex-col gap-4 sm:flex-row sm:gap-0">
        {BOOKING_WORKFLOW.map((step, index) => {
          const reached = reachedAt.has(step.status) || index <= currentIndex;
          const isCurrent = step.status === booking.status;
          const isDone =
            reached && (!isCurrent || booking.status === "completed");
          return (
            <li
              key={step.status}
              className="relative flex flex-1 items-start gap-3 sm:flex-col sm:items-center sm:text-center"
              aria-current={isCurrent ? "step" : undefined}
            >
              {index < BOOKING_WORKFLOW.length - 1 ? (
                <span
                  aria-hidden
                  className={cn(
                    "absolute left-4 top-9 h-[calc(100%-1.5rem)] w-0.5 sm:left-[calc(50%+1.25rem)] sm:top-4 sm:h-0.5 sm:w-[calc(100%-2.5rem)]",
                    index < currentIndex ? "bg-sage" : "bg-border",
                  )}
                />
              ) : null}
              <span
                className={cn(
                  "relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ring-2 ring-cream",
                  isDone
                    ? "bg-sage text-white"
                    : isCurrent
                      ? "bg-maroon text-cream"
                      : "bg-white text-charcoal/60 ring-1 ring-border",
                )}
              >
                {isDone ? (
                  <Check className="h-4 w-4" aria-hidden />
                ) : (
                  <span className="text-xs font-bold">{index + 1}</span>
                )}
              </span>
              <span className="min-w-0">
                <span
                  className={cn(
                    "block text-sm font-semibold",
                    reached ? "text-charcoal" : "text-charcoal/45",
                  )}
                >
                  {step.label}
                </span>
                {reachedAt.get(step.status) ? (
                  <span className="block text-xs text-charcoal/55">
                    {formatDateTime(reachedAt.get(step.status) as string)}
                  </span>
                ) : null}
              </span>
            </li>
          );
        })}
      </ol>
      {terminal ? (
        <p className="mt-5 flex items-start gap-2 rounded-[12px] bg-red-50 px-4 py-3 text-sm text-red-800 ring-1 ring-red-200">
          <X className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          This booking was {booking.status}
          {reachedAt.get(booking.status)
            ? ` on ${formatDateTime(reachedAt.get(booking.status) as string)}`
            : ""}
          . No payment is due.
        </p>
      ) : null}
    </div>
  );
}

/**
 * Reusable booking-details view (Step 8). Layout-agnostic: Step 9
 * wraps it in the customer dashboard shell. Fetches the owner's
 * booking from GET /api/bookings/:id; cancel (pending only) and
 * report-issue actions call the Step 8 endpoints.
 */
export function BookingDetails({ bookingId }: { bookingId: string }) {
  const queryClient = useQueryClient();
  const [cancelOpen, setCancelOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);

  const {
    data: booking,
    isPending,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["booking", bookingId],
    queryFn: () => api.get<Booking>(`/bookings/${bookingId}`),
  });

  const cancel = useMutation({
    mutationFn: () => api.patch<Booking>(`/bookings/${bookingId}/cancel`),
    onSuccess: (updated) => {
      queryClient.setQueryData(["booking", bookingId], updated);
      void queryClient.invalidateQueries({ queryKey: ["bookings"] });
      void queryClient.invalidateQueries({ queryKey: ["customer-stats"] });
      void queryClient.invalidateQueries({ queryKey: ["notifications"] });
      setCancelOpen(false);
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

  if (isError) {
    return (
      <EmptyState
        icon={ServerCrash}
        title="Booking unavailable"
        description={
          error instanceof ApiError && error.status === 404
            ? "We could not find this booking in your account."
            : "We could not load this booking. Please try again."
        }
        action={
          <div className="flex flex-wrap justify-center gap-3">
            <Button variant="outline" onClick={() => void refetch()}>
              Try again
            </Button>
            <Button asChild>
              <Link href="/dashboard/customer/bookings">My bookings</Link>
            </Button>
          </div>
        }
      />
    );
  }

  if (isPending || !booking) {
    return (
      <div aria-busy>
        <Skeleton className="h-10 w-72" />
        <Skeleton className="mt-6 h-64 w-full" />
        <Skeleton className="mt-4 h-40 w-full" />
      </div>
    );
  }

  const snapshot = booking.packageSnapshot;
  const menuItems = snapshot.menuItems ?? [];
  const awaitingPayment =
    booking.status === "completed" && booking.paymentStatus !== "paid";
  const canReport =
    REPORTABLE_STATUSES.includes(booking.status) &&
    !(booking.issue.reported && !booking.issue.resolved);

  return (
    <div className="space-y-6">
      <div className="overflow-hidden rounded-[12px] bg-white shadow-soft ring-1 ring-border/60">
        <div className="grid sm:grid-cols-[280px_1fr]">
          {snapshot.image ? (
            <div className="relative aspect-[4/3] sm:aspect-auto sm:min-h-56">
              <Image
                src={snapshot.image}
                alt={snapshot.name}
                fill
                sizes="(max-width: 640px) 100vw, 280px"
                className="object-cover"
              />
            </div>
          ) : null}
          <div className="p-6 sm:p-8">
            <p className="eyebrow">{booking.eventType}</p>
            <h2 className="mt-1 font-heading text-3xl font-semibold text-charcoal">
              {snapshot.name}
            </h2>
            <div className="mt-3 flex flex-wrap gap-2">
              <BookingStatusBadge status={booking.status} />
              <PaymentStatusBadge
                status={booking.paymentStatus}
                bookingStatus={booking.status}
              />
            </div>
            <dl className="mt-5 grid gap-3 text-sm sm:grid-cols-2">
              <div className="flex items-start gap-2">
                <CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-maroon" aria-hidden />
                <span>
                  <dt className="font-semibold text-charcoal">Event date</dt>
                  <dd className="text-charcoal/70">
                    {formatEventDate(booking.eventDate)}
                  </dd>
                </span>
              </div>
              <div className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-maroon" aria-hidden />
                <span>
                  <dt className="font-semibold text-charcoal">Location</dt>
                  <dd className="text-charcoal/70">{booking.location}</dd>
                </span>
              </div>
              <div className="flex items-start gap-2">
                <Users className="mt-0.5 h-4 w-4 shrink-0 text-maroon" aria-hidden />
                <span>
                  <dt className="font-semibold text-charcoal">Guests</dt>
                  <dd className="text-charcoal/70">
                    {booking.guestCount.toLocaleString("en-IN")} guests
                  </dd>
                </span>
              </div>
              <div>
                <dt className="font-semibold text-charcoal">Booked on</dt>
                <dd className="text-charcoal/70">
                  {booking.createdAt
                    ? formatDateTime(booking.createdAt)
                    : "—"}
                </dd>
              </div>
            </dl>
            {booking.specialInstructions ? (
              <div className="mt-5 rounded-[12px] bg-cream px-4 py-3 text-sm">
                <p className="font-semibold text-charcoal">
                  Special instructions
                </p>
                <p className="mt-1 leading-relaxed text-charcoal/75">
                  {booking.specialInstructions}
                </p>
              </div>
            ) : null}
          </div>
        </div>
      </div>

      <section className="rounded-[12px] bg-white p-6 shadow-soft ring-1 ring-border/60 sm:p-8">
        <h3 className="font-heading text-xl font-semibold text-charcoal">
          Booking progress
        </h3>
        <div className="mt-6">
          <TimelineStepper booking={booking} />
        </div>
        {booking.status === "pending" ? (
          <p className="mt-5 text-sm text-charcoal/65">
            Waiting for the catering partner to confirm. You can cancel
            free of charge while the booking is pending.
          </p>
        ) : null}
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-[12px] bg-white p-6 shadow-soft ring-1 ring-border/60 sm:p-8">
          <h3 className="font-heading text-xl font-semibold text-charcoal">
            Menu included
          </h3>
          {menuItems.length === 0 ? (
            <p className="mt-3 text-sm text-charcoal/65">
              Menu details were not recorded for this booking.
            </p>
          ) : (
            <div className="mt-4 space-y-4">
              {COURSE_ORDER.filter((course) =>
                menuItems.some((item) => item.foodCategory === course),
              ).map((course) => (
                <div key={course}>
                  <p className="eyebrow">{course}</p>
                  <ul className="mt-1.5 space-y-1 text-sm text-charcoal/80">
                    {menuItems
                      .filter((item) => item.foodCategory === course)
                      .map((item) => (
                        <li key={item._id ?? item.name}>
                          <span className="font-semibold text-charcoal">
                            {item.name}
                          </span>
                          {item.description ? (
                            <span className="text-charcoal/70">
                              {" "}
                              — {item.description}
                            </span>
                          ) : null}
                        </li>
                      ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="h-fit rounded-[12px] bg-white p-6 shadow-soft ring-1 ring-border/60 sm:p-8">
          <h3 className="font-heading text-xl font-semibold text-charcoal">
            Price summary
          </h3>
          <dl className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-charcoal/65">Price per person</dt>
              <dd className="font-semibold text-charcoal">
                {formatBDT(snapshot.pricePerPerson)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-charcoal/65">Guests</dt>
              <dd className="font-semibold text-charcoal">
                × {booking.guestCount.toLocaleString("en-IN")}
              </dd>
            </div>
            <div className="flex items-end justify-between border-t border-border/80 pt-3">
              <dt className="font-semibold text-charcoal">Total amount</dt>
              <dd className="font-heading text-2xl font-semibold text-maroon">
                {formatBDT(booking.totalAmount)}
              </dd>
            </div>
          </dl>
          <p className="mt-3 text-xs leading-relaxed text-charcoal/70">
            {awaitingPayment
              ? "Your event is complete and payment is now due. Use the Pay button below to settle this booking."
              : booking.paymentStatus === "paid"
                ? "This booking has been paid in full. Thank you!"
                : "No payment is due yet. Payment opens after your event is completed."}
          </p>

          {booking.issue.reported ? (
            <p
              className={cn(
                "mt-5 flex items-start gap-2 rounded-[12px] px-4 py-3 text-sm ring-1",
                booking.issue.resolved
                  ? "bg-sage/10 text-sage ring-sage/30"
                  : "bg-gold/15 text-charcoal ring-gold/40",
              )}
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
              {booking.issue.resolved
                ? "The issue you reported has been resolved by our team."
                : "You reported an issue with this booking. Our admin team is reviewing it."}
            </p>
          ) : null}

          <div className="mt-6 flex flex-wrap gap-3">
            <PayButton booking={booking} size="default" />
            {booking.status === "pending" ? (
              <Button
                variant="outline"
                onClick={() => setCancelOpen(true)}
                className="border-red-300 text-red-800 hover:bg-red-50"
              >
                Cancel Booking
              </Button>
            ) : null}
            {canReport ? (
              <Button variant="outline" onClick={() => setReportOpen(true)}>
                <AlertTriangle aria-hidden />
                Report an Issue
              </Button>
            ) : null}
            <Button asChild variant="ghost">
              <Link href={`/packages/${booking.packageId}`}>View package</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href={`/dashboard/customer/bookings/${booking._id}/receipt`}>
                Receipt
              </Link>
            </Button>
          </div>
        </section>
      </div>

      <ReviewForm booking={booking} />

      <ConfirmDialog
        open={cancelOpen}
        onOpenChange={setCancelOpen}
        title="Cancel this booking?"
        description={`Your pending booking for ${snapshot.name} on ${formatEventDate(booking.eventDate)} will be cancelled and the catering partner notified. This cannot be undone.`}
        confirmLabel="Yes, Cancel Booking"
        cancelLabel="Keep Booking"
        destructive
        loading={cancel.isPending}
        onConfirm={() => cancel.mutate()}
      />
      <ReportIssueDialog
        booking={booking}
        open={reportOpen}
        onOpenChange={setReportOpen}
        onReported={(updated) => queryClient.setQueryData(["booking", bookingId], updated)}
      />
    </div>
  );
}
