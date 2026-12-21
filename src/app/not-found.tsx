import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";

export const metadata: Metadata = { title: "Page Not Found — CaterPro" };

export default function NotFound() {
  return (
    <main className="flex min-h-[70vh] items-center bg-cream py-24">
      <Container className="max-w-2xl text-center">
        <p className="eyebrow">Error 404</p>
        <p
          aria-hidden
          className="mt-4 font-heading text-[clamp(5rem,14vw,9rem)] font-semibold leading-none tracking-tight text-maroon"
        >
          404
        </p>
        <h1 className="mt-2 font-heading text-4xl font-semibold tracking-tight text-charcoal sm:text-5xl">
          This table is not set
        </h1>
        <div className="mx-auto mt-6 hairline" aria-hidden />
        <p className="mx-auto mt-6 max-w-md leading-relaxed text-charcoal/70">
          The page you are looking for may have moved, or the feast may already
          be over. Let us take you back to something delicious.
        </p>
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <Button asChild size="lg">
            <Link href="/">Go to Home</Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/packages">Explore Catering Services</Link>
          </Button>
        </div>
      </Container>
    </main>
  );
}
