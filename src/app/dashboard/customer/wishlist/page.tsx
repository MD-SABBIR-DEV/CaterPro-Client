import type { Metadata } from "next";
import { CustomerWishlist } from "@/components/dashboard/customer/wishlist";

export const metadata: Metadata = { title: "My Wishlist — CaterPro" };

export default function CustomerWishlistPage() {
  return <CustomerWishlist />;
}
