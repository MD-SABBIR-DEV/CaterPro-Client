import type { Metadata } from "next";
import { AdminBookings } from "@/components/dashboard/admin/bookings";

export const metadata: Metadata = { title: "Bookings — CaterPro Admin" };

export default function AdminBookingsPage() {
  return <AdminBookings />;
}
