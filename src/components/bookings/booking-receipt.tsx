"use client";

/**
 * Step 15 optional — printable booking receipt.
 * Browser print / save-as-PDF; print CSS in globals.css shows only
 * the #booking-receipt sheet. Data is the owner's booking only.
 */
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Printer, ServerCrash } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import {
  BookingStatusBadge,
  PaymentStatusBadge,
} from "@/components/ui/status-badge";
import { api, ApiError } from "@/lib/api";
import { formatDateTime, formatEventDate } from "@/lib/booking";
import { formatBDT } from "@/lib/utils";
import type { Booking } from "@/types";

export function BookingReceipt({ bookingId }: { bookingId: string }) {
  const { data: booking, isPending, isError, error, refetch } = useQuery({
    queryKey: ["booking", bookingId],
    queryFn: () => api.get<Booking>(`/bookings/${bookingId}`),
  });

  if (isError) {
    return (
      <EmptyState
        icon={ServerCrash}
        title="Receipt unavailable"
        description={
          error instanceof ApiError && error.status === 404
            ? "We could not find this booking in your account."
            : "We could not load this booking. Please try again."
        }
        action={
          <Button variant="outline" onClick={() => void refetch()}>
            Try again
          </Button>
        }
      />
    );
  }
  if (isPending || !booking) {
    return (
      <div aria-busy>
        <Skeleton className="h-10 w-64" />
        <Skeleton className="mt-6 h-96 w-full" />
      </div>
    );
  }

  const snapshot = booking.packageSnapshot;
  const rows: [string, string][] = [
    ["Booking ID", booking._id],
    ["Package", snapshot.name],
    ["Event type", booking.eventType],
    ["Event date", formatEventDate(booking.eventDate)],
    ["Location", booking.location],
    ["Guests", booking.guestCount.toLocaleString("en-IN")],
    ["Booked on", booking.createdAt ? formatDateTime(booking.createdAt) : "—"],
  ];

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link
          href={`/dashboard/customer/bookings/${booking._id}`}
          className="inline-flex items-center gap-2 text-sm font-bold text-maroon transition-colors hover:text-maroon-dark"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden />
          Back to booking
        </Link>
        <Button variant="gold" onClick={() => window.print()}>
          <Printer aria-hidden />
          Print / Save as PDF
        </Button>
      </div>

      <article
        id="booking-receipt"
        className="mx-auto mt-6 max-w-2xl rounded-[12px] bg-white p-8 shadow-soft ring-1 ring-border/60 print:mt-0 print:shadow-none print:ring-0"
      >
        <header className="flex items-start justify-between gap-4 border-b-2 border-gold pb-5">
          <div>
            <p className="font-heading text-3xl font-semibold text-maroon">
              CaterPro
            </p>
            <p className="mt-1 text-xs font-semibold uppercase tracking-[0.25em] text-charcoal/55">
              Booking receipt
            </p>
          </div>
          <div className="flex flex-col items-end gap-2">
            <BookingStatusBadge status={booking.status} />
            <PaymentStatusBadge
              status={booking.paymentStatus}
              bookingStatus={booking.status}
            />
          </div>
        </header>

        <dl className="mt-6 space-y-3 text-sm">
          {rows.map(([label, value]) => (
            <div key={label} className="flex justify-between gap-6">
              <dt className="font-medium text-charcoal/70">{label}</dt>
              <dd className="text-right font-semibold text-charcoal">{value}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-6 space-y-2 border-t border-border/80 pt-5 text-sm">
          <div className="flex justify-between">
            <span className="text-charcoal/70">Price per person</span>
            <span className="font-semibold text-charcoal">
              {formatBDT(snapshot.pricePerPerson)}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-charcoal/70">Guests</span>
            <span className="font-semibold text-charcoal">
              × {booking.guestCount.toLocaleString("en-IN")}
            </span>
          </div>
          <div className="flex items-end justify-between border-t border-border/80 pt-3">
            <span className="font-semibold text-charcoal">Total amount</span>
            <span className="font-heading text-2xl font-semibold text-maroon">
              {formatBDT(booking.totalAmount)}
            </span>
          </div>
          <p className="pt-2 text-xs leading-relaxed text-charcoal/70">
            {booking.paymentStatus === "paid"
              ? "Paid in full. Thank you for choosing CaterPro."
              : "Payment is due in full after the event is completed. No advance or partial payment is taken."}
          </p>
        </div>
      </article>
    </div>
  );
}
