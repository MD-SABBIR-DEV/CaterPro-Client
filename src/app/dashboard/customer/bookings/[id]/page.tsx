import type { Metadata } from "next";
import Link from "next/link";
import { BookingDetails } from "@/components/bookings/booking-details";

export const metadata: Metadata = { title: "Booking Details — CaterPro" };

/**
 * /dashboard/customer/bookings/[id] — inside the Step 9 dashboard
 * shell (sidebar/header/role guard come from app/dashboard/layout).
 */
export default async function CustomerBookingDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <div>
      <Link
        href="/dashboard/customer/bookings"
        className="text-sm font-bold text-maroon transition-colors hover:text-maroon-dark"
      >
        ← Back to my bookings
      </Link>
      <h2 className="mt-3 font-heading text-3xl font-semibold tracking-tight text-charcoal">
        Booking details
      </h2>
      <div className="mt-6">
        <BookingDetails bookingId={id} />
      </div>
    </div>
  );
}
