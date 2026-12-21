import type { Metadata } from "next";
import { ManagerBookings } from "@/components/dashboard/manager/bookings";

export const metadata: Metadata = { title: "Booking Requests — CaterPro" };

export default function ManagerBookingsPage() {
  return <ManagerBookings />;
}
