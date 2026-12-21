import { ArrowRight, UtensilsCrossed, Users } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { WishlistButton } from "@/components/packages/wishlist-button";
import { cn, formatBDT } from "@/lib/utils";
import type { PackageSummary } from "@/types";

export function PackageCard({
  pkg,
  className,
}: {
  pkg: PackageSummary;
  className?: string;
}) {
  const sample = pkg.sampleMenuItems?.filter(Boolean).slice(0, 3) ?? [];
  return (
    <article
      className={cn(
        "group flex h-full flex-col overflow-hidden rounded-[12px] bg-white shadow-soft ring-1 ring-border/60 transition-all duration-300 hover:-translate-y-1 hover:shadow-lift",
        className,
      )}
    >
      <div className="relative">
        <WishlistButton packageId={pkg._id} />
        <Link
          href={`/packages/${pkg._id}`}
          className="relative block aspect-[4/3] overflow-hidden"
          aria-label={`View ${pkg.name}`}
        >
        <Image
          src={pkg.image}
          alt={pkg.name}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <span
          aria-hidden
          className="absolute inset-0 bg-gradient-to-t from-charcoal/35 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        />
        {pkg.featured ? (
          <span className="absolute left-4 top-4 rounded-full bg-gold px-3 py-1 text-xs font-bold text-charcoal shadow-soft">
            Featured
          </span>
        ) : null}
        {pkg.menuCount ? (
          <span className="absolute bottom-4 right-4 inline-flex items-center gap-1.5 rounded-full bg-charcoal/70 px-3 py-1 text-xs font-semibold text-cream backdrop-blur-sm">
            <UtensilsCrossed className="h-3.5 w-3.5 text-gold" aria-hidden />
            {pkg.menuCount} dishes
          </span>
        ) : null}
        </Link>
      </div>

      <div className="flex flex-1 flex-col p-5">
        {pkg.categoryName ? <p className="eyebrow">{pkg.categoryName}</p> : null}
        <h3 className="mt-2 font-heading text-xl font-semibold leading-snug text-charcoal">
          <Link
            href={`/packages/${pkg._id}`}
            className="bg-[linear-gradient(#E0A526,#E0A526)] bg-[length:0%_2px] bg-left-bottom bg-no-repeat transition-[background-size] duration-300 group-hover:bg-[length:100%_2px]"
          >
            {pkg.name}
          </Link>
        </h3>
        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-charcoal/70">
          {pkg.description}
        </p>
        {sample.length > 0 ? (
          <p className="mt-3 line-clamp-1 text-xs font-medium text-charcoal/55">
            {sample.join(" · ")}
            {pkg.menuCount && pkg.menuCount > sample.length
              ? ` +${pkg.menuCount - sample.length} more`
              : ""}
          </p>
        ) : null}

        <div className="mt-auto pt-5">
          <div className="flex items-end justify-between gap-3 border-t border-border/80 pt-4">
            <p className="text-maroon">
              <span className="font-heading text-2xl font-semibold">
                {formatBDT(pkg.pricePerPerson)}
              </span>
              <span className="text-xs text-charcoal/70"> / person</span>
            </p>
            <p className="flex items-center gap-1.5 text-xs font-medium text-charcoal/70">
              <Users className="h-4 w-4" aria-hidden />
              Min {pkg.minGuests} guests
            </p>
          </div>
          <Link
            href={`/packages/${pkg._id}`}
            className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-maroon transition-colors hover:text-maroon-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
          >
            View Details
            <ArrowRight
              className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
              aria-hidden
            />
          </Link>
        </div>
      </div>
    </article>
  );
}
