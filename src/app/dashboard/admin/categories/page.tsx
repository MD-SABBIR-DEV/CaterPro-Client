import type { Metadata } from "next";
import { AdminCategories } from "@/components/dashboard/admin/categories";

export const metadata: Metadata = { title: "Categories — CaterPro Admin" };

export default function AdminCategoriesPage() {
  return <AdminCategories />;
}
