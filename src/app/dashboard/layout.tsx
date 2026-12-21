import type { ReactNode } from "react";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";

/**
 * Shared dashboard layout (Step 9) for customer/manager/admin
 * sections. The shell owns the sidebar, header, notifications bell
 * and per-section role guard.
 */
export default function DashboardLayout({ children }: { children: ReactNode }) {
  return <DashboardShell>{children}</DashboardShell>;
}
