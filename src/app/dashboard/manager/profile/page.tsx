import type { Metadata } from "next";
import { ManagerProfileForm } from "@/components/dashboard/manager/profile-form";

export const metadata: Metadata = { title: "My Profile — CaterPro" };

export default function ManagerProfilePage() {
  return <ManagerProfileForm />;
}
