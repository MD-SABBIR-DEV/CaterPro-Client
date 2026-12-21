import type { Metadata } from "next";
import { PackageForm } from "@/components/dashboard/manager/package-form";

export const metadata: Metadata = { title: "New Package — CaterPro" };

export default function NewPackagePage() {
  return <PackageForm />;
}
