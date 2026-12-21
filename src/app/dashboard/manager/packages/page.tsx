import type { Metadata } from "next";
import { ManagerPackages } from "@/components/dashboard/manager/packages";

export const metadata: Metadata = { title: "My Packages — CaterPro" };

export default function ManagerPackagesPage() {
  return <ManagerPackages />;
}
