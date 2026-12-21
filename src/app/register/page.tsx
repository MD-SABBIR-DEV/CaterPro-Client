import type { Metadata } from "next";
import { Suspense } from "react";
import { RegisterForm } from "@/components/auth/register-form";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = { title: "Create account — CaterPro" };

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-cream px-5">
          <Skeleton className="h-96 w-full max-w-md" />
        </main>
      }
    >
      <RegisterForm />
    </Suspense>
  );
}
