import type { Metadata } from "next";
import { Suspense } from "react";
import { PaymentResult } from "@/components/payments/payment-result";

export const metadata: Metadata = { title: "Payment result — CaterPro" };

export default function PaymentFailPage() {
  return (
    <Suspense fallback={null}>
      <PaymentResult kind="fail" />
    </Suspense>
  );
}
