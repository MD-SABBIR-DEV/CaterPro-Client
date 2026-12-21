import {
  ArrowLeft,
  BadgeCheck,
  Info,
  MapPin,
  Phone,
  ServerCrash,
  UtensilsCrossed,
  Users,
} from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BookButton } from "@/components/packages/book-button";
import { PackageReviews } from "@/components/reviews/package-reviews";
import { PackageGallery } from "@/components/packages/package-gallery";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { EmptyState } from "@/components/ui/empty-state";
import { getPackageById } from "@/lib/public-api";
import { formatBDT, initials } from "@/lib/utils";
import type { FoodCategory, MenuItem } from "@/types";

const COURSE_ORDER: FoodCategory[] = [
  "Appetizer",
  "Main Course",
  "Dessert",
  "Beverage",
  "Side",
];

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const result = await getPackageById(id);
  if (result.status !== "ok") {
    return { title: "Package — CaterPro" };
  }
  return {
    title: `${result.pkg.name} — CaterPro`,
    description: result.pkg.description,
  };
}

function groupMenu(menuItems: MenuItem[]) {
  const groups = new Map<string, MenuItem[]>();
  for (const item of menuItems) {
    const key = item.foodCategory || "More";
    groups.set(key, [...(groups.get(key) ?? []), item]);
  }
  const ordered: { course: string; items: MenuItem[] }[] = [];
  for (const course of COURSE_ORDER) {
    const items = groups.get(course);
    if (items?.length) ordered.push({ course, items });
    groups.delete(course);
  }
  for (const [course, items] of groups) ordered.push({ course, items });
  return ordered;
}

export default async function PackageDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const result = await getPackageById(id);

  if (result.status === "not-found") notFound();

  if (result.status === "error") {
    return (
      <main className="bg-cream py-24">
        <Container>
          <EmptyState
            icon={ServerCrash}
            title="We couldn't load this package just now"
            description="Our kitchen line is busy. Please try again in a moment, or browse other packages meanwhile."
            action={
              <div className="flex flex-wrap justify-center gap-3">
                <Button asChild>
                  <Link href={`/packages/${id}`}>Try Again</Link>
                </Button>
                <Button asChild variant="outline">
                  <Link href="/packages">Browse All Packages</Link>
                </Button>
              </div>
            }
          />
        </Container>
      </main>
    );
  }

  const pkg = result.pkg;
  const menuGroups = groupMenu(pkg.menuItems ?? []);
  const categoryName = pkg.category?.name ?? pkg.categoryName;
  const manager = pkg.manager;
  const managerName = manager?.businessName || manager?.name;
  const managerImage = manager?.businessImage || manager?.image;


  return (
    <main className="bg-white">
      {/* Header */}
      <section className="bg-cream">
        <Container className="pb-10 pt-10 lg:pt-14">
          <Link
            href="/packages"
            className="inline-flex items-center gap-2 text-sm font-bold text-maroon transition-colors hover:text-maroon-dark"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden />
            All Catering Services
          </Link>
          {categoryName ? (
            <p className="eyebrow mt-8">{categoryName}</p>
          ) : null}
          <h1 className="mt-3 max-w-3xl font-heading text-[clamp(2.25rem,5vw,3.75rem)] font-semibold leading-[1.08] tracking-tight text-charcoal">
            {pkg.name}
          </h1>
          <div className="hairline mt-6" aria-hidden />
          <ul className="mt-6 flex flex-wrap gap-x-7 gap-y-3 text-sm font-semibold text-charcoal/75">
            <li className="flex items-center gap-2">
              <Users className="h-5 w-5 text-maroon" aria-hidden />
              Minimum {pkg.minGuests} guests
            </li>
            <li className="flex items-center gap-2">
              <UtensilsCrossed className="h-5 w-5 text-maroon" aria-hidden />
              {pkg.menuItems.length} dishes on the menu
            </li>
            {pkg.featured ? (
              <li className="flex items-center gap-2">
                <BadgeCheck className="h-5 w-5 text-gold-dark" aria-hidden />
                Featured package
              </li>
            ) : null}
          </ul>
        </Container>
      </section>

      <Container className="grid items-start gap-10 pb-24 pt-10 lg:grid-cols-[1fr_380px] lg:pt-14">
        {/* Main column */}
        <div className="min-w-0">
          <PackageGallery name={pkg.name} image={pkg.image} images={pkg.images} />

          <section aria-labelledby="about-package" className="mt-12">
            <h2
              id="about-package"
              className="font-heading text-3xl font-semibold tracking-tight text-charcoal"
            >
              About this package
            </h2>
            <div className="hairline mt-4" aria-hidden />
            <p className="mt-5 max-w-3xl text-base leading-relaxed text-charcoal/80">
              {pkg.description}
            </p>
            {pkg.additionalInfo ? (
              <div className="mt-6 flex gap-3.5 rounded-[12px] bg-cream p-5 ring-1 ring-border/60">
                <Info className="mt-0.5 h-5 w-5 shrink-0 text-maroon" aria-hidden />
                <div>
                  <h3 className="text-sm font-bold text-charcoal">
                    Good to know
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-charcoal/75">
                    {pkg.additionalInfo}
                  </p>
                </div>
              </div>
            ) : null}
          </section>

          {/* Grouped menu */}
          <section aria-labelledby="menu-heading" className="mt-14">
            <p className="eyebrow">What is served</p>
            <h2
              id="menu-heading"
              className="mt-3 font-heading text-3xl font-semibold tracking-tight text-charcoal"
            >
              Full Menu
            </h2>
            <div className="hairline mt-4" aria-hidden />

            {menuGroups.length > 0 ? (
              <div className="mt-8 space-y-10">
                {menuGroups.map((group) => (
                  <div key={group.course}>
                    <h3 className="flex items-center gap-3 font-heading text-xl font-semibold text-maroon">
                      {group.course}
                      <span className="h-px flex-1 bg-gold/50" aria-hidden />
                      <span className="text-xs font-bold uppercase tracking-wider text-charcoal/70">
                        {group.items.length}{" "}
                        {group.items.length === 1 ? "dish" : "dishes"}
                      </span>
                    </h3>
                    <ul className="mt-5 grid gap-4 sm:grid-cols-2">
                      {group.items.map((item) => (
                        <li
                          key={item._id}
                          className="flex gap-4 rounded-[12px] bg-cream/70 p-4 ring-1 ring-border/60 transition-all duration-300 hover:-translate-y-0.5 hover:bg-cream hover:shadow-soft"
                        >
                          {item.image ? (
                            <span className="relative h-16 w-16 shrink-0 overflow-hidden rounded-[12px]">
                              <Image
                                src={item.image}
                                alt={item.name}
                                fill
                                sizes="64px"
                                className="object-cover"
                              />
                            </span>
                          ) : (
                            <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-[12px] bg-gold/15 text-maroon">
                              <UtensilsCrossed className="h-6 w-6" aria-hidden />
                            </span>
                          )}
                          <span className="min-w-0">
                            <span className="block font-heading text-base font-semibold leading-snug text-charcoal">
                              {item.name}
                            </span>
                            {item.description ? (
                              <span className="mt-1 block text-sm leading-relaxed text-charcoal/70">
                                {item.description}
                              </span>
                            ) : null}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-6 text-sm leading-relaxed text-charcoal/70">
                The detailed menu for this package is being finalised by the
                catering partner. Contact us and we will confirm every dish
                before you book.
              </p>
            )}
          </section>

          {/* Manager business */}
          {manager && managerName ? (
            <section aria-labelledby="partner-heading" className="mt-14">
              <p className="eyebrow">Your catering partner</p>
              <h2
                id="partner-heading"
                className="mt-3 font-heading text-3xl font-semibold tracking-tight text-charcoal"
              >
                Served by {managerName}
              </h2>
              <div className="hairline mt-4" aria-hidden />
              <div className="mt-8 flex flex-col gap-6 rounded-[12px] bg-cream p-7 ring-1 ring-border/60 sm:flex-row">
                {managerImage ? (
                  <span className="relative h-24 w-24 shrink-0 overflow-hidden rounded-[12px] shadow-soft">
                    <Image
                      src={managerImage}
                      alt={managerName}
                      fill
                      sizes="96px"
                      className="object-cover"
                    />
                  </span>
                ) : (
                  <span
                    aria-hidden
                    className="flex h-24 w-24 shrink-0 items-center justify-center rounded-[12px] bg-maroon font-heading text-2xl font-semibold text-cream shadow-soft"
                  >
                    {initials(managerName)}
                  </span>
                )}
                <div className="min-w-0">
                  <h3 className="flex flex-wrap items-center gap-2 font-heading text-xl font-semibold text-charcoal">
                    {managerName}
                    <span className="inline-flex items-center gap-1 rounded-full bg-sage/15 px-2.5 py-0.5 text-xs font-bold text-sage">
                      <BadgeCheck className="h-3.5 w-3.5" aria-hidden />
                      Verified partner
                    </span>
                  </h3>
                  {manager.businessDescription ? (
                    <p className="mt-2.5 text-sm leading-relaxed text-charcoal/75">
                      {manager.businessDescription}
                    </p>
                  ) : null}
                  <ul className="mt-4 space-y-2 text-sm font-medium text-charcoal/75">
                    {manager.businessPhone ? (
                      <li>
                        <a
                          href={`tel:${manager.businessPhone.replace(/[^\d+]/g, "")}`}
                          className="inline-flex items-center gap-2 transition-colors hover:text-maroon"
                        >
                          <Phone className="h-4 w-4 text-maroon" aria-hidden />
                          {manager.businessPhone}
                        </a>
                      </li>
                    ) : null}
                    {manager.businessAddress ? (
                      <li className="flex items-start gap-2">
                        <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-maroon" aria-hidden />
                        {manager.businessAddress}
                      </li>
                    ) : null}
                  </ul>
                </div>
              </div>
            </section>
          ) : null}

          <PackageReviews packageId={pkg._id} />
        </div>

        {/* Sticky booking card (desktop) */}
        <aside className="hidden lg:block" aria-label="Booking summary">
          <div className="sticky top-32 rounded-[12px] bg-cream p-7 shadow-lift ring-1 ring-gold/40">
            <p className="eyebrow">Book this package</p>
            <p className="mt-4 text-maroon">
              <span className="font-heading text-4xl font-semibold">
                {formatBDT(pkg.pricePerPerson)}
              </span>
              <span className="text-sm text-charcoal/70"> / person</span>
            </p>
            <dl className="mt-6 space-y-3 border-t border-border/80 pt-5 text-sm">
              <div className="flex items-center justify-between gap-3">
                <dt className="font-medium text-charcoal/65">Minimum guests</dt>
                <dd className="font-bold text-charcoal">{pkg.minGuests}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="font-medium text-charcoal/65">Dishes included</dt>
                <dd className="font-bold text-charcoal">{pkg.menuItems.length}</dd>
              </div>
              {categoryName ? (
                <div className="flex items-center justify-between gap-3">
                  <dt className="font-medium text-charcoal/65">Category</dt>
                  <dd className="font-bold text-charcoal">{categoryName}</dd>
                </div>
              ) : null}
              <div className="flex items-center justify-between gap-3 border-t border-border/80 pt-3">
                <dt className="font-medium text-charcoal/65">
                  Estimated from
                </dt>
                <dd className="font-heading text-lg font-semibold text-maroon">
                  {formatBDT(pkg.pricePerPerson * pkg.minGuests)}
                </dd>
              </div>
            </dl>
            <p className="mt-3 text-xs leading-relaxed text-charcoal/70">
              Final total is {formatBDT(pkg.pricePerPerson)} × your guest
              count, confirmed when you book. No hidden charges.
            </p>
            <div className="mt-6">
              <BookButton packageId={pkg._id} />
            </div>
            <p className="mt-4 text-center text-xs leading-relaxed text-charcoal/70">
              Next, you will choose your event date, venue and guest count.
            </p>
          </div>
        </aside>
      </Container>

      {/* Sticky booking bar (mobile / tablet) */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-gold/40 bg-white/95 shadow-lift backdrop-blur-md lg:hidden">
        <Container className="flex items-center gap-4 py-3.5">
          <p className="shrink-0 leading-tight text-maroon">
            <span className="block font-heading text-2xl font-semibold">
              {formatBDT(pkg.pricePerPerson)}
            </span>
            <span className="block text-xs font-medium text-charcoal/70">
              per person · min {pkg.minGuests}
            </span>
          </p>
          <BookButton packageId={pkg._id} className="flex-1" />
        </Container>
      </div>
      <div className="h-24 lg:hidden" aria-hidden />
    </main>
  );
}
