"use client";

import { useQuery } from "@tanstack/react-query";
import {
  CalendarCheck,
  CheckCircle2,
  Clock,
  Eye,
  ServerCrash,
  Wallet,
} from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { DataTable, type Column } from "@/components/shared/data-table";
import { StatCard } from "@/components/shared/stat-card";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import {
  BookingStatusBadge,
  PaymentStatusBadge,
} from "@/components/ui/status-badge";
import { api } from "@/lib/api";
import { formatEventDate } from "@/lib/booking";
import { formatBDT } from "@/lib/utils";
import type { Booking, CustomerStats } from "@/types";

const recentColumns: Column<Booking>[] = [
  {
    key: "package",
    header: "Package",
    sortable: true,
    sortValue: (b) => b.packageSnapshot.name,
    render: (b) => (
      <span className="font-semibold text-charcoal">
        {b.packageSnapshot.name}
      </span>
    ),
  },
  {
    key: "date",
    header: "Event Date",
    sortable: true,
    sortValue: (b) => b.eventDate,
    render: (b) => formatEventDate(b.eventDate),
  },
  {
    key: "guests",
    header: "Guests",
    sortable: true,
    sortValue: (b) => b.guestCount,
    render: (b) => b.guestCount.toLocaleString("en-IN"),
  },
  {
    key: "amount",
    header: "Amount",
    sortable: true,
    sortValue: (b) => b.totalAmount,
    render: (b) => (
      <span className="font-semibold text-maroon">
        {formatBDT(b.totalAmount)}
      </span>
    ),
  },
  {
    key: "status",
    header: "Status",
    render: (b) => <BookingStatusBadge status={b.status} />,
  },
  {
    key: "payment",
    header: "Payment",
    render: (b) => (
      <PaymentStatusBadge status={b.paymentStatus} bookingStatus={b.status} />
    ),
  },
  {
    key: "view",
    header: "View",
    render: (b) => (
      <Button asChild variant="ghost" size="sm">
        <Link
          href={`/dashboard/customer/bookings/${b._id}`}
          aria-label={`View booking for ${b.packageSnapshot.name}`}
        >
          <Eye aria-hidden />
          View
        </Link>
      </Button>
    ),
  },
];

const MonthlyMoneyChart = dynamic(
  () => import("@/components/dashboard/charts").then((m) => m.MonthlyMoneyChart),
  { ssr: false },
);
const StatusPieChart = dynamic(
  () => import("@/components/dashboard/charts").then((m) => m.StatusPieChart),
  { ssr: false },
);

/** Customer overview (Step 9 + Step 13 charts): cards, charts, recent. */
export function CustomerOverview() {
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ["customer-stats"],
    queryFn: () => api.get<CustomerStats>("/customer/stats"),
  });

  if (isError) {
    return (
      <EmptyState
        icon={ServerCrash}
        title="Dashboard unavailable"
        description="We could not load your booking summary. Please try again."
        action={
          <Button variant="outline" onClick={() => void refetch()}>
            Try again
          </Button>
        }
      />
    );
  }

  const stats = data;
  const cards = [
    {
      label: "Total Bookings",
      value: String(stats?.total ?? 0),
      icon: CalendarCheck,
      hint: "All bookings you have made",
    },
    {
      label: "Pending",
      value: String(stats?.pending ?? 0),
      icon: Clock,
      hint: "Waiting for partner confirmation",
    },
    {
      label: "Confirmed",
      value: String(stats?.confirmed ?? 0),
      icon: CheckCircle2,
      hint: "Accepted by the catering partner",
    },
    {
      label: "Completed",
      value: String(stats?.completed ?? 0),
      icon: CheckCircle2,
      hint: "Events successfully served",
    },
    {
      label: "Total Paid",
      value: formatBDT(stats?.totalPaid ?? 0),
      icon: Wallet,
      hint: "Paid after completed events",
    },
  ];

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
        {cards.map((card) => (
          <StatCard key={card.label} {...card} loading={isPending} />
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <MonthlyMoneyChart
          title="Monthly spend"
          description="Paid bookings, last 12 months"
          data={stats?.monthlySpend ?? []}
          loading={isPending}
        />
        <StatusPieChart
          data={stats?.bookingStatusDistribution ?? []}
          loading={isPending}
        />
      </div>

      <section aria-label="Recent bookings">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <h2 className="font-heading text-2xl font-semibold text-charcoal">
            Recent bookings
          </h2>
          <Button asChild variant="ghost" size="sm">
            <Link href="/dashboard/customer/bookings">View all bookings</Link>
          </Button>
        </div>
        <DataTable
          columns={recentColumns}
          rows={stats?.recentBookings ?? []}
          rowKey={(b) => b._id}
          loading={isPending}
          emptyTitle="No bookings yet"
          emptyDescription="When you book a catering package, it will appear here with its status and payment state."
        />
        {!isPending && (stats?.recentBookings.length ?? 0) === 0 ? (
          <div className="mt-4 text-center">
            <Button asChild variant="gold">
              <Link href="/dashboard/customer/packages">Explore packages</Link>
            </Button>
          </div>
        ) : null}
      </section>
    </div>
  );
}
