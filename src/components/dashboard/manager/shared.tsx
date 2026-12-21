"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { useQuery } from "@tanstack/react-query";
import { AlertTriangle, ServerCrash, X } from "lucide-react";
import Image from "next/image";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import {
  BookingStatusBadge,
  PaymentStatusBadge,
} from "@/components/ui/status-badge";
import { api } from "@/lib/api";
import { formatEventDate } from "@/lib/booking";
import { formatBDT, initials } from "@/lib/utils";
import type {
  BookingCustomer,
  FoodCategory,
  ManagerBooking,
  ManagerPackage,
  MenuItem,
} from "@/types";

export const selectClass =
  "h-11 rounded-[12px] border border-border bg-white px-4 text-sm font-medium text-charcoal focus:outline-none focus:ring-2 focus:ring-gold";

export const FOOD_CATEGORIES: FoodCategory[] = [
  "Appetizer",
  "Main Course",
  "Dessert",
  "Beverage",
  "Side",
];

/** Query keys invalidated after any manager mutation. */
export const MANAGER_KEYS = [
  ["manager-stats"],
  ["manager-packages"],
  ["manager-bookings"],
  ["manager-events"],
  ["manager-payments"],
  ["notifications"],
] as const;

export function ManagerError({
  title,
  onRetry,
}: {
  title: string;
  onRetry: () => void;
}) {
  return (
    <EmptyState
      icon={ServerCrash}
      title={title}
      description="We could not load this from the server. Please try again."
      action={
        <Button variant="outline" onClick={onRetry}>
          Try again
        </Button>
      }
    />
  );
}

export function CustomerCell({
  customer,
}: {
  customer: BookingCustomer | null;
}) {
  return (
    <span className="flex items-center gap-2.5">
      {customer?.image ? (
        <Image
          src={customer.image}
          alt={customer.name ?? "Customer"}
          width={36}
          height={36}
          className="h-9 w-9 shrink-0 rounded-full object-cover"
        />
      ) : (
        <span
          aria-hidden
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-maroon/10 text-xs font-bold text-maroon"
        >
          {initials(customer?.name)}
        </span>
      )}
      <span className="min-w-0">
        <span className="block truncate font-semibold text-charcoal">
          {customer?.name ?? "Customer"}
        </span>
        {customer?.phone ? (
          <span className="block text-xs text-charcoal/55">
            {customer.phone}
          </span>
        ) : null}
      </span>
    </span>
  );
}

/** Warning when the manager already has accepted events that date. */
export function SameDateWarning({ count }: { count: number }) {
  if (count <= 0) return null;
  return (
    <span className="mt-1.5 inline-flex items-center gap-1.5 rounded-full bg-gold/20 px-2.5 py-1 text-xs font-semibold text-gold-dark">
      <AlertTriangle className="h-3.5 w-3.5" aria-hidden />
      {count} confirmed event{count === 1 ? "" : "s"} same date
    </span>
  );
}

export function GroupedMenu({ items }: { items: MenuItem[] }) {
  if (items.length === 0) {
    return <p className="text-sm text-charcoal/70">No menu items.</p>;
  }
  return (
    <div className="space-y-5">
      {FOOD_CATEGORIES.filter((course) =>
        items.some((item) => item.foodCategory === course),
      ).map((course) => (
        <div key={course}>
          <h4 className="text-xs font-bold uppercase tracking-wider text-gold-dark">
            {course}
          </h4>
          <ul className="mt-2 space-y-2.5">
            {items
              .filter((item) => item.foodCategory === course)
              .map((item) => (
                <li key={item._id} className="flex gap-3">
                  {item.image ? (
                    <Image
                      src={item.image}
                      alt={item.name}
                      width={56}
                      height={42}
                      className="h-[42px] w-14 shrink-0 rounded-[8px] object-cover"
                    />
                  ) : null}
                  <span>
                    <span className="block text-sm font-semibold text-charcoal">
                      {item.name}
                    </span>
                    {item.description ? (
                      <span className="block text-sm text-charcoal/65">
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
  );
}

function ModalShell({
  open,
  onOpenChange,
  title,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  children: ReactNode;
}) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-charcoal/60 backdrop-blur-sm" />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed left-1/2 top-1/2 z-50 max-h-[90vh] w-[calc(100%-2rem)] max-w-2xl -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-[12px] bg-cream p-6 shadow-lift focus:outline-none sm:p-8"
        >
          <div className="flex items-start justify-between gap-4">
            <Dialog.Title className="font-heading text-2xl font-semibold text-charcoal">
              {title}
            </Dialog.Title>
            <Dialog.Close
              aria-label="Close"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] text-maroon transition-colors hover:bg-maroon/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
            >
              <X className="h-5 w-5" aria-hidden />
            </Dialog.Close>
          </div>
          <div className="mt-5">{children}</div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function DetailRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-6 py-2.5">
      <dt className="text-sm font-semibold text-charcoal/55">{label}</dt>
      <dd className="text-right text-sm text-charcoal">{children}</dd>
    </div>
  );
}

/**
 * Booking details modal (manager): snapshot menu + price, customer,
 * event facts, same-date warning. Fetches the full booking (with
 * menu) only when opened. Actions (accept/reject) are passed in.
 */
export function BookingDetailsDialog({
  bookingId,
  onClose,
  actions,
}: {
  bookingId: string | null;
  onClose: () => void;
  actions?: (booking: ManagerBooking) => ReactNode;
}) {
  const detail = useQuery({
    queryKey: ["manager-booking", bookingId],
    queryFn: () => api.get<ManagerBooking>(`/manager/bookings/${bookingId}`),
    enabled: Boolean(bookingId),
  });
  const booking = detail.data;

  return (
    <ModalShell
      open={Boolean(bookingId)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      title="Booking details"
    >
      {detail.isPending ? (
        <div aria-busy>
          <Skeleton className="h-8 w-2/3" />
          <Skeleton className="mt-4 h-40 w-full" />
          <Skeleton className="mt-4 h-24 w-full" />
        </div>
      ) : detail.isError || !booking ? (
        <ManagerError
          title="Booking unavailable"
          onRetry={() => void detail.refetch()}
        />
      ) : (
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <BookingStatusBadge status={booking.status} />
            <PaymentStatusBadge
              status={booking.paymentStatus}
              bookingStatus={booking.status}
            />
          </div>
          <div className="mt-4">
            <CustomerCell customer={booking.customer} />
          </div>
          <SameDateWarning count={booking.sameDateConfirmedCount} />

          <dl className="mt-4 divide-y divide-border/70">
            <DetailRow label="Package">
              <span className="font-semibold">
                {booking.packageSnapshot.name}
              </span>
            </DetailRow>
            <DetailRow label="Event type">{booking.eventType}</DetailRow>
            <DetailRow label="Event date">
              {formatEventDate(booking.eventDate)}
            </DetailRow>
            <DetailRow label="Location">{booking.location}</DetailRow>
            <DetailRow label="Guests">
              {booking.guestCount.toLocaleString("en-IN")}
            </DetailRow>
            <DetailRow label="Price per person">
              {formatBDT(booking.packageSnapshot.pricePerPerson)}
            </DetailRow>
            <DetailRow label="Total">
              <span className="font-bold text-maroon">
                {formatBDT(booking.totalAmount)}
              </span>
            </DetailRow>
            {booking.specialInstructions ? (
              <DetailRow label="Special instructions">
                {booking.specialInstructions}
              </DetailRow>
            ) : null}
          </dl>
          <p className="mt-2 text-xs text-charcoal/55">
            Price and total are set by the server from the package price —
            they cannot be edited here.
          </p>

          <h3 className="mt-6 font-heading text-xl font-semibold text-charcoal">
            Menu (as booked)
          </h3>
          <div className="mt-3">
            <GroupedMenu items={booking.packageSnapshot.menuItems ?? []} />
          </div>

          {actions ? (
            <div className="mt-7 flex flex-wrap justify-end gap-3">
              {actions(booking)}
            </div>
          ) : null}
        </div>
      )}
    </ModalShell>
  );
}

/** View-menu modal for a manager package (fetches the full package). */
export function PackageMenuDialog({
  packageId,
  onClose,
}: {
  packageId: string | null;
  onClose: () => void;
}) {
  const detail = useQuery({
    queryKey: ["manager-package", packageId],
    queryFn: () => api.get<ManagerPackage>(`/manager/packages/${packageId}`),
    enabled: Boolean(packageId),
  });
  const pkg = detail.data;

  return (
    <ModalShell
      open={Boolean(packageId)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      title={pkg ? pkg.name : "Package menu"}
    >
      {detail.isPending ? (
        <div aria-busy>
          <Skeleton className="h-44 w-full" />
          <Skeleton className="mt-4 h-24 w-full" />
        </div>
      ) : detail.isError || !pkg ? (
        <ManagerError
          title="Package unavailable"
          onRetry={() => void detail.refetch()}
        />
      ) : (
        <div>
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[12px]">
            <Image
              src={pkg.image}
              alt={pkg.name}
              fill
              sizes="(max-width: 672px) 100vw, 672px"
              className="object-cover"
            />
          </div>
          <p className="mt-4 text-sm leading-relaxed text-charcoal/75">
            {pkg.description}
          </p>
          <dl className="mt-3 divide-y divide-border/70">
            <DetailRow label="Category">{pkg.categoryName ?? "—"}</DetailRow>
            <DetailRow label="Price per person">
              {formatBDT(pkg.pricePerPerson)}
            </DetailRow>
            <DetailRow label="Minimum guests">
              {pkg.minGuests.toLocaleString("en-IN")}
            </DetailRow>
            <DetailRow label="Availability">
              {pkg.visibility === "published" ? "Published" : "Hidden"}
              {pkg.featured ? " · Featured" : ""}
            </DetailRow>
          </dl>
          {pkg.additionalInfo ? (
            <p className="mt-3 text-sm text-charcoal/70">
              {pkg.additionalInfo}
            </p>
          ) : null}
          <h3 className="mt-6 font-heading text-xl font-semibold text-charcoal">
            Menu
          </h3>
          <div className="mt-3">
            <GroupedMenu items={pkg.menuItems} />
          </div>
        </div>
      )}
    </ModalShell>
  );
}

export { ModalShell, DetailRow };
