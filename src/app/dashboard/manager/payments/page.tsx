import type { Metadata } from "next";
import { ManagerPayments } from "@/components/dashboard/manager/payments";

export const metadata: Metadata = { title: "Payments — CaterPro" };

export default function ManagerPaymentsPage() {
  return <ManagerPayments />;
}
