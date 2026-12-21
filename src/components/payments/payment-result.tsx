"use client";

import { useQuery } from "@tanstack/react-query";
import {
  CheckCircle2,
  Clock,
  Loader2,
  RotateCcw,
  XCircle,
} from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { api } from "@/lib/api";
import { formatDateTime } from "@/lib/booking";
import { formatBDT } from "@/lib/utils";
import type { Booking, PaymentStatusResult } from "@/types";

/**
 * Step 12 — /payment/success and /payment/fail landing pages.
 *
 * The tranId/bookingId query params are ONLY lookup keys, never
 * proof of payment: the status shown here always comes from
 * GET /api/payments/status/:tranId (own transaction only). While the
 * server still says "pending" (IPN may land a few seconds after the
 * browser redirect) we poll briefly, then offer a manual re-check.
 */
export function PaymentResult({ kind }: { kind: "success" | "fail" }) {
  const searchParams = useSearchParams();
  const tranId = searchParams.get("tranId");
  const bookingIdParam = searchParams.get("bookingId");
  const { isAuthenticated, isPending: sessionPending } = useCurrentUser();

  const statusQuery = useQuery({
    queryKey: ["payment-status", tranId],
    queryFn: () =>
      api.get<PaymentStatusResult>(
        `/payments/status/${encodeURIComponent(tranId as string)}`,
      ),
    enabled: Boolean(tranId) && isAuthenticated,
    // Poll for IPN delay: every 2.5s, at most ~30s, only while pending.
    refetchInterval: (query) =>
      query.state.data?.status === "pending" &&
      query.state.dataUpdateCount < 12
        ? 2500
        : false,
  });

  const bookingId = statusQuery.data?.bookingId ?? bookingIdParam;
  const bookingQuery = useQuery({
    queryKey: ["booking", bookingId],
    queryFn: () => api.get<Booking>(`/bookings/${bookingId}`),
    enabled: Boolean(bookingId) && isAuthenticated,
    retry: false,
  });

  const data = statusQuery.data;
  const bookingHref = bookingId
    ? `/dashboard/customer/bookings/${bookingId}`
    : "/dashboard/customer/bookings";

  let icon = <Clock aria-hidden className="h-12 w-12 text-gold-dark" />;
  let heading = "Checking your payment";
  let message =
    "We are confirming the payment status with our server. This only takes a moment.";

  if (!tranId) {
    icon = <XCircle aria-hidden className="h-12 w-12 text-red-700" />;
    heading = "No transaction reference";
    message =
      "This payment link is missing its transaction reference. Open your bookings to see the payment status there.";
  } else if (!sessionPending && !isAuthenticated) {
    heading = "Log in to see your receipt";
    message =
      "Your payment result is tied to your account. Log in and open your bookings — the payment status shown there comes from our server.";
  } else if (statusQuery.isError) {
    icon = <XCircle aria-hidden className="h-12 w-12 text-red-700" />;
    heading = "We could not verify this payment yet";
    message =
      "The status check failed. If money left your account, do not pay again — re-check below or open your booking; a confirmed payment will show as Paid there.";
  } else if (data?.status === "paid") {
    icon = <CheckCircle2 aria-hidden className="h-12 w-12 text-sage" />;
    heading = "Payment successful";
    message =
      "Thank you! Our server has confirmed this payment and your booking is now marked Paid.";
  } else if (data?.status === "failed") {
    icon = <XCircle aria-hidden className="h-12 w-12 text-red-700" />;
    heading = "Payment was not completed";
    message =
      "No payment was recorded for this attempt and your booking is still awaiting payment. You can try again from your booking page.";
  } else if (data?.status === "refunded") {
    heading = "This payment was refunded";
    message =
      "This transaction has been marked refunded. Open your booking for the current status.";
  } else if (data?.status === "pending") {
    heading = "Payment is being confirmed";
    message =
      "The gateway has not confirmed this payment to our server yet. We keep checking for a few seconds — please do not pay again meanwhile.";
  } else if (kind === "fail" && !data) {
    icon = <XCircle aria-hidden className="h-12 w-12 text-red-700" />;
    heading = "Payment was not completed";
    message =
      "The payment did not go through. Your booking is still awaiting payment and you can try again.";
  }

  const checking =
    Boolean(tranId) &&
    (sessionPending || (isAuthenticated && statusQuery.isPending));

  return (
    <main className="flex min-h-[70vh] items-center bg-cream py-24">
      <Container className="max-w-2xl">
        <section className="rounded-[12px] bg-white p-8 text-center shadow-soft ring-1 ring-border sm:p-10">
          <div className="flex justify-center">
            {checking ? (
              <Loader2
                aria-hidden
                className="h-12 w-12 animate-spin text-gold-dark"
              />
            ) : (
              icon
            )}
          </div>
          <h1 className="mt-5 font-heading text-3xl font-semibold tracking-tight text-charcoal sm:text-4xl">
            {heading}
          </h1>
          <p className="mx-auto mt-3 max-w-md text-charcoal/70">{message}</p>

          {data ? (
            <dl className="mx-auto mt-8 max-w-md space-y-3 rounded-[12px] bg-cream px-5 py-4 text-left text-sm ring-1 ring-border">
              {bookingQuery.data ? (
                <div className="flex justify-between gap-4">
                  <dt className="text-charcoal/70">Package</dt>
                  <dd className="font-semibold text-charcoal">
                    {bookingQuery.data.packageSnapshot.name}
                  </dd>
                </div>
              ) : null}
              <div className="flex justify-between gap-4">
                <dt className="text-charcoal/70">Amount</dt>
                <dd className="font-semibold text-maroon">
                  {formatBDT(data.amount)}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-charcoal/70">Transaction</dt>
                <dd className="break-all font-mono text-xs font-semibold text-charcoal">
                  {data.tranId}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-charcoal/70">Status (server)</dt>
                <dd className="font-semibold capitalize text-charcoal">
                  {data.status}
                  {data.bookingPaymentStatus
                    ? ` · booking ${data.bookingPaymentStatus}`
                    : ""}
                </dd>
              </div>
              {data.method ? (
                <div className="flex justify-between gap-4">
                  <dt className="text-charcoal/70">Method</dt>
                  <dd className="font-semibold text-charcoal">{data.method}</dd>
                </div>
              ) : null}
              {data.paidAt ? (
                <div className="flex justify-between gap-4">
                  <dt className="text-charcoal/70">Paid at</dt>
                  <dd className="font-semibold text-charcoal">
                    {formatDateTime(data.paidAt)}
                  </dd>
                </div>
              ) : null}
            </dl>
          ) : tranId ? (
            <p className="mt-6 break-all font-mono text-xs text-charcoal/55">
              Transaction: {tranId}
            </p>
          ) : null}

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            {data?.status === "failed" || (kind === "fail" && !data) ? (
              <Button asChild variant="gold">
                <Link href={bookingHref}>
                  <RotateCcw aria-hidden />
                  Try Again
                </Link>
              </Button>
            ) : null}
            {isAuthenticated && tranId && data?.status !== "paid" ? (
              <Button
                type="button"
                variant="outline"
                disabled={statusQuery.isFetching}
                onClick={() => void statusQuery.refetch()}
              >
                {statusQuery.isFetching ? (
                  <Loader2 aria-hidden className="animate-spin" />
                ) : null}
                Check status again
              </Button>
            ) : null}
            {!sessionPending && !isAuthenticated ? (
              <Button asChild>
                <Link href="/login">Log in</Link>
              </Button>
            ) : null}
            <Button asChild variant={data?.status === "paid" ? "default" : "outline"}>
              <Link href={bookingHref}>View booking</Link>
            </Button>
            <Button asChild variant="ghost">
              <Link href="/dashboard/customer/bookings">My bookings & payments</Link>
            </Button>
          </div>
        </section>
      </Container>
    </main>
  );
}
