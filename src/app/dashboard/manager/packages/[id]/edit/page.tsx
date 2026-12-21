import type { Metadata } from "next";
import { PackageForm } from "@/components/dashboard/manager/package-form";

export const metadata: Metadata = { title: "Edit Package — CaterPro" };

export default async function EditPackagePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <PackageForm packageId={id} />;
}
