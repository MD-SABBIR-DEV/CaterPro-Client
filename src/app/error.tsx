"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex min-h-[70vh] items-center bg-cream py-24">
      <Container className="max-w-2xl text-center">
        <p className="eyebrow">Something went wrong</p>
        <h1 className="mt-4 font-heading text-4xl font-semibold tracking-tight text-charcoal sm:text-5xl">
          A dish dropped in the kitchen
        </h1>
        <div className="mx-auto mt-6 hairline" aria-hidden />
        <p className="mx-auto mt-6 max-w-md leading-relaxed text-charcoal/70">
          An unexpected error occurred. Please try again — if it keeps
          happening, contact CaterPro support.
        </p>
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <Button size="lg" onClick={reset}>
            Try Again
          </Button>
          <Button asChild size="lg" variant="outline">
            <a href="/">Go to Home</a>
          </Button>
        </div>
      </Container>
    </main>
  );
}
