import type { Metadata } from "next";
import { AdminCustomers } from "@/components/dashboard/admin/customers";

export const metadata: Metadata = { title: "Customers — CaterPro Admin" };

export default function AdminCustomersPage() {
  return <AdminCustomers />;
}
