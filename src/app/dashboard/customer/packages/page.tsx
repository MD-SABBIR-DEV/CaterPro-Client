import type { Metadata } from "next";
import { ExplorePackages } from "@/components/dashboard/customer/explore-packages";

export const metadata: Metadata = { title: "Explore Packages — CaterPro" };

export default function CustomerPackagesPage() {
  return <ExplorePackages />;
}
