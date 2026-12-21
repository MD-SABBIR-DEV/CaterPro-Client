import type { Metadata } from "next";
import { Suspense } from "react";
import { PaymentResult } from "@/components/payments/payment-result";

export const metadata: Metadata = { title: "Payment result — CaterPro" };

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={null}>
      <PaymentResult kind="success" />
    </Suspense>
  );
}
