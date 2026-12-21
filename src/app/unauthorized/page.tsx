import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";

export const metadata: Metadata = { title: "Unauthorized — CaterPro" };

export default function UnauthorizedPage() {
  return (
    <main className="flex min-h-[70vh] items-center bg-cream py-24">
      <Container className="max-w-2xl text-center">
        <p className=" text-xs font-bold uppercase tracking-[0.2em] text-gold-dark">
          Access restricted
        </p>
        <h1 className="mt-3 font-heading text-4xl font-semibold tracking-tight text-charcoal sm:text-5xl">
          You do not have access to this page
        </h1>
        <div className="mx-auto mt-5 h-px w-16 bg-gold" aria-hidden />
        <p className="mx-auto mt-5 max-w-md text-charcoal/70">
          This area is for a different account type. If you believe this is a
          mistake, please contact CaterPro support.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button asChild>
            <Link href="/">Go to home</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/dashboard">My dashboard</Link>
          </Button>
        </div>
      </Container>
    </main>
  );
}
