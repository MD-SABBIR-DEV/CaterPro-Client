import type { Metadata } from "next";
import { AdminManagers } from "@/components/dashboard/admin/managers";

export const metadata: Metadata = { title: "Managers — CaterPro Admin" };

export default function AdminManagersPage() {
  return <AdminManagers />;
}
