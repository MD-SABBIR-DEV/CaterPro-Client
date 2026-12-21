import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/components/auth/login-form";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = { title: "Login — CaterPro" };

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-cream px-5">
          <Skeleton className="h-96 w-full max-w-md" />
        </main>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
