import type { Metadata } from "next";
import { BookingReceipt } from "@/components/bookings/booking-receipt";

export const metadata: Metadata = { title: "Booking Receipt — CaterPro" };

export default async function BookingReceiptPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <BookingReceipt bookingId={id} />;
}
