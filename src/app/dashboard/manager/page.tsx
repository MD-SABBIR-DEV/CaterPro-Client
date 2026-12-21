import type { Metadata } from "next";
import { ManagerOverview } from "@/components/dashboard/manager/overview";

export const metadata: Metadata = { title: "Manager Dashboard — CaterPro" };

export default function ManagerDashboardPage() {
  return <ManagerOverview />;
}
