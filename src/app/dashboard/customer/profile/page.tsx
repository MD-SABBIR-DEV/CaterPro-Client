import type { Metadata } from "next";
import { ProfileForm } from "@/components/dashboard/customer/profile-form";

export const metadata: Metadata = { title: "My Profile — CaterPro" };

export default function CustomerProfilePage() {
  return <ProfileForm />;
}
