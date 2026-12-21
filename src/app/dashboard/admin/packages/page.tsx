import type { Metadata } from "next";
import { AdminPackages } from "@/components/dashboard/admin/packages";

export const metadata: Metadata = { title: "Packages — CaterPro Admin" };

export default function AdminPackagesPage() {
  return <AdminPackages />;
}
