"use client";

import { CreditCard, Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { api, ApiError } from "@/lib/api";
import { formatBDT } from "@/lib/utils";
import type { Booking, PaymentInitResult } from "@/types";

/**
 * Pay button — shown ONLY when status=completed && paymentStatus!=paid
 * (PROJECT_CONTEXT money rule). Step 12: POST /payments/init (the
 * server prices it from the booking; we send only the booking id),
 * then a full-screen loading overlay while the browser redirects to
 * the SSLCommerz gateway page.
 */
export function PayButton({
  booking,
  size = "sm",
}: {
  booking: Pick<
    Booking,
    "_id" | "id" | "status" | "paymentStatus" | "totalAmount"
  >;
  size?: "sm" | "default";
}) {
  const [redirecting, setRedirecting] = useState(false);

  if (booking.status !== "completed" || booking.paymentStatus === "paid") {
    return null;
  }

  async function handleClick() {
    if (redirecting) return;
    setRedirecting(true);
    try {
      const result = await api.post<PaymentInitResult>("/payments/init", {
        bookingId: booking._id ?? booking.id,
      });
      if (!result.gatewayUrl) {
        throw new Error("The payment gateway did not return a payment page.");
      }
      // Keep the overlay up: the browser is leaving for the gateway.
      window.location.href = result.gatewayUrl;
    } catch (error) {
      setRedirecting(false);
      toast.error("Could not start payment.", {
        description:
          error instanceof ApiError || error instanceof Error
            ? error.message
            : "Please try again in a moment.",
      });
    }
  }

  return (
    <>
      <Button
        type="button"
        variant="gold"
        size={size}
        disabled={redirecting}
        onClick={() => void handleClick()}
      >
        {redirecting ? (
          <Loader2 aria-hidden className="animate-spin" />
        ) : (
          <CreditCard aria-hidden />
        )}
        Pay {formatBDT(booking.totalAmount)}
      </Button>
      {redirecting ? (
        <div
          role="status"
          aria-live="polite"
          className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 bg-charcoal/80 px-6 text-center backdrop-blur-sm"
        >
          <Loader2 aria-hidden className="h-10 w-10 animate-spin text-gold" />
          <p className="font-heading text-xl font-semibold text-cream">
            Redirecting to secure payment
          </p>
          <p className="max-w-sm text-sm text-cream/70">
            You are being taken to SSLCommerz to pay{" "}
            {formatBDT(booking.totalAmount)}. Please do not close this tab.
          </p>
        </div>
      ) : null}
    </>
  );
}
