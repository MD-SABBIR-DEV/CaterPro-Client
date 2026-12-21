import { ArrowLeft, ServerCrash } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { RoleGuard } from "@/components/auth/role-guard";
import { BookingForm } from "@/components/bookings/booking-form";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { EmptyState } from "@/components/ui/empty-state";
import { getPackageById } from "@/lib/public-api";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const result = await getPackageById(id);
  return {
    title:
      result.status === "ok"
        ? `Book ${result.pkg.name} — CaterPro`
        : "Book a Package — CaterPro",
  };
}

/**
 * /packages/[id]/book (Step 8). Customers only — RoleGuard sends
 * guests to login (with callback back here) and manager/admin to
 * /unauthorized. Package details come from the public API; the
 * booking itself is created through the authenticated API.
 */
export default async function BookPackagePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const result = await getPackageById(id);

  if (result.status === "not-found") notFound();

  return (
    <RoleGuard allowedRoles={["customer"]}>
      <Container className="py-10 sm:py-14">
        <Link
          href={`/packages/${id}`}
          className="inline-flex items-center gap-1.5 text-sm font-bold text-maroon transition-colors hover:text-maroon-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden />
          Back to package
        </Link>
        <p className="eyebrow mt-6">Reserve your date</p>
        <h1 className="mt-2 font-heading text-4xl font-semibold tracking-tight text-charcoal sm:text-5xl">
          Book this package
        </h1>
        <div className="mt-8">
          {result.status === "error" ? (
            <EmptyState
              icon={ServerCrash}
              title="We could not load this package"
              description="Our server did not respond. Please check your connection and try again in a moment."
              action={
                <Button asChild variant="outline">
                  <Link href={`/packages/${id}`}>Back to package</Link>
                </Button>
              }
            />
          ) : (
            <BookingForm pkg={result.pkg} />
          )}
        </div>
      </Container>
    </RoleGuard>
  );
}
