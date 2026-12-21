import type { BookingStatus, PaymentStatus } from "@/types";
import { cn } from "@/lib/utils";

const bookingStyles: Record<BookingStatus, string> = {
  pending: "bg-gold/20 text-gold-dark",
  confirmed: "bg-sage/15 text-sage",
  preparation: "bg-maroon/10 text-maroon",
  in_progress: "bg-maroon text-cream",
  completed: "bg-sage text-white",
  rejected: "bg-red-100 text-red-800",
  cancelled: "bg-charcoal/10 text-charcoal/70",
};

const paymentStyles: Record<PaymentStatus, string> = {
  unpaid: "bg-gold/20 text-gold-dark",
  pending: "bg-gold/20 text-gold-dark",
  paid: "bg-sage text-white",
  failed: "bg-red-100 text-red-800",
  refunded: "bg-charcoal/10 text-charcoal/70",
};

const labels: Record<string, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  preparation: "Preparation",
  in_progress: "In Progress",
  completed: "Completed",
  rejected: "Rejected",
  cancelled: "Cancelled",
  unpaid: "Unpaid",
  paid: "Paid",
  failed: "Failed",
  refunded: "Refunded",
};

function Badge({ label, className }: { label: string; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold",
        className,
      )}
    >
      {label}
    </span>
  );
}

export function BookingStatusBadge({ status }: { status: BookingStatus }) {
  return <Badge label={labels[status]} className={bookingStyles[status]} />;
}

export function PaymentStatusBadge({
  status,
  bookingStatus,
}: {
  status: PaymentStatus;
  bookingStatus?: BookingStatus;
}) {
  if (bookingStatus === "completed" && status !== "paid") {
    return <Badge label="Awaiting Payment" className={paymentStyles.unpaid} />;
  }
  return <Badge label={labels[status]} className={paymentStyles[status]} />;
}
