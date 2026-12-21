import type { Metadata } from "next";
import { AdminTransactions } from "@/components/dashboard/admin/transactions";

export const metadata: Metadata = { title: "Transactions — CaterPro Admin" };

export default function AdminTransactionsPage() {
  return <AdminTransactions />;
}
