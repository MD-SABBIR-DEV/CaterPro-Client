import type { Metadata } from "next";
import { MyBookings } from "@/components/dashboard/customer/my-bookings";

export const metadata: Metadata = { title: "My Bookings — CaterPro" };

export default function CustomerBookingsPage() {
  return <MyBookings />;
}
